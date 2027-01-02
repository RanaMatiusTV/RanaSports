let cards = [...document.querySelectorAll('#newsGrid .news-card')];
let tabs = [...document.querySelectorAll('.tab')];
const search = document.querySelector('#searchInput');
const empty = document.querySelector('#emptyState');
const sections = {ultimas:'Últimas noticias', independiente:'RanaRojo', futbol:'Fútbol', f1:'F1', seleccion:'Selección Argentina masculina', 'seleccion-mayor':'Selección Argentina masculina — Mayor', 'seleccion-femenina':'Selección Argentina femenina', 'suramericanos-2026':'Juegos Suramericanos 2026', otros:'Más deportes', agenda:'Agenda'};
let active = 'todas';
const rrSections=[['','Todas'],['primera','Primera'],['mercado','Mercado de pases'],['inferiores','Inferiores'],['reserva','Reserva'],['copas','Copas'],['partidos','Partidos'],['plantel','Plantel y entrenamientos'],['institucional','Institucional'],['socios','Socios e hinchas'],['historia','Historia'],['notas','Notas y entrevistas'],['femenino','Fútbol femenino'],['futsal','Futsal'],['senior','Senior'],['deportes','Deportes del club']];
const isRR=()=>active==='independiente'||active.startsWith('independiente:');
const rrElectionBanner=document.querySelector('#especial-elecciones-independiente');
const rrElectionHome=document.createComment('Ubicación original del informe electoral');
if(rrElectionBanner)rrElectionBanner.before(rrElectionHome);
function placeRanaRojoElectionBanner(feed){
 if(!rrElectionBanner)return;
 const target=feed.querySelector('.main-feed');
 if(isRR()&&target){
  if(rrElectionBanner.parentElement!==target)target.prepend(rrElectionBanner);
  rrElectionBanner.style.width='100%';
  rrElectionBanner.style.maxWidth='none';
  rrElectionBanner.style.paddingInline='0';
 }else{
  if(rrElectionHome.parentNode&&rrElectionHome.nextSibling!==rrElectionBanner)rrElectionHome.after(rrElectionBanner);
  rrElectionBanner.style.removeProperty('width');
  rrElectionBanner.style.removeProperty('max-width');
  rrElectionBanner.style.removeProperty('padding-inline');
 }
}
function renderRanaRojoMenu(){
 const feed=document.querySelector('#ultimas');if(!feed)return;
 let menu=document.querySelector('#rrTopics');
 if(!menu){menu=document.createElement('nav');menu.id='rrTopics';menu.className='rr-topics';menu.setAttribute('aria-label','Secciones de RanaRojo');menu.hidden=true;
 const title=document.createElement('p');title.className='rr-intro';title.textContent='Toda la actualidad del Club Atlético Independiente. Elegí qué querés leer.';
 const links=document.createElement('div');links.className='rr-topic-links';
 for(const [slug,label] of rrSections){const a=document.createElement('a');a.href='#independiente'+(slug?':'+slug:'');a.textContent=label;a.dataset.rrTopic=slug;links.append(a);}
 menu.append(title,links);feed.querySelector('.section-heading')?.after(menu);}
 menu.hidden=!isRR();
 feed.classList.toggle('rana-rojo-view',isRR());
 document.documentElement.classList.toggle('rana-rojo-theme',isRR());
 placeRanaRojoElectionBanner(feed);
 const topic=isRR()?active.split(':')[1]||'':'';
 for(const a of menu.querySelectorAll('a')){const selected=a.dataset.rrTopic===topic;a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
}

let liveModule=document.querySelector('#en-vivo');
if(!liveModule){liveModule=document.createElement('section');liveModule.id='en-vivo';liveModule.className='dashboard-module live-module';}
const standingsModule=document.querySelector('#posiciones');
const moreTitle=document.querySelector('#moreNewsTitle');
// Keep connected cards in place. Moving every card on every update interrupts
// scroll anchoring and can restart image decoding on mobile browsers.
function arrangeChildren(parent,nodes){
 let cursor=parent.firstElementChild;
 for(const node of nodes){
  if(node===cursor){cursor=cursor.nextElementSibling;continue;}
  parent.insertBefore(node,cursor);
 }
}
let lastLayout=null;
function buildLatestColumns(latestCards){
 if(!newsGrid||!matchMedia('(min-width:1050px)').matches)return null;
 let wrapper=newsGrid.querySelector(':scope > .latest-columns');
 if(!wrapper){
  wrapper=document.createElement('div');wrapper.className='latest-columns';
  for(let i=0;i<3;i++){const column=document.createElement('div');column.className='latest-column';wrapper.append(column);}
 }
 const columns=[...wrapper.children];
 columns.forEach((column,i)=>arrangeChildren(column,latestCards.filter((_,j)=>j%3===i)));
 return wrapper;
}
// Sports is a general-interest portal. Rank all three highlighted cards by
// national/sporting importance, not by the latest publication or club volume.
// Keep the independent local newsrooms and specialized views unchanged.
function sportsHighlightScore(card,now=Date.now()){
 const title=(card.querySelector('h3')?.textContent||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const age=(now-publishedAt(card))/3600000;
 if(!Number.isFinite(age)||age<0||age>24)return -Infinity;
 // Fecha de la novedad y relevancia real; la ventana móvil no es un permiso para fijar historias.
 const fresh=180-7.5*age;
 const editorial=card.dataset.featured==='1'?100:0;
 let score=fresh+editorial;
 const disappearance=/\b(desaparicion|desaparecid[oa]s?)\b/.test(title)||(/\bbuscan\b/.test(title)&&/\b(accidente|choque|naufragio)\b/.test(title));
 // Los homicidios confirmados también son hechos fatales: no dependen de que el título diga «murió» o «sin vida».
 const remembrance=/\b(aniversario (?:de|del)|a \d+ anos (?:de|del)|recordo (?:el |la )?(?:asesinato|muerte)|homenajeo a)\b/.test(title);
 const fatal=/\b(murio|murieron|fallecio|fallecieron|fallecimiento|sin vida|muerte de|hallad[oa] muert[oa]|encontrad[oa] muert[oa]|asesinaron|asesinad[oa]s?|asesinato de|mataron a)\b/.test(title)&&!remembrance&&!/\b(intento de asesinato|intento de homicidio|tentativa de homicidio|falsa noticia|desmintio (?:la |su )?muerte)\b/.test(title);
 const grave=fatal||/\b(cancer|grave accidente|conmocion cerebral|estado critico|internado de urgencia)\b/.test(title);
 const injuryCrash=/\b(accidente|choque|siniestro|naufragio)\b/.test(title)&&/\b(herid[oa]s?|imputad[oa]|hospitalizad[oa]s?|rescate)\b/.test(title);
 const serious=disappearance||grave||injuryCrash;
 const retrospective=/\b(efemeride|centenario|aniversario|a (?:\d+|cien|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) anos|recordo|conmemoro|evoco|recordamos|homenajeo|comparo)\b/.test(title);
 // Las efemérides y declaraciones retrospectivas se publican, pero no suman puntos por títulos de épocas pasadas.
 if(retrospective&&!serious)return fresh+Math.min(editorial,40)-430;
 if(fatal)score+=720;
 else if(disappearance)score+=650;
 else if(grave)score+=540;
 else if(injuryCrash)score+=360;
 const majorAward=/\b(olimpia de oro|balon de oro|the best|medalla de oro)\b/.test(title);
 const achievement=/\b(se consagro|se corono|campeon(?:a|es)?|bat(?:io|io el) (?:un |el )?record|clasifico|ascendio|medalla(?:s)?)\b/.test(title);
 const result=/\b(gano|conquisto|vencio|derroto|se impuso|triunfo|victoria|remonto|clasifico|elimino|empato)\b/.test(title);
 if(majorAward)score+=420;
 if(achievement)score+=260;
 if(result&&/\b(copa|supercopa|mundial|final|torneo|grand slam|dakar|olimpia)\b/.test(title))score+=220;
 else if(result)score+=100;
 if(/\b(debuto|debut|marco|asistio|golazo|doblete|triplete|sumo .{0,50} puntos|podio)\b/.test(title))score+=145;
 if(/\b(seleccion argentina|seleccion nacional|argentinas?|albiceleste|los pumas|las leonas)\b/.test(title))score+=100;
 if(/\b(messi|colapinto|cristiano ronaldo|dibu martinez|faustino oro|bolmaro|ginobili|julian alvarez)\b/.test(title))score+=80;
 if(/\b(libertadores|champions league|mundial|juegos olimpicos|clasico|supercopa|formula 1|premier league)\b/.test(title))score+=45;
 const routine=/\b(habria|podria|tendria|estaria|interes|mira|sonde(?:o|a|os)|buscar(?:ia|an)?|negociacion|mercado de pases|representante|contrato|renovacion|renovo|refuerzo(?:s)?|prestamo|pretemporada|amistoso(?:s)?|cuerpo tecnico|presentad[oa]|reunion|entrenamiento|reserva|inferiores|sede social|comision directiva|cogobierno|despedida|preventa)\b/.test(title);
 if(routine&&!majorAward&&!achievement&&!serious)score-=145;
 // Los títulos divisionales de NFL no compiten con hitos de interés masivo argentino.
 if(/\b(?:afc|nfc) (?:norte|sur|este|oeste)\b/.test(title)&&!/\bsuper bowl\b/.test(title))score-=350;
 const club=card.dataset.rrClub==='1'||Boolean(card.dataset.clubs);
 if(club&&!achievement&&!majorAward&&!serious&&!result&&!/\b(messi|seleccion argentina|mundial|libertadores|champions|debuto)\b/.test(title))score-=25;
 return score;
}
function sportsHighlightTopic(card){
 if(card.dataset.football==='1'||card.dataset.rrClub==='1')return 'futbol';
 return card.dataset.sport||card.dataset.sportgroup||card.dataset.category||'otros';
}
function pickSportsHighlights(visible,now=Date.now()){
 const normalized=card=>(card.querySelector('h3')?.textContent||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const pending=t=>/\b(desaparicion|desaparecid[oa]s?|buscan|busqueda)\b/.test(t);
 const resolved=t=>/\b(sin vida|murio|fallecio|encontrad[oa] muert[oa]|hallad[oa] muert[oa]|encontrad[oa] con vida|hallad[oa] con vida)\b/.test(t);
 const keywords=t=>new Set(t.split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!/^(arquero|jugador|futbolista|accidente|choque|naufragio|buscan|busqueda|desaparicion|desaparecido|encontraron|encontrado|hallaron|hallado|vida|tras|muerto|murio|fallecio|confirma|confirmaron|luego)$/.test(w)));
 const sameStory=(a,b)=>{const x=keywords(a),y=keywords(b);return [...x].filter(w=>y.has(w)).length>=2};
 const ranked=visible.map((card,index)=>({card,index,score:sportsHighlightScore(card,now),topic:sportsHighlightTopic(card),title:normalized(card)}))
  .filter(x=>Number.isFinite(x.score))
  // Una búsqueda ya resuelta sigue en Últimas Noticias, pero no compite con su desenlace en portada.
  .filter((x,_,all)=>!pending(x.title)||resolved(x.title)||!all.some(y=>y!==x&&publishedAt(y.card)>publishedAt(x.card)&&resolved(y.title)&&sameStory(x.title,y.title)))
  .sort((a,b)=>b.score-a.score||a.index-b.index);
 if(!ranked.length||ranked[0].score<0)return [];
 // Selección editorial expresa del 1/1: vence en la próxima corrida regular (18:45 ART).
 if(now<Date.parse('2027-01-01T21:45:00Z')){
  const priority=['fallecio arthur sales, delantero brasileno del mamelodi sundowns, a los 24 anos','mundiales, panamericanos y los pumas: las grandes citas del deporte argentino en 2027','el primer gol de 2027 llego en japon y el primero masculino en nueva zelanda'];
  const selected=priority.map(title=>ranked.find(x=>x.title.trim()===title)).filter(Boolean);
  if(selected.length===3)return selected.map(x=>x.card);
 }
 const chosen=[ranked[0]],used=new Set([ranked[0].topic]);
 // Diversidad solo entre noticias de actualidad e impacto comparables: jamás fuerza una noticia débil.
 while(chosen.length<3){
  const next=ranked.find(x=>!chosen.includes(x));
  if(!next)break;
  const comparable=ranked.find(x=>!chosen.includes(x)&&!used.has(x.topic)&&x.score>=Math.max(80,next.score-45));
  const item=comparable||next;
  if(item.score<0)break;
  chosen.push(item);used.add(item.topic);
 }
 return chosen.map(x=>x.card);
}

function layoutNews() {
 if(!newsGrid)return;
 const liveOnly=location.hash==='#en-vivo';
 if(liveOnly){
  const notice=document.querySelector('#featuredNotice');if(notice)notice.hidden=true;
  moreTitle.hidden=true;
  lastLayout=null;window.RS_HOME_ADS?.sync(false);arrangeChildren(newsGrid,[liveModule,...cards,moreTitle]);newsGrid.querySelector('.latest-columns')?.remove();
  return;
 }
 if(liveModule.isConnected)liveModule.remove();
 const seen=new Set();
 const visible=cards.filter(card=>{
  if(card.hidden)return false;const url=card.querySelector('h3 a')?.href;
  if(url&&seen.has(url)){card.hidden=true;return false;}if(url)seen.add(url);return true;
 }).sort((a,b)=>publishedAt(b)-publishedAt(a));
 // Tema editorial del 14/10: homenaje al Roña Castro. Otras noticias mantienen el orden cronológico.
 // Una noticia posterior marcada manualmente como Destacada=SI puede reemplazarlo.
 const editorialDay=new Intl.DateTimeFormat('en-US',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())==='10/14/2026';
 const rona=editorialDay?visible.find(card=>(card.querySelector('h3')?.textContent||'').includes('MURIÓ EL ROÑA CASTRO A LOS 59 AÑOS')):null;
 const replacement=rona?visible.find(card=>card!==rona&&card.dataset.featured==='1'&&publishedAt(card)>publishedAt(rona)):null;
 // Priorizar noticias recientes marcadas editorialmente Destacada=SI, sin fijarlas permanentemente.
 const recentFeatured=visible.find(card=>card.dataset.featured==='1' && publishedAt(card)>Date.now()-24*60*60*1000);
 const hasPhoto=card=>Boolean(card.querySelector('.news-image img'));
 const generalHome=active==='todas'&&!/^(rojo|f1)\./i.test(location.hostname);
 const generalHighlights=generalHome?pickSportsHighlights(visible):[];
 const lead=generalHome?(generalHighlights[0]||null):(recentFeatured||replacement||rona||visible.find(hasPhoto)||visible[0]);
 const featured=(active==='todas'||active==='independiente')&&!search?.value.trim()&&lead&&visible.length>=3?[lead]:[];
 newsGrid.classList.toggle('no-featured',featured.length===0);newsGrid.classList.toggle('single-featured',featured.length===1);
 const selected=new Set(featured);const latest=visible.filter(card=>!selected.has(card));
 const desktop=matchMedia('(min-width:1050px)').matches;
 const hidden=cards.filter(card=>card.hidden);
 const heroSide=featured.length===1?(generalHome?generalHighlights.slice(1,3):latest.slice(0,2)):[];
 const sideSet=new Set(heroSide);
 const feedLatest=latest.filter(card=>!sideSet.has(card));
 const layoutKey=[active,desktop,featured[0]||null,...heroSide,null,...feedLatest,null,...hidden];
 if(lastLayout&&lastLayout.length===layoutKey.length&&layoutKey.every((v,i)=>v===lastLayout[i]))return;
 lastLayout=layoutKey;
 cards.forEach(card=>{card.classList.remove('lead-story','secondary-story','more-story','hero-side-first','hero-side-second');card.dataset.section=selected.has(card)?'featured':'latest';});
 featured.forEach((card,index)=>{card.classList.add(index===0?'lead-story':'secondary-story');card.style.setProperty('--rank',index);const image=card.querySelector('img');if(image){image.loading=index===0?'eager':'lazy';image.fetchPriority=index===0?'high':'auto';}});
 latest.forEach((card,index)=>{card.classList.add('more-story');card.style.setProperty('--more-row',Math.floor(index/3)+(featured.length?5:3));card.style.setProperty('--more-col',index%3+1);card.style.setProperty('--mobile-row',Math.floor(index/2)+(featured.length?6:4));card.style.setProperty('--mobile-col',(index%2)*3+1);});
 const notice=document.querySelector('#featuredNotice');if(notice)notice.hidden=featured.length>0||active!=='todas'||Boolean(search?.value.trim());
 moreTitle.hidden=featured.length===0;moreTitle.textContent='ÚLTIMAS NOTICIAS';
 const modules=isRR()?[]:[standingsModule].filter(Boolean);
 heroSide.forEach((card,index)=>{card.classList.add(index===0?'hero-side-first':'hero-side-second');card.dataset.section='featured'});
 const latestColumns=desktop?buildLatestColumns(feedLatest):null;
 const homeAds=window.RS_HOME_ADS,homeAdNodes=homeAds?[homeAds.node]:[];
 if(latestColumns)arrangeChildren(newsGrid,[...featured,...heroSide,...homeAdNodes,moreTitle,latestColumns,...modules,...hidden]);
 else {arrangeChildren(newsGrid,[...featured,...heroSide,...homeAdNodes,moreTitle,...feedLatest,...modules,...hidden]);newsGrid.querySelector('.latest-columns')?.remove();}
 homeAds?.sync(featured.length===1&&heroSide.length===2&&(active==='todas'||active==='independiente')&&!search?.value.trim());
}
const publishedAt = card => Date.parse(card.querySelector('time')?.dateTime || '') || 0;
cards.sort((a, b) => publishedAt(b) - publishedAt(a));
const newsGrid = document.querySelector('#newsGrid');
const dateFormat = new Intl.DateTimeFormat('es-AR', {timeZone:'America/Argentina/Buenos_Aires', day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', hour12:false});
cards.forEach(card => {
 newsGrid.append(card);
 const time = card.querySelector('time');
 if (time && publishedAt(card)) time.textContent = dateFormat.format(new Date(time.dateTime)) + ' (ARG)';
});
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const momentTopics=document.querySelector('.category-tabs');
const momentTopicDefs=[
 ['Independiente','Independiente',/\bindependiente\b/],
 ['Boca','Boca',/\bboca\b/],
 ['River','River',/\briver\b/],
 ['Racing','Racing',/\bracing\b/],
 ['San Lorenzo','San Lorenzo',/\bsan lorenzo\b/],
 ['Huracán','Huracán',/\bhuracan\b/],
 ['Selección Argentina','Selección Argentina',/seleccion argentina|sub-19|albiceleste/],
 ['Messi','Messi',/\bmessi\b/],
 ['Colapinto','Colapinto',/\bcolapinto\b/],
 ['F1','F1',/formula 1|\bf1\b/],
 ['F2','F2',/formula 2|\bf2\b|varrone/],
 ['F3','F3',/formula 3|\bf3\b/],
 ['Juegos Suramericanos','Juegos Suramericanos',/juegos suramericanos|santa fe 2026/],
 ['Libertadores','Libertadores',/libertadores/],
 ['Sudamericana','Sudamericana',/sudamericana/],
 ['Tenis','Tenis',/\btenis\b|wta|atp/]
];
function refreshMomentTags(){
 if(!momentTopics)return;
 const now=Date.now(),maxAge=6*3600000,topics=new Map();
 const add=(label,query,score,time)=>{
  const key=normalize(label).trim();if(!key)return;
  const prev=topics.get(key)||{label,query,score:0,last:0};
  prev.score+=score;prev.last=Math.max(prev.last,time);topics.set(key,prev);
 };
 cards.forEach(card=>{
  const time=publishedAt(card);if(!time||time>now||now-time>maxAge)return;
  const ageHours=(now-time)/3600000;
  const recency=Math.max(.5,7-ageHours);
  const title=card.querySelector('h3')?.textContent||'';
  const excerpt=card.querySelector('.news-excerpt')?.textContent||'';
  const badge=(card.querySelector('.badge')?.textContent||'').trim();
  const text=normalize(title+' '+excerpt+' '+badge);
  for(const [label,query,pattern] of momentTopicDefs)if(pattern.test(text))add(label,query,recency*1.35,time);
  const generic=new Set(['futbol','futbol argentino','otros deportes','mas deportes','noticias','agenda']);
  if(badge&&!generic.has(normalize(badge).trim()))add(badge,badge,recency,time);
 });
 const chosen=[...topics.values()].sort((x,y)=>y.score-x.score||y.last-x.last).slice(0,10);
 const tagKey=JSON.stringify(chosen.map(topic=>[topic.label,topic.query]));
 if(momentTopics.dataset.rsTagKey===tagKey)return;
 momentTopics.dataset.rsTagKey=tagKey;
 momentTopics.replaceChildren();
 chosen.forEach(topic=>{
  const button=document.createElement('button');
  button.type='button';button.className='tab';button.dataset.topic=topic.query;button.textContent=topic.label;
  momentTopics.append(button);
 });
 tabs=[...momentTopics.querySelectorAll('.tab')];
 momentTopics.hidden=chosen.length===0;
}
function apply() {
 const agendaView=location.hash==='#agenda';
 const agenda=document.querySelector('#rsAgendaView');
 const feed=document.querySelector('#ultimas');
 if(agenda){
  agenda.hidden=!agendaView;
  if(feed)feed.hidden=agendaView;
  const frame=document.querySelector('#rsAgendaFrame');
  if(agendaView&&frame&&!frame.getAttribute('src'))frame.src=frame.dataset.src;
 }
 if(agendaView&&agenda){
  renderRanaRojoMenu();
  document.querySelectorAll('.desktop-nav a, .mobile-nav a, .drawer-nav a').forEach(link=>{const selected=link.getAttribute('href')==='#agenda';link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  return;
 }
 const liveView=location.hash==='#en-vivo';
 renderRanaRojoMenu();
 const q = normalize(search?.value.trim() || '');
 let count = 0;
 cards.forEach(card => {
  const matchesSpecial=active==='suramericanos-2026'&&card.dataset.suramericanos==='1';
  const tag=(csv,key)=>(','+(csv||'')+',').includes(','+key+',');
  let matchesSection=active==='todas'||matchesSpecial;
  if(active==='futbol')matchesSection=card.dataset.football==='1';
  else if(isRR()){const topic=active.split(':')[1];matchesSection=card.dataset.rrClub==='1'&&(!topic||tag(card.dataset.rrTopics,topic));}
  else if(active.startsWith('club:'))matchesSection=tag(card.dataset.clubs,active.slice(5));
  else if(active.startsWith('torneo:'))matchesSection=tag(card.dataset.tournaments,active.slice(7));
  else if(active==='seleccion'||active==='seleccion-mayor')matchesSection=card.dataset.selection==='mayor';
  else if(active==='seleccion-femenina')matchesSection=(card.dataset.selection||'').startsWith('femenina');
  else if(active.startsWith('seleccion-sub-'))matchesSection=card.dataset.selection==='sub-'+active.slice(14);
  else if(active.startsWith('deporte:'))matchesSection=card.dataset.sportgroup===active.slice(8);
  else if(!matchesSection&&active!=='suramericanos-2026')matchesSection=card.dataset.sport===active||(active==='otros'&&card.dataset.category==='otros')||(!card.dataset.sport&&card.dataset.category===active);
  const matches=!liveView&&matchesSection&&(!q||normalize((card.dataset.search || '') + ' ' + card.textContent).includes(q));
  card.hidden = !matches;
  if (matches) count++;
 });
 tabs.forEach(tab => { const selected = tab.dataset.topic ? normalize(search?.value.trim()||'')===normalize(tab.dataset.topic) : (tab.dataset.filter === active && !liveView); tab.classList.toggle('active', selected); tab.setAttribute('aria-pressed', String(selected)); });
 layoutNews();
 const key = liveView ? 'en-vivo' : active === 'todas' ? 'ultimas' : active;
 const heading = document.querySelector('#feedTitle');
 if (heading) heading.textContent = liveView?'EN VIVO':((active==='todas'||active==='independiente')&&!search?.value.trim()?(newsGrid.classList.contains('single-featured')?'DESTACADAS':'ÚLTIMAS NOTICIAS'):(active==='todas'&&!search?.value.trim()?'DESTACADAS':isRR()?'RanaRojo'+(active.includes(':')?' · '+(rrSections.find(([slug])=>slug===active.split(':')[1])?.[1]||'Todas'):''):sections[key] || (active.startsWith('club:')?'Club':active.startsWith('torneo:')?'Torneo':active.startsWith('seleccion-sub-')?'Selección Argentina '+active.slice(10).toUpperCase():sections.ultimas)));
 document.querySelectorAll('.desktop-nav a, .mobile-nav a, .drawer-nav a').forEach(link => {const selected = link.hash && decodeURIComponent(link.hash.slice(1)) === (isRR()?'independiente':key) || (key === 'ultimas' && link.getAttribute('href') === './');link.classList.toggle('active',selected); if(selected) link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
 const f1Channel = document.querySelector('#f1Channel');
 if (f1Channel) f1Channel.hidden = liveView || active !== 'f1';
 const presentations = document.querySelector('#presentations');
 if (presentations) presentations.hidden = liveView || active !== 'todas' || Boolean(q);
 if (empty) {
  if(liveView)empty.hidden=true;
  else{empty.hidden = count > 0; empty.textContent = q ? 'No encontramos noticias para esa búsqueda.' : (active === 'todas' ? 'Todavía no hay noticias deportivas publicadas. Próximamente sumaremos información verificada.' : 'Todavía no hay noticias publicadas en ' + (sections[key]||'esta sección') + '. Podés consultar la Agenda Deportiva.');}
 }
}
function applyHashFilter(scrollToSection=true) {
 if (!newsGrid) return;
 const key = decodeURIComponent(location.hash.slice(1)) || 'ultimas';
 if(key==='agenda'&&document.querySelector('#rsAgendaView')){active='todas';apply();if(scrollToSection)document.querySelector('#rsAgendaView').scrollIntoView({behavior:'instant'});return;}
 if(key==='en-vivo'){active='todas';apply();if(scrollToSection)liveModule?.scrollIntoView({behavior:'instant'});return;}
 if (!Object.hasOwn(sections, key)&&!key.startsWith('independiente:')&&!key.startsWith('club:')&&!key.startsWith('torneo:')&&!key.startsWith('seleccion-sub-')&&!key.startsWith('deporte:')) return;
 active = key === 'ultimas' ? 'todas' : key;
 apply();
 if (scrollToSection&&location.hash) document.querySelector(key==='agenda'?'#agendaModule':'#ultimas')?.scrollIntoView({behavior: 'instant'});
}
document.querySelector('.category-tabs')?.addEventListener('click',event=>{
 const topic=event.target.closest('[data-topic]');
 if(topic){
  const next=topic.dataset.topic||'';
  const same=normalize(search?.value.trim()||'')===normalize(next);
  active='todas';
  if(search)search.value=same?'':next;
  if(location.hash!=='#ultimas')history.replaceState(null,'',location.pathname+location.search+'#ultimas');
  apply();return;
 }
 const tab=event.target.closest('[data-filter]');if(!tab)return;
 const key=tab.dataset.filter==='todas'?'ultimas':tab.dataset.filter;
 if(decodeURIComponent(location.hash.slice(1))===key)applyHashFilter();else location.hash=encodeURIComponent(key);
});
document.addEventListener('ranasports:navigation-ready',()=>{tabs=[...document.querySelectorAll('.tab')];applyHashFilter(false);});
document.addEventListener('ranasports:categories',event=>{
 for(const [key,label] of event.detail){if(!['ultimas','en-vivo'].includes(key))sections[key]=label;const sport=window.RanaSportsSportCategory?.(key);if(sport)sections['deporte:'+sport.key]=sport.label;}
 tabs=[...document.querySelectorAll('.tab')];
 applyHashFilter(false);
});
document.addEventListener('ranasports:football-navigation',event=>{
 for(const [key,label] of event.detail.clubs||[])sections['club:'+key]=label;
 for(const [key,label] of event.detail.tournaments||[])sections['torneo:'+key]=label;
 for(const [key,label] of event.detail.youth||[])sections['seleccion-'+key]='Selección Argentina '+label;
 applyHashFilter(false);
});
document.addEventListener('ranasports:trends',apply);
search?.addEventListener('input', apply);
window.addEventListener('hashchange', applyHashFilter);
// Mobile browser toolbars change viewport height while scrolling, not layout width.
const desktopLayout=matchMedia('(min-width:1050px)');
desktopLayout.addEventListener('change',()=>{lastLayout=null;apply();});
applyHashFilter();
let newsUpdateFrame=0;
document.addEventListener('ranasports:news-updated', () => {
 if(newsUpdateFrame)return;
 newsUpdateFrame=requestAnimationFrame(()=>{
  newsUpdateFrame=0;
  const next=[...document.querySelectorAll('#newsGrid .news-card')];
  const oldSet=new Set(cards);
  if(next.length===cards.length&&next.every(card=>oldSet.has(card)))return;
  cards=next;refreshMomentTags();apply();
 });
});
setInterval(refreshMomentTags,60000);
let deferredPrompt = null;
const installButtons = [...document.querySelectorAll('#installBtn, #installBtn2')];
const dialog = document.querySelector('#installDialog');
const instructions = document.querySelector('#installInstructions');
const installPopup = document.querySelector('#installPopup');
const installStrip = document.querySelector('.install-strip');
const installSnoozeKey = 'rs-install-snooze-until-v1';
const installConfirmedKey = 'rs-install-confirmed-v1';
const isIOSInstall = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroidInstall = /android/i.test(navigator.userAgent);
const isMobileInstall = isIOSInstall || isAndroidInstall;
const isChromiumAndroid = isAndroidInstall && /chrome|edga|samsungbrowser|opr|opera|ucbrowser/i.test(navigator.userAgent);
const isRunningAsApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installCheckFinished = false;
let knownInstalled = false;
let installPopupTimer;
function installRead(key) {try{return localStorage.getItem(key)}catch{return null}}
function installWrite(key, value) {try{localStorage.setItem(key,value)}catch{}}
function installSnooze(days=7) {installWrite(installSnoozeKey,String(Date.now()+days*86400000))}
function hideInstallOffers() {
 installButtons.forEach(button=>button.hidden=true);
 if (installStrip) installStrip.hidden=true;
 if (installPopup?.open) installPopup.close();
 if (dialog?.open) dialog.close();
}
function markInstallCompleted() {
 knownInstalled=true;
 installWrite(installConfirmedKey,'1');
 hideInstallOffers();
}
async function checkExistingInstall() {
 if (isRunningAsApp() || installRead(installConfirmedKey)==='1') {markInstallCompleted();return true;}
 if (typeof navigator.getInstalledRelatedApps === 'function') {
  try {
   const apps = await navigator.getInstalledRelatedApps();
   if (apps.some(app => app.platform === 'webapp' && (app.url || app.id))) {
    markInstallCompleted();
    return true;
   }
  } catch {}
 }
 return false;
}
function canShowInstallPopup() {
 if (!installPopup || !isMobileInstall || knownInstalled || isRunningAsApp() || document.hidden) return false;
 if (installRead(installConfirmedKey)==='1' || Number(installRead(installSnoozeKey)||0)>Date.now()) return false;
 if (isChromiumAndroid && !deferredPrompt) return false;
 if ([...document.querySelectorAll('dialog')].some(item=>item!==installPopup && item.open)) return false;
 return true;
}
function scheduleInstallPopup() {
 if (!installCheckFinished || !canShowInstallPopup()) return;
 clearTimeout(installPopupTimer);
 installPopupTimer=setTimeout(()=>{
  if (!canShowInstallPopup() || installPopup.open) return;
  try {installPopup.showModal()} catch {}
 },600);
}
window.addEventListener('beforeinstallprompt', event => {
 event.preventDefault();
 deferredPrompt=event;
 if (!knownInstalled && !isRunningAsApp()) {
  const button=document.querySelector('#installBtn');
  if(button)button.hidden=false;
  scheduleInstallPopup();
 }
});
window.addEventListener('appinstalled', () => {deferredPrompt=null;markInstallCompleted()});
async function installAction() {
 if (knownInstalled || isRunningAsApp()) return;
 if (deferredPrompt) {
  const prompt=deferredPrompt;deferredPrompt=null;
  const button=document.querySelector('#installBtn');if(button)button.hidden=true;
  try {
   await prompt.prompt();
   const choice=await prompt.userChoice;
   if (choice?.outcome==='dismissed') installSnooze(7);
   else installSnooze(1);
  } catch {installSnooze(1)}
  return;
 }
 if (!dialog || !instructions) return;
 instructions.innerHTML = isIOSInstall ?
  '<p>En el navegador, tocá <b>Compartir</b>, elegí <b>Añadir a pantalla de inicio</b> y confirmá con <b>Añadir</b>.</p>' :
  '<p>En el menú de tu navegador, elegí <b>Instalar aplicación</b> o <b>Añadir a pantalla principal</b>.</p>';
 const confirmed=document.createElement('button');
 confirmed.type='button';confirmed.className='primary-btn';
 confirmed.textContent='Ya la instalé';
 confirmed.addEventListener('click',markInstallCompleted);
 instructions.append(confirmed);
 if (!dialog.open) dialog.showModal();
}
installButtons.forEach(button=>button.addEventListener('click',installAction));
dialog?.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
installPopup?.querySelector('#installPopupPrimary')?.addEventListener('click',()=>{
 installPopup.close();
 installAction();
});
function dismissInstallPopup() {installSnooze(7);if(installPopup?.open)installPopup.close()}
installPopup?.querySelector('#installPopupLater')?.addEventListener('click',dismissInstallPopup);
installPopup?.querySelector('#installPopupClose')?.addEventListener('click',dismissInstallPopup);
installPopup?.querySelector('#installPopupAlready')?.addEventListener('click',markInstallCompleted);
installPopup?.addEventListener('cancel',()=>installSnooze(7));
if (isRunningAsApp()) markInstallCompleted();
else {
 checkExistingInstall().then(()=>{
  installCheckFinished=true;
  scheduleInstallPopup();
 });
}
if ('serviceWorker' in navigator) {
 const script=document.querySelector('script[src$="assets/app.js"]');
 if(script) window.addEventListener('load',()=>navigator.serviceWorker.register(new URL('../sw.js',script.src)).catch(error=>console.warn('No se pudo activar el modo sin conexión.',error)));
}

if (document.body.dataset.category === 'f1' && !document.querySelector('[data-f1-channel]')) {
 const article = document.querySelector('.article-body');
 if (article) {
  const paragraph = document.createElement('p');
  paragraph.dataset.f1Channel = '';
  const link = document.createElement('a');
  link.className = 'ghost-btn';
  link.href = 'https://www.youtube.com/@RanaF1TV';
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = '🏎️ YouTube Rana F1';
  paragraph.append(link);
  article.prepend(paragraph);
 }
}

// Resultados en vivo: widget gratuito de Footballdata.io dentro de la pestaña EN VIVO.
if (liveModule) {
 liveModule.dataset.sourceStatus = 'footballdata-live';
 liveModule.style.cssText='grid-column:1/-1;width:100%;max-width:100%;margin:0;padding:0;background:transparent;border:0;box-shadow:none;';
 liveModule.innerHTML = `
  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;padding:12px 14px;border:1px solid #27303a;border-radius:10px;background:#10161d">
   <div><div style="font-size:11px;font-weight:900;letter-spacing:.08em;color:#ff123b">● EN DIRECTO</div><h2 id="liveTitle" style="margin:3px 0 0;font-size:clamp(1.15rem,2vw,1.5rem)">RESULTADOS EN VIVO</h2></div>
   <span style="font-size:10px;color:#9ca7b4;font-weight:800">FÚTBOL</span>
  </div>
  <div style="width:100%;overflow:hidden;border:1px solid #27303a;border-radius:12px;background:#0b1016">
   <iframe
    id="rs-footballdata-live"
    src="https://footballdata.io/widget/live-scores?theme=dark&accent=ff123b"
    title="Resultados de fútbol en vivo"
    width="100%"
    height="900"
    loading="eager"
    referrerpolicy="strict-origin-when-cross-origin"
    style="display:block;width:100%;min-height:720px;border:0;background:#0b1016"></iframe>
  </div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 2px 0;font-size:10px;color:#8f9aa7">
   <span>Marcadores actualizados automáticamente por Footballdata.io.</span>
   <a href="https://footballdata.io/widgets/" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;font-weight:800">FUENTE ↗</a>
  </div>`;

 const liveFrame=liveModule.querySelector('#rs-footballdata-live');
 const syncLiveTheme=()=>{
  if(!liveFrame)return;
  const theme=document.documentElement.dataset.theme==='light'?'light':'dark';
  const next=`https://footballdata.io/widget/live-scores?theme=${theme}&accent=ff123b`;
  if(liveFrame.src!==next)liveFrame.src=next;
 };
 syncLiveTheme();
 new MutationObserver(syncLiveTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}


// Pie institucional unificado: estructura original de RanaSports, identidad de RanaSports.
(()=>{
 const old=document.querySelector('.site-footer');
 if(old){const tpl=document.createElement('template');tpl.innerHTML="<footer class=\"site-footer\"><div class=\"shell footer-grid\"><div><div class=\"brand footer-brand rana-brand-links\"><a class=\"rana-brand-home\" href=\"/\" aria-label=\"Volver al inicio\"></a><img class=\"brand-frog\" src=\"/assets/icon.svg?v=20261213-solid-icon-v1\" alt=\"\" width=\"64\" height=\"56\"><span class=\"brand-copy\"><b>Rana<span>Sports</span></b><span class=\"rana-byline-v3\" style=\"display:block!important;white-space:nowrap!important;font-family:Arial,Helvetica,sans-serif!important;font-weight:400!important;text-transform:none!important;letter-spacing:0!important;line-height:1.15!important;margin-top:2px!important\">Noticias cortitas y al pie. · <strong style=\"font-weight:700!important;color:inherit!important\">Por <a class=\"rana-author-link\" href=\"https://www.youtube.com/@RanaMatiusTV\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ver RanaGol en YouTube\" aria-label=\"Ver el canal RanaGol en YouTube\" style=\"color:inherit!important;font:inherit!important;font-weight:700!important;text-decoration:none\">@RanaMatiusTV</a></strong></span></span></div><p>Información deportiva breve, clara y verificada.</p></div><div><h4>Secciones</h4><a href=\"https://rojo.ranasports.com.ar/\">RanaRojo</a><a href=\"/#futbol\">Fútbol</a><a href=\"/#f1\">F1</a><a href=\"/#seleccion\">Selección</a></div><div><h4>Institucional</h4><a href=\"https://ranasports.com.ar/legal/acerca-de.html\">Acerca de</a><a href=\"https://ranasports.com.ar/prensa.html\">Prensa y Media Kit</a><a href=\"https://ranasports.com.ar/legal/politica-editorial.html\">Política editorial</a><a href=\"https://ranasports.com.ar/legal/contacto.html\">Contacto</a><a href=\"https://ranasports.com.ar/legal/privacidad.html\">Privacidad</a></div></div><div class=\"shell support-footer\">Si querés colaborar con el mantenimiento de RanaSports, podés hacerlo de forma voluntaria al alias <strong>ranita.mp</strong>.</div><div class=\"shell rights-notice\" style=\"margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;line-height:1.55;color:#aeb7c2\"><p style=\"margin:0 0 7px\"><strong style=\"color:#fff\">Aviso legal y revisión de contenido.</strong> RanaSports es un proyecto personal, informativo y no comercial dedicado a recopilar y organizar actualidad deportiva. Las imágenes, videos y otros contenidos de terceros pertenecen a sus respectivos titulares.</p><p style=\"margin:0\">Si sos titular de algún contenido publicado y querés solicitar su revisión, acreditá la titularidad y escribí a <a href=\"mailto:ranamatius@gmail.com?subject=Solicitud%20de%20revisi%C3%B3n%20de%20contenido%20-%20RanaSports\" style=\"color:#fff;font-weight:700\">ranamatius@gmail.com</a>. Cuando corresponda, el material será revisado o retirado.</p></div><div class=\"shell footer-bottom\">© 2026 RanaSports · Creado por @RanaMatiusTV</div></footer>";old.replaceWith(tpl.content);}
 for(const node of [...document.body.childNodes])if(node.nodeType===3&&node.textContent.trim()==="\\n")node.remove();
})();
