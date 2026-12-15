import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, getDoc, getDocFromServer, onSnapshot, runTransaction } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCzaMd2nmPNo8R6Gp1XpFXsOS_gFFBDXh8',
  authDomain: 'ranasports-172b6.firebaseapp.com',
  projectId: 'ranasports-172b6',
  storageBucket: 'ranasports-172b6.firebasestorage.app',
  messagingSenderId: '325852299356',
  appId: '1:325852299356:web:2ee36159ade6fe99d1e699'
};
const options = [
  ['like','Me gusta','👍'], ['fire','Tremendo','🔥'],
  ['angry','Me enoja','😠'], ['doubt','Me genera dudas','❓']
];
const zero = () => Object.fromEntries(options.map(([id]) => [id,0]));
const app = getApps().find(a => a.name === 'rana-reactions') || initializeApp(firebaseConfig,'rana-reactions');
const auth = getAuth(app), db = getFirestore(app);
const keyFor = async () => {
  const u = new URL(location.href);
  const id = window.RS_REACTION_ARTICLE_ID;
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(u.hostname+'|'+id));
  return Array.from(new Uint8Array(bytes), x=>x.toString(16).padStart(2,'0')).join('');
};
let mounted=false;
async function mount(){
  const detail=document.querySelector('#newsDetail, #detail');
  if(mounted || !detail || detail.hidden || !detail.querySelector('h1') || !window.RS_REACTION_ARTICLE_ID) return false;
  mounted=true;
  // Fail closed until the owner has enabled and verified the backend.
  try { const config=await getDocFromServer(doc(db,'reactionConfig','public')); if(config.data()?.enabled!==true)return true; } catch(e){console.info('Rana reactions not enabled');return true;}
  const article=await keyFor();
  const aggregate=doc(db,'reactionArticles',article);
  const vote=uid=>doc(db,'reactionArticles',article,'votes',uid);
  const section=document.createElement('section');
  section.className='rana-reactions'; section.hidden=true; section.style.setProperty('--reaction-accent', location.hostname.startsWith('rojo.')||location.hostname.startsWith('f1.')?'var(--red)':'var(--blue)'); section.setAttribute('aria-label','Reacciones a esta noticia');
  const css=document.createElement('style');
  css.textContent=`.rana-reactions{box-sizing:border-box;margin:24px 0;padding:18px;border:1px solid var(--line,#8885);background:var(--panel,transparent);color:var(--text,inherit);border-radius:16px}.rana-reactions *{box-sizing:border-box}.rana-reactions-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin:0 0 14px}.rana-reactions-head h2{font:inherit;font-size:1.05rem;font-weight:800;margin:0}.rana-reactions-total,.rana-reactions-status{font-size:.82rem;color:var(--muted,inherit)}.rana-reactions-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.rana-reactions button{min-height:54px;padding:8px 4px;border-radius:12px;border:1px solid var(--line,#8885);background:var(--panel2,transparent);color:inherit;font:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}.rana-reactions button[aria-pressed=true]{border:2px solid var(--reaction-accent,currentColor);background:color-mix(in srgb,var(--reaction-accent,currentColor) 12%,transparent)}.rana-reactions button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.rana-reactions button:disabled{cursor:default;opacity:.7}.rana-reactions button strong{font-variant-numeric:tabular-nums}.rana-reactions-status{margin:8px 0 0;min-height:1em}.rana-reactions-status:empty{display:none}@media(max-width:400px){.rana-reactions{padding:12px}.rana-reactions-grid{gap:5px}}`;
  document.head.append(css);
  section.innerHTML='<div class="rana-reactions-head"><h2>¿Qué te pareció esta nota?</h2><span class="rana-reactions-total" aria-live="polite">Cargando…</span></div><div class="rana-reactions-grid"></div><p class="rana-reactions-status" role="status"></p>';
  detail.after(section);
  const total=section.querySelector('.rana-reactions-total'), grid=section.querySelector('.rana-reactions-grid'), status=section.querySelector('.rana-reactions-status');
  let selected='none', counts=zero(), ready=false, busy=false;
  const buttons=new Map();
  for(const [id,label,emoji] of options){
    const b=document.createElement('button'); b.type='button';b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');
    const icon=document.createElement('span');icon.textContent=emoji;icon.setAttribute('aria-hidden','true');
    const count=document.createElement('strong');count.textContent='—';b.append(icon,count);
    b.addEventListener('click',()=>submit(id));grid.append(b);buttons.set(id,{b,count,label});
  }
  function render(){
    for(const [id,{b,count,label}] of buttons){b.disabled=!ready||busy;b.setAttribute('aria-pressed',String(selected===id));count.textContent=ready?String(counts[id]):'—';b.setAttribute('aria-label',label+(ready?', '+counts[id]+' reacciones':''));}
    const n=Object.values(counts).reduce((a,b)=>a+b,0);
    total.textContent=ready?(n+' '+(n===1?'reacción':'reacciones')):'—';
  }
  function validCounts(data){return Object.fromEntries(options.map(([id])=>[id,Number.isSafeInteger(data?.[id])&&data[id]>=0?data[id]:0]));}
  onSnapshot(aggregate,{includeMetadataChanges:true},snap=>{if(snap.metadata.fromCache && section.hidden)return;counts=validCounts(snap.data());ready=true;section.hidden=false;render();},()=>{ready=false;section.hidden=true;status.textContent='Las reacciones no están disponibles por el momento.';render();});
  onAuthStateChanged(auth,async user=>{if(!user){selected='none';render();return;}try{const snap=await getDoc(vote(user.uid));selected=snap.data()?.reaction||'none';render();}catch{status.textContent='No se pudo recuperar tu reacción.';}});
  async function submit(id){
    if(!ready||busy)return;
    busy=true;status.textContent='';render();
    try{
      await auth.authStateReady();
      const user=auth.currentUser||(await signInAnonymously(auth)).user;
      selected=await runTransaction(db,async tx=>{
        const [a,v]=await Promise.all([tx.get(aggregate),tx.get(vote(user.uid))]);
        const previous=v.data()?.reaction||'none', next=previous===id?'none':id;
        const updated=validCounts(a.data());
        if(previous in updated)updated[previous]--;
        if(next in updated)updated[next]++;
        if(Object.values(updated).some(n=>n<0))throw Error('Inconsistent reaction counts');
        tx.set(aggregate,updated);tx.set(vote(user.uid),{reaction:next});
        return next;
      });
    }catch(e){console.warn('Rana reactions:',e);status.textContent='No se pudo guardar tu reacción. Intentá de nuevo.';}
    finally{busy=false;render();}
  }
  render();return true;
}
const observer=new MutationObserver(()=>{mount().then(ok=>{if(ok)observer.disconnect()}).catch(e=>{observer.disconnect();console.warn('Rana reactions:',e)})});
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
mount().then(ok=>{if(ok)observer.disconnect()}).catch(e=>{observer.disconnect();console.warn('Rana reactions:',e)});
