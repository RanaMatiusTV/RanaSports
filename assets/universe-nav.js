
/* Navegación unificada de la familia Rana. Independiente del feed y del contenido. */
(()=>{
 const nav=document.querySelector('.site-header .dynamic-nav');if(!nav||nav.dataset.ranaUnified)return;
 nav.dataset.ranaUnified='1';nav.id='rsUnifiedNav';
 const here=location.hostname.toLowerCase();
 const current=here.startsWith('f1.')||here==='ranaf1.pages.dev'||document.documentElement.classList.contains('rana-f1-theme')?'f1':here.startsWith('rojo.')||here==='ranarojo.pages.dev'||document.documentElement.classList.contains('rana-rojo-theme')?'rojo':'sports';
 const portals=[{key:'sports',name:'RanaSports',url:'https://ranasports.com.ar/'},{key:'rojo',name:'RanaRojo',url:'https://rojo.ranasports.com.ar/'},{key:'f1',name:'RanaF1',url:'https://f1.ranasports.com.ar/'}];
 const targets=portals.filter(p=>p.key!==current);
 const isPortal=a=>targets.some(p=>{try{const u=new URL(a.href);return u.origin===new URL(p.url).origin&&u.pathname==='/'&&!u.hash&&!u.search}catch{return false}});
 nav.dataset.portal=current;
 const style=document.createElement('style');style.id='rana-unified-navigation-style';
 style.textContent=`
 .site-header #rsUnifiedNav{--section-bg:#142d50;--section-fg:#e4e9ef;--section-border:#4d6b90;--section-active:#244a8b;--section-active-fg:#fff;display:flex!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;align-items:center!important;gap:6px!important;padding:6px 0!important;margin:0!important;border-top:1px solid var(--line)!important;overflow:visible!important;flex-wrap:wrap!important}
 .site-header #rsUnifiedNav[data-portal="rojo"]{--section-bg:#68182c;--section-fg:#fff;--section-border:#b44b61;--section-active:#b51224;--section-active-fg:#fff}
 .site-header #rsUnifiedNav[data-portal="f1"]{--section-bg:#242119;--section-fg:#e8cc8c;--section-border:#827044;--section-active:#d8b15b;--section-active-fg:#171717}
 .site-header #rsUnifiedNav>a.rana-section,.site-header #rsUnifiedNav>.rana-portal-switch>a{box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;height:40px!important;min-height:40px!important;max-height:40px!important;width:116px!important;min-width:116px!important;flex:0 0 116px!important;padding:4px 6px!important;margin:0!important;border:1px solid var(--section-border)!important;border-radius:7px!important;background:var(--section-bg)!important;color:var(--section-fg)!important;box-shadow:none!important;font-family:Arial,Helvetica,system-ui,sans-serif!important;font-size:12px!important;font-weight:800!important;line-height:1.15!important;text-align:center!important;text-transform:none!important;white-space:normal!important;text-decoration:none!important}
 .site-header #rsUnifiedNav>a.rana-section.active,.site-header #rsUnifiedNav>a.rana-section[aria-current="page"],.site-header #rsUnifiedNav>a.rana-section:hover{background:var(--section-active)!important;color:var(--section-active-fg)!important}
 .site-header #rsUnifiedNav>.rana-portal-switch{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:6px!important;min-width:0!important;margin-left:auto!important}
 .site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest="sports"]{background:#142d50!important;border-color:#4d6b90!important;color:#e4e9ef!important}
 .site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest="rojo"]{background:#b51224!important;border-color:#e45c6f!important;color:#fff!important}
 .site-header #rsUnifiedNav>.rana-portal-switch>a[data-dest="f1"]{background:#171717!important;border-color:#d8b15b!important;color:#d8b15b!important}
 .site-header #rsUnifiedNav>.rana-portal-switch>a:hover{filter:brightness(1.18)}
 .site-header #rsUnifiedNav a:focus-visible{outline:2px solid currentColor!important;outline-offset:2px}
 @media(max-width:1049px){
 .site-header .header-inner>#rsUnifiedNav{grid-column:1/-1!important;grid-row:2!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important;padding:5px 0!important;overflow:visible!important}
 .site-header #rsUnifiedNav>a.rana-section{width:100%!important;min-width:0!important;flex:none!important;font-size:11px!important;height:40px!important;min-height:40px!important;max-height:40px!important;padding:3px 2px!important}
 .site-header #rsUnifiedNav[data-portal="sports"]>a.rana-section[href$="#otros"]{display:none!important}
 .site-header #rsUnifiedNav>.rana-portal-switch{grid-column:1/-1!important;margin:0!important;justify-content:flex-end!important}
 .site-header #rsUnifiedNav>.rana-portal-switch>a{width:100px!important;min-width:100px!important;flex:0 0 100px!important;height:30px!important;min-height:30px!important;max-height:30px!important;font-size:11px!important}
 }
`;
 document.head.append(style);
 function refresh(){
  for(const a of [...nav.children])if(a.tagName==='A'){if(isPortal(a))a.remove();else if(!a.classList.contains('rana-section'))a.classList.add('rana-section')}
  let group=nav.querySelector(':scope > .rana-portal-switch');
  if(!group){group=document.createElement('div');group.className='rana-portal-switch';group.setAttribute('role','group');group.setAttribute('aria-label','Otros portales Rana');for(const p of targets){const a=document.createElement('a');a.href=p.url;a.textContent=p.name;a.dataset.dest=p.key;a.setAttribute('aria-label','Ir a '+p.name);group.append(a)}nav.append(group)}
 }
 refresh();
 document.addEventListener('ranasports:navigation-ready',refresh);
 new MutationObserver(refresh).observe(nav,{childList:true});
})();
