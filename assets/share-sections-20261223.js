/* Social-preview section routes. All metadata is served in the corresponding static HTML pages. */
(()=>{'use strict';if(window.RS_SECTION_SHARE_READY)return;window.RS_SECTION_SHARE_READY=true;
const routes={"todas":{"path":"/seccion/noticias/","target":"/?serie=todas","title":"Noticias de Fórmula 1 | RanaF1","desc":"Toda la actualidad de Noticias de Fórmula 1: noticias y novedades en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/todas.jpg"},"F1":{"path":"/seccion/f1/","target":"/?serie=F1","title":"Fórmula 1 | RanaF1","desc":"Toda la actualidad de Fórmula 1: noticias y novedades en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/F1.jpg"},"Colapinto":{"path":"/seccion/colapinto/","target":"/?serie=Colapinto","title":"Franco Colapinto | RanaF1","desc":"Toda la actualidad de Franco Colapinto: noticias y novedades en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/Colapinto.jpg"},"F2":{"path":"/seccion/f2/","target":"/?serie=F2","title":"Fórmula 2 | RanaF1","desc":"Toda la actualidad de Fórmula 2: noticias y novedades en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/F2.jpg"},"F3":{"path":"/seccion/f3/","target":"/?serie=F3","title":"Fórmula 3 | RanaF1","desc":"Toda la actualidad de Fórmula 3: noticias y novedades en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/F3.jpg"},"panel:carreras":{"path":"/seccion/panel/carreras/","target":"/?panel=carreras","title":"Calendario de Fórmula 1 2027 | RanaF1","desc":"Calendario de Grandes Premios de la temporada 2027 de Fórmula 1.","image":"https://f1.ranasports.com.ar/assets/share-cards/carreras.jpg"},"panel:encuestas":{"path":"/seccion/panel/encuestas/","target":"/?panel=encuestas","title":"Encuestas | RanaF1","desc":"Encuestas y participación de lectores en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/encuestas.jpg"},"panel:auspicios":{"path":"/seccion/panel/auspicios/","target":"/?panel=auspicios","title":"Auspicios | RanaF1","desc":"Información para anunciar tu marca en RanaF1.","image":"https://f1.ranasports.com.ar/assets/share-cards/auspicios.jpg"}}, f1=true, defaultKey="todas", site="RanaF1";
const readHash=h=>{try{return decodeURIComponent(h.replace(/^#/,''));}catch{return ''}};
const has=k=>Object.prototype.hasOwnProperty.call(routes,k);
const home=()=>Boolean(document.querySelector('#newsGrid'));
const isLanding=()=>location.pathname==='/'||location.pathname==='/index.html'||location.pathname.startsWith('/seccion/');
const routeKey=()=>f1?(new URLSearchParams(location.search).get('serie')||defaultKey):(readHash(location.hash)||defaultKey);
const decodeLink=a=>{let u;try{u=new URL(a.href)}catch{return null}if(u.origin!==location.origin)return null;
 if(u.pathname.startsWith('/seccion/')){return Object.keys(routes).find(k=>routes[k].path===u.pathname)||null}
 if(u.pathname!=='/'&&u.pathname!=='/index.html')return null;
 if(f1){const k=u.searchParams.get('serie');return has(k)?k:null}
 const k=readHash(u.hash);return has(k)?k:null;
};
const selector='.dynamic-nav a,.drawer-nav a,.mobile-nav a,#rana-bottom-nav a,#rrTopics a,#rrFixtureShortcut,footer a,.rana-section,a[data-series]';
function rewrite(){for(const a of document.querySelectorAll(selector)){const k=decodeLink(a);if(!k||k.startsWith('panel:'))continue;const r=routes[k];const next=f1?r.path:r.path+'#'+k;if(a.getAttribute('href')!==next)a.setAttribute('href',next);a.dataset.ranaShareSection=k;}}
function updateAddress(){if(!home()||!isLanding())return;const key=routeKey();if(!has(key)||key.startsWith('panel:'))return;
 const panel=document.querySelector('#rana-bottom-sheet[open]');if(panel)return;
 const explicit=f1?new URLSearchParams(location.search).has('serie'):Boolean(location.hash);
 const path=explicit?routes[key].path:'/';
 const current=location.pathname+location.search+location.hash;const next=path+location.search+location.hash;
 if(current!==next)history.replaceState(history.state,'',next);
}
function addShare(parent,key,kind){if(!parent||!has(key))return;
 let wrap=parent.querySelector(':scope > .rana-section-share');if(!wrap){wrap=document.createElement('div');wrap.className='rana-section-share';wrap.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0';
 const wa=document.createElement('a');wa.textContent='Compartir por WhatsApp';wa.target='_blank';wa.rel='noopener noreferrer';
 const copy=document.createElement('button');copy.type='button';copy.textContent='Copiar enlace';for(const n of [wa,copy])n.style.cssText='font:700 12px/1.3 Arial,sans-serif;color:var(--text,#eee);background:var(--panel2,#23262b);border:1px solid var(--line,#575757);border-radius:6px;padding:8px 10px;text-decoration:none;cursor:pointer';wrap.append(wa,copy);parent.append(wrap);
 copy.addEventListener('click',async()=>{const url=wrap.dataset.url;try{await navigator.clipboard.writeText(url);copy.textContent='Enlace copiado';setTimeout(()=>{copy.textContent='Copiar enlace'},1500)}catch{prompt('Copiá el enlace:',url)}});
 }const url=location.origin+routes[key].path;wrap.dataset.url=url;const waUrl='https://wa.me/?text='+encodeURIComponent(url);if(wrap.querySelector('a').getAttribute('href')!==waUrl)wrap.querySelector('a').href=waUrl;
}
function currentShare(){if(!home())return;const key=routeKey();
 // La portada principal no necesita botones adicionales. Las secciones y notas conservan sus enlaces.
 if(key===defaultKey){for(const wrap of document.querySelectorAll('.rana-section-share')){if(!wrap.closest('#rana-bottom-sheet'))wrap.remove();}return;}
 if(!has(key))return;
 const top=key==='independiente:partidos'?document.querySelector('#rrFixture2027 .rrfx-top'):key==='independiente:plantel'?document.querySelector('#rrPlantel .rrpl-intro'):null;
 const parent=top||document.querySelector('.section-heading')||document.querySelector('#newsGrid')?.parentElement; if(parent)addShare(parent,key,'section');
}
let frame=0;function refresh(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;rewrite();updateAddress();currentShare()})}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-rana-share-section]');if(!a||f1||!home()||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
 const key=a.dataset.ranaShareSection;if(!has(key))return;e.preventDefault();if(readHash(location.hash)!==key)location.hash=key;else{updateAddress();currentShare()}},true);
function panelSync(){const d=document.querySelector('#rana-bottom-sheet');if(!d)return;const h=d.querySelector('h2')?.textContent||'';let key=h.startsWith('Carreras')?'panel:carreras':h==='Auspicios'?'panel:auspicios':h==='Encuestas'?'panel:encuestas':null;
 if(d.open&&key&&has(key)){addShare(d.querySelector('.rb-sheet-head')?.parentElement,key,'panel');if(home()&&isLanding()&&location.pathname!==routes[key].path){const p=routes[key].path;history.replaceState(history.state,'',p+location.search+location.hash)}}else if(home()&&isLanding())updateAddress();}
function init(){refresh();const mo=new MutationObserver(()=>{refresh();panelSync()});mo.observe(document.body,{childList:true,subtree:true});const dialog=document.querySelector('#rana-bottom-sheet');if(dialog){new MutationObserver(panelSync).observe(dialog,{attributes:true,attributeFilter:['open']});dialog.addEventListener('close',()=>{if(location.search.includes('panel=')){const p=new URLSearchParams(location.search);p.delete('panel');p.delete('encuesta');history.replaceState(history.state,'','/'+(p.size?'?'+p.toString():'')+location.hash)}updateAddress();refresh()});}
 const panel=new URLSearchParams(location.search).get('panel');const panelKey={carreras:'extra',encuestas:'polls',auspicios:'sponsors'}[panel];if(home()&&panelKey&&has('panel:'+panel)){const btn=document.querySelector('#rana-bottom-nav [data-rb-key="'+panelKey+'"]');if(btn&&!dialog?.open)btn.click();panelSync()}
}
addEventListener('hashchange',refresh);addEventListener('popstate',refresh);document.addEventListener('ranasports:navigation-ready',refresh);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();