/* Navigation: controlled sports taxonomy, independent of arbitrary news tags. */
(() => {
 const definitions=[
 ['ajedrez','Ajedrez','ajedrez'],['apnea','Apnea','apnea'],['atletismo','Atletismo','atletismo'],['automovilismo','Automovilismo','automovilismo|formula 2|formula 3|f2|f3|f1 academy|formula e|karting|rally|dakar|turismo nacional|turismo carretera|tc|tc2000|indycar|nascar|wec|top race'],['basquet','Básquet','basquet|basquetbol|baloncesto|nba|wnba|liga nacional|liga nacional de basquet|liga argentina de basquet|euroliga'],['beisbol','Béisbol','beisbol|mlb'],['boxeo','Boxeo','boxeo'],['ciclismo','Ciclismo','ciclismo|bmx'],['cricket','Cricket','cricket'],['equitacion','Equitación','equitacion|hipismo'],['esgrima','Esgrima','esgrima'],['esports','Esports','esports|e-sports'],['futbol-americano','Fútbol americano','futbol americano|nfl'],['gimnasia','Gimnasia','gimnasia|gimnasia artistica|gimnasia ritmica'],['golf','Golf','golf'],['handball','Handball','handball|balonmano'],['hockey','Hockey','hockey|hockey sobre cesped|hockey sobre hielo|hockey sobre patines|las leonas|los leones|nhl'],['judo','Judo','judo'],['karate','Karate','karate'],['lucha','Lucha','lucha|lucha olimpica'],['mma','MMA','mma|ufc|artes marciales mixtas'],['motociclismo','Motociclismo','motociclismo|motogp|moto2|moto3|superbike|motocross'],['natacion','Natación','natacion|aguas abiertas|natacion artistica'],['padel','Pádel','padel'],['patinaje','Patinaje','patinaje|patin artistico'],['pesas','Levantamiento de pesas','levantamiento de pesas|halterofilia'],['polo','Polo','polo'],['remo','Remo','remo'],['rugby','Rugby','rugby|los pumas|los pumas 7s|rugby championship|sevens'],['skate','Skate','skate|skateboarding'],['surf','Surf','surf'],['taekwondo','Taekwondo','taekwondo'],['tenis','Tenis','tenis|atp|wta|copa davis'],['tenis-de-mesa','Tenis de mesa','tenis de mesa|ping pong'],['tiro','Tiro deportivo','tiro deportivo|tiro con arco'],['triatlon','Triatlón','triatlon'],['vela','Vela','vela|yachting'],['voley','Vóley','voley|voleibol|voley playa'],['waterpolo','Waterpolo','waterpolo'],['wushu','Wushu','wushu']
 ];
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
 const lookup=new Map(definitions.flatMap(([key,label,aliases])=>aliases.split('|').map(alias=>[alias,{key,label}])));
 window.RanaSportsSportCategory=value=>lookup.get(normalize(value))||null;
})();
(() => {
 const nav=document.querySelector('.dynamic-nav');if(!nav)return;
 document.querySelectorAll('.site-header .rs-live-btn').forEach(el=>el.remove());
 nav.closest('.header-inner')?.classList.add('rs-responsive-header');
 const navScript=document.querySelector('script[src*="assets/navigation.js"]');
 const base=new URL('../',navScript?.src||location.href);
 const home=Boolean(document.querySelector('#newsGrid'));
 
 const drawer=document.createElement('dialog');drawer.id='navDrawer';drawer.className='nav-drawer';drawer.setAttribute('aria-label','Menú de navegación');
 const close=document.createElement('button');close.type='button';close.className='drawer-close ghost-btn';close.setAttribute('aria-label','Cerrar menú');close.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 const drawerNav=document.createElement('nav');drawerNav.className='drawer-nav';drawerNav.setAttribute('aria-label','Secciones');const drawerHeader=document.createElement('div');drawerHeader.className='rs-drawer-header';
 const drawerTitle=document.createElement('a');drawerTitle.className='rs-drawer-brand';drawerTitle.href=base.href;drawerTitle.setAttribute('aria-label','RanaRojo inicio');
 const logo=document.createElement('img');logo.src=new URL('assets/icon-192.png?v=20261213-solid-icon-v1',base).href;logo.alt='';logo.width=36;logo.height=36;
 const wordmark=document.createElement('strong');wordmark.innerHTML='Rana<span>Rojo</span>';drawerTitle.append(logo,wordmark);
 drawerHeader.append(drawerTitle,close);drawer.append(drawerHeader,drawerNav);document.body.append(drawer);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-menu-button ghost-btn';toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg><span>Menú</span>';toggle.setAttribute('aria-label','Abrir menú');toggle.setAttribute('aria-controls','navDrawer');toggle.setAttribute('aria-expanded','false');document.querySelector('.header-inner')?.append(toggle);
 if(!document.querySelector('#rs-category-menu-style')){
  const style=document.createElement('style');
  style.id='rs-category-menu-style';
  style.textContent=`

   .site-header .header-inner .mobile-menu-button{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;width:auto!important;min-width:76px!important;height:44px!important;min-height:44px!important;padding:0 10px!important;font-size:13px!important;line-height:1;border-radius:8px!important;flex:0 0 auto!important;margin-left:0!important}
   .site-header .header-inner .dynamic-nav{display:flex!important;order:10;flex:0 0 100%;width:100%;min-width:0;overflow-x:auto;overflow-y:hidden;flex-wrap:nowrap!important;gap:4px;scrollbar-width:none;border-top:1px solid var(--line);margin:0}
   .site-header .dynamic-nav::-webkit-scrollbar{display:none}
   .site-header .dynamic-nav>a{display:flex;align-items:center;justify-content:center;flex:1 0 auto;white-space:nowrap;min-height:44px;padding:8px 12px;font-size:13px;text-transform:none;line-height:1.25;border-bottom:3px solid transparent;border-radius:0}
   .site-header .dynamic-nav>a.active{background:transparent!important;color:var(--text)!important;border-bottom-color:var(--red)!important}
   .site-header .dynamic-nav>a:focus-visible,.nav-drawer button:focus-visible,.nav-drawer a:focus-visible,.nav-drawer summary:focus-visible,.mobile-menu-button:focus-visible{outline:2px solid var(--red);outline-offset:-3px}
   #navDrawer{position:fixed;inset:0 0 0 auto;margin:0 0 0 auto;width:min(100%,390px);max-width:100%;height:100vh;height:100dvh;max-height:100vh;max-height:100dvh;padding:0;border:0;border-left:1px solid var(--line);border-radius:0;background:var(--panel);color:var(--text);box-shadow:-12px 0 40px rgba(0,0,0,.3);overflow:auto;overscroll-behavior:contain}
   #navDrawer::backdrop{background:rgba(0,0,0,.5)}
   html:has(#navDrawer[open]){overflow:hidden}
   #navDrawer .rs-drawer-header{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:max(10px,env(safe-area-inset-top)) 16px 10px;background:var(--panel);border-bottom:1px solid var(--line)}
   #navDrawer .rs-drawer-brand{display:flex;align-items:center;gap:7px;color:var(--text);text-decoration:none;min-width:0}
   #navDrawer .rs-drawer-brand img{width:36px;height:36px;object-fit:contain}
   #navDrawer .rs-drawer-brand strong{font-size:22px;letter-spacing:-.7px;line-height:1.2;white-space:nowrap}
   #navDrawer .rs-drawer-brand span{color:var(--red)}
   #navDrawer .drawer-close{display:grid!important;place-items:center;width:44px;min-width:44px;min-height:44px;height:44px;margin:0;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--text)!important}
   #navDrawer .drawer-nav{display:flex;flex-direction:column;padding:6px 16px max(14px,env(safe-area-inset-bottom));gap:0}
   #navDrawer .drawer-nav a,#navDrawer .drawer-nav summary{display:flex;align-items:center;justify-content:flex-start;gap:11px;min-height:46px;padding:8px 9px;color:var(--text)!important;text-decoration:none;font-size:15px;font-weight:600;border:0;border-radius:0;white-space:normal;line-height:1.25;overflow-wrap:anywhere;box-shadow:none;background:transparent}
   #navDrawer .drawer-nav>a,#navDrawer .drawer-nav>details{border-bottom:1px solid var(--line)}
   #navDrawer .drawer-nav a:hover,#navDrawer .drawer-nav summary:hover{background:var(--panel2)}
   #navDrawer .drawer-nav a.active{color:var(--red)!important;background:transparent!important;box-shadow:none!important}
   #navDrawer .drawer-nav summary{list-style:none;cursor:pointer}
   #navDrawer .drawer-nav summary::-webkit-details-marker{display:none}
   #navDrawer .drawer-nav summary::after{content:'';width:7px;height:7px;flex:0 0 7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-left:auto;margin-right:5px}
   #navDrawer .drawer-nav details[open]>summary::after{transform:rotate(225deg)}
   #navDrawer .drawer-nav details{margin:0;padding:0}
   #navDrawer .drawer-nav .nav-more-list,#navDrawer .drawer-nav .nav-category-items{position:static;display:flex;flex-direction:column;gap:0;min-width:0;max-height:none;overflow:visible;margin:0;padding:0 0 8px 28px;border:0;box-shadow:none;background:transparent}
   #navDrawer .drawer-nav .nav-category-items a,#navDrawer .drawer-nav .nav-category-group>summary,#navDrawer .drawer-nav .nav-more-list>a{font-size:14px;font-weight:500;min-height:44px}
   #navDrawer .drawer-nav .nav-see-all{font-weight:700!important;color:var(--red)!important}
   #navDrawer .drawer-nav .rs-sports-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;padding:0 0 6px 8px}
   #navDrawer .drawer-nav .rs-sports-grid>a{min-width:0;min-height:44px;padding:7px 8px;font-size:14px;font-weight:500}
   #navDrawer .drawer-nav .rs-sports-grid>.nav-see-all{grid-column:1/-1}
   #navDrawer .drawer-nav .nav-group-empty{font-size:13px;padding:8px 10px;margin:0;color:var(--muted);grid-column:1/-1}
   #navDrawer .drawer-nav .nav-utility-links{display:flex;flex-direction:column;margin:0;padding:0;border:0}
   #navDrawer .drawer-nav .nav-utility-links>a{border-bottom:1px solid var(--line)}
   #navDrawer .rs-nav-icon{flex:0 0 20px;width:20px;height:20px;color:var(--muted)}
   #navDrawer a.active .rs-nav-icon,#navDrawer a[href$="#en-vivo"] .rs-nav-icon{color:var(--red)}
   /* El acceso partidario conserva su identidad roja en ambos temas. */
   .site-header .dynamic-nav>a[href$="#independiente"],.site-header .dynamic-nav>a[href$="#independiente"].active,html[data-theme="light"] .site-header .dynamic-nav>a[href$="#independiente"]{background:#85253c!important;color:#fff!important;border-color:#b74a60!important;border-radius:7px 7px 0 0!important}
   .site-header .dynamic-nav>a[href$="#independiente"]:hover,.site-header .dynamic-nav>a[href$="#independiente"].active{background:#a3324a!important;color:#fff!important}
   html[data-theme="light"] .site-header .dynamic-nav>a[href$="#independiente"]:hover,html[data-theme="light"] .site-header .dynamic-nav>a[href$="#independiente"].active{background:#a3324a!important;color:#fff!important}
   #navDrawer .drawer-nav>a[href$="#independiente"],html[data-theme="light"] #navDrawer .drawer-nav>a[href$="#independiente"]{background:#b70b2c!important;color:#fff!important;border-radius:7px;margin:5px 0;padding-inline:12px}
   #navDrawer .drawer-nav>a[href$="#independiente"]:hover,#navDrawer .drawer-nav>a[href$="#independiente"].active{background:#d31337!important;color:#fff!important}
   @media(max-width:320px){#navDrawer .drawer-nav .rs-sports-grid{grid-template-columns:1fr}}
   @media(max-width:1049px){
    .site-header .header-inner{padding-bottom:0!important;gap:8px!important}
    .site-header .header-inner .rs-live-btn{display:none!important}
    .site-header .header-inner .dynamic-nav>a{padding:8px 10px;font-size:12px}
   }
   @media(max-width:699px){
    .site-header .header-inner .theme-toggle{height:44px!important;width:44px!important;min-width:44px!important;flex:0 0 44px!important}
    .site-header .header-inner .dynamic-nav>a{flex:1 0 auto;padding:8px 7px}
    .site-header .header-inner .dynamic-nav>a[href$="#otros"]{display:none}
    #navDrawer{width:min(100%,380px)}
   }
   @media(max-width:360px){.site-header .header-inner .dynamic-nav>a{font-size:11px;padding:8px 7px}}

   /* Two independent header rows: legacy mobile styles must not collapse the brand. */
   .site-header .header-inner.rs-responsive-header{height:auto!important;min-height:0!important;flex-wrap:wrap!important;max-width:100%!important;min-width:0!important}
   .site-header .header-inner.rs-responsive-header>.dynamic-nav{flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;order:10;align-self:stretch}
   @media(max-width:699px){
    .site-header .header-inner.rs-responsive-header{display:grid!important;grid-template-columns:minmax(0,1fr) 44px auto;grid-template-rows:auto auto;align-items:center;column-gap:6px!important;row-gap:0!important;padding:6px 0 0!important}
    .site-header .header-inner.rs-responsive-header>.brand{grid-column:1;grid-row:1;display:flex!important;align-items:center;gap:5px!important;width:100%;min-width:0!important;max-width:100%!important;overflow:visible!important;justify-self:start}
    .site-header .header-inner.rs-responsive-header>.brand .brand-frog{width:34px!important;height:32px!important;flex:0 0 34px!important;object-fit:contain}
    .site-header .header-inner.rs-responsive-header>.brand .brand-copy{display:flex!important;min-width:0!important;overflow:visible!important}
    .site-header .header-inner.rs-responsive-header>.brand .brand-copy b{display:block!important;font-size:clamp(16px,4.7vw,22px)!important;letter-spacing:-.6px!important;white-space:nowrap!important;line-height:1.1!important}
    .site-header .header-inner.rs-responsive-header>.brand .brand-copy small{display:none!important}
    .site-header .header-inner.rs-responsive-header>.theme-toggle{grid-column:2;grid-row:1;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;margin:0!important;justify-self:center}
    .site-header .header-inner.rs-responsive-header>.mobile-menu-button{grid-column:3;grid-row:1;width:auto!important;min-width:70px!important;height:44px!important;min-height:44px!important;padding:0 8px!important;gap:5px!important;margin:0!important}
    .site-header .header-inner.rs-responsive-header>.rs-live-btn,.site-header .header-inner.rs-responsive-header>.header-youtube,.site-header .header-inner.rs-responsive-header>.rs-header-socials,.site-header .header-inner.rs-responsive-header>#installBtn{display:none!important}
    .site-header .header-inner.rs-responsive-header>.dynamic-nav{grid-column:1/-1;grid-row:2;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:0!important;overflow:visible!important;margin:6px 0 0!important}
    .site-header .header-inner.rs-responsive-header>.dynamic-nav>a{min-width:0!important;width:100%;padding:0 2px!important;min-height:44px!important;font-size:clamp(11px,3.25vw,13px)!important;white-space:nowrap!important}
    .site-header .header-inner.rs-responsive-header>.dynamic-nav>a[href$="#otros"]{display:none!important}
   }
   @media(max-width:340px){
    .site-header .header-inner.rs-responsive-header{column-gap:4px!important}
    .site-header .header-inner.rs-responsive-header>.brand .brand-frog{width:28px!important;height:28px!important;flex-basis:28px!important}
    .site-header .header-inner.rs-responsive-header>.brand .brand-copy b{font-size:16px!important}
    .site-header .header-inner.rs-responsive-header>.mobile-menu-button{min-width:66px!important;padding:0 6px!important}
   }
   .site-header .dynamic-nav>a[href$="#en-vivo"]{gap:7px!important}
   .rs-nav-live-dot{display:inline-block;flex:0 0 8px;width:8px;height:8px;border-radius:50%;background:#ff244d;box-shadow:0 0 0 0 rgba(255,36,77,.65);animation:rsNavLivePulse 1.8s infinite}
   @keyframes rsNavLivePulse{70%{box-shadow:0 0 0 6px rgba(255,36,77,0)}100%{box-shadow:0 0 0 0 rgba(255,36,77,0)}}
   @media(prefers-reduced-motion:reduce){.rs-nav-live-dot{animation:none}}
   @media(prefers-reduced-motion:reduce){#navDrawer *{scroll-behavior:auto!important;transition:none!important}}
  `;
  document.head.append(style);
 }
 toggle.addEventListener('click',()=>{if(!drawer.open){drawerNav.querySelectorAll('details[open]').forEach(group=>group.open=false);drawer.scrollTop=0;drawer.showModal();toggle.setAttribute('aria-expanded','true');close.focus();}});close.addEventListener('click',()=>drawer.close());drawer.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});});
 drawer.addEventListener('click',event=>{if(event.target===drawer){const r=drawer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)drawer.close();}});
 function anchor(key,label,mobile){const a=document.createElement('a');a.textContent=mobile?label:label.toUpperCase();a.href=key==='universo'?'https://ranasports.com.ar/':home?'#'+key:new URL('#'+key,base).href;if(key==='en-vivo'){const dot=document.createElement('span');dot.className='rs-nav-live-dot';dot.setAttribute('aria-hidden','true');a.prepend(dot);a.setAttribute('aria-label','Partidos en vivo');}return a;}
 function prettyName(value){
  const original=String(value||'').trim();
  if(original!==original.toLocaleUpperCase('es-AR'))return original;
  return original.toLocaleLowerCase('es-AR')
   .replace(/(^|[\s/-])([a-záéíóúñ])/g,(_,sep,letter)=>sep+letter.toLocaleUpperCase('es-AR'))
   .replace(/\b(nba|ufc|uefa|fifa|f1|f2|f3)\b/gi,word=>word.toUpperCase());
 }

 let footballMenu={clubs:[],tournaments:[],youth:[],footballCategories:[]};
 let fullDirectory=null;
 function mergeFootballMenus(live,directory){
  const a=live||{},b=directory||{};
  const mergePairs=(kind)=>[...new Map([...(b[kind]||[]),...(a[kind]||[])].map(pair=>[pair[0],pair])).values()].sort((x,y)=>kind==='youth'?Number(x[0].slice(4))-Number(y[0].slice(4)):x[1].localeCompare(y[1],'es'));
  return {clubs:mergePairs('clubs'),tournaments:mergePairs('tournaments'),youth:mergePairs('youth'),footballCategories:[...new Set([...(a.footballCategories||[]),...(b.footballCategories||[])])]};
 }
 let latestCategories=[];
 let lastNavSignature='';
 const iconPaths={ultimas:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',futbol:'<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4.5h-5L8 11zM12 8V3M16 11l5-2M14.5 15.5l3.5 4M9.5 15.5 6 19.5M8 11l-5-2"/>',f1:'<path d="M5 21V3m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',otros:'<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/>',agenda:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m5 5h1m4 0h1"/>','en-vivo':'<circle cx="12" cy="12" r="2"/><path d="M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>'};
 function withIcon(node,key){const path=iconPaths[key];if(path)node.insertAdjacentHTML('afterbegin','<svg class="rs-nav-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>');return node;}
 function makeGroup(label,items,hrefFor){
  const section=document.createElement('details');section.className='nav-category-group';
  const title=document.createElement('summary');title.textContent=label;
  const links=document.createElement('div');links.className='nav-category-items';
  for(const [key,name] of items)links.append(anchor(hrefFor(key),prettyName(name),true));
  if(!items.length){const empty=document.createElement('p');empty.className='nav-group-empty';empty.textContent='Sin noticias publicadas por ahora';links.append(empty);}
  section.append(title,links);return section;
 }
 function footballSection(mobile){
  const section=document.createElement('details');section.className='nav-more nav-football';
  const heading=document.createElement('summary');heading.textContent=mobile?'Fútbol':'FÚTBOL';withIcon(heading,'futbol');
  const list=document.createElement('div');list.className='nav-more-list';
  const all=anchor('futbol','Todo el fútbol',true);all.className='nav-see-all';list.append(all);
  list.append(makeGroup('Clubes',footballMenu.clubs,key=>'club:'+key));
  list.append(makeGroup('Torneos',footballMenu.tournaments,key=>'torneo:'+key));
  list.append(anchor('seleccion-mayor','Selección Argentina masculina',true));
  list.append(anchor('seleccion-femenina','Selección Argentina femenina',true));
  const youth=document.createElement('details');youth.className='nav-category-group nav-youth';
  const youthTitle=document.createElement('summary');youthTitle.textContent='Juveniles masculinas';
  const youthLinks=document.createElement('div');youthLinks.className='nav-category-items';
  for(const [key,label] of footballMenu.youth)youthLinks.append(anchor('seleccion-'+key,label,true));
  if(!footballMenu.youth.length){const p=document.createElement('p');p.className='nav-group-empty';p.textContent='Sin Sub publicadas por ahora';youthLinks.append(p);}
  youth.append(youthTitle,youthLinks);list.append(youth);
  section.append(heading,list);return section;
 }
 function build(entries){
  latestCategories=entries;
  const signature=JSON.stringify([entries,footballMenu]);
  if(signature===lastNavSignature)return;
  lastNavSignature=signature;
  const sports=new Map();
  for(const [key] of entries){const sport=window.RanaSportsSportCategory(key);if(sport)sports.set(sport.key,sport.label);}
  const extras=[...sports].sort((a,b)=>a[1].localeCompare(b[1],'es',{sensitivity:'base'}));
  const primary=[['independiente','Noticias'],['independiente:primera','Primera'],['independiente:mercado','Mercado'],['independiente:institucional','Institucional'],['universo','RanaSports']];
  const all=[['independiente','Todas las noticias'],['independiente:primera','Primera'],['independiente:mercado','Mercado de pases'],['independiente:inferiores','Inferiores'],['independiente:reserva','Reserva'],['independiente:copas','Copas'],['independiente:partidos','Partidos'],['independiente:plantel','Plantel'],['independiente:institucional','Institucional'],['independiente:socios','Socios e hinchas'],['independiente:historia','Historia'],['independiente:notas','Notas y entrevistas'],['independiente:femenino','Fútbol femenino'],['independiente:futsal','Futsal'],['independiente:senior','Senior'],['independiente:deportes','Deportes del club'],['universo','Volver a RanaSports']];
  nav.replaceChildren(...all.filter(([key])=>key!=='universo').map(([key,label])=>anchor(key,key==='independiente'?'Noticias':label,true)));nav.hidden=false;
  drawerNav.replaceChildren(...all.map(([key,label])=>anchor(key,label,true)));
  const historyOR=document.createElement('a');historyOR.href='https://historia.orgullorojo.com/';historyOR.target='_blank';historyOR.rel='noopener noreferrer';historyOR.textContent='Historial OR ↗';historyOR.setAttribute('aria-label','Historial OR (Orgullo Rojo, sitio externo)');
  const sponsors=document.createElement('a');sponsors.href='mailto:ranamatius@gmail.com?subject='+encodeURIComponent('Consulta por auspicios en RanaRojo');sponsors.textContent='Auspicios';
  drawerNav.append(historyOR,sponsors);
  document.dispatchEvent(new Event('ranasports:navigation-ready'));
 }
 document.addEventListener('ranasports:categories',event=>{build(event.detail);try{localStorage.setItem('ranasports-nav-categories:'+base.pathname,JSON.stringify(event.detail));}catch{}});
 document.addEventListener('ranasports:football-navigation',event=>{footballMenu=mergeFootballMenus(event.detail,fullDirectory);build(latestCategories);try{localStorage.setItem('ranasports-nav-football:'+base.pathname,JSON.stringify(footballMenu));}catch{}});
 drawerNav.addEventListener('toggle',event=>{const group=event.target;if(group.tagName==='DETAILS'&&group.open){for(const sibling of group.parentElement.children)if(sibling!==group&&sibling.tagName==='DETAILS')sibling.open=false;}},true);
 drawerNav.addEventListener('click',event=>{if(event.target.closest('a'))drawer.close();});
 let categories=[];try{categories=JSON.parse(localStorage.getItem('ranasports-nav-categories:'+base.pathname)||'[]');footballMenu=JSON.parse(localStorage.getItem('ranasports-nav-football:'+base.pathname)||'null')||footballMenu;}catch{}build(categories);
 fetch(new URL('assets/football-directory.json',base).href,{cache:'no-store'})
  .then(response=>response.ok?response.json():null)
  .then(data=>{if(!data||!Array.isArray(data.clubs)||!Array.isArray(data.tournaments))return;fullDirectory=data;footballMenu=mergeFootballMenus(footballMenu,data);build(latestCategories);document.dispatchEvent(new CustomEvent('ranasports:football-navigation',{detail:footballMenu}));})
  .catch(()=>{});
})();

// Mantiene el aviso legal compatible con contribuciones voluntarias al proyecto.
(() => {
 const notice=document.querySelector('.rights-notice');
 if(!notice)return;
 notice.innerHTML='<p style="margin:0 0 7px"><strong>Aviso legal y revisión de contenido.</strong> RanaSports es un proyecto personal e informativo de recopilación y organización de actualidad deportiva. Su acceso es gratuito. Las contribuciones voluntarias, si las hubiera, están destinadas al mantenimiento del proyecto. Las imágenes, videos y otros contenidos de terceros pertenecen a sus respectivos titulares.</p><p style="margin:0">Si sos titular de algún contenido publicado y querés solicitar su revisión, acreditá la titularidad y escribí a <a href="mailto:ranamatius@gmail.com?subject=Solicitud%20de%20revisi%C3%B3n%20de%20contenido%20-%20RanaSports">ranamatius@gmail.com</a>. Cuando corresponda, el material será revisado o retirado.</p>';
})();

// Barra de colaboración global: fuera de cualquier sección o grilla de noticias.
(() => {
 const header=document.querySelector('.site-header');
 if(!header)return;
 let bar=document.querySelector('#rs-support-bar');
 if(!bar){
  bar=document.createElement('aside');bar.id='rs-support-bar';
  bar.setAttribute('aria-label','Colaboración voluntaria con RanaRojo');
  bar.innerHTML='<div class="rs-support-inner shell"><span class="rs-support-label">☕ Apoyá RanaRojo <span class="rs-support-extra">· Colaboración voluntaria</span></span><span class="rs-support-alias">Alias: <strong>ranita.mp</strong></span><button class="rs-support-copy" type="button" aria-label="Copiar alias de donación ranita.mp">Copiar alias</button><span class="rs-support-feedback" role="status" aria-live="polite"></span></div>';
 }
 if(bar.parentElement!==header)header.append(bar);
 bar.hidden=false;
 const button=bar.querySelector('.rs-support-copy');
 const feedback=bar.querySelector('.rs-support-feedback');
 let timer;
 if(button&&!button.dataset.bound){button.dataset.bound='1';button.addEventListener('click',async()=>{
  try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText('ranita.mp');else{const input=document.createElement('textarea');input.value='ranita.mp';input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const copied=document.execCommand('copy');input.remove();if(!copied)throw Error('copy unavailable');}
   button.textContent='✓ Copiado';if(feedback)feedback.textContent='Alias copiado';
  }catch{if(feedback)feedback.textContent='Copiá manualmente ranita.mp';button.textContent='ranita.mp';}
  clearTimeout(timer);timer=setTimeout(()=>{button.textContent='Copiar alias';if(feedback)feedback.textContent='';},2200);
 });}
 if(!document.querySelector('#rs-support-global-style')){
  const style=document.createElement('style');style.id='rs-support-global-style';
  style.textContent=`
   #rs-support-bar{display:block!important;position:relative!important;width:100%;margin:0!important;padding:0!important;background:rgba(18,21,28,.96)!important;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--text)}
   #rs-support-bar .rs-support-inner{display:flex;align-items:center;justify-content:center;gap:12px;min-height:38px;padding-block:4px;font-size:12px;line-height:1.25}
   #rs-support-bar .rs-support-label{font-weight:700;color:var(--text)}
   #rs-support-bar .rs-support-extra{color:var(--muted);font-weight:400}
   #rs-support-bar .rs-support-alias{color:var(--muted);white-space:nowrap}
   #rs-support-bar .rs-support-alias strong{color:var(--text);font-weight:800;user-select:all}
   #rs-support-bar .rs-support-copy{border:1px solid #d7193c;border-radius:6px;padding:6px 10px;background:#b70b2c;color:#fff;font:inherit;font-weight:700;white-space:nowrap;cursor:pointer;min-height:30px}
   #rs-support-bar .rs-support-copy:focus-visible{outline:2px solid var(--text);outline-offset:2px}
   #rs-support-bar .rs-support-feedback{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
   html[data-theme="light"] #rs-support-bar{background:#fff!important}
   html.rana-rojo-theme:not([data-theme="light"]) #rs-support-bar{background:#3c1020!important;border-color:#8d2944}
   html.rana-rojo-theme[data-theme="light"] #rs-support-bar{background:#fff1f4!important;border-color:#e6a1af}
   body:has(#rs-support-bar) .support-card{display:none!important}
   body:has(#rs-support-bar) #ultimas,body:has(#rs-support-bar) #rsAgendaView,body:has(#rs-support-bar) #en-vivo{scroll-margin-top:calc(var(--rs-header-height,145px) + 10px)!important}
   @media(max-width:699px){#rs-support-bar .rs-support-inner{justify-content:space-between;gap:6px;font-size:11px;min-height:38px;padding-block:3px}#rs-support-bar .rs-support-extra{display:none}#rs-support-bar .rs-support-copy{padding:5px 7px;font-size:11px}}
   @media(max-width:340px){#rs-support-bar .rs-support-inner{gap:4px;font-size:10px}#rs-support-bar .rs-support-copy{font-size:10px;padding-inline:5px}}
  `;
  document.head.append(style);
 }
 const measure=()=>document.documentElement.style.setProperty('--rs-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
 measure();if('ResizeObserver' in window)new ResizeObserver(measure).observe(header);else window.addEventListener('resize',measure);
})();

// Tema claro/oscuro global. Guarda la elección de cada visitante en su navegador.
(() => {
 const root=document.documentElement;
 const key='ranasports-theme';
 const system=matchMedia('(prefers-color-scheme: dark)');
 let saved='';
 try{saved=localStorage.getItem(key)||'';}catch{}
 const initial=saved==='light'||saved==='dark'?saved:(system.matches?'dark':'light');

 if(!document.querySelector('#rs-theme-style')){
  const style=document.createElement('style');
  style.id='rs-theme-style';
  style.textContent=`
   .theme-toggle{width:40px;min-width:40px;height:40px;min-height:40px;padding:0!important;border-radius:50%!important;font-size:18px!important;line-height:1;box-shadow:none!important;flex:0 0 auto}
   html[data-theme="light"]{color-scheme:light;--bg:#f4f6f8;--panel:#ffffff;--panel2:#eef2f6;--text:#171b21;--muted:#64707d;--line:#d8dee6;--shadow:0 12px 36px rgba(18,29,43,.10)}
   html[data-theme="dark"]{color-scheme:dark}
   html[data-theme="light"],html[data-theme="light"] body{background:#f4f6f8;color:#171b21}
    .site-header .dynamic-nav>a[href="https://ranasports.com.ar/"],html[data-theme="light"] .site-header .dynamic-nav>a[href="https://ranasports.com.ar/"]{order:99!important;background:linear-gradient(135deg,#29496d,#7190b4)!important;color:#f3f6fa!important;border-color:#7190b4!important;border-radius:7px 7px 0 0!important}
 #navDrawer .drawer-nav>a[href="https://ranasports.com.ar/"]{background:#29496d!important;color:#f3f6fa!important;border-radius:7px;margin-top:5px}
 /* Fondo editorial general: el degradado anterior de RanaRojo, sin alterar el tema de lectura. */
   html[data-theme="dark"]:not(.rana-rojo-theme) body{background:radial-gradient(ellipse 1000px 700px at 0% 0%,rgba(189,10,44,.35),transparent 80%),radial-gradient(ellipse 900px 650px at 100% 25%,rgba(145,0,31,.25),transparent 82%),linear-gradient(160deg,#240b14 0%,#110d14 48%,#0c0e12 100%)!important;background-attachment:fixed!important}
   html[data-theme="light"]:not(.rana-rojo-theme) body{background:radial-gradient(ellipse 1000px 670px at 0% 0%,rgba(221,20,55,.23),transparent 80%),radial-gradient(ellipse 850px 600px at 100% 25%,rgba(230,50,75,.15),transparent 83%),linear-gradient(160deg,#ffe3e7 0%,#fff4f5 47%,#f4f6f8 100%)!important;background-attachment:fixed!important}
   html[data-theme="light"] .site-header{background:rgba(255,255,255,.94)!important;border-bottom-color:#d9dee5!important}
   html[data-theme="light"] .brand,html[data-theme="light"] .brand-copy b,html[data-theme="light"] h1,html[data-theme="light"] h2,html[data-theme="light"] h3,html[data-theme="light"] h4{color:#171b21}
   html[data-theme="light"] .brand-copy small,html[data-theme="light"] .meta,html[data-theme="light"] .article-meta,html[data-theme="light"] .panel-kicker{color:#66717e!important}
   html[data-theme="light"] .desktop-nav,html[data-theme="light"] .desktop-nav a{border-color:#e0e4e9!important;color:#333b45!important}
   html[data-theme="light"] .desktop-nav a:hover,html[data-theme="light"] .desktop-nav a.active{background:#eceff3!important;color:#11151a!important}
   html[data-theme="light"] .ghost-btn,html[data-theme="light"] .theme-toggle,html[data-theme="light"] .mobile-menu-button{background:#fff!important;color:#171b21!important;border-color:#cfd6df!important}
   html[data-theme="light"] .search-wrap,html[data-theme="light"] .tab,html[data-theme="light"] .side-card,html[data-theme="light"] .social-list a,html[data-theme="light"] dialog,html[data-theme="light"] .article-cta,html[data-theme="light"] .dashboard-module{background:#fff!important;color:#171b21!important;border-color:#d8dee6!important}
   html[data-theme="light"] .search-wrap input{color:#171b21!important}
   html[data-theme="light"] .tab{color:#4c5663!important}
   html[data-theme="light"] .tab.active{background:#fff0f3!important;color:#b50d2e!important;border-color:#ef9aaa!important}
   html[data-theme="light"] .news-card,html[data-theme="light"] .editorial-grid .news-card{background:#fff!important;border-color:#d8dee6!important;box-shadow:0 8px 24px rgba(20,31,45,.07)!important}
   html[data-theme="light"] .card-body h3 a,html[data-theme="light"] .social-list a{color:#171b21!important}
   html[data-theme="light"] .card-body p,html[data-theme="light"] .side-card p,html[data-theme="light"] .news-excerpt,html[data-theme="light"] .article-lead,html[data-theme="light"] .article-body,html[data-theme="light"] .legal-page p,html[data-theme="light"] dialog p,html[data-theme="light"] dialog li{color:#4f5b68!important}
   html[data-theme="light"] .more-news-title,html[data-theme="light"] .section-heading h2{color:#171b21!important}
   html[data-theme="light"] .about-links{border-color:#d8dee6!important;color:#596574!important}
   html[data-theme="light"] .about-links a{color:#4b5866!important}
   html[data-theme="light"] .install-strip{background:#fff!important;border-color:#d8dee6!important}
   html[data-theme="light"] .install-strip p{color:#5c6875!important}
   html[data-theme="light"] .site-footer{background:#e9edf2!important;color:#171b21!important}
   html[data-theme="light"] .footer-grid p,html[data-theme="light"] .footer-grid>div>a:not(.brand),html[data-theme="light"] .footer-bottom,html[data-theme="light"] .support-footer{color:#5e6976!important;border-color:#ccd3dc!important}
   html[data-theme="light"] .rights-notice{color:#5e6976!important;border-color:#ccd3dc!important}
   html[data-theme="light"] .rights-notice strong,html[data-theme="light"] .rights-notice a{color:#171b21!important}
   html[data-theme="light"] .mobile-nav{background:rgba(255,255,255,.96)!important;border-color:#d2d9e1!important;box-shadow:0 12px 30px rgba(20,31,45,.14)!important}
   html[data-theme="light"] .mobile-nav a{color:#596574!important}
   html[data-theme="light"] .mobile-nav a.active{color:#b50d2e!important}
   html[data-theme="light"] .nav-drawer{background:#fff!important;color:#171b21!important}
   html[data-theme="light"] .drawer-nav a,html[data-theme="light"] .nav-more summary{color:#171b21!important}
   html[data-theme="light"] #rs-support-bar{background:#fff!important;border-bottom-color:#d8dee6!important}
   html[data-theme="light"] #rs-support-bar .rs-support-label,html[data-theme="light"] #rs-support-bar .rs-support-alias strong{color:#171b21!important}
   html[data-theme="light"] #rs-support-bar .rs-support-alias{color:#65717e!important}
   html[data-theme="light"] .empty-state{color:#697582!important;border-color:#cfd6df!important}
   html[data-theme="light"] .kicker-link,html[data-theme="light"] .read-more{color:#a10c29!important}
   html[data-theme="light"] .module-topics,html[data-theme="light"] .module-heading{border-color:#d8dee6!important}
   html[data-theme="light"] .live-empty{background:#fff!important}
   html[data-theme="light"] .live-empty p,html[data-theme="light"] .module-status{color:#687481!important}
   html[data-theme="light"] .standings-module th{background:#edf1f5!important;color:#56616e!important}
   html[data-theme="light"] .standings-module td{color:#39434e!important}
   html[data-theme="light"] dialog::backdrop{background:rgba(20,27,36,.42)}
   @media(max-width:699px){.theme-toggle{width:36px;min-width:36px;height:36px;min-height:36px;font-size:16px!important}}
  `;
  document.head.append(style);
 }

 const apply=theme=>{
  root.dataset.theme=theme;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=theme==='light'?'#f4f6f8':'#07090f';
  const button=document.querySelector('#themeToggle');
  if(button){
   const light=theme==='light';
   button.textContent=light?'🌙':'☀️';
   button.setAttribute('aria-label',light?'Cambiar a tema oscuro':'Cambiar a tema claro');
   button.title=light?'Cambiar a tema oscuro':'Cambiar a tema claro';
   button.setAttribute('aria-pressed',String(light));
  }
 };

 apply(initial);
 const header=document.querySelector('.header-inner');
 if(header&&!document.querySelector('#themeToggle')){
  const button=document.createElement('button');
  button.id='themeToggle';button.type='button';button.className='ghost-btn theme-toggle';
  const menu=header.querySelector('.mobile-menu-button');
  if(menu)header.insertBefore(button,menu);else header.append(button);
  button.addEventListener('click',()=>{
   const next=root.dataset.theme==='light'?'dark':'light';
   try{localStorage.setItem(key,next);}catch{}
   apply(next);
  });
  apply(root.dataset.theme||initial);
 }

 system.addEventListener?.('change',event=>{
  let choice='';try{choice=localStorage.getItem(key)||'';}catch{}
  if(!choice)apply(event.matches?'dark':'light');
 });
})();

// Social: presentación inequívoca, una red por fila con logo grande y nombre completo.
(() => {
 const style=document.createElement('style');
 style.textContent=`
  .social-list{grid-template-columns:1fr!important;gap:9px!important}
  .social-list a{min-height:58px!important;padding:9px 12px!important;gap:13px!important;border-radius:10px!important}
  .social-brand-icon,.rs-social-icon{width:42px!important;height:42px!important;min-width:42px!important;border-radius:10px!important;display:grid!important;place-items:center!important}
  .social-brand-icon svg,.rs-social-icon svg{width:28px!important;height:28px!important}
  .social-copy strong,.rs-social-name{font-size:15px!important;font-weight:950!important}
  .social-copy small,.rs-social-handle{font-size:11px!important}
 `;
 document.head.append(style);
 const enforce=()=>{
  document.querySelectorAll('.social-list a').forEach(a=>{
   const url=a.href;
   let name='';
   if(url.includes('instagram.com'))name='Instagram';
   else if(url.includes('youtube.com'))name='YouTube';
   else if(url.includes('tiktok.com'))name='TikTok';
   else if(url.includes('x.com')||url.includes('twitter.com'))name='X (Twitter)';
   if(!name)return;
   const label=a.querySelector('.social-copy strong,.rs-social-name');
   if(label)label.textContent=name;
  });
 };
 enforce();
 addEventListener('load',()=>setTimeout(enforce,250));
 setTimeout(enforce,900);
})();



/* Navegación unificada de la familia Rana. Barra desplazable. */
(()=>{
 const nav=document.querySelector('.site-header .dynamic-nav');if(!nav||nav.dataset.ranaScrollReady)return;
 nav.dataset.ranaScrollReady='1';nav.id='rsUnifiedNav';
 const here=location.hostname.toLowerCase();
 const current=here.startsWith('f1.')||here==='ranaf1.pages.dev'||document.documentElement.classList.contains('rana-f1-theme')?'f1':here.startsWith('rojo.')||here==='ranarojo.pages.dev'||document.documentElement.classList.contains('rana-rojo-theme')?'rojo':'sports';
 nav.dataset.portal=current;
 const portals=[{key:'sports',name:'RanaSports',url:'https://ranasports.com.ar/'},{key:'rojo',name:'RanaRojo',url:'https://rojo.ranasports.com.ar/'},{key:'f1',name:'RanaF1',url:'https://f1.ranasports.com.ar/'}].filter(p=>p.key!==current);
 const isPortal=a=>portals.some(p=>{try{const u=new URL(a.href);return u.origin===new URL(p.url).origin&&u.pathname==='/'&&!u.hash&&!u.search}catch{return false}});
 let style=document.getElementById('rana-unified-navigation-style');if(!style){style=document.createElement('style');style.id='rana-unified-navigation-style';document.head.append(style)}style.textContent="\n.site-header #rsUnifiedNav{--section-bg:#142d50;--section-fg:#e4e9ef;--section-border:#4d6b90;--section-active:#244a8b;--section-active-fg:#fff;display:flex!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;align-items:center!important;gap:6px!important;padding:6px 0!important;margin:0!important;border-top:1px solid var(--line)!important;overflow:visible!important;flex-wrap:nowrap!important}\n.site-header #rsUnifiedNav[data-portal=\"rojo\"]{--section-bg:#68182c;--section-fg:#fff;--section-border:#b44b61;--section-active:#b51224;--section-active-fg:#fff}\n.site-header #rsUnifiedNav[data-portal=\"f1\"]{--section-bg:#242119;--section-fg:#e8cc8c;--section-border:#827044;--section-active:#d8b15b;--section-active-fg:#171717}\n#rsUnifiedNav>.rana-section-scroll{display:flex!important;flex:1 1 0!important;min-width:0!important;align-items:center!important;gap:5px!important}\n#rsUnifiedNav .rana-section-track{display:flex!important;flex:1 1 0!important;min-width:0!important;gap:6px!important;align-items:center!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;overscroll-behavior-x:contain;scroll-snap-type:x proximity;padding:2px!important}\n#rsUnifiedNav .rana-section-track::-webkit-scrollbar{display:none}\n.site-header #rsUnifiedNav .rana-section-track>a.rana-section,.site-header #rsUnifiedNav>.rana-portal-switch>a{box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;height:40px!important;min-height:40px!important;max-height:40px!important;width:116px!important;min-width:116px!important;flex:0 0 116px!important;padding:4px 6px!important;margin:0!important;border:1px solid var(--section-border)!important;border-radius:7px!important;background:var(--section-bg)!important;color:var(--section-fg)!important;box-shadow:none!important;font-family:Arial,Helvetica,system-ui,sans-serif!important;font-size:12px!important;font-weight:800!important;line-height:1.15!important;text-align:center!important;text-transform:uppercase!important;white-space:normal!important;text-decoration:none!important;scroll-snap-align:start}\n.site-header #rsUnifiedNav .rana-section-track>a.rana-section.active,.site-header #rsUnifiedNav .rana-section-track>a.rana-section[aria-current],.site-header #rsUnifiedNav .rana-section-track>a.rana-section:hover{background:var(--section-active)!important;color:var(--section-active-fg)!important}\n#rsUnifiedNav .rana-scroll-arrow{display:grid!important;place-items:center;flex:0 0 30px!important;width:30px!important;min-width:30px!important;height:40px!important;padding:0!important;border:1px solid var(--section-border)!important;border-radius:7px!important;background:var(--section-bg)!important;color:var(--section-fg)!important;font:700 23px/1 Arial,sans-serif!important;cursor:pointer;box-shadow:none!important}\n#rsUnifiedNav .rana-scroll-arrow:disabled{opacity:.32;cursor:default}\n.site-header #rsUnifiedNav>.rana-portal-switch{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:6px!important;flex:0 0 auto!important;min-width:0!important;margin-left:auto!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest=\"sports\"]{background:#142d50!important;border-color:#4d6b90!important;color:#e4e9ef!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest=\"rojo\"]{background:#b51224!important;border-color:#e45c6f!important;color:#fff!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest=\"f1\"]{background:#171717!important;border-color:#d8b15b!important;color:#d8b15b!important}\n#rsUnifiedNav a:focus-visible,#rsUnifiedNav button:focus-visible{outline:2px solid currentColor!important;outline-offset:-3px}\n#rsUnifiedNav>.rana-portal-switch>a:hover{filter:brightness(1.18)}\nhtml.rana-rojo-theme #rrTopics{display:none!important}\n@media(max-width:1049px){\n.site-header .header-inner>#rsUnifiedNav{grid-column:1/-1!important;grid-row:2!important;display:flex!important;flex-wrap:nowrap!important;gap:5px!important;padding:4px 0!important;overflow:hidden!important;align-items:center!important}\n#rsUnifiedNav>.rana-section-scroll{flex:1 1 0!important;width:auto!important;min-width:0!important;gap:3px!important}\n#rsUnifiedNav .rana-section-track{gap:4px!important;padding:1px!important;min-width:0!important}\n.site-header #rsUnifiedNav .rana-section-track>a.rana-section,.site-header #rsUnifiedNav>.rana-portal-switch>a{height:36px!important;min-height:36px!important;max-height:36px!important;font-size:11px!important;padding:3px 4px!important}\n.site-header #rsUnifiedNav .rana-section-track>a.rana-section{width:100px!important;min-width:100px!important;flex:0 0 100px!important}\n#rsUnifiedNav .rana-scroll-arrow{width:24px!important;min-width:24px!important;flex:0 0 24px!important;height:36px!important;font-size:20px!important}\n.site-header #rsUnifiedNav>.rana-portal-switch{flex:0 0 auto!important;width:auto!important;margin:0!important;gap:4px!important;justify-content:flex-end!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a{width:83px!important;min-width:83px!important;flex:0 0 83px!important;white-space:nowrap!important}\n}\n@media(max-width:480px){\n.site-header #rsUnifiedNav .rana-section-track>a.rana-section,.site-header #rsUnifiedNav>.rana-portal-switch>a{width:78px!important;min-width:78px!important;flex:0 0 78px!important;font-size:10px!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a{width:70px!important;min-width:70px!important;flex:0 0 70px!important;letter-spacing:-.15px!important;padding:2px!important}\n#rsUnifiedNav .rana-scroll-arrow{width:21px!important;min-width:21px!important;flex:0 0 21px!important}\n}\n\n/* Iconos originales de acceso entre portales. */\n.site-header #rsUnifiedNav>.rana-portal-switch>a{width:40px!important;min-width:40px!important;max-width:40px!important;flex:0 0 40px!important;height:40px!important;min-height:40px!important;max-height:40px!important;padding:0!important;overflow:hidden!important;border-radius:7px!important}\n.site-header #rsUnifiedNav>.rana-portal-switch>a>img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;border-radius:0!important}\n@media(max-width:1049px){.site-header #rsUnifiedNav>.rana-portal-switch>a{width:36px!important;min-width:36px!important;max-width:36px!important;flex:0 0 36px!important;height:36px!important;min-height:36px!important;max-height:36px!important;padding:0!important}}\n";
 const mk=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e};
 const scroll=mk('div','rana-section-scroll'),track=mk('div','rana-section-track');track.setAttribute('aria-label','Secciones desplazables');
 const arrow=(dir,label,symbol)=>{const b=mk('button','rana-scroll-arrow');b.type='button';b.setAttribute('aria-label',label);b.textContent=symbol;b.addEventListener('click',()=>track.scrollBy({left:dir*Math.max(116,track.clientWidth*.8),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));return b};
 const prev=arrow(-1,'Ver secciones anteriores','‹'),next=arrow(1,'Ver más secciones','›');scroll.append(prev,track,next);
 const group=mk('div','rana-portal-switch');group.setAttribute('role','group');group.setAttribute('aria-label','Otros portales Rana');
 const brandIcons={"sports":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\" width=\"40\" height=\"40\" aria-hidden=\"true\" focusable=\"false\" style=\"display:block;width:100%;height:100%\"><rect width=\"512\" height=\"512\" fill=\"#244a8b\"/><path d=\"M129 123H338V149H364V246H338V272H304L380 390H313L237 272H190V390H129Z M190 175H303V221H190Z\" fill=\"#fff\" fill-rule=\"evenodd\"/></svg>","rojo":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\" width=\"40\" height=\"40\" aria-hidden=\"true\" focusable=\"false\" style=\"display:block;width:100%;height:100%\"><rect width=\"512\" height=\"512\" fill=\"#b51224\"/><path d=\"M129 123H338V149H364V246H338V272H304L380 390H313L237 272H190V390H129Z M190 175H303V221H190Z\" fill=\"#fff\" fill-rule=\"evenodd\"/></svg>","f1":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\" width=\"40\" height=\"40\" aria-hidden=\"true\" focusable=\"false\" style=\"display:block;width:100%;height:100%\"><rect width=\"512\" height=\"512\" fill=\"#171717\"/><path d=\"M129 123H338V149H364V246H338V272H304L380 390H313L237 272H190V390H129Z M190 175H303V221H190Z\" fill=\"#d8b15b\" fill-rule=\"evenodd\"/></svg>"};for(const p of portals){const a=mk('a','');a.href=p.url;a.dataset.dest=p.key;a.title='Ir a '+p.name;a.setAttribute('aria-label','Ir a '+p.name);a.innerHTML=brandIcons[p.key];group.append(a)}
 function state(){prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2}
 function active(){const hash=location.hash|| (current==='rojo'?'#independiente':'#ultimas');if(current!=='f1'){for(const a of track.querySelectorAll('a')){const selected=a.hash===hash;a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}const selected=track.querySelector('.active,[aria-current="page"]');if(selected){const t=track.getBoundingClientRect(),r=selected.getBoundingClientRect();if(r.left<t.left||r.right>t.right)track.scrollLeft+=r.left-t.left}state()}
 function refresh(){const incoming=[...nav.children].filter(x=>x.tagName==='A');if(incoming.length){const offset=track.scrollLeft;track.replaceChildren(...incoming.filter(a=>!isPortal(a)).map(a=>{a.classList.add('rana-section');return a}));for(const a of incoming)if(a.parentNode===nav)a.remove();track.scrollLeft=offset}for(const old of [...nav.children])if(old!==scroll&&old!==group&&old.classList.contains('rana-portal-switch'))old.remove();if(scroll.parentNode!==nav)nav.prepend(scroll);if(group.parentNode!==nav)nav.append(group);active();requestAnimationFrame(state)}
 track.addEventListener('scroll',state,{passive:true});addEventListener('resize',state);addEventListener('hashchange',active);if(typeof ResizeObserver==='function')new ResizeObserver(state).observe(track);
 refresh();document.addEventListener('ranasports:navigation-ready',refresh);new MutationObserver(refresh).observe(nav,{childList:true});
})();

/* Shared header: ensure every article and legacy page uses the same slogan and author link. */
(()=>{const fix=()=>{const header=document.querySelector('.site-header');if(!header)return;const old=header.querySelector('.header-inner > .brand');if(old&&!old.querySelector('.rana-byline-v3')){const template=document.createElement('template');template.innerHTML="<div class=\"brand rana-brand-links\"><a class=\"rana-brand-home\" href=\"./\" aria-label=\"RanaRojo inicio\"></a><img class=\"brand-frog\" src=\"assets/icon-192.png?v=20261213-solid-icon-v1\" alt=\"\" width=\"64\" height=\"56\"><span class=\"brand-copy\"><b>Rana<span>Rojo</span></b><span class=\"rana-byline-v3\" style=\"display:block!important;white-space:nowrap!important;font-family:Arial,Helvetica,sans-serif!important;font-weight:400!important;text-transform:none!important;letter-spacing:0!important;line-height:1.15!important;margin-top:2px!important\">Noticias cortitas y al pie. · <strong style=\"font-weight:700!important;color:inherit!important\">Por <a class=\"rana-author-link\" href=\"https://www.youtube.com/@RanaMatiusTV\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ver RanaGol en YouTube\" aria-label=\"Ver el canal RanaGol en YouTube\" style=\"color:inherit!important;font:inherit!important;font-weight:700!important;text-decoration:none\">@RanaMatiusTV</a></strong></span></span></div>";old.replaceWith(template.content);}const brand=header.querySelector('.header-inner > .brand');if(brand){const home=brand.querySelector('.rana-brand-home');if(home)home.href='/';const logo=brand.querySelector('.brand-frog');if(logo){const src=logo.getAttribute('src');if(src&&src.startsWith('assets/'))logo.setAttribute('src','/'+src);}}for(const [id,css] of [["rana-compact-byline","html body .brand-copy>.rana-byline-v3{display:block!important;visibility:visible!important;opacity:1!important;font-family:Arial,Helvetica,sans-serif!important;font-size:10px!important;line-height:1.15!important;font-weight:400!important;letter-spacing:0!important;text-transform:none!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;color:var(--muted,#b9b5ad)!important;margin:2px 0 0!important;padding:0!important}html body .brand-copy>.rana-byline-v3>strong{font:inherit!important;font-weight:700!important;color:inherit!important}html body .site-header .header-inner>.brand .brand-copy{display:flex!important;flex-direction:column!important;align-items:flex-start!important;min-width:0!important;overflow:visible!important}html body .site-header .header-inner>.brand .brand-copy>.rana-byline-v3{font-size:10px!important}@media(max-width:699px){html body .site-header .header-inner>.brand .brand-copy>.rana-byline-v3{font-size:clamp(7px,2.05vw,8.5px)!important;line-height:1.15!important}html body .site-header .header-inner>.brand .brand-copy{overflow:visible!important}}@media(max-width:340px){html body .site-header .header-inner>.brand .brand-copy>.rana-byline-v3{white-space:normal!important}}"],["rana-author-link-style",".brand.rana-brand-links{position:relative!important}.brand.rana-brand-links>.rana-brand-home{position:absolute;inset:0;z-index:1;border-radius:4px}.brand.rana-brand-links .rana-author-link{position:relative;z-index:2;pointer-events:auto;cursor:pointer;color:inherit!important;font:inherit!important;font-weight:700!important;text-decoration:none}.brand.rana-brand-links .rana-author-link:hover,.brand.rana-brand-links .rana-author-link:focus-visible{text-decoration:underline!important}.brand.rana-brand-links .rana-brand-home:focus-visible,.brand.rana-brand-links .rana-author-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}"]]){if(!document.getElementById(id)){const s=document.createElement('style');s.id=id;s.textContent=css;document.head.append(s);}}};fix();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});window.addEventListener('pageshow',fix);})();
