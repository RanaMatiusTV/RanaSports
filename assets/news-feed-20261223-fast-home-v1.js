/* CSV público de RanaSports. Las imágenes sociales se muestran como FOTO SOLA, nunca como post completo. */
(() => {
 const grid=document.querySelector('#newsGrid');
 const detail=document.querySelector('#newsDetail');
 if(!grid&&!detail&&!document.querySelector('.dynamic-nav'))return;
 // Aplicar el eslogan también a las cabeceras de artículos archivados.
 document.querySelectorAll('.site-header .brand-copy small').forEach(el=>{el.textContent='Noticias cortitas y al pie.';});
 const script=document.querySelector('script[src*="assets/news-feed-20261223-fast-home-v1.js"],script[src*="assets/news-feed.js"]');
 const siteBase=new URL('../',script?.src||location.href);
 const dataBase=new URL('https://raw.githubusercontent.com/RanaMatiusTV/RanaSports/main/');
 const ARCHIVE_URL=new URL('assets/news-archive.csv',dataBase).href;
 const CSV_URLS=[
  new URL('assets/news-live.csv',dataBase).href,
  'https://docs.google.com/spreadsheets/d/12VE1D_zlnOvmIWFhdCrKAvCHh6VOwXdaYoAczDh0Fw4/gviz/tq?tqx=out:csv&sheet=Noticias',
  'https://docs.google.com/spreadsheets/d/12VE1D_zlnOvmIWFhdCrKAvCHh6VOwXdaYoAczDh0Fw4/gviz/tq?tqx=out:csv&sheet=Noticias&tq=select%20*%20limit%2080',
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRmbZPf_uxPdpS-phGua9U3PccA2z7Uls3G8r49CLfi37qkMJkpRPDUU7VdAZg_IMI7Ynegy-yxyAhr/pub?gid=663081286&single=true&output=csv',
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRmbZPf_uxPdpS-phGua9U3PccA2z7Uls3G8r49CLfi37qkMJkpRPDUU7VdAZg_IMI7Ynegy-yxyAhr/pub?output=csv'
 ];
 const CACHE_KEY='ranasports-news-csv-v113:'+siteBase.pathname;
 const REVOKED_ARTICLE_IDS=new Set(['WyJpbmRlcGVuZGllbnRlIiwxNzkwMzY0OTAwMDAwLCJEVVJPIEdPTFBFIFBBUkEgSU5ERVBFTkRJRU5URTogRkVSUk8gTEUgR0FOw5MgRU4gVklMTEEgRE9Nw41OSUNPIFBPUiBFTCBDTEFVU1VSQSBGRU1FTklOTyJd']);
 const status=document.querySelector('#newsStatus');
 const searchInput=document.querySelector('#searchInput');
 let currentNews=[];
 let detailLookupSettled=!detail;
 const INITIAL_RENDER_LIMIT=27,RENDER_PAGE_SIZE=24;
 let renderLimit=INITIAL_RENDER_LIMIT,loadMoreObserver=null,fullHistory=[],fullHistoryReady=false,fullHistoryLoading=false,searchHistoryTimer;
 const categories={independiente:'Independiente',futbol:'Fútbol',f1:'F1',seleccion:'Selección Argentina',agenda:'Agenda'};
 const normalize=v=>(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const categoryAlias={'otros deportes':'otros','formula 1':'f1','formula uno':'f1','futbol argentino':'futbol','seleccion argentina':'seleccion','boca juniors':'boca','river plate':'river','racing club':'racing','velez sarsfield':'velez'};
 const categoryLabel={boca:'Boca',river:'River',racing:'Racing',velez:'Vélez',f1:'F1',seleccion:'Selección Argentina',futbol:'Fútbol'};
 const FOOTBALL_CLUBS=[["Independiente","independiente"],["Boca Juniors","boca|boca juniors|xeneize|xeneizes"],["River Plate","river|river plate|millonario|millonarios"],["Racing Club","racing|racing club|academia"],["San Lorenzo","san lorenzo|ciclon"],["Huracán","huracan|globo"],["Vélez Sarsfield","velez|velez sarsfield|fortin"],["Estudiantes de La Plata","estudiantes|estudiantes de la plata|pincha"],["Gimnasia y Esgrima La Plata","gimnasia la plata|gimnasia y esgrima la plata|lobo platense"],["Argentinos Juniors","argentinos juniors|bicho"],["Rosario Central","rosario central|canalla"],["Newell's Old Boys","newell|newells|newell s old boys|lepra rosarina"],["Talleres de Córdoba","talleres|talleres de cordoba|talleres cordoba"],["Belgrano","belgrano|belgrano de cordoba|pirata"],["Instituto","instituto|instituto de cordoba|gloria"],["Unión de Santa Fe","union|union de santa fe|tatengue"],["Colón de Santa Fe","colon de santa fe|colon|sabalero"],["Atlético Tucumán","atletico tucuman|decano"],["Lanús","lanus|granate"],["Banfield","banfield|taladro"],["Defensa y Justicia","defensa y justicia|halcon de varela"],["Platense","platense|calamar"],["Tigre","tigre|matador de victoria"],["Godoy Cruz","godoy cruz|tomba"],["Central Córdoba (SdE)","central cordoba|central cordoba de santiago"],["Independiente Rivadavia","independiente rivadavia|lepra mendocina"],["Deportivo Riestra","riestra|deportivo riestra"],["Sarmiento de Junín","sarmiento de junin|sarmiento junin"],["Aldosivi","aldosivi|tiburon"],["Barracas Central","barracas central|guapo"],["Gimnasia de Mendoza","gimnasia de mendoza|gimnasia mendoza"],["Estudiantes de Río Cuarto","estudiantes de rio cuarto|estudiantes rio cuarto"],["San Martín de San Juan","san martin de san juan|san martin san juan"],["San Martín de Tucumán","san martin de tucuman|san martin tucuman"],["Chacarita Juniors","chacarita|chacarita juniors|funebrero"],["Ferro Carril Oeste","ferro|ferro carril oeste"],["Quilmes","quilmes|cervecero"],["Temperley","temperley|gasolero"],["Almirante Brown","almirante brown|fragata"],["Atlanta","atlanta|bohemio"],["Nueva Chicago","nueva chicago|torito de mataderos"],["Los Andes","los andes|milrayitas"],["All Boys","all boys|albo"],["San Telmo","san telmo|candombero"],["Tristán Suárez","tristan suarez"],["Deportivo Morón","deportivo moron|moron|gallito"],["Almagro","almagro|tricolor"],["Racing de Córdoba","racing de cordoba|racing cordoba"],["Güemes (SdE)","guemes de santiago|guemes santiago|guemes"],["Mitre (SdE)","mitre de santiago|mitre santiago"],["Agropecuario","agropecuario|agropecuario argentino"],["Patronato","patronato|patron"],["Estudiantes de Caseros","estudiantes de caseros|estudiantes caseros"],["Arsenal de Sarandí","arsenal de sarandi|arsenal sarandi"],["Defensores de Belgrano","defensores de belgrano|dragon"],["Deportivo Maipú","deportivo maipu|maipu"],["Gimnasia de Jujuy","gimnasia de jujuy|gimnasia jujuy"],["Gimnasia y Tiro","gimnasia y tiro"],["Alvarado","alvarado"],["Guillermo Brown","guillermo brown"],["Chaco For Ever","chaco for ever|chaco forever"],["Deportivo Madryn","deportivo madryn"],["San Martín de Formosa","san martin de formosa|san martin formosa"],["Ferro de General Pico","ferro de general pico|ferro general pico"],["Olimpo","olimpo"],["Villa Dálmine","villa dalmine"],["Dock Sud","dock sud"],["Excursionistas","excursionistas"],["Comunicaciones","comunicaciones"],["Argentino de Quilmes","argentino de quilmes"],["Argentino de Merlo","argentino de merlo"],["Deportivo Armenio","deportivo armenio"],["Acassuso","acassuso"],["Colegiales","colegiales"],["Flandria","flandria"],["Brown de Adrogué","brown de adrogue"],["Defensores Unidos","defensores unidos"],["Midland","midland"],["Sacachispas","sacachispas"],["Ituzaingó","ituzaingo"],["Berazategui","berazategui"],["Laferrere","laferrere|deportivo laferrere"],["Liniers","liniers"],["General Lamadrid","general lamadrid"],["Sportivo Italiano","sportivo italiano"],["Sportivo Belgrano","sportivo belgrano"],["Douglas Haig","douglas haig"],["Crucero del Norte","crucero del norte"],["Juventud Antoniana","juventud antoniana"],["Cipolletti","cipolletti"],["Sol de América","sol de america de formosa"],["9 de Julio (Rafaela)","9 de julio de rafaela"],["Atlético de Rafaela","atletico de rafaela|atletico rafaela"],["Gimnasia de Concepción","gimnasia de concepcion"],["Ciudad de Bolívar","ciudad de bolivar"],["Independiente de Chivilcoy","independiente de chivilcoy"],["Deportivo Rincón","deportivo rincon"],["Círculo Deportivo","circulo deportivo"]];
 const FOOTBALL_TOURNAMENTS=[["Liga Profesional","liga profesional|liga argentina|primera division argentina"],["Torneo Apertura","torneo apertura|apertura 2026"],["Torneo Clausura","torneo clausura|clausura 2026"],["Copa Argentina","copa argentina"],["Copa de la Liga","copa de la liga"],["Supercopa Argentina","supercopa argentina"],["Trofeo de Campeones","trofeo de campeones"],["Recopa de Campeones","recopa de campeones"],["Primera Nacional","primera nacional|segunda division argentina"],["Primera B Metropolitana","primera b metropolitana|primera b metro"],["Primera C","primera c"],["Federal A","federal a|torneo federal a"],["Copa Libertadores","copa libertadores|libertadores"],["Copa Sudamericana","copa sudamericana|sudamericana"],["Recopa Sudamericana","recopa sudamericana"],["Champions League","champions league|liga de campeones"],["Europa League","europa league"],["UEFA Nations League","uefa nations league|nations league"],["Mundial de Clubes","mundial de clubes"],["Mundial Sub-17","mundial sub 17|mundial sub-17"],["Mundial Sub-20","mundial sub 20|mundial sub-20"],["Copa Libertadores Sub-20","libertadores sub 20|libertadores sub-20"],["Copa Federal","copa federal"],["Copa de la Superliga","copa de la superliga"]];

 // Taxonomía de fútbol: se crean opciones solo si existen noticias publicadas para ellas.
 const simpleSlug=value=>normalize(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const footballText=value=>' '+normalize(value).replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()+' ';
 const footballHas=(text,words)=>text.includes(' '+words+' ');
 const footballClubs=[...FOOTBALL_CLUBS, ...[["Atlético de Madrid","atletico de madrid|atletico madrid"],["Atlético Mineiro","atletico mineiro"],["Central Argentino de La Banda","central argentino de la banda"],["FC Ezeiza","fc ezeiza"],["Gimnasia de Chivilcoy","gimnasia de chivilcoy"],["Inter Miami","inter miami"],["Manchester City","manchester city"],["Manchester United","manchester united"],["Municipal de San Francisco de Laishí","municipal de san francisco de laishi|municipal de laishi"],["Paris Saint-Germain","paris saint germain|psg"],["Racing de Olavarría","racing de olavarria"],["San Jorge de Tucumán","san jorge de tucuman"],["San Miguel","san miguel"]]];
 const footballTournaments=[...FOOTBALL_TOURNAMENTS, ...[["Brasileirão","brasileirao"],["Bundesliga","bundesliga"],["Champions League Asiática","champions league asiatica"],["Copa Africana de Naciones","copa africana de naciones"],["Copa América","copa america"],["Copa Mundial Femenina","copa mundial femenina"],["Eliminatorias Sudamericanas","eliminatorias sudamericanas"],["La Liga","la liga"],["Liga MX","liga mx"],["Ligue 1","ligue 1"],["MLS","mls"],["Premier League","premier league"],["Primera B","primera b"],["Torneo Argentino del Interior","torneo argentino del interior"]]];
 const footballClubDefs=footballClubs.map(([name,aliases])=>({key:simpleSlug(name),label:name,aliases:aliases.split('|').map(x=>footballText(x).trim())}));
 const footballTournamentDefs=footballTournaments.map(([name,aliases])=>({key:simpleSlug(name),label:name,aliases:aliases.split('|').map(x=>footballText(x).trim())}));
 const genericFootballCategories=/^(?:futbol|futbol argentino|futbol internacional|futbol femenino|internacional|argentinos por el mundo|afa|chile|ecuador|uruguay|lionel messi|argentina|seleccion argentina|seleccion argentina sub[- ]?\d+|superclasico|ascenso|reserva|mercado internacional|mundial sub[- ]?\d+|messi|maradona)$/;
 const nonFootballCategories=/^(?:f1|formula 1|formula uno|formula 2|formula 3|automovilismo|motogp|tenis|rugby|basquet|polideportivo|ciclismo|natacion|padel|voley|voley playa|judo|atletismo|boxeo|ufc|vela|gimnasia|tenis de mesa|remo|wushu|equitacion|skate|hockey|nba)$/;
 function classifyFootball(category,title,summary){
  const cat=footballText(category),heading=footballText(title),excerpt=footballText(summary);
  const catRaw=normalize(category);
  const isOtherSport=nonFootballCategories.test(catRaw)||Boolean(globalThis.RanaSportsSportCategory?.(catRaw));
  const youthMatch=(category+' '+title).match(/\bsub[\s-]*(1[0-9]|2[0-3])\b/i);
  const youth=youthMatch?'Sub-'+youthMatch[1]:'';
  const titleArgentine=/\b(?:seleccion argentina|argentina|albiceleste|la sub[- ]?\d+ argentina)\b/i.test(heading);
  const categoryArgentine=/seleccion argentina/.test(catRaw);
  const isFutsal=/(?:^futsal$|futsal|futbol sala)/.test(catRaw+' '+normalize(title));
  const selectionSubject=!isFutsal&&(categoryArgentine||titleArgentine&&Boolean(youth)||/\b(?:seleccion argentina|seleccion de argentina|seleccion mayor argentina|seleccion argentina mayor)\b/.test(heading)||(/\bseleccion mayor\b/.test(heading)&&titleArgentine)||(/\bseleccion (?:mayor )?femenina\b/.test(heading)&&titleArgentine));
  const femaleCategory=/\b(?:femenin[ao]s?|mujeres)\b/.test(cat);
  const femaleHeading=/\b(?:femenin[ao]s?|mujeres|german portanova|las pibas)\b/.test(heading);
  const explicitlyMale=/\b(?:masculin[oa]|scaloni)\b/.test(cat+heading);
  const femaleLead=/\b(?:seleccion (?:argentina |mayor )?femenina|seleccion femenina argentina|seleccion de argentina femenina|seleccionado argentino femenino|albiceleste femenina|futbol femenino|german portanova)\b/.test(excerpt.slice(0,700));
  const female=femaleCategory||femaleHeading||(!explicitlyMale&&femaleLead);
  const selection=selectionSubject?(female?(youth?'femenina-sub-'+youth.slice(4):'femenina'):(youth?'sub-'+youth.slice(4):'mayor')):'';
  const clubNames=[];
  const combined=cat+heading;
  for(const club of footballClubDefs){
   // Priorizar la categoría, luego el título: no sumar clubes nombrados incidentalmente en el cuerpo.
   if(club.aliases.some(alias=>footballHas(combined,alias))){
    if(club.key==='independiente'&&!/\bindependiente(?! rivadavia| de chivilcoy| de oliva| de neuquen| de tandil| del valle| de general pico)\b/.test(combined))continue;
    if(club.key==='racing-club'&&!/\bracing(?! de cordoba| cordoba| de olavarria)\b/.test(combined))continue;
    if(club.key==='estudiantes-de-la-plata'&&!/\bestudiantes(?! de rio cuarto| rio cuarto| de caseros| caseros)\b/.test(combined))continue;
    if(club.key==='ferro-carril-oeste'&&!/\bferro(?! de general pico| general pico)\b/.test(combined))continue;
    clubNames.push(club.key);
   }
  }
  const tournaments=[];
  for(const competition of footballTournamentDefs){
   if(competition.aliases.some(alias=>footballHas(combined,alias)))tournaments.push(competition.key);
  }
  if(!isOtherSport && /^(?:copa |liga |torneo |supercopa |recopa |primera nacional|primera b |primera c|federal a|champions|uefa|mundial sub)/.test(catRaw) && !tournaments.length){
   tournaments.push(simpleSlug(category));
  }
  const football=!isOtherSport&&(selection!==''||clubNames.length>0||tournaments.length>0||genericFootballCategories.test(catRaw)||/\bfutbol\b/.test(catRaw)||/^(?:copa |liga |torneo |supercopa |recopa |primera |federal |mundial sub)/.test(catRaw));
  return {football,clubs:football?clubNames:[],tournaments:football?tournaments:[],selection:football?selection:''};
 }

 const required=['Publicar','Fecha','Hora','Categoría','Título','Resumen','URL nota','URL imagen','Fuente','URL fuente','URL video'].map(normalize);
 const dateFormat=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});

 function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false;text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
   else if(c===','&&!quoted){row.push(field);field='';}
   else if((c==='\n'||c==='\r')&&!quoted){row.push(field);rows.push(row);row=[];field='';if(c==='\r'&&text[i+1]==='\n')i++;}
   else field+=c;
  }
  if(quoted)throw new Error('CSV incompleto');
  if(field||row.length){row.push(field);rows.push(row);}return rows;
 }
 function timestamp(date,time){
  let m=(date||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);let d,mo,y;
  if(m){[,d,mo,y]=m;}else{m=(date||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;[,y,mo,d]=m;}
  const c=(time||'').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);if(!c)return null;
  const [h,mi,s]=[Number(c[1]),Number(c[2]),Number(c[3]||0)];y=Number(y);mo=Number(mo);d=Number(d);
  if(y<2000||mo<1||mo>12||d<1||h>23||mi>59||s>59)return null;
  const check=new Date(Date.UTC(y,mo-1,d));if(check.getUTCMonth()!==mo-1||check.getUTCDate()!==d)return null;
  return Date.UTC(y,mo-1,d,h+3,mi,s);
 }
 function safeURL(value){
  if(!value?.trim())return '';
  try{const u=new URL(value.trim(),'https://ranasports.com.ar/');return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}
 }
 function imageDataURL(value){
  const v=(value||'').trim();
  return /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
 }
 function imageEmbedURL(value){
  const data=imageDataURL(value);if(data)return data;
  const url=safeURL(value);if(!url)return '';
  try{
   const u=new URL(url);
   if(/\.(?:png|jpe?g|jfif|webp|gif|avif)$/i.test(u.pathname))return url;
   if((u.origin===siteBase.origin||/^https:\/\/(?:rojo\.|f1\.)?ranasports\.com\.ar$/.test(u.origin))&&/^\/assets\/graphics\/[a-z0-9-]+\.svg$/i.test(u.pathname))return url;
   if(u.hostname==='pbs.twimg.com'&&/^(?:png|jpe?g|webp|gif)$/i.test(u.searchParams.get('format')||''))return url;
   return '';
  }catch{return '';}
 }
 function isXPost(url){
  try{const u=new URL(url);return /(^|\.)x\.com$|(^|\.)twitter\.com$/.test(u.hostname)&&/\/status\/\d+/.test(u.pathname);}catch{return false;}
 }
 function isInstagramPost(url){
  try{const u=new URL(url);return /(^|\.)instagram\.com$/.test(u.hostname)&&/^\/(p|reel|reels)\//.test(u.pathname);}catch{return false;}
 }
 function xPostId(url){
  try{const u=new URL(url);const parts=u.pathname.split('/').filter(Boolean);const si=parts.indexOf('status');const id=parts[si+1];return /^\d+$/.test(id||'')?id:'';}catch{return '';}
 }
 function xPostToDirectImage(url){
  try{
   const u=new URL(url);const parts=u.pathname.split('/').filter(Boolean);const si=parts.indexOf('status');
   const handle=parts[0],id=parts[si+1];
   if(!handle||!/^\d+$/.test(id||''))return '';
   return `https://d.fxtwitter.com/${encodeURIComponent(handle)}/status/${id}/photo/1`;
  }catch{return '';}
 }
 function imageURL(value){
  const data=imageDataURL(value);if(data)return data;
  const url=safeURL(value);if(!url)return '';
  if(isInstagramPost(url))return '';
  return isXPost(url)?xPostToDirectImage(url):url;
 }
 function proxiedImageURL(url){
  try{
   const u=new URL(url);
   if(u.hostname==='images.weserv.nl'||u.hostname==='s.wordpress.com')return u.href;
   return 'https://images.weserv.nl/?url='+encodeURIComponent(u.href)+'&w=1200&h=675&fit=cover&output=webp&q=82';
  }catch{return '';}
 }
 function sourceScreenshotURL(item){
  const source=safeURL(item?.sourceURL||item?.note||'');
  if(!source)return '';
  return 'https://s.wordpress.com/mshots/v1/'+encodeURIComponent(source)+'?w=1200';
 }
 function commonsFileName(url){
  try{
   const u=new URL(url);
   if(!/(^|\.)wikimedia\.org$/.test(u.hostname)||!u.pathname.includes('/Special:Redirect/file/'))return '';
   return decodeURIComponent(u.pathname.split('/Special:Redirect/file/')[1]||'').replace(/^File:/i,'').trim();
  }catch{return '';}
 }
 async function commonsResolvedImage(url){
  const file=commonsFileName(url);if(!file)return '';
  const api='https://commons.wikimedia.org/w/api.php?';
  const exact=new URLSearchParams({action:'query',titles:'File:'+file,prop:'imageinfo',iiprop:'url|mime',iiurlwidth:'1200',format:'json',formatversion:'2',origin:'*'});
  try{
   let r=await fetch(api+exact,{cache:'force-cache',credentials:'omit'});
   if(r.ok){
    let d=await r.json(),info=d?.query?.pages?.[0]?.imageinfo?.[0];
    if(info&&/^image\//i.test(info.mime||''))return info.thumburl||info.url||'';
   }
  }catch{}
  const query=file.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim();
  if(!query)return '';
  const search=new URLSearchParams({action:'query',generator:'search',gsrsearch:query,gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|mime',iiurlwidth:'1200',format:'json',formatversion:'2',origin:'*'});
  try{
   const r=await fetch(api+search,{cache:'force-cache',credentials:'omit'});if(!r.ok)return '';
   const d=await r.json();
   for(const page of d?.query?.pages||[]){
    const info=page?.imageinfo?.[0];
    if(info&&/^image\/(jpeg|png|webp)$/i.test(info.mime||''))return info.thumburl||info.url||'';
   }
  }catch{}
  return '';
 }
 function mediaFallbackImage(url){
  if(!url)return '';
  try{
   const u=new URL(url);
   let id='';
   if(u.hostname==='youtu.be')id=u.pathname.split('/').filter(Boolean)[0]||'';
   else if(/(^|\.)youtube\.com$/.test(u.hostname)){
    if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
    else{const p=u.pathname.split('/').filter(Boolean);if(['shorts','embed','live'].includes(p[0]))id=p[1]||'';}
   }
   if(id)return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
   if(isXPost(url))return xPostToDirectImage(url);
  }catch{}
  return '';
 }
 function originalBehindImageCDN(url){
  try{
   const u=new URL(url);
   if(u.hostname!=='cdnartic.ar')return '';
   const path=decodeURIComponent(u.pathname);
   const start=path.indexOf('/https://');
   if(start<0)return '';
   const original=path.slice(start+1);
   const target=new URL(original);
   return target.protocol==='https:'?target.href:'';
  }catch{return '';}
 }
 function fallbackVisualCandidates(item){
  const queue=[],push=url=>{if(url&&!queue.includes(url))queue.push(url);};
  const embedThumb=mediaFallbackImage(item?.video||'');
  const preferEmbedThumb=item?.imageStatus==='temporal'&&item?.hasYouTubeVideo;
  if(preferEmbedThumb){
   push(embedThumb);
   push(item?.image||'');
   push(originalBehindImageCDN(item?.image||''));
  }else{
   push(item?.image||'');
   push(originalBehindImageCDN(item?.image||''));
   push(item?.extraImage||'');
   push(item?.candidateImage||'');
   push(embedThumb);
  }
  // No fabricar capturas de la fuente como fallback: la portada y la nota deben usar
  // la imagen editorial definida para la noticia. Si falla, se prueban solo medios
  // vinculados a esa misma noticia; nunca un screenshot automático de la página.
  return queue;
 }
 // Evitar reintentar continuamente URLs que acaban de fallar.
 const failedImageSources=new Map();
 const FAILED_SOURCE_RETRY_MS=15*60*1000;
 function imageWithFallback(img,primary,alternates=[],onFail){
  const queue=[];
  const push=url=>{if(url&&!queue.includes(url)&&(failedImageSources.get(url)||0)<Date.now())queue.push(url);};
  img.dataset.rsImageSignature=[primary,...(alternates||[])].filter(Boolean).join('\n');
  img.style.visibility='hidden';
  const originals=[primary,...(alternates||[])].filter(Boolean);

   // Local editorial images load directly; external sports CDNs may need a proxy.
   const local=url=>{try{return new URL(url,location.href).origin===location.origin;}catch{return false;}};
   for(const url of originals){
    push(url);
    if(!local(url)&&/^https?:\/\//i.test(url))push(proxiedImageURL(url));
   }
  let index=0,busy=false,settled=false;
  const next=()=>{
   while(index<queue.length){
    const url=queue[index++];
    if(url&&url!==img.currentSrc&&url!==img.src){img.src=url;return true;}
   }
   if(!settled){settled=true;queueMicrotask(()=>onFail?.());}return false;
  };
  img.addEventListener('load',()=>{settled=true;img.style.visibility='visible';failedImageSources.delete(img.currentSrc||img.src);});
  img.addEventListener('error',()=>{if(busy)return;busy=true;failedImageSources.set(img.currentSrc||img.src,Date.now()+FAILED_SOURCE_RETRY_MS);next();busy=false;});
  next();
 }
 function sameImageSource(current,target){
  if(!current||!target)return false;
  if(current===target||current===proxiedImageURL(target))return true;
  try{return decodeURIComponent(current).includes(target);}catch{return false;}
 }
 function reconcileHomepageImages(authorityNews){
  if(!grid||!Array.isArray(authorityNews)||!authorityNews.length)return;
  const byURL=new Map(authorityNews.map(item=>[articleURL(item),item]));
  grid.querySelectorAll('.news-card').forEach(card=>{
   const href=card.querySelector('h3 a')?.href||'';
   const item=byURL.get(href);if(!item)return;
   const candidates=fallbackVisualCandidates(item),primary=candidates.shift()||'';
   let visual=card.querySelector('.news-image'),img=visual?.querySelector('img');
   if(!primary){visual?.remove();return;}
   if(!visual||!img){
    visual=link(articleURL(item),'','card-visual news-image');img=element('img');
    img.alt=item.title;img.width=800;img.height=450;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
    visual.append(img);card.insertBefore(visual,card.firstChild);
   }
   const current=img.currentSrc||img.src||'';
   const signature=[primary,...candidates].filter(Boolean).join('\n');
   if(img.dataset.rsImageSignature===signature)return;
   if(img.complete&&img.naturalWidth>1&&[primary,...candidates].some(url=>sameImageSource(current,url)))return;
   imageWithFallback(img,primary,candidates,()=>visual.remove());
  });
 }

 function youtubeEmbedURL(url){
  if(!url)return '';
  try{
   const u=new URL(url);let id='';
   if(u.hostname==='youtu.be')id=u.pathname.split('/').filter(Boolean)[0]||'';
   else if(/(^|\.)youtube\.com$/.test(u.hostname)){
    if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
    else{const p=u.pathname.split('/').filter(Boolean);if(['shorts','embed','live'].includes(p[0]))id=p[1]||'';}
   }
   return /^[A-Za-z0-9_-]{6,}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id:'';
  }catch{return '';}
 }
 function formula1EmbedURL(url){
  if(!url)return '';
  try{
   const u=new URL(url);
   if(!/(^|\.)formula1\.com$/.test(u.hostname))return '';
   const match=u.pathname.match(/\.(\d+)(?:\.html)?$/),id=match?.[1]||'';
   return /^\d{10,}$/.test(id)?`https://players.brightcove.net/6057949432001/S1WMrhjlh_default/index.html?videoId=${id}`:'';
  }catch{return '';}
 }
 function trustedIframeEmbedURL(url){
  if(!url)return '';
  try{
   const u=new URL(url);
   if(u.hostname==='api.vodgc.net'&&/^\/player\/v2\/embed\//.test(u.pathname))return u.href;
   if(/(^|\.)motorsport\.com$/.test(u.hostname)&&/^\/v\/\d+\/?$/.test(u.pathname))return u.href;
  }catch{}
  return '';
 }
 function videoEmbedURL(url){
  if(!url||isXPost(url))return '';
  return youtubeEmbedURL(url)||formula1EmbedURL(url)||trustedIframeEmbedURL(url);
 }
 function element(tag,className,text){const n=elementNode(tag);if(className)n.className=className;if(text!==undefined&&text!==null)n.textContent=text;return n;}
 function elementNode(tag){return document.createElement(tag);}
 function link(url,text,className){const n=element('a',className,text);n.href=url;if(new URL(url,location.href).origin!==location.origin){n.target='_blank';n.rel='noopener noreferrer';}return n;}
 function articleToken(item,category=item.category){
  const identity=JSON.stringify([category,item.date,item.title]);const bytes=new TextEncoder().encode(identity);
  return btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 }
 // Compact, stable share IDs. Older base64 URLs remain supported.
 const compactPattern=/^s(\d{8})-([a-f0-9]{16})$/;
 function compactHash(token){
  let h=0xcbf29ce484222325n;
  for(let i=0;i<token.length;i++)h=BigInt.asUintN(64,(h^BigInt(token.charCodeAt(i)))*0x100000001b3n);
  return h.toString(16).padStart(16,'0');
 }
 function compactArticleId(item){
  const day=new Date(item.date-3*60*60*1000).toISOString().slice(0,10).replaceAll('-','');
  return 's'+day+'-'+compactHash(articleToken(item));
 }
 // Add readable title words without changing the stable identifier.
 function readableArticleId(item){
  const words=simpleSlug(item.title).split('-').filter(word=>word&&!['a','al','de','del','el','en','es','la','las','los','por','un','una','y'].includes(word));
  const slug=words.slice(0,4).join('-').slice(0,36).replace(/-+$/,'')||'noticia';
  return slug+'-'+compactArticleId(item);
 }
 function stripReadableId(id){
  return /^[a-z0-9-]+-s\d{8}-[a-f0-9]{16}$/.test(id)?id.match(/s\d{8}-[a-f0-9]{16}$/)[0]:id;
 }
 let compactLookupId='',compactLookupToken='';
 function expandCompactId(id){
  const match=compactPattern.exec(id);if(!match)return id;
  if(compactLookupId===id&&compactLookupToken)return compactLookupToken;
  const matches=Object.keys(window.RS_ARTICLE_ROUTES||{}).filter(token=>compactHash(token)===match[2]);
  if(matches.length===1){compactLookupId=id;compactLookupToken=matches[0];return matches[0];}
  return id;
 }
 const initialArticleRouteParams=new URL(location.href).searchParams;
 const initialArticleRouteHint=initialArticleRouteParams.get('p')||'';
 const initialArticleTokenHint=initialArticleRouteParams.get('n')||'';
 function articleRoute(item){
  const routes=window.RS_ARTICLE_ROUTES||{},categories=[item.category,...Object.keys(categoryAlias).filter(key=>categoryAlias[key]===item.category)];
  for(const category of categories){const path=routes[articleToken(item,category)];if(path&&/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(path))return path;}
  if(/^\/futbol\/[a-z0-9-]+\/$/.test(initialArticleRouteHint)&&categories.some(category=>articleToken(item,category)===initialArticleTokenHint))return initialArticleRouteHint;
  return '';
 }
 function articleURL(item){
  if(item.title==='ELECCIONES EN INDEPENDIENTE 2026: INFORME ESPECIAL'&&item.note)return item.note;
  // Local article URL on RanaRojo.
  const route=articleRoute(item);
  if(/^\/futbol\/[a-z0-9-]+\/$/.test(route))return new URL(route.slice(1),siteBase).href;
  return new URL('nota/'+readableArticleId(item)+'/',siteBase).href;
 }
 // Defer expensive third-party widgets until their reserved slot approaches the viewport.
 function nearArticleViewport(node,load){
  if(!('IntersectionObserver' in window)){load();return;}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();if(node.isConnected)load();}
  },{rootMargin:'450px 0px'});
  observer.observe(node);
 }
 function renderVideo(container,url){
  const embed=videoEmbedURL(url);if(!embed||container.querySelector('.video-embed,.x-embed'))return false;
  const wrap=element('div','video-embed'),frame=element('iframe');frame.title='Contenido embebido de la noticia';frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';wrap.append(frame);container.append(wrap);nearArticleViewport(wrap,()=>{frame.src=embed;});return true;
 }
 let xWidgetsPromise=null;
 function withXWidgets(){
  if(window.twttr?.widgets?.createTweet)return Promise.resolve(window.twttr.widgets);
  if(xWidgetsPromise)return xWidgetsPromise;
  xWidgetsPromise=new Promise(resolve=>{
   let settled=false,timer;
   const finish=widgets=>{if(settled)return;settled=true;clearTimeout(timer);resolve(widgets||null);};
   const ready=()=>{if(window.twttr?.widgets?.createTweet)finish(window.twttr.widgets);else if(typeof window.twttr?.ready==='function')window.twttr.ready(t=>{if(t?.widgets?.createTweet)finish(t.widgets);});};
   let script=document.querySelector('script[src*="platform.twitter.com/widgets.js"]');
   if(!script){script=document.createElement('script');script.src='https://platform.twitter.com/widgets.js';script.async=true;script.charset='utf-8';script.dataset.ranasportsXWidgets='1';}
   script.addEventListener('load',ready,{once:true});
   script.addEventListener('error',()=>finish(null),{once:true});
   timer=setTimeout(()=>finish(null),8000);
   if(!script.isConnected)document.body.append(script);
   ready();
  }).then(widgets=>{if(!widgets)xWidgetsPromise=null;return widgets;});
  return xWidgetsPromise;
 }
 function renderXPost(container,url){
  if(!isXPost(url)||container.querySelector('.video-embed,.x-embed'))return false;
  const id=xPostId(url);if(!id)return false;
  const wrap=element('div','x-embed'),host=element('div','x-widget-host');
  wrap.dataset.tweetId=id;
  const original=link(url,'Ver publicación original en X','embed-fallback x-original-link');
  const status=element('p','x-embed-status','Cargando publicación de X…');
  status.setAttribute('role','status');
  host.append(status);wrap.append(host,original);container.append(wrap);
  function fallback(){
   if(!wrap.isConnected)return;
   const frame=element('iframe','x-embed-fallback-frame');
   const params=new URLSearchParams({id,theme:'dark',dnt:'true',lang:'es'});
   frame.src='https://platform.twitter.com/embed/Tweet.html?'+params.toString();
   frame.title='Publicación de X relacionada con la noticia';
    frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.setAttribute('scrolling','auto');frame.setAttribute('allow','fullscreen');
   host.replaceChildren(frame);
  }
  nearArticleViewport(wrap,()=>{withXWidgets().then(async widgets=>{
   if(!wrap.isConnected)return;
   if(!widgets){fallback();return;}
   host.replaceChildren();
   try{
    const rendered=await widgets.createTweet(id,host,{theme:'dark',dnt:true,lang:'es',align:'center'});
    if(!rendered)fallback();
   }catch{fallback();}
  }).catch(fallback);});
  return true;
 }
 function renderImageEmbed(container,url){
  const src=imageEmbedURL(url);
  if(!src||container.querySelector('.video-embed,.x-embed,.image-embed'))return false;
  const wrap=element('figure','image-embed'),img=element('img');
  img.src=src;img.alt=/\/assets\/graphics\//.test(src)?'Gráfica informativa de elaboración propia de RanaSports; fuentes indicadas en la gráfica':'Captura relacionada con la noticia';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
  img.addEventListener('error',()=>{if(img.dataset.rsRetried)return;img.dataset.rsRetried='1';const local=new URL(src,siteBase);if((local.origin===siteBase.origin||/^https:\/\/(?:rojo\.|f1\.)?ranasports\.com\.ar$/.test(local.origin))&&/^\/assets\/graphics\/[a-z0-9-]+\.svg$/i.test(local.pathname)){img.src='https://raw.githubusercontent.com/RanaMatiusTV/RanaSports/main/'+local.pathname.slice(1);}},{once:true});
  wrap.append(img);container.append(wrap);return true;
 }
 function instagramEmbedURL(url){
  try{
   const u=new URL(url);
   if(!isInstagramPost(url))return '';
   const m=u.pathname.match(/^\/(p|reel|reels)\/([A-Za-z0-9_-]+)(?:\/|$)/);
   if(!m)return '';
   return 'https://www.instagram.com/'+(m[1]==='p'?'p':'reel')+'/'+m[2]+'/embed/';
  }catch{return '';}
 }
 function renderInstagram(container,url){
  const src=instagramEmbedURL(url);if(!src)return false;
  const wrap=element('div','instagram-embed'),frame=element('iframe');
  frame.title='Publicación de Instagram relacionada con la noticia';frame.loading='lazy';
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  wrap.append(frame);container.append(wrap);nearArticleViewport(wrap,()=>{frame.src=src;});return true;
 }
 function renderLinkEmbed(container,url){
  const target=safeURL(url);
  if(!target||!/^https?:\/\//i.test(target)||container.querySelector('.external-embed-card'))return false;
  const card=link(target,'','external-embed-card');
  card.textContent='Contenido original no disponible para incrustar ↗';card.className='external-embed-card embed-fallback';container.append(card);return true;
 }
 function renderEmbed(container,url){
  if(container.querySelector('.video-embed,.x-embed,.image-embed,.instagram-embed,.external-embed-card'))return false;
  if(imageEmbedURL(url))return renderImageEmbed(container,url);
  if(isXPost(url))return renderXPost(container,url);
  if(instagramEmbedURL(url))return renderInstagram(container,url);
  if(videoEmbedURL(url))return renderVideo(container,url);
  return renderLinkEmbed(container,url);
 }
 function renderSupplementalImage(container,url){
  if(!imageDataURL(url)||container.querySelector('.supplemental-image'))return false;
  const wrap=element('figure','image-embed supplemental-image'),img=element('img');
  img.src=url;img.alt='Captura relacionada con la noticia';img.loading='lazy';img.decoding='async';
  wrap.append(img);container.append(wrap);return true;
 }
 function injectMediaStyles(){
  if(document.getElementById('ranasports-media-styles-v8'))return;
  const s=element('style');s.id='ranasports-media-styles-v8';s.textContent=`
   .video-embed{position:relative;width:100%;aspect-ratio:16/9;margin:22px 0 8px;border-radius:10px;overflow:hidden;background:#000}
   .video-embed iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
   .embed-fallback{display:inline-block;margin:0 0 22px;font-size:.9rem}
   .external-embed-card{display:inline-block;margin:8px 0 18px;font-size:.85rem;color:inherit;opacity:.8;text-decoration:underline}
   .instagram-embed{width:100%;max-width:540px;margin:22px auto;min-width:0;overflow:hidden;border-radius:10px;background:transparent}
   .instagram-embed iframe{display:block;width:100%;height:780px;border:0;background:transparent}
   @media(max-width:600px){.instagram-embed iframe{height:720px}}
   .x-embed{width:100%;max-width:600px;margin:22px auto;overflow:visible;min-width:0}.x-widget-host{width:100%;min-width:0;min-height:320px;overflow-anchor:none}.x-embed iframe{display:block;max-width:100%;border:0;background:transparent}.x-embed .x-embed-fallback-frame{width:100%;height:900px;max-height:none}.x-embed-status{padding:12px 0}.x-original-link{display:block;margin:8px 0;text-align:center}@media(max-width:600px){.x-embed .x-embed-fallback-frame{height:1000px}}
   .x-embed .twitter-tweet{margin-left:auto!important;margin-right:auto!important}
   .image-embed{width:min(100%,460px);margin:22px auto}
   .image-embed img{display:block;width:100%;height:auto;max-height:78vh;object-fit:contain;border-radius:10px;background:#000}
   .article-image{display:block;width:100%;height:auto;object-fit:contain;object-position:center;border-radius:8px}
   .card-visual.news-image{aspect-ratio:16/9!important;min-height:0!important;padding:0!important;background:#171d24}
   .news-image img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 24%;transition:transform .25s}
   .editorial-grid .secondary-story .news-image{aspect-ratio:16/9!important}
   .lead-story:has(.news-image){min-height:0!important;display:block!important}
   .editorial-grid .lead-story>.news-image{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;aspect-ratio:16/9!important;max-height:none!important;z-index:auto!important}
   .lead-story>.news-image:after{display:none!important}
   .lead-story:has(.news-image) .card-body{padding-top:18px!important;pointer-events:auto!important}
   @media(min-width:1050px){
    .editorial-grid .secondary-story .news-image{aspect-ratio:auto!important;align-self:stretch}
    .editorial-grid .secondary-story .news-image img{height:100%;object-position:50% 22%}
   }
  `;document.head.append(s);
 }
 injectMediaStyles();

 function readNews(text,publishNavigation=true){
  const [first,...rows]=parseCSV(text);if(!first)throw new Error('CSV sin encabezados');
  const keys=first.map(normalize);if(!required.every(k=>keys.includes(k)))throw new Error('Encabezados inválidos');
  const items=rows.flatMap(values=>{
   if(values.length!==keys.length)return [];
   const row=Object.fromEntries(keys.map((k,i)=>[k,(values[i]||'').trim()]));if(normalize(row.publicar)!=='si')return [];
   let category=normalize(row.categoria);category=categoryAlias[category]||category;if(category!=='independiente')return [];
   const date=timestamp(row.fecha,row.hora);if(!category||!row.titulo||!row.resumen||date===null)return [];
   const footballInfo=classifyFootball(row.categoria,row.titulo,row.resumen);
   const sportGroup=window.RanaSportsSportCategory?.(category)?.key||'';
   const youthLabel=footballInfo.selection.startsWith('sub-')?'Selección Argentina Sub-'+footballInfo.selection.slice(4):'';
   const femaleLabel=footballInfo.selection.startsWith('femenina')?'Selección Argentina Femenina'+(footballInfo.selection.startsWith('femenina-sub-')?' Sub-'+footballInfo.selection.slice(13):''):'';
   const sportLabel=femaleLabel||youthLabel||categoryLabel[category]||row.categoria;
   const video=imageDataURL(row['url video'])||safeURL(row['url video']);const video2=imageDataURL(row['url video 2'])||safeURL(row['url video 2']);const hasYouTubeVideo=!!youtubeEmbedURL(video),hasFormula1Video=!!formula1EmbedURL(video),hasXPost=isXPost(video),hasVideo=!!video&&!hasXPost,hasEmbed=!!video;
   const backupPosts=(row['url x respaldo']||'').split(/\s+/).map(safeURL).filter(isXPost);
   const eventText=normalize([row.categoria,row.titulo,row.resumen,row.fuente,row['url fuente']].filter(Boolean).join(' '));const isSuramericanos=/(juegos suramericanos|santa fe 2026|santafe2026)/.test(eventText);
   return [{category,group:Object.hasOwn(categories,category)?category:(footballInfo.football?'futbol':'otros'),sport:sportLabel,sportGroup,footballInfo,isSuramericanos,photoCredit:row['credito foto']||'',imageStatus:normalize(row['estado imagen']||''),date,title:row.titulo,summary:row.resumen,body:row.cuerpo||row.contenido||row['texto completo']||'',note:safeURL(row['url nota']),image:imageURL(row['url imagen']),source:row.fuente,sourceURL:safeURL(row['url fuente']),video,video2,extraImage:imageDataURL(row['url imagen candidata']),candidateImage:imageEmbedURL(row['url imagen candidata']),backupX:backupPosts[0]||'',extraEmbeds:backupPosts.length>1?backupPosts:[],featured:normalize(row.destacada)==='si',hasYouTubeVideo,hasFormula1Video,hasVideo,hasXPost,hasEmbed}];
  }).sort((a,b)=>b.date-a.date);
  const available=new Map();
  const clubs=new Set(),tournaments=new Set(),youth=new Set(),footballCategories=new Set();
  for(const item of items){
   available.set(item.category,categoryLabel[item.category]||item.sport);
   if(item.footballInfo.football)footballCategories.add(item.category);
   for(const name of item.footballInfo.clubs)clubs.add(name);
   for(const name of item.footballInfo.tournaments)tournaments.add(name);
   if(item.footballInfo.selection.startsWith('sub-'))youth.add(item.footballInfo.selection);
  }
  const menu={
   footballCategories:[...footballCategories],
   clubs:[...clubs].map(key=>{const found=footballClubDefs.find(x=>x.key===key);return [key,found?.label||key];}).sort((a,b)=>a[1].localeCompare(b[1],'es')),
   tournaments:[...tournaments].map(key=>{const found=footballTournamentDefs.find(x=>x.key===key);const category=items.find(x=>x.footballInfo.tournaments.includes(key));return [key,found?.label||category?.sport||key];}).sort((a,b)=>a[1].localeCompare(b[1],'es')),
   youth:[...youth].map(key=>[key,'Sub-'+key.slice(4)]).sort((a,b)=>Number(a[0].slice(4))-Number(b[0].slice(4)))
  };
  if(publishNavigation){
   document.dispatchEvent(new CustomEvent('ranasports:categories',{detail:[...new Map([...archiveNavigationCategories,...available])]}));
   document.dispatchEvent(new CustomEvent('ranasports:football-navigation',{detail:menu}));
  }
  return items;
 }
 function appendArticlePhoto(item,before=null){
  const candidates=fallbackVisualCandidates(item),primary=candidates.shift()||'';
  const figure=element('figure','article-photo');const img=element('img','article-image');img.alt=item.title;img.width=800;img.height=450;img.decoding='async';img.fetchPriority='high';img.referrerPolicy='no-referrer';img.style.background='var(--panel,#171d24)';
  const caption=element('figcaption','photo-credit',item.photoCredit?'Foto: '+item.photoCredit:'');
  const syncCaption=()=>{const src=img.currentSrc||img.src||'';caption.hidden=!item.photoCredit||src===mediaFallbackImage(item.video);};
  const editorialFallback=()=>{
   if(!figure.isConnected)return;
   const visual=[item.video,item.video2].map(imageEmbedURL).find(Boolean);
   const panel=element('div','article-visual-fallback');
   panel.style.cssText='box-sizing:border-box;padding:clamp(20px,5vw,48px);border-radius:8px;background:#152238;color:#f5f7fa;min-height:180px;border-top:4px solid #e91d48';
   panel.append(element('div','','RANASPORTS · '+item.sport.toUpperCase()),element('h2','',item.title),element('p','','Imagen editorial no disponible. Fuente: '+(item.source||'RanaSports')));
   const showPanel=()=>{if(!figure.isConnected)return;figure.replaceChildren(panel);figure.style.display='';};
   if(visual){
    const graphic=element('img','article-image');graphic.alt='Gráfico editorial: '+item.title;graphic.decoding='async';
    graphic.addEventListener('load',()=>{if(!figure.isConnected)return;figure.replaceChildren(graphic,element('figcaption','photo-credit','Gráfico editorial · No es una fotografía'));figure.style.display='';},{once:true});
    graphic.addEventListener('error',showPanel,{once:true});
    showPanel();graphic.src=visual;
   }else showPanel();
  };
  img.addEventListener('load',()=>{syncCaption();figure.style.display='';});
  figure.append(img,caption);detail.insertBefore(figure,before);
  if(primary)imageWithFallback(img,primary,candidates,editorialFallback);else editorialFallback();
 }
 function requestedArticleId(){
  const query=new URL(location.href).searchParams.get('n');
  if(query||window.RS_ARTICLE_ID)return expandCompactId(stripReadableId(query||window.RS_ARTICLE_ID));
  const route=location.pathname.replace(/^\/nota\//,'/futbol/').replace(/\/?$/,'/');
  const slug=/^\/futbol\/([a-z0-9-]+)\/$/.exec(route)?.[1]||'';
  if(!slug)return '';
  const compact=stripReadableId(slug);
  if(compactPattern.test(compact))return expandCompactId(compact);
  const matches=Object.keys(window.RS_ARTICLE_ROUTES||{}).filter(token=>window.RS_ARTICLE_ROUTES[token]===route);
  return matches.length===1?matches[0]:'';
 }
 function findRequested(news){
  const requested=requestedArticleId();if(!requested)return null;
  if(compactPattern.test(requested)){const matches=news.filter(x=>compactArticleId(x)===requested&&!REVOKED_ARTICLE_IDS.has(articleToken(x)));return matches.length===1?matches[0]:null;}
  const exact=news.find(x=>articleToken(x)===requested);if(exact)return exact;
  try{const raw=atob(requested.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-requested.length%4)%4));const [category,date,title]=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,ch=>ch.charCodeAt(0))));const normalized=categoryAlias[category]||category;return news.find(x=>x.category===normalized&&x.date===date&&x.title===title)||null;}catch{return null;}
 }
 async function fetchArchivedRequested(){
  if(!detail)return null;
  try{
   const response=await fetch(ARCHIVE_URL+(ARCHIVE_URL.includes('?')?'&':'?')+'_='+Date.now(),{cache:'no-store',credentials:'omit'});
   if(!response.ok)return null;
   const archived=readNews(await response.text());
   return findRequested(archived);
  }catch{return null;}
 }
 // Preserve all supplied editorial text as plain text, never as executable HTML.
 // Only remove an exact repeated lead at the beginning of the body.
 function editorialParagraphs(item){
  const split=text=>(text||'').split(/\r?\n\s*\r?\n/).map(p=>p.trim()).filter(Boolean);
  const summary=split(item.summary),body=split(item.body);
  const comparable=text=>text.replace(/\s+/g,' ').trim();
  const repeated=summary.length&&body.length>=summary.length&&summary.every((p,i)=>comparable(p)===comparable(body[i]));
  return [...summary,...(repeated?body.slice(summary.length):body)];
 }
 let renderedDetailItem=null;
 function renderDetail(news){
  const item=findRequested(news),prior=renderedDetailItem;
  const existingBody=detail.querySelector('.article-body');
  const sameArticle=!!(item&&prior&&existingBody&&newsIdentity(item)===newsIdentity(prior));
  if(sameArticle&&newsSignature(item)===newsSignature(prior)){
   if(status){status.textContent='';status.hidden=true;}
   return false;
  }
  if(!sameArticle){detail.replaceChildren();renderedDetailItem=null;}
  if(!item){
   if(!detailLookupSettled){if(status){status.hidden=false;status.textContent='Cargando noticia…';}return;}
   if(status){status.textContent='';status.hidden=true;}
   detail.append(element('h1','','Noticia no disponible'),element('p','','La noticia no está en la última versión disponible de la planilla.'));document.title='Noticia no disponible | RanaRojo';const permanentExclusion=!requestedArticleId()||REVOKED_ARTICLE_IDS.has(requestedArticleId());document.querySelector('meta[name="robots"]')?.setAttribute('content',permanentExclusion?'noindex,follow':'index,follow');document.querySelector('#articleSchema')?.remove();return;
  }
  detailLookupSettled=true;
  if(status){status.textContent='';status.hidden=true;}
  const meta=element('div','meta');meta.append(element('span','badge '+(item.category==='f1'?'badge-f1':'badge-site'),item.sport));const time=element('time','',dateFormat.format(item.date)+' (ARG)');time.dateTime=new Date(item.date).toISOString();meta.append(time);
  const header=element('header','article-header'),heading=element('h1','',item.title);heading.id='articleTitle';
  const authorInfo=element('p','article-meta');
  const ranaGolLink=link('https://www.youtube.com/@RanaMatiusTV','@RanaMatiusTV');
  ranaGolLink.title='Rana Gol en YouTube';ranaGolLink.setAttribute('aria-label','Rana Gol, canal de YouTube');
  authorInfo.append(document.createTextNode('Por '),ranaGolLink);
  header.append(meta,heading,authorInfo);
  if(sameArticle){
   const oldHeader=detail.querySelector('.article-header');
   if(!oldHeader||prior.sport!==item.sport){if(oldHeader)oldHeader.replaceWith(header);else detail.insertBefore(header,existingBody);}
   const photoKey=x=>JSON.stringify([fallbackVisualCandidates(x),x.photoCredit,x.video,x.video2,x.sport,x.source]);
   if(photoKey(prior)!==photoKey(item)||!detail.querySelector('.article-photo')){
    detail.querySelector('.article-photo')?.remove();appendArticlePhoto(item,existingBody);
   }
  }else{detail.append(header);appendArticlePhoto(item);}
  document.querySelector('meta[name="author"]')?.setAttribute('content','@RanaMatiusTV');
  const paragraphs=editorialParagraphs(item),articleText=paragraphs.join('\n\n');
  const content=sameArticle?existingBody:element('div','article-body');
  if(!sameArticle||item.summary!==prior.summary||item.body!==prior.body){
   for(const p of content.querySelectorAll(':scope > .article-summary,:scope > .article-paragraph'))p.remove();
   const first=content.firstChild;
   paragraphs.forEach((text,index)=>content.insertBefore(element('p',index===0?'article-summary':'article-paragraph',text),first));
  }
  const embedURLs=[item.video,item.video2,...(item.extraEmbeds||[])].filter((url,i,all)=>url&&url!==item.image&&all.indexOf(url)===i);
  // Keep existing player nodes connected across inline, daily and Sheets reconciliation.
  const existing=new Map();
  for(const host of content.querySelectorAll(':scope > .article-embed-entry')){
   const url=host.dataset.embedUrl;
   if(!url||!embedURLs.includes(url)||existing.has(url))host.remove();else existing.set(url,host);
  }
  const tail=()=>content.querySelector(':scope > .supplemental-image,:scope > .article-f1-link,:scope > .x-backup-block');
  for(let i=0;i<embedURLs.length;i++){
   const url=embedURLs[i];if(existing.has(url))continue;
   const embedHost=element('div','article-embed-entry');embedHost.dataset.embedUrl=url;
   if(renderEmbed(embedHost,url)){
    const next=embedURLs.slice(i+1).map(key=>existing.get(key)).find(Boolean);
    content.insertBefore(embedHost,next||tail()||null);existing.set(url,embedHost);
   }
  }
  // Reorder existing players only when the DOM can preserve their playback state.
  if(typeof content.moveBefore==='function'){
   for(let i=embedURLs.length-2;i>=0;i--){
    const host=existing.get(embedURLs[i]),next=existing.get(embedURLs[i+1]);
    if(host&&next&&(host.compareDocumentPosition(next)&Node.DOCUMENT_POSITION_PRECEDING))content.moveBefore(host,next);
   }
  }
  const extra=item.extraImage&&item.extraImage!==item.image&&item.extraImage!==item.video?item.extraImage:'';
  const oldExtra=content.querySelector(':scope > .supplemental-image');
  if(oldExtra&&oldExtra.querySelector('img')?.getAttribute('src')!==extra)oldExtra.remove();
  if(extra&&!content.querySelector(':scope > .supplemental-image')){
   if(renderSupplementalImage(content,extra)){
    const added=content.querySelector(':scope > .supplemental-image');
    const next=content.querySelector(':scope > .article-f1-link,:scope > .x-backup-block');if(next)content.insertBefore(added,next);
   }
  }
  if(item.category==='f1'&&!content.querySelector(':scope > .article-f1-link')){const p=element('p','article-f1-link');p.append(link('https://www.youtube.com/@RanaF1TV','🏎️ YouTube Rana F1','ghost-btn'));content.append(p);}
  if(!sameArticle)detail.append(content);
  renderedDetailItem=item;
  window.RS_ARTICLE_DATA=item;
  window.RS_REACTION_ARTICLE_ID=articleToken(item);
  import('/assets/reactions.js?v=20261215-v1').catch(e=>console.warn('Rana reactions:',e));
  const footer=element('footer','article-sources');
  if(item.source||item.sourceURL){const p=element('p','','Fuente: ');p.append(item.sourceURL?link(item.sourceURL,item.source||'Consultar fuente original'):document.createTextNode(item.source));footer.append(p);}
  if(item.note&&item.note!==articleURL(item)&&item.note!==item.sourceURL){const p=element('p');p.append(link(item.note,'Consultar la nota enlazada'));footer.append(p);}
  const editorial=element('p');editorial.append(link(new URL('legal/politica-editorial.html','https://ranasports.com.ar/').href,'Política editorial'),' · ',link(new URL('legal/contacto.html','https://ranasports.com.ar/').href,'Solicitar una corrección'));footer.append(editorial);const oldFooter=detail.querySelector('.article-sources');if(oldFooter)oldFooter.replaceWith(footer);else detail.append(footer);
  document.title=item.title+' | RanaRojo';const shareURL=articleURL(item);detail.dataset.rsShareUrl=shareURL;try{if(new URL(shareURL).origin===location.origin&&new URL(shareURL).pathname!==location.pathname){window.RS_ARTICLE_ID=articleToken(item);history.replaceState(history.state,'',shareURL+location.hash);}}catch{}const canonical=new URL((articleRoute(item)||('noticia.html?n='+encodeURIComponent(articleToken(item)))).replace(/^\//,''),'https://ranasports.com.ar/').href;const canon=document.querySelector('link[rel="canonical"]');if(canon)canon.href=canonical;document.querySelector('meta[name="robots"]')?.setAttribute('content','index,follow,max-image-preview:large');
  const socialImage=fallbackVisualCandidates(item)[0]||new URL('assets/icon-512.png',siteBase).href;
  const values={'description':item.summary.slice(0,160),'og:title':document.title,'og:description':item.summary.slice(0,160),'og:url':canonical,'og:image':socialImage};for(const [k,v] of Object.entries(values)){const q=k.startsWith('og:')?`meta[property="${k}"]`:`meta[name="${k}"]`;const n=document.querySelector(q);if(n)n.content=v;}
  let schema=document.querySelector('#articleSchema');if(!schema){schema=element('script');schema.id='articleSchema';schema.type='application/ld+json';document.head.append(schema);}schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'NewsArticle',headline:item.title,description:item.summary.slice(0,160),datePublished:new Date(item.date).toISOString(),articleBody:articleText,articleSection:item.sport,inLanguage:'es-AR',mainEntityOfPage:{'@type':'WebPage','@id':canonical},url:canonical,author:{'@type':'Organization',name:'RanaRojo',url:siteBase.href},publisher:{'@type':'Organization',name:'RanaSports',url:'https://ranasports.com.ar/',logo:{'@type':'ImageObject',url:'https://ranasports.com.ar/assets/icon-512.png'}},image:socialImage,...(item.sourceURL?{citation:item.sourceURL}:{})});
 }
 function matchesSearch(item,query){
  if(!query)return true;
  return normalize([item.title,item.summary,item.sport,item.source].filter(Boolean).join(' ')).includes(query);
 }
 async function ensureFullHistory(){
  if(fullHistoryReady||fullHistoryLoading)return;
  fullHistoryLoading=true;
  try{await window.RS_LOAD_ALL_ROUTES?.();fullHistory=await getFullArchive();fullHistoryReady=true;}
  catch{fullArchivePromise=null;if(status){status.hidden=false;status.textContent='No se pudo cargar el historial. Intentá nuevamente.';}}
  finally{fullHistoryLoading=false;if(!detail&&grid)render(lastGoodNews.length?lastGoodNews:currentNews);}
 }
 function mountLoadMore(total){
  document.querySelector('#newsLoadMore')?.remove();loadMoreObserver?.disconnect();loadMoreObserver=null;
  if(!grid||location.hash==='#en-vivo'||location.hash==='#agenda'||(renderLimit>=total&&fullHistoryReady))return;
  const more=element('button','ghost-btn news-load-more',fullHistoryLoading&&renderLimit>=total?'Cargando noticias…':'Ver más noticias');more.id='newsLoadMore';more.type='button';
  more.disabled=fullHistoryLoading&&renderLimit>=total;
  more.addEventListener('click',()=>{
   renderLimit+=RENDER_PAGE_SIZE;
   if(renderLimit>total&&!fullHistoryReady)ensureFullHistory();
   render(lastGoodNews.length?lastGoodNews:currentNews,true);
  });
  grid.insertAdjacentElement('afterend',more);
 }
 let archiveNavigationCategories=[];
 let archiveManifestPromise=null,fullArchivePromise=null;
 const archiveStates=new Map();
 function archiveRoute(){
  const rawSection=decodeURIComponent(location.hash.slice(1));const section=rawSection.startsWith('independiente:')?rawSection:'independiente';
  if(section==='independiente'||section.startsWith('independiente:'))return 'independiente';
  if(section==='seleccion')return 'seleccion-mayor';
  if(['futbol','seleccion-mayor','seleccion-femenina','f1','otros'].includes(section)||section.startsWith('club:')||section.startsWith('torneo:')||section.startsWith('seleccion-sub-')||section.startsWith('deporte:'))return section;
  return '';
 }
 function archiveState(key=archiveRoute()){
  if(!key)return null;
  if(!archiveStates.has(key))archiveStates.set(key,{items:[],files:null,next:0,loading:false,done:false});
  return archiveStates.get(key);
 }
 function getArchiveManifest(){
  if(!archiveManifestPromise)archiveManifestPromise=fetch(new URL('assets/news-history/index.json',dataBase),{cache:'no-cache',credentials:'omit'})
   .then(r=>{if(!r.ok)throw Error('Índice histórico no disponible');return r.json();})
   .then(data=>{
    if(data.version!==1||!data.routes||typeof data.routes!=='object')throw Error('Índice histórico inválido');
    archiveNavigationCategories=Array.isArray(data.categories)?data.categories:[];
    const live=lastGoodNews.length?lastGoodNews:currentNews;
    const categories=new Map([...archiveNavigationCategories,...live.map(x=>[x.category,x.sport])]);
    document.dispatchEvent(new CustomEvent('ranasports:categories',{detail:[...categories]}));
    return data;
   });
  return archiveManifestPromise;
 }
 function getFullArchive(){
  if(!fullArchivePromise)fullArchivePromise=Promise.resolve(window.RS_LOAD_ALL_ROUTES?.()).then(async()=>{try{if(window.RS_HOME_VALID){const r=await fetch('https://ranasports.com.ar/assets/news-archive-rojo.csv',{cache:'no-cache',credentials:'omit'});if(r.ok)return r;}}catch{}return fetch(ARCHIVE_URL,{cache:'no-cache',credentials:'omit'});})
   .then(r=>{if(!r.ok)throw Error('Archivo no disponible');return r.text();})
   .then(t=>readNews(t,false));
  return fullArchivePromise;
 }
 async function loadArchiveChunk(key=archiveRoute()){
  const state=archiveState(key);
  if(!state||state.done||state.loading)return;
  state.loading=true;
  try{
   if(!state.files){
    const manifest=await getArchiveManifest();
    state.files=Object.hasOwn(manifest.routes,key)?manifest.routes[key]:[];
    if(!Array.isArray(state.files))throw Error('Ruta histórica inválida');
   }
   if(state.next<state.files.length){
    const file=state.files[state.next];
    if(typeof file!=='string'||!/^[a-z0-9-]+\.csv$/.test(file))throw Error('Archivo histórico inválido');
    await window.RS_LOAD_ALL_ROUTES?.();
    const response=await fetch(new URL('assets/news-history/'+file,dataBase),{cache:'force-cache',credentials:'omit'});
    if(!response.ok)throw Error('Tramo histórico no disponible');
    state.items.push(...readNews(await response.text(),false));
    state.next++;
   }
   state.done=state.next>=state.files.length;
  }catch{
   // The complete archive remains a safe fallback if index or shard is unavailable.
   try{state.items=await getFullArchive();}catch{}
   state.done=true;
  }finally{
   state.loading=false;
   if(!detail&&archiveRoute()===key)render(lastGoodNews.length?lastGoodNews:currentNews);
  }
 }
 function ranaRojoTopics(item){
  const t=normalize(item.title||''); const lead=normalize((item.summary||'').slice(0,400)); const c=normalize(item.category||'');
  const rules={
   mercado:/\b(refuerz\w*|fichaj\w*|prestamo\w*|contrat\w*|renov\w*|transfer\w*|mercado de pases|incorpor\w*|regreso\w*|salida\w*|rescisi\w*|libre\w*|inhibicion\w*)\b/,
   inferiores:/\b(inferiores|juvenil\w*|sub[- ]?\d+|infantiles|cantera|cuarta|quinta|sexta|septima|octava|novena|formativas)\b/,
   reserva:/\b(reserva|matheu|proyeccion)\b/,
   copas:/\b(copa\w*|libertadores|sudamericana|intercontinental|recopa)\b/,
   historia:/\b(historia|historico\w*|aniversario|cumple\w*|efemeride\w*|leyenda\w*|homenaje\w*|recuerdo\w*|gloria\w*)\b/,
   notas:/\b(entrevista\w*|declar\w*|hablo|dijo|explico|conto|revelo|opinion|analisis|balance|critico|cuestiono|lamento|mensaje|palabra\w*|pidio|respondio)\b/,
   partidos:/\b(partido\w*|fecha\w*|gole\w*|derrot\w*|triunfo\w*|vencio|empato|semifinal\w*|final\w*|clasifico|elimin\w*|formacion\w*|previa|resultado\w*|fixture|racha|invicto)\b/,
   institucional:/\b(eleccion\w*|comicio\w*|candidat\w*|agrupacion\w*|dirig\w*|presiden\w*|gestion|fiscal\w*|asamblea|estatut\w*|lista roja|campana|proyecto\w*|deuda\w*|econom\w*|auditor\w*)\b/,
   socios:/\b(socio\w*|hincha\w*|abono\w*|entrada\w*|cuota\w*|padron|estadio|sede\w*|acceso\w*|obras|predio\w*|horario\w*)\b/,
   femenino:/\b(femenin\w*|las diablas|las pibas)\b/,
   futsal:/\b(futsal|futbol sala)\b/,
   senior:/\b(senior|veteran\w*|leyendas)\b/,
   deportes:/\b(basquet(?:bol)?|hockey|voley(?:bol)?|handball|natacion|tenis(?: de mesa)?|patin(?:aje| artistico)?|gimnasia (?:artistica|ritmica|deportiva|acrobatica)|ajedrez|boxeo|atletismo|deportes amateur\w*|judo|taekwondo|karate|padel|pelota paleta|bochas)\b/,
   plantel:/\b(entren\w*|lesion\w*|recuper\w*|parte medico|practic\w*|pretemporada|convoc\w*|suspend\w*|plantel|concentr\w*|alta medica)\b/
  };
  const tags=Object.entries(rules).filter(([key,re])=>re.test(t+' '+c)||(['femenino','futsal','senior','reserva','inferiores'].includes(key)&&re.test(lead))).map(([key])=>key);
  if(!tags.some(k=>['inferiores','reserva','femenino','futsal','senior','deportes'].includes(k)) && (!tags.some(k=>['institucional','socios','historia'].includes(k))||tags.some(k=>['mercado','partidos','plantel','copas'].includes(k))))tags.push('primera');
  if(!tags.length)tags.push('primera');
  return tags;
 }
 function isRanaRojo(item){return item.category==='independiente';}
 function render(news,appendPage=false){
  const history=!detail?archiveState():null;
  if(history?.items.length){
   const identity=item=>item.category+'|'+item.date+'|'+item.title;
   const seen=new Set(news.map(identity));
   const older=history.items.filter(item=>{const id=identity(item);if(seen.has(id))return false;seen.add(id);return true;});
   news=[...news,...older];
  }
  // Permanent editorial report, ordered by original publication date.
  const electionTitle='ELECCIONES EN INDEPENDIENTE 2026: INFORME ESPECIAL';
  if(!news.some(item=>item.title===electionTitle)){
   const reportRow=['SI','10/12/2026','00:00','INDEPENDIENTE',electionTitle,'Las cinco listas y las 160 postulaciones iniciales: antecedentes, propuestas, fuentes y entrevistas de las elecciones de Independiente del 13 de diciembre de 2026.','https://rojo.ranasports.com.ar/especiales/elecciones-independiente-2026.html','https://ranasports.com.ar/assets/sede-mitre-elecciones-2026.webp','Redacción RanaSports','','','','NO','','','','','',''];
   const header='Publicar,Fecha,Hora,Categoría,Título,Resumen,URL nota,URL imagen,Fuente,URL fuente,URL video,Crédito foto,Destacada,URL X respaldo,Estado imagen,Criterio imagen,URL imagen candidata,🔒 BLOQUEO MANUAL,URL video 2';
   const csv=header+'\n'+reportRow.map(v=>'"'+v.replaceAll('"','""')+'"').join(',');
   news=[...news,...readNews(csv,false)];
  }
  news=news.filter(item=>item.category==='independiente'&&!REVOKED_ARTICLE_IDS.has(articleToken(item))).sort((a,b)=>b.date-a.date);
  if(!detail&&fullHistoryReady){const seen=new Set(news.map(x=>x.category+'|'+x.date+'|'+x.title));news=[...news,...fullHistory.filter(x=>{const k=x.category+'|'+x.date+'|'+x.title;if(seen.has(k))return false;seen.add(k);return true;})].filter(item=>item.category==='independiente'&&!REVOKED_ARTICLE_IDS.has(articleToken(item))).sort((a,b)=>b.date-a.date);}
  currentNews=news;
  if(detail){if(renderDetail(news)!==false)document.dispatchEvent(new Event('ranasports:news-updated'));return;}if(!grid)return;const fragment=document.createDocumentFragment();
  const query=normalize(searchInput?.value||'');
  const eventOnly=decodeURIComponent(location.hash.slice(1))==='suramericanos-2026';
  let filtered=eventOnly?news.filter(item=>item.isSuramericanos):news;
  const rawSection=decodeURIComponent(location.hash.slice(1));const section=rawSection.startsWith('independiente:')?rawSection:'independiente';
  if(section==='futbol')filtered=filtered.filter(item=>item.footballInfo.football);
  else if(section.startsWith('club:'))filtered=filtered.filter(item=>item.footballInfo.clubs.includes(section.slice(5)));
  else if(section.startsWith('torneo:'))filtered=filtered.filter(item=>item.footballInfo.tournaments.includes(section.slice(7)));
  else if(section==='seleccion'||section==='seleccion-mayor')filtered=filtered.filter(item=>item.footballInfo.selection==='mayor');
  else if(section==='seleccion-femenina')filtered=filtered.filter(item=>item.footballInfo.selection.startsWith('femenina'));
  else if(section==='independiente'||section.startsWith('independiente:')){filtered=filtered.filter(isRanaRojo);const topic=section.split(':')[1];if(topic)filtered=filtered.filter(item=>ranaRojoTopics(item).includes(topic));}
  else if(section.startsWith('seleccion-sub-'))filtered=filtered.filter(item=>item.footballInfo.selection==='sub-'+section.slice(14));
  else if(section.startsWith('deporte:'))filtered=filtered.filter(item=>item.sportGroup===section.slice(8));
  if(!['','ultimas','agenda','en-vivo','futbol','seleccion','seleccion-mayor','seleccion-femenina','independiente','suramericanos-2026'].includes(section)&&!section.startsWith('independiente:')&&!section.startsWith('club:')&&!section.startsWith('torneo:')&&!section.startsWith('seleccion-sub-')&&!section.startsWith('deporte:'))filtered=filtered.filter(item=>item.category===section||item.group===section);
  if(query)filtered=filtered.filter(item=>matchesSearch(item,query));
  if(!query&&section==='independiente'){renderLimit=Math.max(renderLimit,filtered.filter(item=>item.date>=Date.now()-86400000).length);}
  // No adelantar destacadas antiguas: la portada se recorre solo por fecha y hora.
  const visibleNews=filtered.slice(0,renderLimit);
  // Al hacer scroll, conservar las tarjetas y sus imágenes ya renderizadas.
  const existingCards=new Map([...grid.querySelectorAll('.news-card')].map(card=>[card.querySelector('h3 a')?.href,card]));
  const keep=new Set(),ordered=[];
  visibleNews.forEach((item,index)=>{
   const url=articleURL(item);
   // Media-only updates should not replace a card unless its cover changes.
   const signature=JSON.stringify([item.title,item.summary,item.sport,item.group,item.featured,fallbackVisualCandidates(item)]);
   const existing=existingCards.get(url);
   if(existing&&existing.dataset.rsCardSignature===signature){keep.add(existing);ordered.push(existing);return;}
   const card=element('article','news-card');card.dataset.rsCardSignature=signature;keep.add(card);card.dataset.category=item.group;card.dataset.sport=item.category;card.dataset.sportgroup=item.sportGroup||'';card.dataset.football=item.footballInfo.football?'1':'0';card.dataset.clubs=item.footballInfo.clubs.join(',');card.dataset.tournaments=item.footballInfo.tournaments.join(',');card.dataset.selection=item.footballInfo.selection;card.dataset.suramericanos=item.isSuramericanos?'1':'0';card.dataset.featured=item.featured?'1':'0';card.dataset.rrClub=isRanaRojo(item)?'1':'0';card.dataset.rrTopics=isRanaRojo(item)?ranaRojoTopics(item).join(','):'';const body=element('div','card-body');
   {const candidates=fallbackVisualCandidates(item),primary=candidates.shift()||'';if(primary){const visual=link(articleURL(item),'','card-visual news-image'),img=element('img');img.alt=item.title;img.width=800;img.height=450;img.loading=index<4?'eager':'lazy';if(index<2)img.fetchPriority='high';img.decoding='async';img.referrerPolicy='no-referrer';imageWithFallback(img,primary,candidates,()=>{visual.remove();});visual.append(img);card.append(visual);}}
   const meta=element('div','meta');meta.append(element('span','badge '+(item.category==='f1'?'badge-f1':item.category==='agenda'?'badge-agenda':'badge-site'),item.sport));const time=element('time','',dateFormat.format(item.date)+' (ARG)');time.dateTime=new Date(item.date).toISOString();meta.append(time);body.append(meta);const heading=element('h3');heading.append(link(articleURL(item),item.title));body.append(heading,element('p','news-excerpt',item.summary));const actions=element('div','hero-actions');actions.append(link(articleURL(item),'Leer →','read-more'));body.append(actions);card.append(body);fragment.append(card);ordered.push(card);});
  let changed=fragment.childElementCount>0;
  for(const old of existingCards.values()){if(!keep.has(old)){old.remove();changed=true;}}
  if(fragment.childElementCount)grid.append(fragment);
  // app.js owns the visual layout and chronological sorting. Never pull existing
  // cards out of the desktop columns during a feed refresh.
  // New cards are appended above, then the layout event places them in order.
  mountLoadMore(filtered.length);
  if(changed)document.dispatchEvent(new Event('ranasports:news-updated'));
  if(history&&!history.files&&!history.done&&!history.loading)loadArchiveChunk();
 }
 // El refresco de hash se realiza en el listener común junto al buscador.
 let snapshot=false,busy=false;
 let lastFeedScroll=0;
 if(grid||detail)window.addEventListener('scroll',()=>{lastFeedScroll=performance.now();},{passive:true});
 let detailReconcileTimer=0;
 function reconcileDetail(item){
  clearTimeout(detailReconcileTimer);
  const apply=()=>{
   if(performance.now()-lastFeedScroll<450){detailReconcileTimer=setTimeout(apply,500);return;}
   const next=preserveArticleMedia(item,lastGoodNews);detailLookupSettled=true;
   if(!snapshot||!sameNewsFeed([next],lastGoodNews))render([next]);
   lastGoodNews=[next];snapshot=true;
  };
  if(!snapshot){apply();return;}
  detailReconcileTimer=setTimeout(apply,0);
 }
 let lastGoodNews=[];
 const newsIdentity=item=>item.category+'\n'+item.date+'\n'+item.title;
 const newsSignature=item=>[newsIdentity(item),item.summary,item.body,item.source,item.sourceURL,item.note,item.image,item.video,item.video2,item.extraImage,item.candidateImage,item.featured?'1':'0',item.photoCredit,item.imageStatus,item.backupX,...(item.extraEmbeds||[])].join('\n');
 const sameNewsFeed=(a,b)=>a.length===b.length&&a.every((item,index)=>newsSignature(item)===newsSignature(b[index]));
 function preserveArticleMedia(item,previous){
  const prior=previous.find(old=>newsIdentity(old)===newsIdentity(item));
  if(!prior)return item;
  const video=item.video||prior.video||'',video2=item.video2||prior.video2||'';
  const extraEmbeds=[...new Set([...(item.extraEmbeds||[]),...(prior.extraEmbeds||[])])];
  if(video===item.video&&video2===item.video2&&extraEmbeds.length===(item.extraEmbeds||[]).length)return item;
  return {...item,video,video2,extraEmbeds,hasYouTubeVideo:!!youtubeEmbedURL(video),hasFormula1Video:!!formula1EmbedURL(video),hasXPost:isXPost(video),hasVideo:!!video&&!isXPost(video),hasEmbed:!!(video||video2)};
 }
 // Backfilled stories may be newly added while the maximum timestamp stays unchanged.
 function missingRecentNews(base,source){
  if(!base.length)return source;
  const oldest=base.reduce((min,item)=>Math.min(min,item.date||Infinity),Infinity);
  const known=new Set(base.map(newsIdentity));
  return source.filter(item=>item.date>=oldest&&!known.has(newsIdentity(item)));
 }
 function protectAgainstFeedRegression(fresh,previous){
  if(!previous.length)return {news:fresh,regressed:false};
  const freshMax=fresh.reduce((max,item)=>Math.max(max,item.date||0),0);
  const previousMax=previous.reduce((max,item)=>Math.max(max,item.date||0),0);
  if(!freshMax||previousMax<=freshMax)return {news:fresh,regressed:false};
  const seen=new Set(fresh.map(newsIdentity));
  const protectedRecent=previous.filter(item=>(item.date||0)>freshMax&&!seen.has(newsIdentity(item)));
  return {news:[...fresh,...protectedRecent].sort((a,b)=>b.date-a.date),regressed:protectedRecent.length>0};
 }
 // Keep localStorage only as an emergency fallback. Do not paint it on startup:
 // the first visible homepage must already be the stable live feed.
 function readCachedFallback(){
  try{const cached=localStorage.getItem(CACHE_KEY);return cached!==null&&!detail?readNews(cached):[];}catch{return [];}
 }
 async function fetchFeed(baseURL,index,signal){
  try{
   const requestURL=baseURL+(baseURL.includes('?')?'&':'?')+'_='+Date.now();
   const response=await fetch(requestURL,{signal,cache:'no-store',credentials:'omit'});
   if(!response.ok)return null;
   const text=await response.text(),news=readNews(text);if(!news.length)return null;
   const max=news.reduce((value,item)=>Math.max(value,item.date||0),0);
   return {text,news,max,index};
  }catch{return null;}
 }
 async function fetchRequestedFromSheet(){
  if(!detail)return null;
  try{
   const token=requestedArticleId();
   if(compactPattern.test(token)){
    const day=compactPattern.exec(token)[1];
    const iso=day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6,8);
    const q='select * where B = date '+JSON.stringify(iso);
    const url=new URL(CSV_URLS[1]);url.searchParams.set('tq',q);url.searchParams.set('headers','1');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
     const targeted=await fetchFeed(url.href,1,controller.signal);
     const match=targeted&&findRequested(targeted.news);if(match)return match;
     const result=await fetchFeed(CSV_URLS[1],1,controller.signal);return result?findRequested(result.news):null;
    }finally{clearTimeout(timer);}
   }
   const raw=atob(token.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-token.length%4)%4));
   const identity=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,ch=>ch.charCodeAt(0))));
   const title=String(identity?.[2]||'');
   if(!title||title.length>500)return null;
   // GViz string literals can use double quotes; reject control characters.
   if(/[\x00-\x1f]/.test(title))return null;
   const q='select * where E = '+JSON.stringify(title);
   const url=new URL(CSV_URLS[1]);url.searchParams.set('tq',q);url.searchParams.set('headers','1');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
   try{const result=await fetchFeed(url.href,1,controller.signal);return result?findRequested(result.news):null;}finally{clearTimeout(timer);}
  }catch{return null;}
 }
 async function refresh(){
  if(busy)return;
  if(grid&&snapshot&&performance.now()-lastFeedScroll<500)return;
  busy=true;
  if(status){
   if(detail&&!detailLookupSettled){status.hidden=false;status.textContent='Cargando noticia…';}
   else if(!snapshot){status.hidden=false;status.textContent=detail?'Cargando noticia…':'Cargando noticias…';}
   else{status.textContent='';status.hidden=true;}
  }
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),window.RS_READ_HOME?22000:12000);
  try{
   const oldFast=()=>Promise.all([
     fetchFeed(new URL('api/news-live',siteBase).href,0,controller.signal),
     fetchFeed(CSV_URLS[0],0,controller.signal),
     fetchFeed(new URL('assets/news-live-rojo.csv',siteBase).href,0,controller.signal)
    ]).then(results=>results.filter(Boolean).sort((a,b)=>b.max-a.max||b.news.length-a.news.length)[0]||null);
   async function homeFast(){
    if(!detail&&typeof window.RS_READ_HOME==='function'){
     try{const payload=await window.RS_READ_HOME(),items=readNews(payload.csv);if(items.length)return {text:payload.csv,news:items,max:items[0].date,index:0,home:true};}catch{}
     const [result]=await Promise.all([oldFast(),window.RS_LOAD_ALL_ROUTES?.()]);return result;
    }
    return oldFast();
   }
   const fastPromise=homeFast();
   let primaryPromise=detail?fetchFeed(CSV_URLS[1],1,controller.signal):null;
   const fastAttempt=await fastPromise;
   if(fastAttempt&&!detail){
    const firstAuthority=fastAttempt;
    let primaryEarly=null;
    const firstProtected=protectAgainstFeedRegression(firstAuthority.news.sort((a,b)=>b.date-a.date),lastGoodNews);
    const firstNews=firstProtected.news;
    const changed=!snapshot||!sameNewsFeed(firstNews,lastGoodNews);
    if(changed)render(firstNews);
    lastGoodNews=firstNews;snapshot=true;
    if(changed&&!firstProtected.regressed){try{localStorage.setItem(CACHE_KEY,firstAuthority.text);}catch{}}
    if(status){status.textContent='';status.hidden=true;}

    if(fastAttempt.home)return;
    primaryPromise=fetchFeed(CSV_URLS[1],1,controller.signal);
    const reconcilePrimary=primaryAttempt=>{
     if(!primaryAttempt)return;
     if(primaryAttempt.max>firstAuthority.max){
      const newer=primaryAttempt.news.sort((a,b)=>b.date-a.date);
      const protectedFeed=protectAgainstFeedRegression(newer,lastGoodNews);
      if(!sameNewsFeed(protectedFeed.news,lastGoodNews))render(protectedFeed.news);
      lastGoodNews=protectedFeed.news;snapshot=true;
      try{localStorage.setItem(CACHE_KEY,primaryAttempt.text);}catch{}
      return;
     }
     if(primaryAttempt.max===firstAuthority.max){
      const additions=missingRecentNews(lastGoodNews,primaryAttempt.news);
      if(additions.length){
       const merged=[...lastGoodNews,...additions].sort((a,b)=>b.date-a.date);
       if(!sameNewsFeed(merged,lastGoodNews))render(merged);
       lastGoodNews=merged;snapshot=true;
       try{localStorage.setItem(CACHE_KEY,primaryAttempt.text);}catch{}
      }
     }
     if(primaryAttempt.max>=firstAuthority.max){
      // Even when timestamps match, reconcile H so homepage/article photos agree.
      reconcileHomepageImages(primaryAttempt.news);
     }
    };
    if(primaryEarly)reconcilePrimary(primaryEarly);
    else {try{reconcilePrimary(await primaryPromise);}catch{}}
    return;
   }
   const primaryAttempt=await (primaryPromise||fetchFeed(CSV_URLS[1],1,controller.signal));
   let attempts=[fastAttempt,primaryAttempt].filter(Boolean);
   if(!primaryAttempt){
    const backups=await Promise.all(CSV_URLS.slice(2).map((baseURL,i)=>fetchFeed(baseURL,i+2,controller.signal)));
    attempts.push(...backups.filter(Boolean));
   }
   const preferred=detail?[1,2,3,4,0]:[0,1,2,3,4];
   const sheetArticle=detail?attempts.filter(a=>a.index!==0&&findRequested(a.news)).sort((a,b)=>preferred.indexOf(a.index)-preferred.indexOf(b.index))[0]:null;
   const authority=sheetArticle||attempts.sort((a,b)=>(b.max-a.max)||(preferred.indexOf(a.index)-preferred.indexOf(b.index)))[0];
   if(!authority){
    const cachedFallback=!detail&&!snapshot?readCachedFallback():[];
    if(!detail&&cachedFallback.length){render(cachedFallback);lastGoodNews=cachedFallback;snapshot=true;if(status){status.textContent='';status.hidden=true;}return;}
    if(detail&&!findRequested(lastGoodNews)){const archived=await fetchArchivedRequested();if(archived){detailLookupSettled=true;render([archived]);lastGoodNews=[archived];snapshot=true;return;}}
    if(!snapshot)throw new Error('CSV no disponible');detailLookupSettled=true;if(detail)render(lastGoodNews);return;
   }
   // Enrich the chosen feed with missing media from the other live source.
   // This prevents a short Google/GitHub sync lag from hiding a newly-added embed.
   const enrichMedia=(base)=>{
    const alternates=attempts.filter(a=>a!==authority).map(a=>new Map(a.news.map(item=>[newsIdentity(item),item])));
    return base.map(item=>{
     const merged={...item};
     for(const map of alternates){
      const alt=map.get(newsIdentity(item));if(!alt)continue;
      if(!merged.video&&alt.video)merged.video=alt.video;
      if(!merged.image&&alt.image)merged.image=alt.image;
      if(!merged.extraImage&&alt.extraImage)merged.extraImage=alt.extraImage;
       if(!merged.candidateImage&&alt.candidateImage)merged.candidateImage=alt.candidateImage;
       if(!merged.video2&&alt.video2)merged.video2=alt.video2;
       merged.extraEmbeds=[...new Set([...(merged.extraEmbeds||[]),...(alt.extraEmbeds||[])])];
     }
     merged.hasYouTubeVideo=!!youtubeEmbedURL(merged.video);
     merged.hasFormula1Video=!!formula1EmbedURL(merged.video);
     merged.hasXPost=isXPost(merged.video);
     merged.hasVideo=!!merged.video&&!merged.hasXPost;
     merged.hasEmbed=!!(merged.video||merged.video2);
     return merged;
    });
   };
   const fresh=enrichMedia(authority.news.sort((a,b)=>b.date-a.date)).map(item=>detail?preserveArticleMedia(item,lastGoodNews):item);
   // Keep already-visible newer stories if any upstream source briefly lags.
   const protectedFeed=protectAgainstFeedRegression(fresh,lastGoodNews);
   let news=protectedFeed.news;
   if(detail&&!findRequested(news)){const archived=await fetchArchivedRequested();if(archived)news=[archived];}
   detailLookupSettled=true;
   const changed=!snapshot||!sameNewsFeed(news,lastGoodNews);
   if(changed)render(news);
   lastGoodNews=news;snapshot=true;
   if(!protectedFeed.regressed){try{localStorage.setItem(CACHE_KEY,authority.text);}catch{}}
   if(status){status.textContent=protectedFeed.regressed?'Sincronizando: se conservan las noticias más nuevas mientras Google actualiza la planilla.':'';status.hidden=!protectedFeed.regressed;}
  }catch{
   if(status)status.textContent=snapshot?'':'No se pudieron cargar las noticias. Reintentaremos al recuperar la conexión.';
   if(status&&snapshot)status.hidden=true;
  }finally{clearTimeout(timeout);busy=false;}
 }
 searchInput?.addEventListener('input',()=>{renderLimit=searchInput.value.trim()?24:INITIAL_RENDER_LIMIT;if(currentNews.length)render(lastGoodNews.length?lastGoodNews:currentNews);clearTimeout(searchHistoryTimer);if(searchInput.value.trim()&&!fullHistoryReady)searchHistoryTimer=setTimeout(ensureFullHistory,300);});
 window.addEventListener('hashchange',()=>{renderLimit=INITIAL_RENDER_LIMIT;if(lastGoodNews.length||currentNews.length)render(lastGoodNews.length?lastGoodNews:currentNews);});
 // Enlaces cortos: la nota está incluida en su HTML, sin descargar el feed completo.
 // Enlaces antiguos: mostrar una copia local si existe y buscar solo las noticias del día.
 function showFastArticle(csvText){
  try{
   const raw=findRequested(readNews(csvText));
   const found=raw?preserveArticleMedia(raw,lastGoodNews):null;
   if(!found)return false;
   if(!snapshot||!sameNewsFeed([found],lastGoodNews))render([found]);
   lastGoodNews=[found];snapshot=true;detailLookupSettled=true;
   return true;
  }catch{return false;}
 }
 function requestedLocalDay(){
  try{
   const token=requestedArticleId();
   const compact=compactPattern.exec(token);
   if(compact){const day=compact[1];return day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6,8);}
   const plain=atob(token.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-token.length%4)%4));
   const bytes=Uint8Array.from(plain,c=>c.charCodeAt(0));
   const identity=JSON.parse(new TextDecoder().decode(bytes));
   const when=Number(identity?.[1]);
   if(!Number.isFinite(when)||when<Date.UTC(2015,0,1))return '';
   return new Date(when-3*60*60*1000).toISOString().slice(0,10);
  }catch{return '';}
 }
 if(detail){
  // Show bundled or cached article immediately, but always reconcile with live Sheets.
  // A static article/day CSV can predate newly written K video embeds.
  const inlineFound=typeof window.RS_ARTICLE_CSV==='string'&&showFastArticle(window.RS_ARTICLE_CSV);
  if(!inlineFound)try{const prior=localStorage.getItem(CACHE_KEY);if(prior)showFastArticle(prior);}catch{}
  (async()=>{
   const livePromise=fetchRequestedFromSheet();
   { // Always reconcile the daily snapshot, even if inline CSV is present.
    const day=requestedLocalDay();
    if(day&&!inlineFound){
     try{
      const oneDay=new URL('assets/news-days/'+day+'.csv',dataBase);
      const response=await fetch(oneDay.href,{cache:'no-store',credentials:'omit'});
      if(response.ok)showFastArticle(await response.text());
     }catch{}
    }
   }
   // The inline snapshot is a speed optimization, never the editorial authority.
   const live=await livePromise;
   const liveArticle=live?preserveArticleMedia(live,lastGoodNews):null;
   if(liveArticle){reconcileDetail(liveArticle);return;}
   // If a valid article is already visible, avoid downloading the entire historical feed.
   if(!snapshot)await refresh();
  })();
  window.addEventListener('online',async()=>{const fresh=await fetchRequestedFromSheet();if(fresh)reconcileDetail(fresh);else if(!snapshot)refresh();});
 }else{
  refresh();window.addEventListener('online',refresh);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});
  setInterval(()=>{if(document.visibilityState==='visible')refresh();},60*1000);
 }
})();
