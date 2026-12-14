// Cloudflare Pages: same-origin access to the verified shared news feed.
export async function onRequestGet() {
 const upstreams=['https://ranasports.com.ar/assets/news-live.csv','https://raw.githubusercontent.com/RanaMatiusTV/RanaSports/main/assets/news-live.csv'];
 for(const source of upstreams){
  try{
   const url=new URL(source);url.searchParams.set('_rr',Date.now().toString());
   const r=await fetch(url,{headers:{'Cache-Control':'no-cache'},cf:{cacheTtl:0,cacheEverything:false}});
   if(!r.ok)continue;const body=await r.text();
   if(!body.replace(/^\uFEFF/,'').startsWith('Publicar,Fecha,Hora,'))continue;
   return new Response(body,{headers:{'Content-Type':'text/csv; charset=utf-8','Cache-Control':'no-store, max-age=0'}});
  }catch{}
 }
 return new Response('Feed unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
}
