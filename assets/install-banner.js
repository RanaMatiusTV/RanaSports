/* RanaRojo: independent PWA installation for desktop and mobile. */
(()=>{'use strict';
 if(window.__rrInstallV2)return;window.__rrInstallV2=true;
 const key='rr-pwa-installed-v2',dismissKey='rr-pwa-dismissed-v2';
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/android/i.test(navigator.userAgent);
 const read=(store,k)=>{try{return window[store].getItem(k)==='1'}catch{return false}};
 const save=(store,k)=>{try{window[store].setItem(k,'1')}catch{}};
 let promptEvent=null,banner=null,installed=standalone()||read('localStorage',key),busy=false;
 const buttons=()=>[...document.querySelectorAll('#installBtn,#installBtn2')];
 function hide(){banner?.remove();banner=null}
 function confirmed(){installed=true;save('localStorage',key);hide();buttons().forEach(b=>b.hidden=true);const strip=document.querySelector('.install-strip');if(strip)strip.hidden=true;const dialog=document.querySelector('#installDialog');if(dialog?.open)dialog.close()}
 if(standalone())confirmed();
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;if(!installed)buttons().forEach(b=>b.hidden=false)});
 window.addEventListener('appinstalled',()=>{promptEvent=null;confirmed()});
 matchMedia('(display-mode: standalone)').addEventListener?.('change',()=>{if(standalone())confirmed()});
 function instructions(){return ios?'En Safari, tocá Compartir, elegí «Añadir a pantalla de inicio» y confirmá.':android?'Abrí el menú ⋮ de Chrome y tocá «Instalar aplicación» o «Añadir a pantalla principal». Si estás dentro de otra app, abrí RanaRojo en Chrome.':'Abrí el menú del navegador y elegí «Instalar RanaRojo» o «Instalar este sitio como aplicación».'}
 function manual(){const help=banner?.querySelector('.rs-browser-install-help');if(help){help.textContent=instructions();help.hidden=false;return}const d=document.querySelector('#installDialog'),text=document.querySelector('#installInstructions');if(d&&text){text.textContent=instructions();if(!d.open)d.showModal()}else show(true)}
 async function install(){if(installed||standalone()||busy)return;if(!promptEvent){manual();return}busy=true;const e=promptEvent;promptEvent=null;try{await e.prompt();const choice=await e.userChoice;if(choice?.outcome==='accepted'){hide();}else manual()}catch{manual()}finally{busy=false}}
 function show(manualOpen=false){if(banner||installed||standalone()||(!manualOpen&&read('sessionStorage',dismissKey)))return;
  banner=document.createElement('aside');banner.className='rs-browser-install';banner.setAttribute('aria-label','Instalar RanaRojo como aplicación');banner.innerHTML='<img class="rs-browser-install-logo" src="/assets/icon-192.png?v=20261213-solid-icon-v1" alt="" width="52" height="52"><div class="rs-browser-install-copy"><strong>Instalar RanaRojo en tu celular</strong><span>rojo.ranasports.com.ar</span></div><button type="button" class="rs-browser-install-action">Instalar</button><button type="button" class="rs-browser-install-close" aria-label="Cerrar aviso de instalación">×</button><p class="rs-browser-install-help" hidden></p>';
  document.body.append(banner);banner.querySelector('.rs-browser-install-close').onclick=()=>{save('sessionStorage',dismissKey);hide()};banner.querySelector('.rs-browser-install-action').onclick=install;
  if(manualOpen)manual();
 }
 function start(){if(installed||standalone()){confirmed();return}buttons().forEach(b=>{b.hidden=false;b.addEventListener('click',install)});document.querySelector('#installDialog .dialog-close')?.addEventListener('click',()=>document.querySelector('#installDialog')?.close());setTimeout(()=>show(),600);
 // Check only this exact web app. Never treat an installed RanaSports app as RanaRojo.
 if(typeof navigator.getInstalledRelatedApps==='function')navigator.getInstalledRelatedApps().then(apps=>{if(apps.some(a=>a.platform==='webapp'&&[a.id,a.url].some(v=>{if(!v)return false;try{return new URL(v).origin===location.origin}catch{return false}})))confirmed()}).catch(()=>{});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();