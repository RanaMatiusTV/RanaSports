(()=>{'use strict';
const portal=document.currentScript?.dataset.portal||'sports';
const configs={sports:{name:'RanaSports',color:'#244a8b',ink:'#fff',notes:'/#ultimas',extra:'Agenda',extraUrl:'/#agenda',extraIcon:'calendar'},rojo:{name:'RanaRojo',color:'#d50027',ink:'#fff',notes:'/#independiente',extra:'Partidos',extraUrl:'/#independiente:partidos',extraIcon:'ball'},f1:{name:'RanaF1',color:'#d8b15b',ink:'#171717',notes:'/?serie=todas#ultimas',extra:'Carreras',extraIcon:'flag'}};
const cfg=configs[portal];if(!cfg||document.querySelector('#rana-bottom-nav'))return;
const icons={home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',notes:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4.5h-5L8 11zM12 8V3M16 11l5-2M14.5 15.5l3.5 4M9.5 15.5 6 19.5M8 11l-5-2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 4h2"/>',flag:'<path d="M4 21V3m0 1c5-4 10 4 16 0v11c-6 4-11-4-16 0"/><path d="M9 3v12m5-11v11M4 9c5-4 10 4 16 0"/>',plantel:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5"/>',poll:'<path d="M5 20V10m7 10V4m7 16v-7"/>',history:'<path d="M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7M12 7v5l3 2"/>',star:'<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.5 6.3 20.6l1.1-6.4L2.8 9.7l6.4-.9z"/>'};
const style=document.createElement('style');style.textContent=
'#rana-bottom-nav{display:none}#rana-bottom-sheet{display:none}#rana-bottom-sheet[open]{display:block;position:fixed;inset:auto 0 0;margin:0 auto;width:min(100%,620px);max-width:100%;max-height:85dvh;overflow:auto;box-sizing:border-box;padding:22px 20px calc(22px + env(safe-area-inset-bottom,0px));border:1px solid var(--line,#444);border-radius:22px 22px 0 0;background:var(--panel,#1b1b1b);color:var(--text,#fff);z-index:10000;box-shadow:0 -8px 40px #0005;font-family:Arial,Helvetica,sans-serif}#rana-bottom-sheet::backdrop{background:#0009}#rana-bottom-sheet .rb-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}#rana-bottom-sheet h2{margin:0;font-size:22px;color:inherit}#rana-bottom-sheet .rb-close{font:inherit;font-size:22px;background:transparent;color:inherit;border:1px solid var(--line,#666);border-radius:10px;width:40px;height:40px;cursor:pointer}#rana-bottom-sheet p{line-height:1.5;margin:0 0 14px}#rana-bottom-sheet a.rb-cta{display:inline-block;padding:12px 16px;border-radius:10px;background:'+cfg.color+';color:'+cfg.ink+';font-weight:700;text-decoration:none;overflow-wrap:anywhere;max-width:100%}#rana-bottom-sheet .rb-races{list-style:none;padding:0;margin:0 0 18px}#rana-bottom-sheet .rb-races li{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#555);font-size:14px}#rana-bottom-sheet .rb-races time{white-space:nowrap;color:var(--muted,#aaa)}'+
'@media (max-width:1049px),(display-mode:standalone){body{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))!important}#rana-bottom-nav{position:fixed;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;gap:3px;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom,0px));width:min(calc(100% - 20px),580px);box-sizing:border-box;padding:6px;background:#19191c;border:1px solid #333337;border-radius:24px;z-index:900;box-shadow:0 5px 20px #0005;font-family:Arial,Helvetica,sans-serif}#rana-bottom-nav .rb-tab{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;height:60px;padding:4px 1px;border:0;border-radius:18px;color:#b9b9c0;background:transparent;text-decoration:none;font:700 clamp(10px,2.65vw,12px)/1.1 Arial,Helvetica,sans-serif;white-space:nowrap;cursor:pointer}#rana-bottom-nav .rb-tab svg{width:24px;height:24px;flex:none}#rana-bottom-nav .rb-tab[aria-current="page"],#rana-bottom-nav .rb-tab[aria-expanded="true"]{background:'+cfg.color+';color:'+cfg.ink+'}#rana-bottom-nav .rb-tab:focus-visible{outline:2px solid currentColor;outline-offset:-3px}html[data-theme="light"] #rana-bottom-nav{background:#f8f8fa;border-color:#d7d7dc}html[data-theme="light"] #rana-bottom-nav .rb-tab:not([aria-current="page"]):not([aria-expanded="true"]){color:#48484e}}';

style.textContent+='\n@media (max-width:1049px),(display-mode:standalone){#rana-bottom-nav{transition:transform .22s ease,opacity .18s ease,visibility 0s linear}#rana-bottom-nav.rb-reading-hidden{transform:translate(-50%,calc(100% + 24px + env(safe-area-inset-bottom,0px)));opacity:0;visibility:hidden;pointer-events:none;transition:transform .22s ease,opacity .18s ease,visibility 0s linear .22s}}@media(prefers-reduced-motion:reduce){#rana-bottom-nav{transition:none!important}}';
document.head.append(style);
const nav=document.createElement('nav');nav.id='rana-bottom-nav';nav.setAttribute('aria-label','Navegación inferior de '+cfg.name);
const dialog=document.createElement('dialog');dialog.id='rana-bottom-sheet';dialog.setAttribute('aria-labelledby','rb-title');dialog.innerHTML='<div class="rb-sheet-head"><h2 id="rb-title"></h2><button type="button" class="rb-close" aria-label="Cerrar">×</button></div><div class="rb-sheet-content"></div>';
document.body.append(nav,dialog);
const content=dialog.querySelector('.rb-sheet-content'),title=dialog.querySelector('h2');let trigger;
const races=[['Baréin','12–14 mar'],['Arabia Saudita','19–21 mar'],['Australia','2–4 abr'],['Japón','9–11 abr'],['China','16–18 abr'],['Miami','30 abr–2 may'],['Canadá','21–23 may'],['Mónaco','4–6 jun'],['Portugal','18–20 jun'],['Gran Bretaña','2–4 jul'],['Austria','9–11 jul'],['Bélgica','23–25 jul'],['Hungría','30 jul–1 ago'],['Italia','3–5 sep'],['España','10–12 sep'],['Azerbaiyán','24–26 sep'],['Turquía','1–3 oct'],['Singapur','8–10 oct'],['Estados Unidos','22–24 oct'],['México','29–31 oct'],['Brasil','5–7 nov'],['Las Vegas','18–20 nov'],['Qatar','3–5 dic'],['Abu Dabi','10–12 dic']];
function p(s){const n=document.createElement('p');n.textContent=s;content.append(n)}
function link(label,url){const a=document.createElement('a');a.className='rb-cta';a.textContent=label;a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}content.append(a)}
function openSheet(kind,button){trigger=button;button.setAttribute('aria-expanded','true');content.replaceChildren();if(kind==='sponsors'){title.textContent='Auspicios';p('¿Querés anunciar tu marca o negocio en la página web y en la app de '+cfg.name+'? Contactanos y conozcamos juntos las posibilidades de publicidad y auspicio.');link('ranamatius@gmail.com','mailto:ranamatius@gmail.com?subject='+encodeURIComponent('Consulta por auspicios en '+cfg.name))}else if(kind==='polls'){title.textContent='Encuestas';if(portal==='rojo'){p('Cargando encuesta…');import('/assets/ranarojo-poll-dt.js?v=20261216-3').then(m=>{if(dialog.open&&trigger===button){content.replaceChildren();m.mountPoll(content)}}).catch(()=>{if(dialog.open&&trigger===button){content.replaceChildren();p('No se pudo cargar la encuesta. Volvé a intentar.')}})}else p('Por el momento no hay encuestas activas.')}else{title.textContent='Carreras · Fórmula 1 2027';p('Calendario de Grandes Premios. Fechas de cada fin de semana de carrera, sujetas a cambios.');const list=document.createElement('ol');list.className='rb-races';races.forEach(([name,date],i)=>{const li=document.createElement('li'),label=document.createElement('strong'),t=document.createElement('time');label.textContent=(i+1)+'. '+name;t.textContent=date;li.append(label,t);list.append(li)});content.append(list);link('Ver calendario oficial de Fórmula 1','https://www.formula1.com/en/racing/2027')}dialog.showModal();dialog.querySelector('.rb-close').focus()}
dialog.querySelector('.rb-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{if(trigger){trigger.setAttribute('aria-expanded','false');trigger.focus();trigger=null}});
function add(label,ico,url,action,key){const a=document.createElement(url?'a':'button');a.className='rb-tab';a.dataset.rbKey=key;if(url){a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label+' (Orgullo Rojo, sitio externo)');a.title='Historial de Independiente en Orgullo Rojo';}}else{a.type='button';a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-expanded','false');a.addEventListener('click',()=>openSheet(action,a))}a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[ico]+'</svg>';const span=document.createElement('span');span.textContent=label;a.append(span);nav.append(a)}
add('Inicio','home','/',null,'home');add('Noticias','notes',cfg.notes,null,'notes');add(cfg.extra,cfg.extraIcon,cfg.extraUrl,portal==='f1'?'races':null,'extra');if(portal==='rojo')add('Plantel','plantel','/#independiente:plantel',null,'plantel');else add('Encuestas','poll',null,'polls','polls');if(portal==='rojo')add('Historial OR','history','https://historia.orgullorojo.com/',null,'history-or');else add('Auspicios','star',null,'sponsors','sponsors');
function active(){const hash=decodeURIComponent(location.hash).toLowerCase();const isDetail=location.pathname!=='/'&&location.pathname!=='/index.html'&&!location.pathname.startsWith('/seccion/');let key=isDetail||hash||location.search?'notes':'home';if(cfg.extraUrl&&hash===new URL(cfg.extraUrl,location.origin).hash.toLowerCase())key='extra';if(portal==='rojo'&&!isDetail&&hash==='#independiente:plantel')key='plantel';nav.querySelectorAll('.rb-tab').forEach(a=>{if(a.dataset.rbKey===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}active();if(portal==='rojo'&&new URLSearchParams(location.search).get('encuesta')==='dt'){openSheet('polls',document.createElement('button'))}addEventListener('hashchange',active);addEventListener('popstate',active);

/* Barra inferior: lectura sin superposiciones, visible solo al alcanzar el final. */
function readingArticle(){
 const news=document.getElementById('newsDetail');if(news)return news;
 const detail=portal==='f1'?document.getElementById('detail'):null;
 const isF1Route=/^\/f1\/[^/]+\/?$/.test(location.pathname)||/^\/f1\/[^/]+\/?$/.test(new URLSearchParams(location.search).get('nota')||'');
 return detail&&(!detail.hidden||isF1Route)?detail:null;
}
function setReadingHidden(hidden){
 nav.classList.toggle('rb-reading-hidden',hidden);
 nav.inert=hidden;
 if(hidden)nav.setAttribute('aria-hidden','true');else nav.removeAttribute('aria-hidden');
}
let lastReadingArticle=null,lastReadingY=Math.max(0,window.scrollY||0),readingDirection=0,readingFrame=0;
const readingResize=typeof ResizeObserver==='function'?new ResizeObserver(scheduleReading):null;
const readingMutation=typeof MutationObserver==='function'?new MutationObserver(scheduleReading):null;
function readingEnd(article){
 const body=article.querySelector('.article-body');if(!body||article.hidden)return null;
 const sources=article.querySelector('.article-sources,.sources');
 if(sources&&sources.getClientRects().length)return sources;
 const recommended=article.querySelector('.recommended-news');
 return recommended?.previousElementSibling||article.lastElementChild||body;
}
function updateReading(){
 readingFrame=0;
 const article=readingArticle();
 if(article!==lastReadingArticle){
  lastReadingArticle=article;readingDirection=0;
  readingResize?.disconnect();readingMutation?.disconnect();
  if(article){readingResize?.observe(article);readingMutation?.observe(article,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});}
 }
 if(!article){setReadingHidden(false);return;}
 const end=readingEnd(article);
 if(!end){setReadingHidden(true);return;}
 const viewport=window.visualViewport?.height||window.innerHeight;
 const endReached=end.getBoundingClientRect().bottom <= viewport-nav.offsetHeight-12;
 setReadingHidden(!endReached||readingDirection<0);
}
function scheduleReading(){if(!readingFrame)readingFrame=requestAnimationFrame(updateReading);}
function onReadingScroll(){
 const y=Math.max(0,window.scrollY||0),delta=y-lastReadingY;
 if(delta>0.5)readingDirection=1;else if(delta<-.5)readingDirection=-1;
 lastReadingY=y;scheduleReading();
}
setReadingHidden(!!readingArticle());
addEventListener('scroll',onReadingScroll,{passive:true});
addEventListener('resize',scheduleReading,{passive:true});
addEventListener('pageshow',scheduleReading);
addEventListener('popstate',scheduleReading);
addEventListener('hashchange',scheduleReading);
window.visualViewport?.addEventListener('resize',scheduleReading,{passive:true});
document.addEventListener('ranasports:news-updated',scheduleReading);
document.addEventListener('load',scheduleReading,true);
updateReading();

})();