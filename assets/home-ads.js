/* One responsive, consent-gated display unit on each portal's main home.
   Never refresh ads on feed updates or on filtering. Article units are separate. */
(() => {
  'use strict';
  if (window.RS_HOME_ADS) return;
  const publisher='ca-pub-5023403337037198', slot='8415787739';
  const node=document.createElement('aside');
  node.className='rs-home-ad'; node.id='rsHomeAd'; node.hidden=true;
  node.setAttribute('aria-label','Publicidad');
  const css=document.createElement('style');
  css.textContent=`
    #newsGrid>.rs-home-ad{box-sizing:border-box;display:block;width:100%;max-width:100%;min-width:0;margin:12px 0;clear:both;grid-column:1/-1}
    #newsGrid>.rs-home-ad[hidden],#newsGrid>.rs-home-ad[data-fill="unfilled"]{display:none!important}
    #newsGrid>.rs-home-ad .rs-home-ad-label{display:none;color:var(--muted,#888);text-align:center;font-size:10px;letter-spacing:.08em;margin:0 0 6px;text-transform:uppercase}
    #newsGrid>.rs-home-ad[data-fill="filled"] .rs-home-ad-label{display:block}
    @media(min-width:1050px){
      #ultimas.portal-layout #newsGrid.single-featured:has(>.rs-home-ad:not([hidden]):not([data-fill="unfilled"])){grid-template-rows:210px 210px auto auto auto!important}
      #ultimas.portal-layout #newsGrid.single-featured>.rs-home-ad{grid-column:1/-1!important;grid-row:3!important}
      #ultimas.portal-layout #newsGrid.single-featured:has(>.rs-home-ad:not([hidden]):not([data-fill="unfilled"]))>#moreNewsTitle{grid-row:4!important}
      #ultimas.portal-layout #newsGrid.single-featured:has(>.rs-home-ad:not([hidden]):not([data-fill="unfilled"]))>.latest-columns{grid-row:5!important}
    }
  `;
  document.head.append(css);
  let eligible=false, started=false, requested=false, consentReady=false, tcf=null, allowed=false, pending=false;
  const home=()=>{
    const path=location.pathname.replace(/\/index\.html$/,'/');
    const hash=location.hash.toLowerCase();
    const series=new URLSearchParams(location.search).get('serie');
    return path==='/' && ['', '#ultimas', '#independiente', '#todas'].includes(hash) && (!series||series==='todas');
  };
  const visibleHome=()=>eligible&&home()&&node.isConnected;
  function show(){
    const valid=visibleHome()&&allowed;
    node.hidden=!valid;
    if(!valid||requested||pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      if(!visibleHome()||!allowed){node.hidden=true;return;}
      if(node.getBoundingClientRect().width<1){node.hidden=true;return;}
      const label=document.createElement('span');
      label.className='rs-home-ad-label';label.textContent='Publicidad';
      const ins=document.createElement('ins');
      ins.className='adsbygoogle';ins.style.cssText='display:block';
      ins.setAttribute('data-ad-client',publisher);
      ins.setAttribute('data-ad-slot',slot);
      ins.setAttribute('data-ad-format','horizontal');
      ins.setAttribute('data-full-width-responsive','false');
      node.append(label,ins);
      const observe=new MutationObserver(()=>{
        const value=ins.getAttribute('data-ad-status');
        if(value)node.setAttribute('data-fill',value);
      });
      observe.observe(ins,{attributes:true,attributeFilter:['data-ad-status']});
      requested=true;
      try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}
      catch(e){node.setAttribute('data-fill','unfilled');console.warn('RanaSports portada: anuncio no disponible',e);}
    });
  }
  function reconsider(){
    allowed=Boolean(tcf&&(tcf.gdprApplies===false||(tcf.gdprApplies===true&&consentReady&&
      ['tcloaded','useractioncomplete'].includes(tcf.eventStatus)&&tcf.purpose?.consents?.[1]===true&&tcf.vendor?.consents?.[755]===true)));
    show();
  }
  function begin(){
    if(started||!visibleHome())return;
    started=true;
    window.googlefc=window.googlefc||{};window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
    window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{
      if(typeof window.__tcfapi!=='function')return;
      window.__tcfapi('addEventListener',0,(data,success)=>{if(success){tcf=data;reconsider();}});
    }});
    window.googlefc.callbackQueue.push({CONSENT_DATA_READY:()=>{consentReady=true;reconsider();}});
    if(!document.querySelector('script[src*="pagead/js/adsbygoogle.js"]')){
      const loader=document.createElement('script');loader.async=true;loader.crossOrigin='anonymous';
      loader.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher;
      loader.addEventListener('error',()=>{node.hidden=true;},{once:true});
      document.head.append(loader);
    }
  }
  function sync(enabled){eligible=Boolean(enabled);begin();show();}
  window.RS_HOME_ADS={node,sync};
  window.addEventListener('hashchange',()=>{begin();show();});
  window.addEventListener('resize',()=>{if(!requested)show();});
})();