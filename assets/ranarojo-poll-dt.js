import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, doc, onSnapshot, runTransaction, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const root=document.querySelector('#encuesta-dt');
if(root && location.hostname==='rojo.ranasports.com.ar'){
 const config={apiKey:'AIzaSyCzaMd2nmPNo8R6Gp1XpFXsOS_gFFBDXh8',authDomain:'ranasports-172b6.firebaseapp.com',projectId:'ranasports-172b6',storageBucket:'ranasports-172b6.firebasestorage.app',messagingSenderId:'325852299356',appId:'1:325852299356:web:2ee36159ade6fe99d1e699'};
 const app=getApps().length?getApp():initializeApp(config), auth=getAuth(app), db=getFirestore(app);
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
   const first=!ready;ready=true;root.hidden=false;render();if(first&&new URLSearchParams(location.search).get('encuesta')==='dt')root.scrollIntoView({block:'start'});
 },err=>{ready=false;root.hidden=true;console.warn('RanaRojo encuesta: permisos o conexión',err);});
 async function lookup(u){const snap=await getDoc(doc(ballots,u.uid));return snap.exists()?snap.data().choice:null;}
 onAuthStateChanged(auth,async u=>{
   const epoch=++authEpoch;user=u;authReady=false;voted=null;render();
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
     const account=auth.currentUser||(await signInWithPopup(auth,provider)).user;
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
