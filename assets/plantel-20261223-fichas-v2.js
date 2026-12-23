/* RanaRojo: plantel, cuerpo técnico y comisión directiva. */
(()=>{
 'use strict';
 const feed=document.querySelector('.main-feed'),anchor=feed?.querySelector('.section-heading');
 if(!feed||!anchor||document.querySelector('#rrPlantel'))return;
 const el=(tag,cls,text)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined&&text!==null)n.textContent=String(text);
  return n;
 };
 const add=(parent,tag,cls,text)=>{const n=el(tag,cls,text);parent.append(n);return n};
 const style=el('style');
 style.textContent=`
 #rrPlantel[hidden]{display:none!important}
 .rr-plantel-open #rrFixtureShortcut{display:none!important}
 #rrPlantel{min-width:0;margin:0 0 24px;color:var(--text)}
 #rrPlantel .rrpl-intro,#rrPlantel .rrpl-group{box-sizing:border-box;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden;min-width:0}
 #rrPlantel .rrpl-intro{padding:18px 16px;margin-bottom:14px;border-left:4px solid var(--red,#d50027)}
 #rrPlantel h2{font-size:clamp(1.25rem,3.5vw,1.65rem);margin:6px 0 8px;line-height:1.3}
 #rrPlantel h3{font-size:18px;margin:0;line-height:1.3}
 #rrPlantel h4{font-size:14px;margin:0 0 9px;line-height:1.3}
 #rrPlantel p{font-size:13px;color:var(--muted);line-height:1.5;margin:6px 0 0}
 #rrPlantel .rrpl-group-note{padding:0 16px 12px}
 #rrPlantel .rrpl-general-note{padding:10px 14px;border-top:1px solid var(--line);margin-top:10px}
 #rrPlantel p.rrpl-sub-note,#rrPlantel .rrpl-group-note p,#rrPlantel .rrpl-general-note p{font-size:11px;line-height:1.5;color:var(--muted)}
 #rrPlantel p.rrpl-sub-note{margin-top:10px;padding-top:8px;border-top:1px solid var(--line)}
 #rrPlantel .rrpl-jump{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin-top:14px}
 #rrPlantel .rrpl-jump button,#rrPlantel .rrpl-retry{padding:10px 8px;background:var(--panel2);color:var(--text);font:inherit;font-weight:800;font-size:12px;border:1px solid var(--line);border-radius:7px;cursor:pointer;text-align:center}
 #rrPlantel .rrpl-jump button:focus-visible,#rrPlantel .rrpl-retry:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:2px}
 #rrPlantel .rrpl-jump button:hover{border-color:var(--red,#d50027)}
 #rrPlantel .rrpl-group{margin:0 0 14px;scroll-margin-top:110px}
 #rrPlantel .rrpl-jump{display:block}
 #rrPlantel .rrpl-discipline-select{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:7px;background:var(--panel2);color:var(--text);font:700 13px/1.35 Arial,sans-serif;cursor:pointer}
 #rrPlantel .rrpl-discipline-select:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:2px}
 #rrPlantel .rrpl-sections.rrpl-discipline-sections{grid-template-columns:minmax(0,1fr);align-items:start}
 #rrPlantel .rrpl-desktop-category{display:none}
 @media(min-width:661px){#rrPlantel .rrpl-desktop-category{display:flex;align-items:center;gap:10px;padding:12px 12px 0;color:var(--muted);font-size:12px;font-weight:700}#rrPlantel .rrpl-desktop-category select{min-width:0;flex:1;padding:10px 12px;border:1px solid var(--line);border-radius:7px;background:var(--panel2);color:var(--text);font:700 13px/1.3 Arial,sans-serif;cursor:pointer}#rrPlantel .rrpl-discipline-sections>details:not([data-desktop-selected]){display:none!important}}
 #rrPlantel .rrpl-discipline-sections>.rrpl-subsection{scroll-margin-top:115px}
 #rrPlantel .rrpl-player-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #rrPlantel .rrpl-player-part{min-width:0;border:1px solid var(--line);border-radius:7px;padding:10px}
 #rrPlantel .rrpl-position-label{font-size:13px;font-weight:800;line-height:1.35;margin:0 0 9px}
 #rrPlantel .rrpl-subsection .rrpl-sources{padding:8px 0 0}
 @media(max-width:660px){#rrPlantel .rrpl-player-grid{grid-template-columns:minmax(0,1fr)}#rrPlantel .rrpl-jump{display:block!important}}
 #rrPlantel .rrpl-group-head{padding:14px 16px;border-top:3px solid var(--red,#d50027);border-bottom:1px solid var(--line)}
 #rrPlantel .rrpl-sections{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:12px}
 #rrPlantel .rrpl-subsection{min-width:0;border:1px solid var(--line);border-radius:8px;padding:12px;background:var(--panel2)}
 #rrPlantel .rrpl-subsection summary{font-weight:800;font-size:14px;line-height:1.4;cursor:pointer;min-height:24px;overflow-wrap:anywhere}\n #rrPlantel details.rrpl-subsection[open] summary{margin-bottom:8px}\n #rrPlantel .rrpl-subsection summary:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:3px}\n #rrPlantel .rrpl-team-label{font-size:11px;font-weight:800;letter-spacing:.04em;color:var(--muted);margin:8px 0;line-height:1.35}
 #rrPlantel .rrpl-team-staff{border-top:1px solid var(--line);padding-top:10px;margin-top:12px}
 #rrPlantel .rrpl-main-staff{grid-column:1/-1}
 #rrPlantel .rrpl-main-staff .rrpl-team-staff{border:0;margin:0;padding:0}
 #rrPlantel .rrpl-main-staff .rrpl-team-label{font-size:14px;color:var(--text);margin:0 0 10px}
 #rrPlantel .rrpl-staff-label{font-size:11px;color:var(--muted);margin:13px 0 7px}
 #rrPlantel .rrpl-empty-team{font-size:11px;color:var(--muted)}
 #rrPlantel .rrpl-people{list-style:none;margin:0;padding:0}
 #rrPlantel .rrpl-person{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px solid var(--line)}
 #rrPlantel .rrpl-person:first-child{border-top:0;padding-top:0}
 #rrPlantel .rrpl-person:last-child{padding-bottom:0}
 #rrPlantel .rrpl-portrait{position:relative;flex:none;width:48px;height:56px;border-radius:7px;overflow:hidden;display:grid;place-items:center;background:var(--panel);border:1px solid var(--line);color:var(--muted);font-size:13px;font-weight:800;box-sizing:border-box;text-decoration:none}\n #rrPlantel .rrpl-portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 24%;display:block}\n @media(max-width:400px){#rrPlantel .rrpl-portrait{width:42px;height:50px}}\n #rrPlantel button.rrpl-portrait{cursor:zoom-in;padding:0;font-family:inherit}
 #rrPlantel .rrpl-photo-viewer{box-sizing:border-box;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;width:min(92vw,600px);max-width:92vw;max-height:90dvh;overflow:auto}
 #rrPlantel .rrpl-photo-viewer::backdrop{background:#000b}
 #rrPlantel .rrpl-photo-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}
 #rrPlantel .rrpl-photo-head h3{font-size:16px;flex:1;margin:0}
 #rrPlantel .rrpl-photo-close{border:1px solid var(--line);background:var(--panel2);color:var(--text);border-radius:6px;min-width:42px;min-height:42px;font-size:27px;line-height:1;cursor:pointer}
 #rrPlantel .rrpl-photo-viewer img{display:block;max-width:100%;max-height:68dvh;width:auto;height:auto;margin:0 auto;object-fit:contain;border-radius:6px}
 #rrPlantel .rrpl-photo-viewer a{display:inline-block;margin-top:10px;color:var(--text);font-size:12px;text-decoration:underline}
 #rrPlantel .rrpl-portrait:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:2px}\n #rrPlantel .rrpl-person .rrpl-portrait+.rrpl-number{min-width:22px;padding:5px 3px}\n #rrPlantel .rrpl-ident{flex:1;min-width:0}
 #rrPlantel .rrpl-name{font-size:13px;line-height:1.4;font-weight:800;overflow-wrap:anywhere}
 #rrPlantel .rrpl-role,#rrPlantel .rrpl-note{display:block;color:var(--muted);font-size:11px;line-height:1.4;margin-top:2px;overflow-wrap:anywhere}
 #rrPlantel .rrpl-status{display:inline-block;color:var(--text);font-size:10px;line-height:1.35;border:1px solid var(--line);border-radius:4px;padding:2px 5px;margin:4px 0 0;overflow-wrap:anywhere}
 #rrPlantel .rrpl-number{flex:none;min-width:25px;box-sizing:border-box;text-align:center;color:#fff;background:#b70b2c;font-size:11px;font-weight:800;padding:5px;border-radius:5px}
 #rrPlantel .rrpl-sources{margin:0;padding:0 16px 14px;font-size:11px;color:var(--muted);line-height:1.5;overflow-wrap:anywhere}
 #rrPlantel .rrpl-sources a{color:var(--text);text-decoration:underline}
 #rrPlantel .rrpl-loading{padding:12px 15px;color:var(--muted);font-size:13px}

 #rrPlantel .rrpl-legend{display:flex;flex-wrap:wrap;gap:5px 8px;margin:12px 0 0}
 #rrPlantel .rrpl-legend-item{display:inline-flex;align-items:center;gap:6px;padding:5px 8px;font-size:11px;font-weight:700;line-height:1.35;border-radius:5px;text-wrap:wrap}
 #rrPlantel .rrpl-legend-item[data-transfer="negotiation"]{color:#241a00;background:#f4c441}
 #rrPlantel .rrpl-legend-item[data-transfer="incoming"]{color:#fff;background:#177b48}
 #rrPlantel .rrpl-legend-item[data-transfer="outgoing"]{color:#fff;background:#b31336}
 #rrPlantel .rrpl-person[data-transfer]{border-radius:6px;padding:8px 8px;margin:4px 0 0;border-left:4px solid}
 #rrPlantel .rrpl-person[data-transfer="negotiation"]{border-left-color:#e5b626;background:rgba(234,179,8,.16)}
 #rrPlantel .rrpl-person[data-transfer="incoming"]{border-left-color:#24ab62;background:rgba(34,163,94,.16)}
 #rrPlantel .rrpl-person[data-transfer="outgoing"]{border-left-color:#d1324f;background:rgba(209,50,79,.15)}
 #rrPlantel .rrpl-person[data-transfer="negotiation"] .rrpl-status{background:#f4c441;color:#241a00;border-color:#f4c441}
 #rrPlantel .rrpl-person[data-transfer="incoming"] .rrpl-status{background:#177b48;color:#fff;border-color:#177b48}
 #rrPlantel .rrpl-person[data-transfer="outgoing"] .rrpl-status{background:#b31336;color:#fff;border-color:#b31336}

 #rrPlantel .rrpl-bio{display:flex;flex-wrap:wrap;gap:3px 8px;line-height:1.45;font-size:11px;margin:5px 0 0;color:var(--muted);overflow-wrap:anywhere}
 #rrPlantel .rrpl-bio span{min-width:0}
 #rrPlantel .rrpl-stats{margin-top:6px;padding:6px 7px;border:1px solid var(--line);border-radius:6px;background:var(--panel);min-width:0}
 #rrPlantel .rrpl-stats-label{font-weight:700;font-size:10px;line-height:1.35;color:var(--muted);overflow-wrap:anywhere}
 #rrPlantel .rrpl-metrics{display:flex;flex-wrap:wrap;gap:4px 9px;margin:5px 0 0}
 #rrPlantel .rrpl-metric{min-width:45px;display:flex;flex-direction:column;gap:1px;font-variant-numeric:tabular-nums}
 #rrPlantel .rrpl-metric strong{font-size:13px;line-height:1.15;color:var(--text)}
 #rrPlantel .rrpl-metric span{font-size:10px;line-height:1.2;color:var(--muted)}
 #rrPlantel .rrpl-stat-source{font-size:10px;color:var(--muted);margin-top:4px;line-height:1.4}
 #rrPlantel .rrpl-stat-source a{color:var(--muted);text-decoration:underline;text-underline-offset:2px}
 #rrPlantel .rrpl-stat-pending{font-size:11px;color:var(--muted);line-height:1.3;margin-top:3px}
 #rrPlantel .rrpl-contract{display:block;font-size:11px;line-height:1.48;margin-top:5px;color:var(--text);overflow-wrap:anywhere}
 #rrPlantel .rrpl-contract a{display:inline;color:var(--muted);font-size:10px;text-decoration:underline}
 @media(max-width:660px){#rrPlantel .rrpl-sections{grid-template-columns:minmax(0,1fr)}#rrPlantel .rrpl-intro{padding:14px 12px}#rrPlantel .rrpl-jump{grid-template-columns:repeat(2,minmax(0,1fr))}#rrPlantel .rrpl-group-head{padding:12px 14px}}
 `;
 style.textContent+=`
 #rrPlantel .rrpl-search{display:flex;align-items:center;gap:8px;margin:12px 0 0;min-width:0}
 #rrPlantel .rrpl-search-input{box-sizing:border-box;width:100%;min-width:0;padding:12px 13px;font:inherit;font-size:16px;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:8px}
 #rrPlantel .rrpl-search-input:focus-visible,#rrPlantel .rrpl-search-clear:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:2px}
 #rrPlantel .rrpl-search-clear{flex-shrink:0;border:1px solid var(--line);border-radius:8px;padding:12px;font:inherit;font-size:13px;font-weight:700;background:var(--panel2);color:var(--text);cursor:pointer}
 #rrPlantel .rrpl-search-clear[hidden],#rrPlantel .rrpl-search-results[hidden],#rrPlantel .rrpl-search-browse[hidden],#rrPlantel .rrpl-jump[hidden]{display:none!important}
 #rrPlantel .rrpl-search-results{display:grid;gap:10px;margin-bottom:16px}
 #rrPlantel .rrpl-search-result{padding:12px;min-width:0;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
 #rrPlantel .rrpl-search-result h3{font-size:14px;margin-bottom:8px;color:var(--muted)}
 #rrPlantel .rrpl-search-result .rrpl-people{margin:0}
 #rrPlantel .rrpl-search-summary{font-size:12px;margin:7px 0 0;min-height:1.1em}
 #rrPlantel .rrpl-search-summary:empty{display:none}
`;
 document.head.append(style);
 const panel=el('section');
 panel.id='rrPlantel';panel.hidden=true;
 panel.setAttribute('aria-labelledby','rrpl-title');
 const intro=add(panel,'div','rrpl-intro');
 add(intro,'span','eyebrow','RANAROJO · PRIMERA');
 const title=add(intro,'h2',null,'PLANTEL');title.id='rrpl-title';
 const update=add(intro,'p',null,'');
 const searchForm=add(intro,'div','rrpl-search');searchForm.setAttribute('role','search');searchForm.setAttribute('aria-label','Buscar integrantes del club');
 const searchInput=add(searchForm,'input','rrpl-search-input');searchInput.type='search';searchInput.placeholder='Buscar integrante por nombre o apellido…';searchInput.setAttribute('aria-label','Buscar integrante por nombre o apellido');searchInput.autocomplete='off';searchInput.setAttribute('enterkeyhint','search');searchInput.disabled=true;
 const searchClear=add(searchForm,'button','rrpl-search-clear','Limpiar');searchClear.type='button';searchClear.hidden=true;searchClear.setAttribute('aria-label','Limpiar búsqueda de integrantes');
 const searchSummary=add(intro,'p','rrpl-search-summary');searchSummary.setAttribute('role','status');searchSummary.setAttribute('aria-live','polite');
 const jumps=add(intro,'nav','rrpl-jump');
 jumps.setAttribute('aria-label','Ir a un listado');
 const results=add(panel,'section','rrpl-search-results');results.hidden=true;results.setAttribute('aria-label','Resultados de búsqueda de integrantes');
 const contents=add(panel,'div','rrpl-search-browse');
 const generalNote=add(panel,'div','rrpl-general-note');generalNote.hidden=true;
 const description=add(generalNote,'p');
 const viewer=add(panel,'dialog','rrpl-photo-viewer');viewer.setAttribute('aria-labelledby','rrpl-photo-title');
 const vHead=add(viewer,'div','rrpl-photo-head');
 const vTitle=add(vHead,'h3');vTitle.id='rrpl-photo-title';
 const vClose=add(vHead,'button','rrpl-photo-close','×');vClose.type='button';vClose.setAttribute('aria-label','Cerrar foto');
 const vImage=add(viewer,'img');vImage.referrerPolicy='no-referrer';
 const vSource=add(viewer,'a',null,'Ver fuente de la foto');vSource.target='_blank';vSource.rel='noopener noreferrer';
 let vTrigger=null;
 function showPhoto(name,url,source,trigger){
  vTrigger=trigger;vTitle.textContent=name;vImage.alt='Foto de '+name;vImage.src=url;
  vSource.hidden=!source;if(source)vSource.href=source;else vSource.removeAttribute('href');
  if(!viewer.open)viewer.showModal();vClose.focus();
 }
 vClose.addEventListener('click',()=>viewer.close());
 viewer.addEventListener('click',e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();}});
 viewer.addEventListener('close',()=>{vImage.removeAttribute('src');vTrigger?.focus();vTrigger=null;});
 feed.insertBefore(panel,anchor);

 const sourceURL=value=>{
  try{const u=new URL(value);return /^(https?):$/.test(u.protocol)?u.href:null}catch{return null}
 };
 function renderBioStats(ident,person){
  const bio=person.bio,allStats=[person.stats,person.firstTeamStats].filter(Boolean);
  if(!bio&&!allStats.length)return;
  if(bio){
   const row=add(ident,'div','rrpl-bio');
   if(typeof bio.birth==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(bio.birth)){
    const [y,m,d]=bio.birth.split('-').map(Number),now=new Date();
    const age=now.getFullYear()-y-(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d)?1:0);
    add(row,'span',null,'Nac.: '+bio.birth.split('-').reverse().join('/')+(age>=0&&age<100?' ('+age+' años)':''));
   }else add(row,'span',null,'Nacimiento: —');
   add(row,'span',null,'Lugar: '+(bio.place||'—'));
   add(row,'span',null,'Altura: '+(Number.isFinite(bio.height)?bio.height.toFixed(2).replace('.',',')+' m':'—'));
  }
  for(const stats of allStats){
   const box=add(ident,'div','rrpl-stats');
   add(box,'div','rrpl-stats-label',stats.label||'Estadísticas');
   if(stats.pending){add(box,'div','rrpl-stat-pending',stats.note||'Sin registro individual verificado.');}
   else{
    const cells=add(box,'div','rrpl-metrics');
    const keys=stats.goalkeeper?[['played','PJ'],['minutes','Min'],['goalsAgainst','GR'],['cleanSheets','VI']]:[['played','PJ'],['minutes','Min'],['goals','Goles'],['assists','Asist.']];
    const full={played:'Partidos jugados',minutes:'Minutos jugados',goals:'Goles',assists:'Asistencias',goalsAgainst:'Goles recibidos',cleanSheets:'Vallas invictas'};
    for(const [key,label] of keys){
     const v=stats[key],metric=add(cells,'div','rrpl-metric');metric.title=full[key]+(Number.isFinite(v)?'':': sin dato verificado');
     metric.setAttribute('aria-label',full[key]+': '+(Number.isFinite(v)?v:'sin dato verificado'));
     add(metric,'strong',null,Number.isFinite(v)?v.toLocaleString('es-AR'):'—');add(metric,'span',null,label);
    }
    if(stats.note)add(box,'div','rrpl-stat-pending',stats.note);
   }
  }
  const urls=[['Ficha',bio?.source],['Dato adicional',bio?.extraSource],...allStats.flatMap((st,i)=>[[i?'Estadísticas de Primera':'Estadísticas',st.source],[i?'Detalle de Primera':'Detalle',st.detailSource]])].map(([label,url])=>[label,sourceURL(url)]).filter(([,url])=>url);
  if(urls.length){const p=add(ident,'div','rrpl-stat-source','Fuentes: ');const seen=new Set();for(const [label,url] of urls){if(seen.has(url))continue;if(seen.size)p.append(document.createTextNode(' · '));seen.add(url);const a=add(p,'a',null,label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';}}
 }
 function renderPeople(box,people){
    const ul=add(box,'ul','rrpl-people');
    for(const person of people||[]){
     const li=add(ul,'li','rrpl-person');
     if(['negotiation','incoming','outgoing'].includes(person.transfer))li.dataset.transfer=person.transfer;
     if(person.photo||(person.name&&/\s/.test(person.name)&&!/pendiente|sin confirmar|por confirmar|no informado|no identificado|^categoría|^baby fútbol|^reserva femenina/i.test(person.name))){
      const photoURL=sourceURL(person.photo),photoSource=sourceURL(person.photoSource);
      const initials=String(person.name||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map(s=>s.charAt(0).toUpperCase()).join('');
      const portrait=add(li,photoURL?'button':'span','rrpl-portrait',initials||'—');
      portrait.title=photoURL?'Foto de '+person.name:'Foto todavía no disponible';
      if(photoURL){portrait.type='button';portrait.setAttribute('aria-label','Ampliar foto de '+person.name);portrait.setAttribute('aria-haspopup','dialog');portrait.addEventListener('click',()=>showPhoto(person.name,photoURL,photoSource,portrait));}
      else portrait.setAttribute('aria-hidden','true');
      if(photoURL){const image=el('img');image.alt='';image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';image.addEventListener('error',()=>{image.remove();portrait.title='Foto todavía no disponible';if(portrait.tagName==='BUTTON'){portrait.disabled=true;portrait.removeAttribute('aria-haspopup');portrait.setAttribute('aria-label','Foto no disponible de '+person.name);portrait.style.cursor='default'}});if(Array.isArray(person.photoCrop)&&person.photoCrop.length===3){const [x,y,w]=person.photoCrop.map(Number);if(x>=0&&x<=100&&y>=0&&y<=100&&w>=12&&w<=100){image.style.width=(10000/w)+'%';image.style.height='auto';image.style.left='50%';image.style.top='50%';image.style.right='auto';image.style.bottom='auto';image.style.transform='translate(-'+x+'%,-'+y+'%)';}}image.src=photoURL;portrait.append(image);}
     }
     if(person.number!==undefined&&person.number!==null&&person.number!==''){
      const number=add(li,'span','rrpl-number',person.number);
      number.setAttribute('aria-label','Dorsal '+person.number);
     }
     const ident=add(li,'div','rrpl-ident');
     add(ident,'div','rrpl-name',person.name||'Pendiente de confirmación');
     if(person.role)add(ident,'span','rrpl-role',person.role);
     renderBioStats(ident,person);
     if(person.contract){
      const contract=add(ident,'span','rrpl-contract',person.contract);
      const url=sourceURL(person.contractSource);
      if(url){contract.append(document.createTextNode(' · '));const link=add(contract,'a',null,'Fuente');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Fuente contractual de '+person.name);}
     }
     if(person.status)add(ident,'span','rrpl-status',person.status);
     if(person.note)add(ident,'span','rrpl-note',person.note);
    }
 }
 function renderStaff(box,refs,data){
  const holder=add(box,'section','rrpl-team-staff');
  add(holder,'h4','rrpl-team-label','CUERPO TÉCNICO');
  let total=0;
  for(const ref of refs||[]){
   const group=data.groups.find(g=>g.title===ref.group);
   const section=group?.sections?.find(s=>s.title===ref.section);
   let people=(section?.people||[]).filter(p=>!Array.isArray(ref.names)||ref.names.includes(p.name));
   if(ref.roles)people=people.map(p=>ref.roles[p.name]?{...p,role:ref.roles[p.name]}:p);
   if(!people.length)continue;
   if(ref.label)add(holder,'h5','rrpl-staff-label',ref.label);
   renderPeople(holder,people);total+=people.length;
  }
  if(!total)add(holder,'p','rrpl-sub-note','Nómina del cuerpo técnico pendiente de confirmación.');
 }
 function renderSources(box,sources){
  const safe=(sources||[]).map(s=>({label:s.label,url:sourceURL(s.url)})).filter(s=>s.url);
  const unique=[...new Map(safe.map(s=>[s.url,s])).values()];if(!unique.length)return;
  const footer=add(box,'div','rrpl-sources','Fuentes: ');
  unique.forEach((s,i)=>{if(i)footer.append(document.createTextNode(' · '));const a=add(footer,'a',null,s.label||s.url);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';});
 }
 function categoryRank(s){
  const c=(s.category||s.title||'').toLowerCase();
  const branch=c.includes('femenin')?100:c.includes('senior')||c.includes('veterano')?200:c.includes('inclusivo')?300:c.includes('coordinación')?90:0;
  let rank=50;
  const wordRanks=[['primera',1],['liga metro',1],['superiores',1],['mayores',2],['reserva',2],['tercera',3],['cuarta',4],['quinta',5],['sexta',6],['séptima',7],['octava',8],['novena',9],['infantil',10]];
  for(const [k,v] of wordRanks)if(c.includes(k)){rank=v;break;}
  const edad=c.match(/sub[- ]?(\d+)/i);if(edad)rank=40-Number(edad[1]);
  const veteran=c.match(/\+(28|36|43|48)/);if(c.includes('veteranos')&&veteran)rank=Number(veteran[1]);
  return branch+rank;
 }

 function normalizeFootballName(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
 function reconcileFootballLists(data){
  const first=data.groups.find(g=>g.title==='Plantel de Primera');
  const teams=data.groups.find(g=>g.kind==='teams');
  if(!first||!teams)return data;
  const histories=new Map();
  for(const h of data.firstTeamHistory||[]){for(const name of [h.name,...(h.aliases||[])])histories.set(normalizeFootballName(name),h);}
  const firstPeople=(first.sections||[]).filter(s=>!/^Primeros contratos/.test(s.title||'')).flatMap(s=>s.people||[]);
  const current=new Set(firstPeople.map(p=>normalizeFootballName(histories.get(normalizeFootballName(p.name))?.name||p.name)));
  const sections=(teams.sections||[]).map(s=>{
   if(s.discipline!=='Fútbol'||!/^Masculino · (Reserva|Cuarta|Quinta|Sexta|Séptima|Octava|Novena)/.test(s.category||''))return s;
   const people=(s.people||[]).filter(p=>!current.has(normalizeFootballName(histories.get(normalizeFootballName(p.name))?.name||p.name))).map(p=>{
    const h=histories.get(normalizeFootballName(p.name));
    if(!h?.stats||p.firstTeamStats||p.stats?.label?.startsWith('Primera de Independiente'))return p;
    return {...p,firstTeamStats:h.stats};
   });
   return {...s,people,count:people.length};
  });
  return {...data,groups:data.groups.map(g=>g===teams?{...g,sections}:g)};
 }
 function displayGroups(data){
  const principal=data.groups.find(g=>g.title==='Plantel de Primera'),teams=data.groups.find(g=>g.kind==='teams'),cd=data.groups.find(g=>g.title==='Comisión Directiva');
  if(!teams||!Array.isArray(data.disciplineOrder))return data.groups;
  const allSources=data.groups.flatMap(g=>g.title==='Comisión Directiva'?[]:g.sources||[]);
  const sourcePattern={'Fútbol':/plantel oficial|rey|blázquez|mele|banegas|contrato|préstamo|de irastorza|martino|dt,|del cuerpo técnico|médico|reserva|juvenil|inferiores|cuarta|fútbol femenino|senior|fútbol inclusivo|leonel ríos|reglamento afa infantil|boca|clausura/i,'Futsal':/futsal|diego pela/i,'Básquet':/básquet|febamba/i,'Vóley':/vóley|fmv|metrovoley/i,'Handball':/handball/i,'Natación':/natación/i,'Waterpolo':/waterpolo/i,'Atletismo y running':/atletismo/i,'Ajedrez':/ajedrez/i,'Artes marciales y taekwondo':/karate|taekwondo/i,'Gimnasia artística':/gimnasia/i,'Levantamiento de pesas':/pesas/i,'Lucha olímpica':/lucha/i,'Tenis':/tenis|aat /i,'Tiro con arco':/tiro con arco|arquería|aata|ianseo/i,'Patín artístico':/patín/i,'eSports':/esports/i};
  const disciplines=[...new Set([...data.disciplineOrder,...teams.sections.map(s=>s.discipline||'Otros deportes')])];
  const out=[];
  for(const name of disciplines){
   const categories=teams.sections.filter(s=>(s.discipline||'Otros deportes')===name).slice().sort((a,b)=>categoryRank(a)-categoryRank(b)||String(a.category||a.title).localeCompare(String(b.category||b.title),'es'));
   if(name==='Fútbol'&&principal)categories.unshift({title:'Primera masculina',category:'Masculino · Primera',subsections:principal.sections||[],staffRefs:principal.staffRefs||[],description:principal.description,legend:principal.legend||[],sources:principal.sources||[],count:(principal.sections||[]).slice(0,4).reduce((n,x)=>n+(x.people||[]).length,0),defaultOpen:true});
   if(!categories.length)continue;
   const pattern=sourcePattern[name],sources=pattern?allSources.filter(s=>pattern.test(s.label||'')):[];out.push({title:name,kind:'discipline',sections:categories,sources});
  }
  if(cd)out.push(cd);
  return out;
 }

 function normalizedSearch(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
 function buildSearchIndex(data,groups){
  const entries=[],seen=new Set(),staffSeen=new Set();
  function record(person,context,staff){
   const name=normalizedSearch(person?.name);if(!name||!name.includes(' ')||/^(pendiente|sin confirmar|por confirmar|no informado|no identificado|categoria|nomina|equipo|cuerpo tecnico|plantel|baby futbol|reserva femenina)\b/.test(name))return;
   const key=name+'|'+context;
   if(seen.has(key))return;seen.add(key);
   if(staff)staffSeen.add(name);
   entries.push({person,context,name,search:normalizedSearch([person.name,person.role,context].filter(Boolean).join(' '))});
  }
  for(const group of groups){
   for(const sub of group.sections||[]){
    const label=[group.title,sub.category||sub.title].filter(Boolean).join(' · ');
    if(!sub.hidePlayers){
     if(Array.isArray(sub.subsections)&&sub.subsections.length){for(const pos of sub.subsections)for(const person of pos.people||[])record(person,label+' · '+pos.title,false);}
     else for(const person of sub.people||[])record(person,label,false);
    }
    for(const ref of sub.staffRefs||[]){
     const section=data.groups.find(g=>g.title===ref.group)?.sections?.find(s=>s.title===ref.section);
     for(const person of section?.people||[]){
      if(Array.isArray(ref.names)&&!ref.names.includes(person.name))continue;
      const p=ref.roles?.[person.name]?{...person,role:ref.roles[person.name]}:person;
      record(p,label+' · Cuerpo técnico',true);
     }
    }
   }
  }
  for(const group of data.groups.filter(g=>['Cuerpo técnico','Otros deportes'].includes(g.title))){
   for(const sub of group.sections||[])for(const person of sub.people||[])if(!staffSeen.has(normalizedSearch(person.name)))record(person,group.title+' · '+sub.title,true);
  }
  return entries;
 }
 function findSearch(entries,query){const terms=normalizedSearch(query).split(' ').filter(Boolean);if(!terms.length)return [];return entries.filter(e=>terms.every(t=>e.search.includes(t))).sort((a,b)=>Number(terms.every(t=>b.name.includes(t)))-Number(terms.every(t=>a.name.includes(t))));}
 let searchIndex=[],searchTimer;
 function updateSearch(){
  clearTimeout(searchTimer);
  const q=searchInput.value.trim(),usable=normalizedSearch(q).length>=2;
  searchClear.hidden=!q;results.hidden=!usable;contents.hidden=usable;jumps.hidden=usable;results.replaceChildren();
  if(!usable){searchSummary.textContent=q?'Escribí al menos dos caracteres para buscar.':'';return;}
  const matches=findSearch(searchIndex,q);
  searchSummary.textContent=matches.length?(matches.length+' '+(matches.length===1?'resultado':'resultados')+(matches.length>80?' · Se muestran los primeros 80; afiná la búsqueda.':'')):'No hay coincidencias. Probá con otro nombre o apellido.';
  if(!matches.length)return;
  const grouped=new Map();
  for(const item of matches.slice(0,80)){if(!grouped.has(item.context))grouped.set(item.context,[]);grouped.get(item.context).push(item.person);}
  for(const [context,people] of grouped){const card=add(results,'section','rrpl-search-result');add(card,'h3',null,context);renderPeople(card,people);}
 }
 searchInput.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(updateSearch,90);});
 searchInput.addEventListener('search',updateSearch);
 searchInput.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();searchInput.value='';updateSearch();}});
 searchClear.addEventListener('click',()=>{searchInput.value='';updateSearch();searchInput.focus();});

 function render(data){
  if(!Array.isArray(data?.groups)||!data.groups.length)throw new Error('Listado inválido');
  data=reconcileFootballLists(data);
  description.textContent=data.intro||'';generalNote.hidden=!data.intro;
  update.textContent=data.updated?'Actualizado: '+data.updated:'';
  jumps.replaceChildren();contents.replaceChildren();
  const select=add(jumps,'select','rrpl-discipline-select');select.setAttribute('aria-label','Ir a un deporte o disciplina');const choose=add(select,'option',null,'Ir a un deporte o disciplina');choose.value='';
  const groups=displayGroups(data);
  searchIndex=buildSearchIndex(data,groups);searchInput.disabled=false;
  groups.forEach((group,index)=>{
   const section=el('section','rrpl-group');
   const id='rrpl-grupo-'+index;
   const head=add(section,'div','rrpl-group-head');
   const heading=add(head,'h3',null,group.title||'Listado');
   heading.id=id;heading.tabIndex=-1;
   section.setAttribute('aria-labelledby',id);
   const option=add(select,'option',null,group.title||'Listado');option.value=id;
   const discipline=group.kind==='discipline';
   let categorySelect=null;const boxes=[];
   if(discipline){const categoryPicker=add(section,'label','rrpl-desktop-category','Categoría');categorySelect=add(categoryPicker,'select');categorySelect.setAttribute('aria-label','Categoría de '+group.title);}
   const list=add(section,'div',discipline?'rrpl-sections rrpl-discipline-sections':'rrpl-sections');
   for(const sub of group.sections||[]){
    const collapsible=discipline||group.kind==='teams';
    const box=add(list,collapsible?'details':'section','rrpl-subsection');
    const count=sub.count??(sub.people||[]).length;
    const title=sub.category||sub.title;
    if(categorySelect){const id=String(boxes.length);boxes.push(box);const opt=add(categorySelect,'option',null,title+(count?' ('+count+')':''));opt.value=id;if(boxes.length===1){box.dataset.desktopSelected='true';categorySelect.value=id;}}
    if(title){if(collapsible){add(box,'summary',null,title+(count?' ('+count+')':''));if(sub.defaultOpen)box.open=true;}else add(box,'h4',null,title);}
    let populated=false;
    function populate(){
     if(populated)return;populated=true;
    if(collapsible){
     if(!sub.hidePlayers){
      add(box,'h4','rrpl-team-label','DEPORTISTAS');
      if(Array.isArray(sub.subsections)&&sub.subsections.length){
       const playerGrid=add(box,'div','rrpl-player-grid');
       for(const pos of sub.subsections){const part=add(playerGrid,'section','rrpl-player-part');add(part,'h5','rrpl-position-label',pos.title);renderPeople(part,pos.people);if(pos.description)add(part,'p','rrpl-sub-note',pos.description);}
      }else if((sub.people||[]).length)renderPeople(box,sub.people);else add(box,'p','rrpl-empty-team','Nómina pendiente de confirmación.');
     }
     renderStaff(box,sub.staffRefs,data);
    }else renderPeople(box,sub.people);
    if(sub.description)add(box,'p','rrpl-sub-note',sub.description);
    if(Array.isArray(sub.legend)&&sub.legend.length){const legend=add(box,'div','rrpl-legend');legend.setAttribute('aria-label','Referencia de colores del mercado');sub.legend.forEach(item=>{if(!['negotiation','incoming','outgoing'].includes(item.type))return;const badge=add(legend,'span','rrpl-legend-item',item.label);badge.dataset.transfer=item.type;});}
    if(sub.sources?.length)renderSources(box,sub.sources);
    }
    if(collapsible){
     if(box.open)populate();
     box.addEventListener('toggle',()=>{
      if(!box.open)return;
      populate();
      if(discipline&&window.matchMedia('(min-width:661px)').matches){
       const others=[...list.querySelectorAll(':scope > details[open]')].filter(x=>x!==box);
       if(others.length){others.forEach(x=>{x.open=false;});requestAnimationFrame(()=>{if(box.open)box.scrollIntoView({block:'start',behavior:'auto'});});}
      }
     });
    }
    else populate();
   }
   if(categorySelect)categorySelect.addEventListener('change',()=>{
    const chosen=boxes[Number(categorySelect.value)];if(!chosen)return;
    for(const box of boxes){if(box===chosen){box.dataset.desktopSelected='true';box.open=true;}else{box.removeAttribute('data-desktop-selected');box.open=false;}}
   });
   if(group.description){const note=add(section,'div','rrpl-group-note');add(note,'p',null,group.description);}
   renderSources(section,group.sources);
   contents.append(section);
  });
  select.addEventListener('change',()=>{const h=document.getElementById(select.value);if(h){h.closest('.rrpl-group')?.scrollIntoView({block:'start',behavior:'smooth'});h.focus({preventScroll:true});}});
  updateSearch();
 }
 let loaded=false,pending=false;
 async function load(){
  if(loaded||pending)return;
  pending=true;jumps.replaceChildren();contents.replaceChildren();
  const status=add(contents,'p','rrpl-loading','Cargando los listados…');
  status.setAttribute('role','status');
  try{
   const r=await fetch('/assets/plantel-data.json?v=20261223-category',{cache:'no-store'});
   if(!r.ok)throw new Error(String(r.status));
   render(await r.json());loaded=true;
  }catch{
   contents.replaceChildren();
   add(contents,'p','rrpl-loading','No se pudieron cargar los listados.');
   const retry=add(contents,'button','rrpl-retry','Volver a intentar');retry.type='button';
   retry.addEventListener('click',load);
  }finally{pending=false}
 }
 function route(){
  let hash=location.hash;
  try{hash=decodeURIComponent(hash)}catch{}
  const active=hash.toLowerCase()==='#independiente:plantel';
  if(!active&&viewer.open)viewer.close();panel.hidden=!active;
  document.body.classList.toggle('rr-plantel-open',active);
  if(active)load();
 }
 addEventListener('hashchange',route);addEventListener('popstate',route);
 addEventListener('pageshow',route);route();
})();

