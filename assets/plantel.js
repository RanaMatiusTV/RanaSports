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
 #rrPlantel .rrpl-jump{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px}
 #rrPlantel .rrpl-jump button,#rrPlantel .rrpl-retry{padding:10px 8px;background:var(--panel2);color:var(--text);font:inherit;font-weight:800;font-size:12px;border:1px solid var(--line);border-radius:7px;cursor:pointer;text-align:center}
 #rrPlantel .rrpl-jump button:focus-visible,#rrPlantel .rrpl-retry:focus-visible{outline:2px solid var(--red,#d50027);outline-offset:2px}
 #rrPlantel .rrpl-jump button:hover{border-color:var(--red,#d50027)}
 #rrPlantel .rrpl-group{margin:0 0 14px;scroll-margin-top:110px}
 #rrPlantel .rrpl-group-head{padding:14px 16px;border-top:3px solid var(--red,#d50027);border-bottom:1px solid var(--line)}
 #rrPlantel .rrpl-sections{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:12px}
 #rrPlantel .rrpl-subsection{min-width:0;border:1px solid var(--line);border-radius:8px;padding:12px;background:var(--panel2)}
 #rrPlantel .rrpl-people{list-style:none;margin:0;padding:0}
 #rrPlantel .rrpl-person{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px solid var(--line)}
 #rrPlantel .rrpl-person:first-child{border-top:0;padding-top:0}
 #rrPlantel .rrpl-person:last-child{padding-bottom:0}
 #rrPlantel .rrpl-ident{flex:1;min-width:0}
 #rrPlantel .rrpl-name{font-size:13px;line-height:1.4;font-weight:800;overflow-wrap:anywhere}
 #rrPlantel .rrpl-role,#rrPlantel .rrpl-note{display:block;color:var(--muted);font-size:11px;line-height:1.4;margin-top:2px;overflow-wrap:anywhere}
 #rrPlantel .rrpl-status{display:inline-block;color:var(--text);font-size:10px;line-height:1.35;border:1px solid var(--line);border-radius:4px;padding:2px 5px;margin:4px 0 0;overflow-wrap:anywhere}
 #rrPlantel .rrpl-number{flex:none;min-width:25px;box-sizing:border-box;text-align:center;color:#fff;background:#b70b2c;font-size:11px;font-weight:800;padding:5px;border-radius:5px}
 #rrPlantel .rrpl-sources{margin:0;padding:0 16px 14px;font-size:11px;color:var(--muted);line-height:1.5;overflow-wrap:anywhere}
 #rrPlantel .rrpl-sources a{color:var(--text);text-decoration:underline}
 #rrPlantel .rrpl-loading{padding:12px 15px;color:var(--muted);font-size:13px}
 @media(max-width:660px){#rrPlantel .rrpl-sections{grid-template-columns:minmax(0,1fr)}#rrPlantel .rrpl-intro{padding:14px 12px}#rrPlantel .rrpl-jump{grid-template-columns:repeat(2,minmax(0,1fr))}#rrPlantel .rrpl-jump button:last-child{grid-column:1/-1}#rrPlantel .rrpl-group-head{padding:12px 14px}}
 `;
 document.head.append(style);
 const panel=el('section');
 panel.id='rrPlantel';panel.hidden=true;
 panel.setAttribute('aria-labelledby','rrpl-title');
 const intro=add(panel,'div','rrpl-intro');
 add(intro,'span','eyebrow','RANAROJO · PRIMERA');
 const title=add(intro,'h2',null,'PLANTEL');title.id='rrpl-title';
 const description=add(intro,'p',null,'Plantel de Primera, cuerpo técnico y comisión directiva.');
 const update=add(intro,'p',null,'');
 const jumps=add(intro,'nav','rrpl-jump');
 jumps.setAttribute('aria-label','Ir a un listado');
 const contents=add(panel,'div');
 feed.insertBefore(panel,anchor);

 const sourceURL=value=>{
  try{const u=new URL(value);return /^(https?):$/.test(u.protocol)?u.href:null}catch{return null}
 };
 function render(data){
  if(!Array.isArray(data?.groups)||!data.groups.length)throw new Error('Listado inválido');
  description.textContent=data.intro||'Plantel de Primera, cuerpo técnico y comisión directiva.';
  update.textContent=data.updated?'Actualizado: '+data.updated:'';
  jumps.replaceChildren();contents.replaceChildren();
  data.groups.forEach((group,index)=>{
   const section=el('section','rrpl-group');
   const id='rrpl-grupo-'+index;
   const head=add(section,'div','rrpl-group-head');
   const heading=add(head,'h3',null,group.title||'Listado');
   heading.id=id;heading.tabIndex=-1;
   section.setAttribute('aria-labelledby',id);
   if(group.description)add(head,'p',null,group.description);
   const jump=add(jumps,'button',null,group.title||'Listado');
   jump.type='button';
   jump.addEventListener('click',()=>{section.scrollIntoView({block:'start',behavior:'smooth'});heading.focus({preventScroll:true})});
   const list=add(section,'div','rrpl-sections');
   for(const sub of group.sections||[]){
    const box=add(list,'section','rrpl-subsection');
    if(sub.title)add(box,'h4',null,sub.title);
    if(sub.description)add(box,'p',null,sub.description);
    const ul=add(box,'ul','rrpl-people');
    for(const person of sub.people||[]){
     const li=add(ul,'li','rrpl-person');
     if(person.number!==undefined&&person.number!==null&&person.number!==''){
      const number=add(li,'span','rrpl-number',person.number);
      number.setAttribute('aria-label','Dorsal '+person.number);
     }
     const ident=add(li,'div','rrpl-ident');
     add(ident,'div','rrpl-name',person.name||'Pendiente de confirmación');
     if(person.role)add(ident,'span','rrpl-role',person.role);
     if(person.status)add(ident,'span','rrpl-status',person.status);
     if(person.note)add(ident,'span','rrpl-note',person.note);
    }
   }
   const sources=(group.sources||[]).map(s=>({label:s.label,url:sourceURL(s.url)})).filter(s=>s.url);
   if(sources.length){
    const footer=add(section,'div','rrpl-sources','Fuentes: ');
    sources.forEach((s,i)=>{
     if(i)footer.append(document.createTextNode(' · '));
     const a=add(footer,'a',null,s.label||s.url);
     a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';
    });
   }
   contents.append(section);
  });
 }
 let loaded=false,pending=false;
 async function load(){
  if(loaded||pending)return;
  pending=true;jumps.replaceChildren();contents.replaceChildren();
  const status=add(contents,'p','rrpl-loading','Cargando los listados…');
  status.setAttribute('role','status');
  try{
   const r=await fetch('/assets/plantel-data.json',{cache:'no-store'});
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
  panel.hidden=!active;
  document.body.classList.toggle('rr-plantel-open',active);
  if(active)load();
 }
 addEventListener('hashchange',route);addEventListener('popstate',route);
 addEventListener('pageshow',route);route();
})();
