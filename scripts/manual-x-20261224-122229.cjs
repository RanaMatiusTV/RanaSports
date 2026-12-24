const fs = require('node:fs');

const NEWS_PATH = 'assets/news-live.csv';
const SITE_BASE = 'https://ranasports.com.ar/';
const LEGACY_SITE_BASE = 'https://ranamatiustv.github.io/RanaSports/';
const STATE_PATH = '.github/x-publish-state.json';
const BUFFER_API = 'https://api.buffer.com';
const SLOT_MS = 5 * 60 * 1000;
const MAX_FUTURE_PER_CHANNEL = 2;
const CONFIG_PATH = 'config/x-distribution.json';
const MAIN_HANDLE = (process.env.BUFFER_MAIN_HANDLE || 'RanaMatiusTV').replace(/^@/, '');
const F1_HANDLE = (process.env.BUFFER_F1_HANDLE || 'RanaF1TV').replace(/^@/, '');

function normalize(value = '') {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) { row.push(field); field = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      row.push(field); rows.push(row); row = []; field = '';
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else field += c;
  }
  if (quoted) throw new Error('CSV incompleto');
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function timestamp(date, time) {
  let m = String(date || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  let d, mo, y;
  if (m) [, d, mo, y] = m;
  else {
    m = String(date || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    [, y, mo, d] = m;
  }
  const c = String(time || '').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!c) return null;
  const [h, mi, s] = [Number(c[1]), Number(c[2]), Number(c[3] || 0)];
  y = Number(y); mo = Number(mo); d = Number(d);
  if (y < 2000 || mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59 || s > 59) return null;
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  // Argentina is UTC-3. This mirrors the website's news-feed.js identity timestamp.
  return Date.UTC(y, mo - 1, d, h + 3, mi, s);
}

function safeURL(value) {
  if (!String(value || '').trim()) return '';
  try {
    const u = new URL(String(value).trim());
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch { return ''; }
}

function isXPost(url) {
  try {
    const u = new URL(url);
    return /(^|\.)x\.com$|(^|\.)twitter\.com$/.test(u.hostname) && /\/status\/\d+/.test(u.pathname);
  } catch { return false; }
}

function isInstagramPost(url) {
  try {
    const u = new URL(url);
    return /(^|\.)instagram\.com$/.test(u.hostname) && /^\/(p|reel|reels)\//.test(u.pathname);
  } catch { return false; }
}

function xPostToDirectImage(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split('/').filter(Boolean);
    const si = parts.indexOf('status');
    const handle = parts[0], id = parts[si + 1];
    if (!handle || !/^\d+$/.test(id || '')) return '';
    return `https://d.fxtwitter.com/${encodeURIComponent(handle)}/status/${id}/photo/1`;
  } catch { return ''; }
}

function imageURL(value) {
  const url = safeURL(value);
  if (!url) return '';
  if (isXPost(url)) return xPostToDirectImage(url);
  if (isInstagramPost(url)) return '';
  return url;
}

function canonicalCategory(raw) {
  let c = normalize(raw);
  return ({
    'formula 1': 'f1',
    'formula uno': 'f1',
    'futbol argentino': 'futbol',
    'seleccion argentina': 'seleccion',
    'otros deportes': 'otros'
  })[c] || c;
}

function articleId(item) {
  const identity = JSON.stringify([item.category, item.date, item.title]);
  return Buffer.from(identity, 'utf8').toString('base64url');
}

const ARTICLE_ROUTES = (() => {
  try {
    const value=fs.readFileSync('assets/article-routes.js', 'utf8');
    const prefix='window.RS_ARTICLE_ROUTES=';
    return value.startsWith(prefix) ? JSON.parse(value.slice(prefix.length).trim().replace(/;$/, '')) : {};
  } catch { return {}; }
})();

function articleURL(item) {
  const slug=ARTICLE_ROUTES[articleId(item)];
  if (typeof slug==='string' && /^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(slug)) return SITE_BASE + slug.slice(1);
  return ''; // Wait for a real published sport/article URL; never tweet legacy links.
}

function previousArticleURL(item) {
  return `${SITE_BASE}noticia.html?n=${articleId(item)}`;
}

function legacyArticleURL(item) {
  return `${LEGACY_SITE_BASE}noticia.html?n=${articleId(item)}`;
}

function readNews(text) {
  const [header, ...rows] = parseCSV(text);
  if (!header) throw new Error('CSV sin encabezados');
  const keys = header.map(normalize);
  const idx = name => keys.indexOf(normalize(name));
  const needed = ['Publicar', 'Fecha', 'Hora', 'Categoría', 'Título', 'Resumen', 'URL imagen'];
  if (!needed.every(h => idx(h) >= 0)) throw new Error('Encabezados insuficientes en CSV');

  return rows.flatMap(values => {
    const get = name => idx(name) >= 0 ? String(values[idx(name)] || '').trim() : '';
    if (normalize(get('Publicar')) !== 'si') return [];
    const date = timestamp(get('Fecha'), get('Hora'));
    const category = canonicalCategory(get('Categoría'));
    const title = get('Título');
    const summary = get('Resumen');
    if (date === null || !category || !title || !summary) return [];
    return [{
      category,
      sport: get('Categoría'),
      date,
      title,
      summary,
      image: imageURL(get('URL imagen')),
      featured: ['si','alta'].includes(normalize(get('Destacada')))
    }];
  }).sort((a, b) => a.date - b.date);
}

const ROJO_ROUTES = (() => {
  try { return JSON.parse(fs.readFileSync('assets/home-rojo.json','utf8')).routes || {}; }
  catch { return {}; }
})();
const ROJO_ROUTE_IDS = new Set(Object.keys(ROJO_ROUTES));
const F1_ROUTES = (() => {
  try { return JSON.parse(fs.readFileSync('assets/home-f1.json','utf8')).routes || {}; }
  catch { return {}; }
})();
const F1_ROUTE_IDS = new Set(Object.keys(F1_ROUTES));
function portalArticleURL(item,account,url){
 if(account==='sports')return url;
 const slug=(account==='main'?ROJO_ROUTES:F1_ROUTES)[articleId(item)];
 if(typeof slug!=='string'||!/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(slug))return '';
 return (account==='main'?'https://rojo.ranasports.com.ar':'https://f1.ranasports.com.ar')+slug;
}
function accountFor(item) {
  const c = item.category, name=normalize(item.sport), headline=normalize(item.title);
  if (ROJO_ROUTE_IDS.has(articleId(item)) || c === 'independiente' || name === 'independiente') return 'main';
  if (F1_ROUTE_IDS.has(articleId(item)) || ['f1','f2','f3','formula 1','formula 2','formula 3'].includes(c) || /\bformula [123]\b/.test(name)) return 'f1';
  // For mixed football categories, identify CAI only by unambiguous references.
  if (/\bindependiente\b/.test(headline) && !/\bindependiente rivadavia\b/.test(headline) &&
      /\b(cai|avellaneda|rojo|vaccari|quinteros)\b/.test(headline)) return 'main';
  return 'sports';
}

function priority(item) {
  if (item.category === 'independiente' || item.category === 'seleccion') return 3;
  if (item.featured) return 2;
  return 1;
}

function emojiFor(item, account) {
  if (account === 'f1') return '🏁';
  if (item.category === 'independiente') return '🔴';
  if (item.category === 'seleccion' || /argentin/.test(normalize(`${item.title} ${item.summary}`))) return '🇦🇷';
  return '⚽';
}

function linkEmojiFor(item, account) {
  const corpus = normalize(`${item.sport} ${item.title} ${item.summary}`);
  if (/choque|choco|accidente|golpe|contra el muro|se estrello|impacto/.test(corpus)) return '💥';
  if (/lesion|lesionado|lesionada|parte medico|hospital|operacion/.test(corpus)) return '🤕';
  if (/campeon|titulo|consagro|gano|victoria|triunfo/.test(corpus)) return '🏆';
  if (/gol|goleo|hat-trick|doblete/.test(corpus)) return '⚽';
  if (/record|historico/.test(corpus)) return '📈';
  if (/pole|clasificacion|qualifying|largara/.test(corpus)) return '⏱️';
  if (/mercado|refuerzo|fichaje|transferencia|contrato|firma|llega|se va|venta|prestamo/.test(corpus)) return '🔄';
  if (/declar|dijo|afirmo|hablo|explico|conto|revelo/.test(corpus)) return '🗣️';
  if (/sancion|suspendido|suspension|expulsado|expulsion|inhabilitado/.test(corpus)) return '🚫';
  if (/polemica|escandalo|cruce|pelea|tension/.test(corpus)) return '🔥';
  if (item.category === 'independiente') return '🔴';
  if (item.category === 'seleccion') return '🇦🇷';
  if (/\bcolapinto\b|\bvarrone\b|\bcolnaghi\b|\bfenestraz\b|\bargentin[oa]s?\b/.test(corpus)) return '🇦🇷';
  if (account === 'f1') return '🏁';
  return '⚽';
}

function hashtagFor(item, account) {
  const corpus = normalize(`${item.sport} ${item.category} ${item.title} ${item.summary}`);

  // A competition-specific hashtag overrides the nationality of a player.
  // Covers "Champions League", "la Champions", "Liga de Campeones" and "UCL".
  const isFootball = /\b(futbol|soccer|champions|uefa|inter|brujas)\b/.test(corpus)
    || /^(seleccion|boca|river|racing|independiente|san lorenzo)$/.test(item.category);
  if (isFootball && /\b(?:champions(?:\s+league)?|liga de campeones|ucl)\b/.test(corpus))
    return '#ChampionsLeague';

  // 1) Selección Argentina explícita.
  if (
    item.category === 'seleccion' ||
    /\bseleccion argentina\b|\bseleccion mayor\b|\bscaloneta\b/.test(corpus)
  ) return '#Argentina';

  // 2) Disciplina concreta: tiene prioridad sobre una mención genérica a "argentino/a".
  if (/\bbasquet\b|\bbasket\b|\bbaloncesto\b|\bfiba\b/.test(corpus)) return '#Basket';
  if (/\btenis\b/.test(corpus)) return '#Tenis';
  if (/\brugby\b/.test(corpus)) return '#Rugby';
  if (/\bhockey\b/.test(corpus)) return '#Hockey';
  if (/\bboxeo\b/.test(corpus)) return '#Boxeo';
  if (/\bvoley\b|\bvolley\b/.test(corpus)) return '#Voley';
  if (/\bhandball\b/.test(corpus)) return '#Handball';
  if (/\bciclismo\b/.test(corpus)) return '#Ciclismo';
  if (/\batletismo\b/.test(corpus)) return '#Atletismo';
  if (/\bnatacion\b/.test(corpus)) return '#Natacion';

  // 3) Automovilismo y fórmulas.
  if (/\bcolapinto\b/.test(corpus)) return '#Colapinto';
  if (item.category === 'f2' || /\bformula 2\b|\bf2\b/.test(corpus)) return '#F2';
  if (item.category === 'f3' || /\bformula 3\b|\bf3\b/.test(corpus)) return '#F3';
  if (account === 'f1' || item.category === 'f1' || /\bformula 1\b|\bf1\b/.test(corpus)) return '#F1';
  if (/\bautomovilismo\b/.test(corpus)) return '#Automovilismo';

  // 4) Selecciones/equipos nacionales de otros deportes.
  if (/\blos pumas\b/.test(corpus)) return '#Pumas';
  if (/\blas leonas\b/.test(corpus)) return '#Leonas';
  if (/\blos leones\b/.test(corpus)) return '#Leones';

  // 5) Futbolistas argentinos / Selección cuando el protagonista individual es el eje.
  if (
    /\bmessi\b|\bdibu\b|\bjulian alvarez\b|\blautaro\b|\bmac allister\b|\benzo fernandez\b|\bgarnacho\b|\bmastantuono\b|\balmada\b|\bfoyth\b/.test(corpus)
  ) return '#Argentina';

  // 6) Clubes de fútbol.
  if (/\bindependiente rivadavia\b/.test(corpus)) return '#IndependienteRivadavia';
  if (item.category === 'independiente') return '#Independiente';
  if (/\bboca( juniors)?\b/.test(corpus)) return '#Boca';
  if (/\briver( plate)?\b/.test(corpus)) return '#River';
  if (/\bracing( club)?\b/.test(corpus)) return '#Racing';
  if (/\bsan lorenzo\b/.test(corpus)) return '#SanLorenzo';
  if (/\bhuracan\b/.test(corpus)) return '#Huracan';

  // 7) Deportista argentino individual sin disciplina más específica detectada.
  if (/\bargentin[oa]s?\b/.test(corpus)) return '#Argentina';

  if (item.category === 'futbol' || /\bfutbol\b/.test(corpus)) return '#Futbol';
  return '#Deportes';
}

function postText(item, account, url) {
  const emoji = emojiFor(item, account);
  const hashtag = hashtagFor(item, account);
  const linkEmoji = linkEmojiFor(item, account);
  let title = item.title.trim();
  if (title.length > 190) title = title.slice(0, 187).trimEnd() + '…';
  const link=portalArticleURL(item,account,url);
  if(!link)throw Error('Falta URL pública del portal '+account+' para '+item.title);
  return `${linkEmoji} ${title}\n${account === 'main' ? '#Independiente' : account === 'f1' && hashtag !== '#F1' ? hashtag+' #F1' : hashtag}\n\n🔗 ${link}`;
}

async function validateImage(url) {
  if (!url) return '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'RanaSports/1.0 (+https://ranasports.com.ar/)',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });
    const type = (response.headers.get('content-type') || '').toLowerCase();
    if (!response.ok || !type.startsWith('image/')) return '';
    try { await response.body?.cancel(); } catch {}
    return safeURL(response.url) || url;
  } catch { return ''; }
  finally { clearTimeout(timer); }
}

function gqlString(value) { return JSON.stringify(String(value)); }

async function bufferRequest(apiKey, query) {
  const response = await fetch(BUFFER_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ query })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.errors?.length) throw new Error(data.errors?.[0]?.message || `Buffer HTTP ${response.status}`);
  return data.data;
}

async function discoverChannels(apiKey, state) {
  state.buffer ||= {};
  // Always rediscover X channels to validate handles.

  const orgData = await bufferRequest(apiKey, `query GetOrganizations { account { organizations { id name } } }`);
  const org = orgData?.account?.organizations?.[0];
  if (!org?.id) throw new Error('Buffer no devolvió una organización');
  state.buffer.organizationId = org.id;

  const channelData = await bufferRequest(apiKey, `query GetChannels { channels(input:{organizationId:${gqlString(org.id)}}){ id name displayName service } }`);
  const channels = channelData?.channels || [];
  const twitter = channels.filter(ch => normalize(ch.service) === 'twitter');
  const matches = (ch, handle) => {
    const needle = normalize(handle);
    return [ch.name, ch.displayName].some(v => normalize(v).replace(/^@/, '') === needle);
  };
  state.buffer.mainChannelId=null;state.buffer.f1ChannelId=null;state.buffer.sportsChannelId=null;
  const main = twitter.find(ch => matches(ch, MAIN_HANDLE));
  const f1 = twitter.find(ch => matches(ch, F1_HANDLE));
  if (main) state.buffer.mainChannelId = main.id;
  if (f1) state.buffer.f1ChannelId = f1.id;
  const sports = twitter.find(ch => matches(ch, 'RanaSportsAR'));
  if (sports) state.buffer.sportsChannelId = sports.id;
  if (!main || !f1 || !sports) throw new Error('Falta un canal de X conectado a Buffer. Encontrados: '+twitter.map(ch=>ch.displayName || ch.name).join(', '));
}

async function createBufferPost(apiKey, channelId, text, image, dueAt, sendNow = false) {
  const schedule = sendNow
    ? 'mode:shareNow'
    : `mode:customScheduled,\n      dueAt:${gqlString(dueAt)}`;
  const imageAssets = image ? `,\n      assets:[{image:{url:${gqlString(image)}}}]` : '';
  const query = `mutation CreatePost {
    createPost(input:{
      text:${gqlString(text)},
      channelId:${gqlString(channelId)},
      schedulingType:automatic,
      ${schedule}${imageAssets}
    }) {
      ... on PostActionSuccess { post { id text dueAt channelId } }
      ... on MutationError { message }
    }
  }`;
  const data = await bufferRequest(apiKey, query);
  const result = data?.createPost;
  if (!result?.post?.id) throw new Error(result?.message || 'Buffer no creó la publicación');
  return result.post;
}

async function refreshPublishedLinks(apiKey, state) {
  const organizationId = state.buffer?.organizationId;
  const channelIds = [state.buffer?.mainChannelId, state.buffer?.f1ChannelId, state.buffer?.sportsChannelId].filter(Boolean);
  if (!organizationId || !channelIds.length) return 0;

  const byId = new Map();
  for (const channelId of channelIds) {
    const query = `query SentPosts {
      posts(
        first:100,
        input:{
          organizationId:${gqlString(organizationId)},
          filter:{status:[sent],channelIds:[${gqlString(channelId)}]},
          sort:[{field:dueAt,direction:desc}]
        }
      ) {
        edges { node { id externalLink status sentAt dueAt channelId } }
      }
    }`;
    try {
      const data = await bufferRequest(apiKey, query);
      for (const edge of data?.posts?.edges || []) {
        const post = edge?.node;
        if (post?.id) byId.set(post.id, post);
      }
    } catch (error) {
      console.error(`ERROR Buffer al recuperar enlaces publicados (${channelId}): ${error.message}`);
    }
  }

  let updated = 0;
  for (const entry of Object.values(state.processed || {})) {
    const post = byId.get(entry.bufferPostId);
    if (!post?.externalLink) continue;
    if (entry.externalLink !== post.externalLink || entry.sentAt !== post.sentAt) {
      entry.externalLink = post.externalLink;
      if (post.sentAt) entry.sentAt = post.sentAt;
      updated++;
    }
  }
  if (updated) console.log(`Enlaces públicos de X recuperados desde Buffer: ${updated}`);
  return updated;
}

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')); }
  catch { return { activationAt: new Date().toISOString(), processed: {}, nextAt: {}, buffer: {} }; }
}

function writeState(state) {
  const all = Object.entries(state.processed || {}).sort((a, b) => Date.parse(b[1].createdAt || 0) - Date.parse(a[1].createdAt || 0));
  // Never forget a RanaRojo delivery while its backlog remains eligible.
  const entries = [...all.filter(([,e])=>e.account==='main'||e.account==='f1'), ...all.filter(([,e])=>e.account==='sports').slice(0,600)];
  state.processed = Object.fromEntries(entries);
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

function ceilFiveMinutes(ms) {
  return Math.ceil(ms / SLOT_MS) * SLOT_MS;
}

function futureCount(state, account, now) {
  return Object.values(state.processed || {}).filter(x => x.account === account && Date.parse(x.dueAt || 0) > now + 60_000).length;
}

function nextDueAt(state, account, now) {
  state.nextAt ||= {};
  const earliest = ceilFiveMinutes(now + 60_000);
  const remembered = Date.parse(state.nextAt[account] || 0);
  const due = Math.max(earliest, Number.isFinite(remembered) ? remembered : 0);
  state.nextAt[account] = new Date(due + SLOT_MS).toISOString();
  return new Date(due).toISOString();
}


function localParts(ms) {
 const f = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const x=Object.fromEntries(f.formatToParts(new Date(ms)).map(y=>[y.type,y.value]));
 return { day:x.year+'-'+x.month+'-'+x.day, hour:+x.hour, minute:+x.minute };
}
function score(item) {
 const s=normalize(item.title+' '+item.summary);
 let n=priority(item);
 if(item.featured)n+=10;
 if(/\b(murio|fallecio|fallecimiento|muerte)\b/.test(s))n+=50;
 if(/\b(boca|river|racing|independiente|san lorenzo|seleccion argentina)\b/.test(s) && /\b(gano|perdio|cayo|goleo|empato|elimino|clasifico)\b/.test(s))n+=20;
 if(/\b(oficial|confirm|campeon|titulo|final|gol|sancion|renuncia|lesion|abandono|pole|record|messi|colapinto)\b/.test(s))n+=4;
 if(/\b(viral|insolito|bloop|polemica)\b/.test(s))n+=2;
 return n;
}
function isBreakingNews(item) {
  // Prioritize confirmed deaths, major results and eliminations without flagging every preview.
  const title = normalize(item.title);
  return /\b(renuncio|renuncia|destituido|destitucion|asumira|oficial|confirmado|confirmada)\b/.test(title)
    || /\b(murio|fallecio|fallecimiento|muerte|murieron)\b/.test(title)
    || /\b(gano|perdio|cayo|goleo|empato|elimino|clasifico|consagro|campeon|campeona)\b/.test(title)
    || /\b(derrota|victoria|titulo|eliminacion)\b/.test(title) && /\b(confirmada|sufrio|historica|final|boca|river|racing|independiente|argentina)\b/.test(title);
}

function canShareNow(state, account, now, policy) {
  const posts = Object.values(state.processed || {}).filter(x => x.account === account && x.bufferPostId);
  const gapMs = policy.minGapMinutes * 60000;
  if (posts.some(x => Math.abs(Date.parse(x.dueAt || 0) - now) < gapMs)) return false;
  const sentWithinHour = posts.filter(x => {
    const at = Date.parse(x.dueAt || 0);
    return at <= now && at > now - 3600000;
  }).length;
  return sentWithinHour < policy.hourlyMax;
}

function targets(config,now) {
 const result={};
 for(const [account,policy] of Object.entries(config.accounts)){
  // RanaRojo/F1 can reserve the next 110 minutes when backlogged, while respecting hourly gaps and Buffer's free queue limit.
  const horizon=now+(policy.queueHorizonMinutes || (policy.backlogFrom ? 110 : 65))*60000;
  const existing=Object.values(config._state.processed||{})
    .filter(x=>x.account===account && x.bufferPostId && Number.isFinite(Date.parse(x.dueAt||'')))
    .map(x=>Date.parse(x.dueAt));
  const slots=[],gap=policy.minGapMinutes*60000;
  for(let at=ceilFiveMinutes(now+60000);at<horizon;at+=SLOT_MS){
   const hour=Math.floor(at/3600000);
   const inHour=existing.filter(t=>Math.floor(t/3600000)===hour).length
     +slots.filter(t=>Math.floor(t/3600000)===hour).length;
   if(inHour>=policy.hourlyMax)continue;
   if(existing.some(t=>Math.abs(t-at)<gap) || slots.some(t=>Math.abs(t-at)<gap))continue;
   slots.push(at);
  }
  result[account]=slots;
 }
 return result;
}
async function rescheduleBufferPost(apiKey,postId,dueAt){
 // Buffer validates the entire post on edit; carry over its current text without touching its media.
 const current=await bufferRequest(apiKey,'query GetPost{post(input:{id:'+gqlString(postId)+'}){id text status dueAt}}');
 const p=current?.post;
 if(!p?.text || p.status!=='scheduled')throw Error('La publicación no está programada o no tiene texto; no se modifica');
 const q='mutation EditPost { editPost(input:{id:'+gqlString(postId)+',text:'+gqlString(p.text)+',mode:customScheduled,dueAt:'+gqlString(dueAt)+'}){... on PostActionSuccess{post{id dueAt}} ... on MutationError{message}} }';
 const res=await bufferRequest(apiKey,q);
 if(!res?.editPost?.post?.id)throw Error(res?.editPost?.message||'Buffer no cambió la hora del tuit');
 return res.editPost.post;
}
// Reformat only still-scheduled Buffer posts; keep their IDs, media and due times.
// Previously sent tweets are intentionally never modified or duplicated.
async function reformatQueuedPosts(apiKey,state,news,now) {
 const pending=[];
 for(const item of news){
  const url=articleURL(item);
  if(!url)continue;
  const key=[url,previousArticleURL(item),legacyArticleURL(item)]
    .find(k=>state.processed[k]?.bufferPostId);
  if(!key)continue;
  const entry=state.processed[key];
  const desiredLink=portalArticleURL(item,entry.account,url);
  if(!desiredLink || entry.mode==='shareNow' || entry.formattedFor===desiredLink ||
      !Number.isFinite(Date.parse(entry.dueAt||'')) ||
      Date.parse(entry.dueAt)<=now+2*60000)continue;
  if(!['main','f1','sports'].includes(entry.account))continue;
  pending.push({entry,url:desiredLink,title:item.title,desired:postText(item,entry.account,url)});
 }
 let updated=0;
 for(const {entry,url,title,desired} of pending.slice(0,8)){
  try {
   const data=await bufferRequest(apiKey,'query GetPost{post(input:{id:'+gqlString(entry.bufferPostId)+'}){id text status dueAt}}');
   const current=data?.post;
   if(current?.status!=='scheduled' || !current?.text ||
       Date.parse(current?.dueAt||0)<=Date.now()+2*60000)continue;
   if(current.text!==desired){
    const q='mutation EditPost { editPost(input:{id:'+gqlString(entry.bufferPostId)+',text:'+gqlString(desired)+',mode:customScheduled,dueAt:'+gqlString(current.dueAt)+'}){... on PostActionSuccess{post{id dueAt}} ... on MutationError{message}} }';
    const result=await bufferRequest(apiKey,q);
    if(!result?.editPost?.post?.id)throw Error(result?.editPost?.message||'Buffer rechazó cambio de formato');
   }
   entry.formattedFor=url;
   entry.dueAt=current.dueAt;
   writeState(state);
   updated++;
   console.log('FORMATTED_QUEUED_X '+title+' => '+url);
  }catch(error){console.error('FORMAT_QUEUED_X_FAILED '+title+' '+error.message);}
 }
 if(updated)console.log('Reformatted scheduled X posts: '+updated);
}

async function promoteQueuedBreaking(apiKey,state,cfg,now){
 const entries=Object.entries(state.processed||{})
  .filter(([url,e])=>e.account==='sports' && e.mode==='customScheduled'
    && e.bufferPostId && Date.parse(e.dueAt||0)>now+45*60000
    && /\b(murio|fallecio|fallecimiento|muerte)\b/.test(normalize(e.title||'')))
  .sort((a,b)=>Date.parse(b[1].createdAt||0)-Date.parse(a[1].createdAt||0));
 for(const [url,entry] of entries.slice(0,1)){
  const test={...state,processed:{...state.processed}};
  delete test.processed[url];
  const due=targets({...cfg,_state:test},now).sports?.[0];
  if(!due || due>=Date.parse(entry.dueAt)-15*60000)continue;
  try{
   const post=await rescheduleBufferPost(apiKey,entry.bufferPostId,new Date(due).toISOString());
   entry.dueAt=post.dueAt||new Date(due).toISOString();
   entry.priorityRescheduledAt=new Date().toISOString();
   writeState(state);
   console.log('PRIORITY_MOVED sports '+entry.title+' => '+entry.dueAt);
  }catch(e){console.error('PRIORITY_MOVE_FAILED '+entry.title+' '+e.message);}
 }
}
// Close avoidable gaps in the existing Sports queue after an approved interval change.
async function compactSportsQueue(apiKey,state,cfg,now,errors){
 const policy=cfg.accounts.sports;
 if(!policy.backlogFrom || policy.minGapMinutes!==15 || errors.has('sports') || Date.parse(state.lockedUntil?.sports||0)>now)return;
 const pending=Object.entries(state.processed||{}).filter(([url,e])=>e.account==='sports' && e.mode==='customScheduled' && e.bufferPostId && !e.sentAt && Date.parse(e.dueAt||0)>now+5*60000).sort((a,b)=>Date.parse(a[1].dueAt)-Date.parse(b[1].dueAt));
 for(const [url,entry] of pending.slice(0,9)){
  const before=Date.parse(entry.dueAt);
  const test={...state,processed:{...state.processed}};
  delete test.processed[url];
  const slot=targets({...cfg,_state:test},Date.now()+4*60000).sports?.[0];
  if(!slot || slot>=before-5*60000)continue;
  if(policy.dailyMax!=null && sameDayPublishedCount(test,'sports',localParts(slot).day)>=policy.dailyMax)continue;
  try{
   const post=await rescheduleBufferPost(apiKey,entry.bufferPostId,new Date(slot).toISOString());
   entry.dueAt=post.dueAt||new Date(slot).toISOString();
   writeState(state);
   console.log('SPORTS_QUEUE_COMPACTED '+entry.title+' => '+entry.dueAt);
  }catch(e){
   console.error('HALT sports compact '+e.message);
   errors.add('sports');
   state.lockedUntil||={};state.lockedUntil.sports=new Date(Date.now()+12*3600000).toISOString();writeState(state);
   break;
  }
 }
}
function sameDayPublishedCount(state,account,day) {
 return Object.values(state.processed||{}).filter(e=>e.account===account && localParts(Date.parse(e.dueAt||e.createdAt||0)).day===day && e.bufferPostId).length;
}
async function recentBufferErrors(apiKey,state,activation){
 const org=state.buffer.organizationId;
 const result=new Set();
 // A failed Buffer post must never permanently disable X distribution.
 // Honor recent posting failures for six hours, then automatically retry once.
 const now=Date.now();
 const since=Math.max(activation,now-6*3600000);
 for(const [account,field] of [['main','mainChannelId'],['f1','f1ChannelId'],['sports','sportsChannelId']]){
  const ch=state.buffer[field];if(!ch)continue;
  try {
   const query='query ErrorCheck {posts(first:100,input:{organizationId:'+gqlString(org)+',filter:{status:[error],channelIds:['+gqlString(ch)+']},sort:[{field:dueAt,direction:desc}]}){edges{node{id status dueAt}}}}';
   const x=await bufferRequest(apiKey,query);
   const recent=(x?.posts?.edges||[]).filter(e=>{
     const due=Date.parse(e?.node?.dueAt||0);
     return Number.isFinite(due) && due>=since && due<=now+3600000;
   });
   if(recent.length){
     result.add(account);
     console.warn('BUFFER_RECENT_ERROR_COOLDOWN '+account+' count='+recent.length+' until='+new Date(since+12*3600000).toISOString());
   }
  }catch(e){throw Error('No pude comprobar errores de Buffer para '+account+': '+e.message);}
 }
 return result;
}

async function main() {
 const cfg=JSON.parse(fs.readFileSync(CONFIG_PATH,'utf8'));
 if(cfg.enabled!==true || cfg.dryRun!==false){
  console.log('X PAUSADO. Este distribuidor no envía publicaciones.'); return;
 }
 const key=process.env.BUFFER_API_KEY;
 if(!key)throw Error('Falta BUFFER_API_KEY');
 if(!cfg.activationAt || !Number.isFinite(Date.parse(cfg.activationAt)))throw Error('activationAt inválido; prohibido rescatar noticias históricas');
 const state=readState();
 state.processed||={};state.buffer||={};
 const now=Date.now(),activation=Date.parse(cfg.activationAt);
 const news=readNews(fs.readFileSync(NEWS_PATH,'utf8'));
 await discoverChannels(key,state);
 await refreshPublishedLinks(key,state);
 writeState(state);
 await reformatQueuedPosts(key,state,news,now);
 await promoteQueuedBreaking(key,state,cfg,now);
 // Verify exact handles before any write. DiscoverChannels must always refresh on start.
 const ids={main:state.buffer.mainChannelId,f1:state.buffer.f1ChannelId,sports:state.buffer.sportsChannelId};
 if(Object.values(ids).some(x=>!x) || new Set(Object.values(ids)).size!==3)throw Error('Buffer no confirmó tres canales X diferentes');
 // Preserve all prior links and deduplication state.
 const candidates=[];
 for(const item of news){
  const account=accountFor(item);
  const maxAge=Math.min(cfg.selection.maxAgeHours,6)*3600000;
  const full=Boolean(cfg.accounts[account]?.backlogFrom);
  const start=full ? Date.parse(cfg.accounts[account].backlogFrom) : activation;
  if(item.date<start || item.date>now || (!full && now-item.date>maxAge))continue;
  const accountActivation=Date.parse(cfg.accounts[account]?.activationAt || cfg.activationAt);
  if(!Number.isFinite(accountActivation) || now < accountActivation || item.date < accountActivation)continue;
  const url=articleURL(item),legacy=legacyArticleURL(item),previous=previousArticleURL(item);
   if (!url || !portalArticleURL(item,account,url)) { console.log('WAITING_PRETTY_ARTICLE_URL '+account+' '+item.title); continue; }
   const keys=[url,legacy,previous,url.replace(SITE_BASE,account==='f1'?'https://f1.ranasports.com.ar/':'https://rojo.ranasports.com.ar/')];
   if(keys.some(k=>state.processed[k]?.account===account))continue;
   if((account==='sports' || !full) && keys.some(k=>state.processed[k]))continue;
  const stateKey=state.processed[url] && state.processed[url].account!==account ? keys[3] : url;
  candidates.push({item,url,stateKey,account,score:score(item)});
 }
 // A fresh high-impact event outranks old backlog, including in F1 and Independiente.
 const freshPriority=x=>now-x.item.date<=90*60000 && (x.item.featured||isBreakingNews(x.item)) ? 1 : 0;
 candidates.sort((a,b)=>a.account!=='sports' && b.account!=='sports' ? a.item.date-b.item.date : a.account!=='sports' ? -1 : b.account!=='sports' ? 1 : freshPriority(b)-freshPriority(a) || (cfg.accounts.sports.backlogFrom ? a.item.date-b.item.date : b.item.date-a.item.date) || b.score-a.score);
 const errors=await recentBufferErrors(key,state,activation);
 state.lockedUntil ||= {};
 await compactSportsQueue(key,state,cfg,now,errors);
 const scheduled={main:0,f1:0,sports:0};
 const failed=new Set();
 for (const x of candidates) {
  const account=x.account,pol=cfg.accounts[account];
  // Respect the existing shareNow policy (including the existing sports exception).
  const sendNow=(pol.publishImmediately===true || (cfg.safety.shareNow===true||account==='sports') && isBreakingNews(x.item)) && canShareNow(state,account,now,pol);
  // Recompute after every accepted Buffer post: a shareNow must consume its gap too.
  const slot=sendNow ? now : targets({...cfg,_state:state},now)[account]?.[0];
  if(!slot || failed.has(account) || errors.has(account) || Date.parse(state.lockedUntil[account]||0)>now)continue;
  if(!pol.backlogFrom && slot-x.item.date>Math.min(cfg.selection.maxAgeHours,6)*3600000)continue;
  // Catch changed article routes for the same recent headline without another API call.
  const repeated=Object.values(state.processed).some(e=>e.account===account && e.bufferPostId && normalize(e.title||'')===normalize(x.item.title) && Math.abs(Date.parse(e.articleDate||e.createdAt||'')-x.item.date)<=24*3600000);
  if(repeated){console.log('SKIP_DUPLICATE_RECENT_HEADLINE '+account+' '+x.item.title);continue;}
  const day=localParts(slot).day;
  if(pol.dailyMax!=null && sameDayPublishedCount(state,account,day)>=pol.dailyMax)continue;
  if(!sendNow && futureCount(state,account,now)>=(pol.maxFutureQueued || (account==='sports' ? 3 : MAX_FUTURE_PER_CHANNEL)))continue;
  let image=await validateImage(x.item.image);
  const imgPath = (()=>{try{return decodeURIComponent(new URL(image).pathname).toLowerCase()}catch{return ''}})();
  const genericImage = /(?:^|[\/_.-])(logo|avatar|placeholder|default|icono|favicon|escudo)(?:[\/_.-]|$)/i.test(imgPath);
  if (!image || genericImage) {
   if(!pol.backlogFrom){console.log('SKIP_NO_VALID_ARTICLE_PHOTO '+account+' '+x.item.title);continue;}
   // A verified article link can generate its own preview; don't drop a news post for absent media.
   console.warn('LINK_PREVIEW_ONLY '+account+' '+x.item.title); image='';
  }
  try{
   const post=await createBufferPost(key,ids[account],postText(x.item,account,x.url),image,new Date(slot).toISOString(),sendNow);
   state.processed[x.stateKey]={account,formattedFor:portalArticleURL(x.item,account,x.url),title:x.item.title,articleDate:new Date(x.item.date).toISOString(),dueAt:post.dueAt||new Date(slot).toISOString(),mode:sendNow?'shareNow':'customScheduled',bufferPostId:post.id,createdAt:new Date().toISOString()};
   console.log((sendNow?'SHARE_NOW ':'QUEUED ')+account+' '+x.item.title);
   scheduled[account]++;writeState(state);
  }catch(err){ console.error('HALT '+account+' '+err.message);failed.add(account);state.lockedUntil[account]=new Date(now+(pol.backlogFrom && !/rate.?limit|429|quota|daily limit/i.test(err.message)?15*60000:12*3600000)).toISOString();writeState(state); }
 }
 const fullPending=candidates.filter(x=>cfg.accounts[x.account]?.backlogFrom && !state.processed[x.stateKey]?.bufferPostId);
 console.log(JSON.stringify({scheduled,failed:[...failed],previousBufferErrors:[...errors],candidates:candidates.length,fullPending:fullPending.map(x=>({account:x.account,title:x.item.title,ageHours:+((now-x.item.date)/3600000).toFixed(2)})),channels:ids}));
 if(failed.size)process.exitCode=1;
}

/* One-time editorial request from the owner, 24/12/2026 12:22 ART.
 * Publish the updated Álvarez presentation, then repeat the updated aguinaldo note.
 * Do not change automatic distribution or bypass rate limits.
 */
async function manualEditorial() {
 const request='editorial-20261224-122229',now=Date.now(),state=readState(),cfg=JSON.parse(fs.readFileSync(CONFIG_PATH,'utf8'));
 state.processed||={};state.buffer||={};
 if(cfg.enabled!==true||cfg.dryRun!==false)throw Error('Distribución pausada');
 const apiKey=process.env.BUFFER_API_KEY;if(!apiKey)throw Error('Falta BUFFER_API_KEY');
 if(now>Date.parse('2026-12-24T15:40:00Z'))throw Error('Venció el pedido editorial puntual');
 const pol=cfg.accounts.main,account='main';
 const news=readNews(fs.readFileSync(NEWS_PATH,'utf8'));
 const specs=[
  ['alvarez','GUSTAVO ÁLVAREZ FIRMÓ Y FUE PRESENTADO COMO NUEVO DT DE INDEPENDIENTE','https://rojo.ranasports.com.ar/futbol/la-presentacion-de-gustavo-alvarez-en-independiente-esta-prevista-para-las-11-30/'],
  ['aguinaldo','INDEPENDIENTE PAGÓ EL AGUINALDO A SUS EMPLEADOS','https://rojo.ranasports.com.ar/futbol/independiente-habria-pagado-el-aguinaldo-a-sus-empleados/']
 ];
 const items=specs.map(([tag,title,link])=>{
   const item=news.find(n=>n.title===title&&n.category==='independiente');if(!item)throw Error('Falta noticia: '+title);
   const url=articleURL(item);if(portalArticleURL(item,account,url)!==link)throw Error('URL pública inesperada '+title);
   return {tag,item,url,link,text:postText(item,account,url),slotKey:'manual:'+request+':'+tag};
 });
 await discoverChannels(apiKey,state); const channelId=state.buffer.mainChannelId;
 if(!channelId)throw Error('No se verificó la cuenta @RanaMatiusTV en Buffer');
 const errors=await recentBufferErrors(apiKey,state,Date.parse(cfg.activationAt));if(errors.has(account)||Date.parse(state.lockedUntil?.main||0)>now)throw Error('RanaRojo en espera por límite/error reciente; no se publica para proteger la cuenta.');
 const query='query CheckAccount {posts(first:100,input:{organizationId:'+gqlString(state.buffer.organizationId)+',filter:{status:[sent,scheduled],channelIds:['+gqlString(channelId)+']},sort:[{field:dueAt,direction:desc}]}){edges{node{id text status dueAt sentAt externalLink}}}}';
 const latest=(await bufferRequest(apiKey,query))?.posts?.edges?.map(e=>e.node)||[];
 const merged={processed:{...state.processed}};
 for(const p of latest){if(!Object.values(merged.processed).some(e=>e.bufferPostId===p.id)) merged.processed['actual:'+p.id]={account,dueAt:p.sentAt||p.dueAt,bufferPostId:p.id};}
 const times=Object.values(merged.processed).filter(e=>e.account===account&&e.bufferPostId).map(e=>Date.parse(e.dueAt)).filter(Number.isFinite);
 const gap=pol.minGapMinutes*60000;
 function allowed(at,prior=[]) {
   const all=[...times,...prior];
   if(all.some(t=>Math.abs(t-at)<gap))return false;
   if(all.filter(t=>t>at-3600000&&t<=at).length>=pol.hourlyMax)return false;
   if(all.filter(t=>t>at&&t<at+3600000).length>=pol.hourlyMax)return false;
   return true;
 }
 // Preserve a published first post, and recover accepted posts on an uncertain rerun.
 for (const x of items) {
   if(state.processed[x.slotKey]?.bufferPostId)continue;
   const same=latest.find(p=>p.text===x.text&&(Date.parse(p.sentAt||p.dueAt)>Date.parse('2026-12-24T15:22:00Z')));
   if(same){state.processed[x.slotKey]={account,title:x.item.title,articleDate:new Date(x.item.date).toISOString(),formattedFor:x.link,dueAt:same.dueAt||same.sentAt,mode:same.status==='sent'?'shareNow':'customScheduled',bufferPostId:same.id,externalLink:same.externalLink||undefined,sentAt:same.sentAt||undefined,createdAt:new Date().toISOString()};}
 }
 writeState(state);
 let first=state.processed[items[0].slotKey];
 if(!first){
   const at=Date.now();let slot=at,sendNow=true;
   if(!allowed(at)||!allowed(at+10*60000,[at])){
      sendNow=false;slot=0;
      for(let cand=ceilFiveMinutes(at+60000);cand<at+30*60000;cand+=SLOT_MS){if(allowed(cand)&&allowed(cand+10*60000,[cand])){slot=cand;break;}}
      if(!slot)throw Error('No hay dos lugares separados por 10 minutos dentro de los límites de la cuenta');
   }
   const x=items[0], image=await validateImage(x.item.image);
   const post=await createBufferPost(apiKey,channelId,x.text,image,new Date(slot).toISOString(),sendNow);
   first=state.processed[x.slotKey]={account,formattedFor:x.link,title:x.item.title,articleDate:new Date(x.item.date).toISOString(),dueAt:post.dueAt||new Date(slot).toISOString(),mode:sendNow?'shareNow':'customScheduled',bufferPostId:post.id,createdAt:new Date().toISOString()};
   writeState(state);console.log('EDITORIAL_FIRST_ACCEPTED '+JSON.stringify(first));
   if(sendNow){
     for(let attempt=0;attempt<5;attempt++){
       await new Promise(r=>setTimeout(r,2000));
       try {const p=(await bufferRequest(apiKey,'query VerifyFirst{post(input:{id:'+gqlString(post.id)+'}){id status dueAt sentAt externalLink}}'))?.post;
       if(p?.status==='error')throw Error('Buffer informó error en la primera publicación');
       if(p?.sentAt&&p?.externalLink){first.sentAt=p.sentAt;first.externalLink=p.externalLink;writeState(state);break;}}catch(e){if(String(e.message).includes('Buffer informó error'))throw e;}
     }
   }
 }
 if(!state.processed[items[1].slotKey]){
   const x=items[1],firstAt=Date.parse(first.sentAt||first.dueAt||first.createdAt);let at=firstAt+10*60000;
   if(at<Date.now()+30000)at=Date.now()+60000;
   if(!allowed(at,[firstAt])) throw Error('No hay margen seguro para el aguinaldo diez minutos después.');
   if(futureCount(merged,account,Date.now())>=pol.maxFutureQueued)throw Error('Cola de Buffer llena; no superar límite');
   const image=await validateImage(x.item.image);
   const post=await createBufferPost(apiKey,channelId,x.text,image,new Date(at).toISOString(),false);
   state.processed[x.slotKey]={account,formattedFor:x.link,title:x.item.title,articleDate:new Date(x.item.date).toISOString(),dueAt:post.dueAt||new Date(at).toISOString(),mode:'customScheduled',bufferPostId:post.id,createdAt:new Date().toISOString()};
   writeState(state);console.log('EDITORIAL_SECOND_ACCEPTED '+JSON.stringify(state.processed[x.slotKey]));
 }
 await refreshPublishedLinks(apiKey,state);writeState(state);
 console.log('EDITORIAL_RESULT '+JSON.stringify(items.map(x=>state.processed[x.slotKey])));
}
manualEditorial().catch(e=>{console.error(e.message);process.exitCode=1});
