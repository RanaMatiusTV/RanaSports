(() => {
  const detail=document.querySelector('[data-rs-share]')||document.querySelector('#newsDetail')||document.querySelector('#detail');
  if(!detail)return;

  // Older generated articles also load this script, so they share the same layout.
  const shell=detail.closest('.article-shell');
  if(shell){
    shell.classList.add('rs-article-layout');
    if(!document.getElementById('rs-article-layout-css')){
      const css=document.createElement('link');
      css.id='rs-article-layout-css';css.rel='stylesheet';
      css.href=new URL('article-layout.css?v=20261216-article-layout-v1',document.currentScript.src).href;
      document.head.append(css);
    }
    const back=shell.querySelector(':scope > .kicker-link,:scope > .back');
    if(back)back.textContent='← Volver a las noticias';
  }

  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const current=()=>({title:(detail.querySelector('h1')?.textContent||document.title||'RanaSports').trim(),url:detail.dataset.rsShareUrl||location.href});

  function shareURL(base,title,url){
    const t=encodeURIComponent(title),u=encodeURIComponent(url);
    if(base==='x')return `https://twitter.com/intent/tweet?text=${t}&url=${u}`;
    if(base==='facebook')return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    if(base==='whatsapp')return `https://wa.me/?text=${t}%20${u}`;
    if(base==='telegram')return `https://t.me/share/url?url=${u}&text=${t}`;
    return url;
  }

  async function copyLink(btn){
    const {url}=current();
    try{await navigator.clipboard.writeText(url);btn.textContent='✓ ENLACE COPIADO';setTimeout(()=>btn.textContent='🔗 COPIAR ENLACE',1800);}
    catch{prompt('Copiá este enlace:',url);}
  }

  function build(){
    if(detail.hidden||detail.querySelector('.rs-share-wrap'))return;
    const h1=detail.querySelector('h1');if(!h1)return;
    const wrap=document.createElement('div');wrap.className='rs-share-wrap';
    wrap.innerHTML=`
      <button class="rs-share-main" type="button" aria-expanded="false">↗ COMPARTIR</button>
      <div class="rs-share-menu" hidden>
        <button type="button" data-native>Compartir…</button>
        <a data-share="whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a data-share="x" target="_blank" rel="noopener noreferrer">X</a>
        <a data-share="facebook" target="_blank" rel="noopener noreferrer">Facebook</a>
        <a data-share="telegram" target="_blank" rel="noopener noreferrer">Telegram</a>
        <button type="button" data-copy>🔗 COPIAR ENLACE</button>
      </div>`;
    h1.insertAdjacentElement('afterend',wrap);
    const main=wrap.querySelector('.rs-share-main'),menu=wrap.querySelector('.rs-share-menu');
    const sync=()=>{const {title,url}=current();wrap.querySelectorAll('[data-share]').forEach(a=>a.href=shareURL(a.dataset.share,title,url));};
    sync();
    main.addEventListener('click',()=>{const opening=menu.hidden;menu.hidden=!opening;main.setAttribute('aria-expanded',opening?'true':'false');sync();});
    wrap.querySelector('[data-copy]').addEventListener('click',e=>copyLink(e.currentTarget));
    const native=wrap.querySelector('[data-native]');
    if(!navigator.share)native.hidden=true;
    else native.addEventListener('click',async()=>{const {title,url}=current();try{await navigator.share({title,text:title,url});}catch{}});
    document.addEventListener('click',e=>{if(!wrap.contains(e.target)){menu.hidden=true;main.setAttribute('aria-expanded','false');}});
  }

  const style=document.createElement('style');style.textContent=`
    .rs-share-wrap{position:relative;margin:12px 0 18px;display:inline-block}
    .rs-share-main,.rs-share-menu button,.rs-share-menu a{font:inherit}
    .rs-share-main{border:1px solid #35404b;background:#11171d;color:#fff;border-radius:999px;padding:9px 13px;font-size:.78rem;font-weight:900;letter-spacing:.04em;cursor:pointer}
    .rs-share-menu{position:absolute;z-index:40;top:calc(100% + 8px);left:0;min-width:190px;padding:7px;background:#10151b;border:1px solid #2a333d;border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,.34)}
    .rs-share-menu a,.rs-share-menu button{display:block;width:100%;box-sizing:border-box;border:0;background:transparent;color:#eef2f6;text-align:left;text-decoration:none;padding:10px 11px;border-radius:8px;font-size:.86rem;cursor:pointer}
    .rs-share-menu a:hover,.rs-share-menu button:hover{background:#1a222b}
    .rs-share-menu[hidden],.rs-share-menu [hidden]{display:none!important}
    @media(max-width:699px){.rs-share-main{padding:8px 12px}.rs-share-menu{position:fixed;left:12px;right:12px;bottom:calc(94px + env(safe-area-inset-bottom,0px));top:auto;min-width:0}}
  `;document.head.append(style);

  build();
  new MutationObserver(build).observe(detail,{childList:true,subtree:true});
})();


;(()=>{if(window.RS_SECTION_SHARE_READY||document.querySelector('script[src*="share-sections-20261223.js"]'))return;const s=document.createElement('script');s.src='/assets/share-sections-20261223.js';s.defer=true;document.head.append(s)})();

;(()=>{if(!document.querySelector('#newsDetail,#detail')||document.querySelector('script[src*="/assets/article-ads.js"]'))return;const s=document.createElement('script');s.src='/assets/article-ads.js?v=20261231-inarticle-v1';s.defer=true;document.head.append(s)})();

// CTA editorial exclusivo de notas de Independiente en RanaSports.
;(()=>{
 if(location.hostname.replace(/^www\./i,'')!=='ranasports.com.ar')return;
 const detail=document.querySelector('#newsDetail,#detail');if(!detail)return;
 const category=()=>{
  if(window.RS_ARTICLE_DATA?.category)return String(window.RS_ARTICLE_DATA.category).toLowerCase();
  try{const id=window.RS_ARTICLE_ID||new URL(location.href).searchParams.get('n')||'';const code=id.replace(/-/g,'+').replace(/_/g,'/');const decoded=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code+'='.repeat((4-code.length%4)%4)),ch=>ch.charCodeAt(0))));if(Array.isArray(decoded))return String(decoded[0]).toLowerCase();}catch{}
  return (detail.querySelector('.meta .badge')?.textContent||'').trim().toLowerCase();
 };
 const css=document.createElement('style');css.id='rs-rojo-article-cta-style';css.textContent=`
 .rs-rojo-article-cta{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:24px 0 18px;padding:15px 16px;border:1px solid #ba1738;border-radius:12px;background:rgba(186,23,56,.08);box-sizing:border-box}
 .rs-rojo-article-cta strong{display:block;color:var(--text,inherit);font-size:.95rem;font-weight:800;line-height:1.35}
 .rs-rojo-article-cta a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;background:#b70e2f;color:#fff!important;font-weight:800;font-size:.88rem;border-radius:8px;padding:10px 14px;text-decoration:none!important;text-align:center;line-height:1.25}
 .rs-rojo-article-cta a:hover{background:#990a26}.rs-rojo-article-cta a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
 @media(max-width:540px){.rs-rojo-article-cta a{width:100%}}
 `;document.head.append(css);
 function mount(){
  const prior=detail.querySelector(':scope > .rs-rojo-article-cta');
  if(category()!=='independiente'||!detail.querySelector('.article-body')){prior?.remove();return;}
  if(prior)return;
  const body=detail.querySelector('.article-body'),box=document.createElement('aside');box.className='rs-rojo-article-cta';box.setAttribute('aria-label','Más información sobre Independiente');
  const label=document.createElement('strong');label.textContent='Toda la actualidad del Rojo';
  const a=document.createElement('a');a.href='https://rojo.ranasports.com.ar/';a.textContent='Más noticias de Independiente en RanaRojo →';
  box.append(label,a);body.after(box);
 }
 mount();document.addEventListener('ranasports:news-updated',mount);new MutationObserver(mount).observe(detail,{childList:true,subtree:true});
})();
