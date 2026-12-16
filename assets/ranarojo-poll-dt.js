import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, doc, onSnapshot, runTransaction, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
let root;
export function mountPoll(container){
 if(location.hostname!=='rojo.ranasports.com.ar')return;
 if(root){container.append(root);return;}
 const style=document.createElement('style');style.id='ranarojo-poll-style';style.textContent="\n#encuesta-dt{margin:18px auto 8px;scroll-margin-top:120px;color:var(--text)}\n#encuesta-dt[hidden],#encuesta-dt [hidden]{display:none!important}\n#encuesta-dt .rr-poll{padding:16px 18px;border:1px solid var(--line,#444);border-top:3px solid var(--red,#d71932);border-radius:12px;background:var(--panel);box-shadow:0 3px 12px #0001}\n#encuesta-dt h2{font-size:clamp(19px,2.5vw,25px);line-height:1.2;margin:6px 0 12px;color:inherit}\n#encuesta-dt .rr-options,#encuesta-dt [data-results]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#encuesta-dt label{display:flex;align-items:center;gap:9px;padding:10px;border:1px solid var(--line,#444);border-radius:8px;font-weight:650;cursor:pointer;background:var(--panel2,var(--panel))}\n#encuesta-dt label:has(input:checked){border-color:var(--red);outline:1px solid var(--red)}\n#encuesta-dt input{accent-color:var(--red);width:18px;height:18px;margin:0;flex:none}\n#encuesta-dt button{font:inherit;font-weight:800;cursor:pointer;padding:9px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:inherit}\n#encuesta-dt button[type=submit]{background:#c71932;color:#fff;border-color:#c71932;margin-top:10px}\n#encuesta-dt button:disabled{opacity:.55;cursor:default}\n#encuesta-dt .rr-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;flex-wrap:wrap}\n#encuesta-dt .rr-help,#encuesta-dt [role=status]{font-size:12px;color:var(--muted);margin:8px 0 0}\n#encuesta-dt [role=status]:empty{display:none}\n#encuesta-dt .rr-result{padding:8px 10px;border:1px solid var(--line);border-radius:8px}\n#encuesta-dt .rr-result div{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:700}\n#encuesta-dt progress{width:100%;height:9px;accent-color:#c71932}\n@media(max-width:480px){#encuesta-dt .rr-poll{padding:13px}#encuesta-dt .rr-options,#encuesta-dt [data-results]{grid-template-columns:1fr}#encuesta-dt label{padding:8px 10px}}\n\n#rana-bottom-sheet #encuesta-dt{width:100%;margin:0;max-width:none;padding:0}#rana-bottom-sheet #encuesta-dt .rr-poll{padding:0;border:0;background:transparent;box-shadow:none}#rana-bottom-sheet #encuesta-dt h2{margin:6px 0 12px}#rana-bottom-sheet #encuesta-dt .rr-help{margin:8px 0 0}#rana-bottom-sheet #encuesta-dt .rr-options,#rana-bottom-sheet #encuesta-dt [data-results]{grid-template-columns:1fr}";document.head.append(style);
 const template=document.createElement('template');template.innerHTML="<section id=\"encuesta-dt\" aria-labelledby=\"rr-poll-title\"><div class=\"rr-poll\"><span class=\"eyebrow\">ENCUESTA RANAROJO</span><h2 id=\"rr-poll-title\">¿A quién querés de DT en Independiente?</h2><form><div class=\"rr-options\"><label><input type=\"radio\" name=\"dt\" value=\"holan\" required> Ariel Holan</label><label><input type=\"radio\" name=\"dt\" value=\"milito\" required> Gaby Milito</label><label><input type=\"radio\" name=\"dt\" value=\"diez\" required> Nico Diez</label><label><input type=\"radio\" name=\"dt\" value=\"matheu\" required> Carlos Matheu</label></div><button type=\"submit\" disabled>VOTAR CON GOOGLE</button><p class=\"rr-help\">Un voto por cuenta de Google. Tu nombre no se publica.</p></form><div data-results hidden><div class=\"rr-result\" data-choice=\"holan\"><div><span>Ariel Holan</span><span data-percent>0%</span></div><progress max=\"100\" value=\"0\" aria-label=\"Ariel Holan\"></progress></div><div class=\"rr-result\" data-choice=\"milito\"><div><span>Gaby Milito</span><span data-percent>0%</span></div><progress max=\"100\" value=\"0\" aria-label=\"Gaby Milito\"></progress></div><div class=\"rr-result\" data-choice=\"diez\"><div><span>Nico Diez</span><span data-percent>0%</span></div><progress max=\"100\" value=\"0\" aria-label=\"Nico Diez\"></progress></div><div class=\"rr-result\" data-choice=\"matheu\"><div><span>Carlos Matheu</span><span data-percent>0%</span></div><progress max=\"100\" value=\"0\" aria-label=\"Carlos Matheu\"></progress></div></div><p role=\"status\" aria-live=\"polite\">Conectando con la encuesta…</p><div class=\"rr-footer\"><span class=\"rr-help\" data-total hidden>0 votos</span><button type=\"button\" data-share>Compartir encuesta</button></div></div></section>";root=template.content.firstElementChild;container.append(root);
 const config={apiKey:'AIzaSyCzaMd2nmPNo8R6Gp1XpFXsOS_gFFBDXh8',authDomain:'ranasports-172b6.firebaseapp.com',projectId:'ranasports-172b6',storageBucket:'ranasports-172b6.firebasestorage.app',messagingSenderId:'325852299356',appId:'1:325852299356:web:2ee36159ade6fe99d1e699'};
 const appName='ranarojo-polls';const app=getApps().some(a=>a.name===appName)?getApp(appName):initializeApp(config,appName), auth=getAuth(app), db=getFirestore(app);
 const poll=doc(db,'ranarojoPolls','dt-2026-12-16'), counts=collection(poll,'counts'), ballots=collection(poll,'ballots');
 const choices=['holan','milito','diez','matheu'];
 const form=root.querySelector('form'), button=root.querySelector('button[type=submit]'), status=root.querySelector('[role=status]'), totalEl=root.querySelector('[data-total]');
 const inputs=[...form.querySelectorAll('input')];
 let ready=false, authReady=false, busy=false, user=null, voted=null, authEpoch=0, tallies={};
 const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 function render(){
   const selected=inputs.find(i=>i.checked);
   button.disabled=!ready||!authReady||busy||!!voted||!selected;
   button.textContent=voted?'VOTO REGISTRADO':busy?'PROCESANDO…':user?'VOTAR':'VOTAR CON GOOGLE';
   inputs.forEach(i=>{i.disabled=busy||!!voted;if(voted)i.checked=i.value===voted;});
   const total=choices.reduce((n,k)=>n+(tallies[k]||0),0);
   totalEl.textContent=total+' voto'+(total===1?'':'s');
   for(const k of choices){const item=root.querySelector('[data-choice="'+k+'"]'), pct=total?100*(tallies[k]||0)/total:0;
     item.querySelector('progress').value=pct; item.querySelector('[data-percent]').textContent=new Intl.NumberFormat('es-AR',{maximumFractionDigits:1}).format(pct)+'%';
   }
   root.querySelector('[data-results]').hidden=!voted; form.hidden=!!voted;
 }
 function note(message){status.textContent=message;}
 onSnapshot(counts,{includeMetadataChanges:true},snap=>{
   if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
   tallies={};snap.forEach(d=>{if(choices.includes(d.id)&&Number.isSafeInteger(d.data().count)&&d.data().count>=0)tallies[d.id]=d.data().count;});
   const first=!ready;ready=true;totalEl.hidden=false;if(first&&!voted)note('');render();
 },err=>{ready=false;totalEl.hidden=true;note('La votación todavía no está habilitada o no hay conexión.');render();console.warn('RanaRojo encuesta: permisos o conexión',err);});
 async function lookup(u){const snap=await getDoc(doc(ballots,u.uid));return snap.exists()?snap.data().choice:null;}
 onAuthStateChanged(auth,async u=>{
   if(u?.isAnonymous)u=null;const epoch=++authEpoch;user=u;authReady=false;voted=null;render();
   try{const old=u?await lookup(u):null;if(epoch!==authEpoch)return;voted=old;authReady=true;if(old)note('Gracias por participar.');}
   catch(e){if(epoch!==authEpoch)return;note('No se pudo comprobar tu voto. Recargá la página.');}
   render();
 });
 form.addEventListener('change',render);
 form.addEventListener('submit',async e=>{
   e.preventDefault();const choice=inputs.find(i=>i.checked)?.value;
   if(!choices.includes(choice)||busy||voted||!ready||!authReady)return;
   busy=true;note('');render();
   try{
     const account=auth.currentUser&&!auth.currentUser.isAnonymous?auth.currentUser:(await signInWithPopup(auth,provider)).user;
     const ballot=doc(ballots,account.uid), counter=doc(counts,choice);
     const result=await runTransaction(db,async tx=>{
       const existing=await tx.get(ballot);if(existing.exists())return existing.data().choice;
       const current=await tx.get(counter);const n=current.exists()?current.data().count:0;
       tx.set(ballot,{choice});tx.set(counter,{count:n+1});return choice;
     });
     ++authEpoch;authReady=true;user=account;voted=result;note(result===choice?'Gracias por participar.':'Ya habías votado en esta encuesta.');
   }catch(err){console.warn('RanaRojo encuesta',err);note(err.code==='auth/unauthorized-domain'?'El acceso con Google todavía no está habilitado para este dominio.':err.code==='auth/popup-blocked'?'Permití la ventana de Google y volvé a intentar.':'No se pudo registrar el voto. Intentá nuevamente.');}
   finally{busy=false;render();}
 });
 root.querySelector('[data-share]').addEventListener('click',async()=>{
   const url='https://rojo.ranasports.com.ar/?encuesta=dt';
   try{if(navigator.share)await navigator.share({title:'¿A quién querés de DT en Independiente?',url});else{await navigator.clipboard.writeText(url);note('Enlace copiado.');}}catch(e){if(e.name!=='AbortError')note('Compartí este enlace: '+url);}
 });
 render();
}
