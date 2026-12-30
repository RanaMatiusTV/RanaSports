/* Recomendaciones automáticas para notas de RanaSports. */
(() => {
 const detail=document.querySelector('#newsDetail')||document.querySelector('#detail');
 if(!detail)return;
 const script=document.querySelector('script[src*="assets/recommended.js"]');
 const siteBase=new URL('../',script?.src||location.href);
 const portal=document.documentElement.classList.contains('rana-rojo-theme')?'rojo':document.documentElement.classList.contains('rana-f1-theme')?'f1':'sports';
 const CSV_URL=new URL('assets/news-live.csv',portal==='rojo'?'https://ranasports.com.ar/':siteBase).href;
 const normalize=value=>(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const STOP=new Set('a al algo ante bajo con contra como de del desde donde durante e el ella ellas ellos en entre era es esa ese eso esta este esto fue ha hay la las le les lo los mas me mi muy ni no o para pero por que se sin sobre su sus te tu un una unas uno unos y ya hoy ayer manana tras ante cada este esta estos estas ese esa esos esas aquel aquella aquellos aquellas ser son fue fueron sera partido partidos fecha juego equipo equipos futbol noticia noticias'.split(' '));

 function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false;text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
   else if(c===','&&!quoted){row.push(field);field='';}
   else if((c==='\n'||c==='\r')&&!quoted){row.push(field);rows.push(row);row=[];field='';if(c==='\r'&&text[i+1]==='\n')i++;}
   else field+=c;
  }
  if(field||row.length){row.push(field);rows.push(row);}return rows;
 }
 function timestamp(date,time){
  let m=(date||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);let d,mo,y;
  if(m){[,d,mo,y]=m;}else{m=(date||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;[,y,mo,d]=m;}
  const c=(time||'').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);if(!c)return null;
  const [h,mi,s]=[Number(c[1]),Number(c[2]),Number(c[3]||0)];
  return Date.UTC(Number(y),Number(mo)-1,Number(d),h+3,mi,s);
 }
 function safeURL(value){try{const u=new URL((value||'').trim(),location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
 function isXPost(url){try{const u=new URL(url);return /(^|\.)x\.com$|(^|\.)twitter\.com$/.test(u.hostname)&&/\/status\/\d+/.test(u.pathname);}catch{return false;}}
 function imageURL(value){
  const url=safeURL(value);if(!url)return '';
  if(!isXPost(url))return /(^|\.)instagram\.com$/.test(new URL(url).hostname)?'':url;
  try{const u=new URL(url),p=u.pathname.split('/').filter(Boolean),si=p.indexOf('status'),handle=p[0],id=p[si+1];return handle&&/^\d+$/.test(id||'')?`https://d.fxtwitter.com/${encodeURIComponent(handle)}/status/${id}/photo/1`:'';}catch{return '';}
 }
 const categoryAlias={'otros deportes':'otros','formula 1':'f1','formula uno':'f1','futbol argentino':'futbol','seleccion argentina':'seleccion','boca juniors':'boca','river plate':'river','racing club':'racing','velez sarsfield':'velez'};
 function articleId(item,category=item.category){
  const identity=JSON.stringify([category,item.date,item.title]);
  const bytes=new TextEncoder().encode(identity);
  return btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 }
 function articleURL(item){if(portal==='f1'&&item.route&&/^\/f1\/[a-z0-9-]+\/$/.test(item.route))return new URL(item.route,location.origin).href;const routes=window.RS_ARTICLE_ROUTES||{},categories=[item.category,...Object.keys(categoryAlias).filter(key=>categoryAlias[key]===item.category)];for(const category of categories){const path=routes[articleId(item,category)];if(path&&/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(path))return new URL(path.slice(1),siteBase).href;}const u=new URL('noticia.html',siteBase);u.searchParams.set('n',articleId(item));return u.href;}
 function words(value){return new Set(normalize(value).replace(/[^a-z0-9ñ]+/g,' ').split(/\s+/).filter(word=>word.length>=3&&!STOP.has(word)));}
 // Relaciones editoriales explícitas: mantienen íntegra la nota anterior.
 const UPDATES_URL='https://ranasports.com.ar/assets/article-updates.json';
 let updateLinks=[],lastRecommendationNews=null,updatesRequested=false;
 const validPath=p=>typeof p==='string'&&/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(p);
 function currentPath(){
  const canonical=document.querySelector('link[rel="canonical"]')?.href;
  for(const address of [canonical,location.href]){try{const p=new URL(address,location.href).pathname;if(validPath(p))return p;}catch{}}
  const item=window.RS_ARTICLE_DATA;if(item){try{const p=new URL(articleURL(item)).pathname;if(validPath(p))return p;}catch{}}
  return '';
 }
 function latestUpdate(){
  const path=currentPath();if(!path)return null;
  const seen=new Set([path]);let at=path,latest=null;
  for(let i=0;i<25;i++){
   const choices=updateLinks.filter(e=>e&&e.from===at&&validPath(e.to)&&Array.isArray(e.portals)&&e.portals.includes(portal)&&!seen.has(e.to)&&e.title&&Number.isFinite(Date.parse(e.date))&&Date.parse(e.date)<=Date.now()).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
   if(!choices.length)break;
   latest=choices[0];at=latest.to;seen.add(at);
  }
  return latest?{...latest,href:new URL(latest.to,location.origin).href}:null;
 }
 function renderUpdateButton(){
  const old=detail.querySelector('.article-update-box');const header=detail.querySelector('.article-header');
  const item=latestUpdate();if(!item||!header){old?.remove();return;}
  if(old?.dataset.target===item.href&&old.isConnected)return;
  old?.remove();addStyles();
  const box=document.createElement('aside');box.className='article-update-box';box.dataset.target=item.href;
  const link=document.createElement('a');link.href=item.href;link.className='article-update-link';link.setAttribute('aria-label','ACTUALIZACIÓN: '+item.title);
  const label=document.createElement('strong');label.textContent='ACTUALIZACIÓN →';
  const title=document.createElement('span');title.textContent=item.title;
  link.append(label,title);box.append(link);header.after(box);
 }
 function loadUpdates(){
  if(updatesRequested)return;updatesRequested=true;
  fetch(UPDATES_URL,{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>{if(d?.version===1&&Array.isArray(d.links))updateLinks=d.links;renderUpdateButton();if(lastRecommendationNews)render(lastRecommendationNews);}).catch(()=>{});
 }

 function overlap(a,b){let total=0;for(const word of a)if(b.has(word))total++;return total;}
 function readNews(text){
  const [head,...rows]=parseCSV(text);if(!head)return [];
  const keys=head.map(normalize),at=name=>keys.indexOf(normalize(name));
  return rows.flatMap(values=>{
   if(normalize(values[at('Publicar')])!=='si')return [];
   let category=normalize(values[at('Categoría')]);category=categoryAlias[category]||category;
   const date=timestamp(values[at('Fecha')],values[at('Hora')]),title=(values[at('Título')]||'').trim(),summary=(values[at('Resumen')]||'').trim();
   if(!category||date===null||!title||!summary||date>Date.now()||(portal==='rojo'&&category!=='independiente'))return [];
   return [{category,sport:(values[at('Categoría')]||category).trim(),date,title,summary,image:imageURL(values[at('URL imagen')])}];
  }).sort((a,b)=>b.date-a.date);
 }
 function score(current,candidate){
  const currentTitle=words(current.title),candidateTitle=words(candidate.title),currentAll=words(current.title+' '+current.summary),candidateAll=words(candidate.title+' '+candidate.summary);
  let points=0;
  if(candidate.category===current.category)points+=120;
  if(normalize(candidate.sport)===normalize(current.sport))points+=60;
  points+=overlap(currentTitle,candidateTitle)*28;
  points+=overlap(currentAll,candidateAll)*8;
  const ageDays=Math.max(0,(Date.now()-candidate.date)/86400000);points+=Math.max(0,18-Math.min(18,ageDays/2));
  return points;
 }
 function addStyles(){
  if(document.querySelector('#recommended-styles'))return;
  const style=document.createElement('style');style.id='recommended-styles';style.textContent=`
   .article-update-box{margin:10px 0 16px;min-width:0}.article-update-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line,#2a313a);border-left:4px solid var(--accent,var(--red,#5585bd));border-radius:8px;background:var(--panel,#10151c);color:var(--text,#fff);text-decoration:none;line-height:1.3}.article-update-link strong{font-size:11px;letter-spacing:.3px;white-space:nowrap}.article-update-link span{font-size:13px;font-weight:700;overflow-wrap:anywhere}.article-update-link:hover span{text-decoration:underline}.article-update-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}@media(max-width:480px){.article-update-link{align-items:flex-start;gap:6px;flex-direction:column}}
   .recommended-news{margin:34px 0 8px;padding-top:22px;border-top:1px solid var(--line,#2a313a)}
   .recommended-news h2{margin:0 0 16px;font-size:clamp(20px,3vw,27px);letter-spacing:-.3px}
   .recommended-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:stretch}
   .recommended-grid .recommended-card{box-sizing:border-box;min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--line,#2a313a);border-radius:10px;overflow:hidden;background:var(--panel,#10151c)}
   .recommended-grid .recommended-card>a{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 120px;min-width:0;color:inherit;text-decoration:none;height:100%;padding:0;margin:0}
   .recommended-visual{position:relative;display:block;min-width:0;min-height:0;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--panel2,#171d24)}
   .recommended-grid .recommended-image{position:absolute;inset:0;display:block;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;aspect-ratio:auto!important;object-fit:cover!important;object-position:center;margin:0!important;border-radius:0!important}
   .recommended-body{box-sizing:border-box;display:block;min-width:0;min-height:0;overflow:hidden;padding:12px 13px 14px}
   .recommended-sport{display:block;margin:0 0 7px;color:var(--muted,#9ba6b2);font:900 10px/1.2 Arial,Helvetica,system-ui,sans-serif;letter-spacing:.5px;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
   .recommended-title{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;overflow-wrap:anywhere;font:850 15px/1.22 Arial,Helvetica,system-ui,sans-serif;color:var(--text,#fff)}
   .recommended-card:hover .recommended-title{text-decoration:underline}
   .recommended-card>a:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
   @media(max-width:699px){.recommended-news{margin-top:28px}.recommended-grid{grid-template-columns:1fr;grid-auto-rows:112px}.recommended-grid .recommended-card>a{grid-template-columns:clamp(92px,29vw,124px) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.recommended-visual{height:100%;aspect-ratio:auto}.recommended-body{padding:11px 12px}.recommended-title{font-size:14px}}
  `;document.head.append(style);
 }
 function render(news){
  const requested=new URL(location.href).searchParams.get('n')||window.RS_ARTICLE_ID;
  const current=window.RS_ARTICLE_DATA||news.find(item=>articleId(item)===requested);if(!current)return;
  lastRecommendationNews=news;
  const update=latestUpdate();
  const picks=news.filter(item=>!(item.title===current.title&&item.date===current.date)&&(!update||normalize(item.title)!==normalize(update.title))).map(item=>({item,score:score(current,item)})).sort((a,b)=>b.score-a.score||b.item.date-a.item.date).slice(0,update?2:3).map(x=>x.item);
  if(update)picks.unshift({title:update.title,sport:'ACTUALIZACIÓN · '+(update.sport||''),image:imageURL(update.image||''),updateHref:update.href});
  if(!picks.length)return;
  document.querySelector('.recommended-news')?.remove();addStyles();
  const section=document.createElement('section');section.className='recommended-news';section.setAttribute('aria-labelledby','recommendedTitle');
  const heading=document.createElement('h2');heading.id='recommendedTitle';heading.textContent='NOTAS RECOMENDADAS';
  const grid=document.createElement('div');grid.className='recommended-grid';
  for(const item of picks){
   const card=document.createElement('article');card.className='recommended-card';
   const a=document.createElement('a');a.href=item.updateHref||articleURL(item);
   const visual=document.createElement('span');visual.className='recommended-visual';visual.setAttribute('aria-hidden','true');
   if(item.image){const img=document.createElement('img');img.className='recommended-image';img.src=portal==='f1'?imageURL(item.image):item.image;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove(),{once:true});visual.append(img);}
   a.append(visual);a.setAttribute('aria-label',item.title);a.title=item.title;
   const body=document.createElement('span');body.className='recommended-body';
   const sport=document.createElement('span');sport.className='recommended-sport';sport.textContent=item.sport;
   const title=document.createElement('span');title.className='recommended-title';title.textContent=item.title;
   body.append(sport,title);a.append(body);card.append(a);grid.append(card);
  }
  section.append(heading,grid);
  const cta=document.querySelector('.article-cta');if(cta)cta.before(section);else if(portal==='f1')detail.append(section);else detail.after(section);
 }
 // Recommendations use the bounded live snapshot and start near the article footer.
 let started=false;
 function load(){
  if(started)return;started=true;
  if(portal==='f1'){render(window.RS_RECOMMENDATION_ITEMS||[]);return;}
  fetch(CSV_URL,{cache:'default',credentials:'omit'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text();}).then(readNews).then(news=>{
   const run=()=>render(news);
   if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:1500});else setTimeout(run,0);
  }).catch(()=>{started=false;});
 }
 let observer;
 function schedule(){
  if(portal==='f1'&&!document.querySelector('.recommended-news')){started=false;if(observer){observer.disconnect();observer=null;}}
  if(started||observer||!window.RS_ARTICLE_DATA)return;
  const target=document.querySelector('.article-cta')||detail.querySelector('.sources')||detail;
  if(!('IntersectionObserver' in window)){load();return;}
  observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer.disconnect();observer=null;load();}
  },{rootMargin:'500px 0px'});
  observer.observe(target);
 }
 document.addEventListener('ranasports:news-updated',()=>{renderUpdateButton();schedule();});
 loadUpdates();schedule();
})();
