// Serve clean article URLs on RanaRojo, without navigating to RanaSports.
const origin='https://ranasports.com.ar';
const escaped=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jsonString='"(?:[^"\\\\]|\\\\.)*"';
export async function onRequestGet({request,env,params}){
 const url=new URL(request.url),slug=String(params.slug||'');
 if(!/^[a-z0-9-]{1,180}$/.test(slug))return new Response('Noticia no disponible',{status:404});
 const base=await env.ASSETS.fetch(new Request(new URL('/noticia',url),{method:'GET'}));
 if(!base.ok)return base;
 let html=await base.text();
 if(!html.includes('<base href="/">'))html=html.replace('<head>','<head><base href="/">');
 const localCompact=/^.+-s\d{8}-[a-f0-9]{16}$/.test(slug);
 const sourceSlug=slug==='urgente-traspaso-mando-independiente-s20261217-575013439f3c00b4'?'urgente-e213ed3a':slug;
 if(!localCompact||sourceSlug!==slug){
  try{
   const source=await fetch(origin+'/futbol/'+sourceSlug+'/',{signal:AbortSignal.timeout(5000)});
   if(source.ok&&new URL(source.url).origin===origin){
    const body=await source.text();
    const tokenMatch=body.match(new RegExp('window\\.RS_ARTICLE_ID=('+jsonString+')'));
    if(tokenMatch){
     const token=JSON.parse(tokenMatch[1]);
     const raw=atob(token.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-token.length%4)%4));
     const identity=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
     if(identity[0]!=='independiente')return new Response('Noticia no disponible en RanaRojo',{status:404});
     const safe=JSON.stringify(token).replace(/</g,'\\u003c');
     const csvMatch=body.match(new RegExp('window\\.RS_ARTICLE_CSV=('+jsonString+')'));
     const csv=csvMatch?JSON.stringify(JSON.parse(csvMatch[1])).replace(/</g,'\\u003c'):'""';
     const title=escaped(identity[2]+' | RanaRojo');
     html=html.replace('<head>',()=>'<head><script>window.RS_ARTICLE_ID='+safe+';window.RS_ARTICLE_CSV='+csv+';</script>');
     html=html.replace('<title>Noticia | RanaRojo</title>',()=>'<title>'+title+'</title>');
     html=html.replace('property="og:title" content="Noticia | RanaRojo"',()=> 'property="og:title" content="'+title+'"');
     for(const property of ['og:description','og:image']){
      const upstream=body.match(new RegExp('<meta property="'+property+'" content="([^"]*)"'));
      if(upstream)html=html.replace(new RegExp('(property="'+property+'" content=")[^"]*"'),(_,prefix)=>prefix+upstream[1]+'"');
     }
    }
   }
  }catch{}
 }
 if(["elecciones-de-independiente","nakis-detallo-sus-prioridades-y-el-proyecto-deportivo-antes-de-las-elecciones","nakis-detallo-sus-prioridades-s20261210-bab85e19ab8bd45d"].includes(slug)){
  html=html.replace('  <div class="article-cta">',()=> '  <aside class="article-cta" aria-label="Resultado electoral" id="rs-election-result-link"><a class="ghost-btn" href="/futbol/independiente-oficializo-el-ee0a3154/">Ver resultados finales: votos y Asamblea →</a></aside>\n  <div class="article-cta">');
 }
 if(["nakis-confirmo-las-gestiones-a373a7d1","nakis-confirmo-gestiones-repatriar-s20261215-6bba1a8432911010"].includes(slug)){
  html=html.replace("  <div class=\"article-cta\">",()=> "  <aside class=\"article-cta\" aria-label=\"Archivo de Rana Gol\" id=\"rs-tagliafico-archive-link\"><a class=\"ghost-btn\" href=\"https://www.youtube.com/watch?v=6bm_PNiUoxU\">Del archivo de Rana Gol: el homenaje a Tagliafico en 2017 →</a></aside>\n  <div class=\"article-cta\">");
 }
 html=html.replace('property="og:url" content="https://ranasports.com.ar/noticia.html"','property="og:url" content="'+escaped(url.origin+url.pathname)+'"');
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
