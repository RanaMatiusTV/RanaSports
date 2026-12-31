/* One manually placed AdSense in-article unit. No Auto Ads or refresh. */
(()=>{'use strict';
 if(window.RS_ARTICLE_ADS_READY)return;window.RS_ARTICLE_ADS_READY=true;
 const publisher='ca-pub-5023403337037198',slot='1415572605';
 let started=false,allowed=false,requested=false,consentDataReady=false,tcf=null;
 function article(){
   const detail=document.querySelector('#newsDetail,#detail:not([hidden])');
   if(!detail||detail.hidden||!window.RS_ARTICLE_DATA?.title)return null;
   const body=detail.querySelector('.article-body');
   if(!body||!detail.querySelector('h1'))return null;
   const paragraphs=[...body.querySelectorAll(':scope > p:not(.article-f1-link)')].filter(p=>p.textContent.trim().length>35);
   if(paragraphs.length<2)return null;
   return {detail,body,paragraphs};
 }
 function preferences(detail){
   const host=detail.querySelector('.article-sources,.sources')||detail;
   if(host.querySelector('a.rs-ad-privacy'))return;
   const p=document.createElement('p'),a=document.createElement('a');
   a.href='/consentimiento.html';a.className='rs-ad-privacy';a.textContent='Preferencias de privacidad y cookies';
   p.append(a);host.append(p);
 }
 function mount(){
   const current=article();if(!current)return;
   const {detail,body,paragraphs}=current;preferences(detail);
   if(!allowed||requested||body.querySelector('.rs-article-ad'))return;
   const wrapper=document.createElement('aside');wrapper.className='rs-article-ad';wrapper.setAttribute('aria-label','Publicidad');wrapper.style.cssText='margin:24px 0;max-width:100%;min-width:0;clear:both';
   const ad=document.createElement('ins');ad.className='adsbygoogle';ad.style.cssText='display:block;text-align:center';
   ad.setAttribute('data-ad-layout','in-article');ad.setAttribute('data-ad-format','fluid');ad.setAttribute('data-ad-client',publisher);ad.setAttribute('data-ad-slot',slot);
   wrapper.append(ad);paragraphs[1].after(wrapper);
   requested=true;
   try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){console.warn('RanaSports: anuncio no disponible',e);}
 }
 function reconsider(){
   // Outside the regulated region, Google explicitly reports gdprApplies=false.
   // In the regulated region require a completed TCF choice and affirmative Google storage consent.
   // Google handles further purpose/vendor checks and permitted ad selection itself.
   allowed=Boolean(tcf&&(tcf.gdprApplies===false||(tcf.gdprApplies===true&&consentDataReady&&
    ['tcloaded','useractioncomplete'].includes(tcf.eventStatus)&&tcf.purpose?.consents?.[1]===true&&tcf.vendor?.consents?.[755]===true)));
   mount();
 }
 function begin(){
   const current=article();if(!current)return;preferences(current.detail);
   if(started){mount();return;}started=true;
   window.googlefc=window.googlefc||{};window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
   window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{
     if(typeof window.__tcfapi!=='function')return;
     window.__tcfapi('addEventListener',0,(data,success)=>{if(success){tcf=data;reconsider();}});
   }});
   window.googlefc.callbackQueue.push({CONSENT_DATA_READY:()=>{consentDataReady=true;reconsider();}});
   if(!document.querySelector('script[src*="pagead/js/adsbygoogle.js"]')){
     const loader=document.createElement('script');loader.async=true;loader.crossOrigin='anonymous';loader.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher;document.head.append(loader);
   }
 }
 const css=document.createElement('style');css.textContent='.rs-article-ad ins[data-ad-status="unfilled"]{display:none!important}.rs-article-ad:has(ins[data-ad-status="unfilled"]){display:none!important}.rs-ad-privacy{font-size:.85em;text-decoration:underline}';document.head.append(css);
 document.addEventListener('ranasports:news-updated',begin);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();
