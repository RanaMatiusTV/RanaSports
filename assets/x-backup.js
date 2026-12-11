(() => {
 const CSV_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vRmbZPf_uxPdpS-phGua9U3PccA2z7Uls3G8r49CLfi37qkMJkpRPDUU7VdAZg_IMI7Ynegy-yxyAhr/pub?output=csv';
 const normalize=v=>(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false;text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
   else if(c===','&&!quoted){row.push(field);field='';}
   else if((c==='\n'||c==='\r')&&!quoted){row.push(field);rows.push(row);row=[];field='';if(c==='\r'&&text[i+1]==='\n')i++;}
   else field+=c;
  }
  if(field||row.length){row.push(field);rows.push(row);}return rows;
 }
 function isXPost(url){
  try{const u=new URL(url);return /(^|\.)x\.com$|(^|\.)twitter\.com$/.test(u.hostname)&&/\/status\/\d+/.test(u.pathname);}catch{return false;}
 }
 function xPostId(url){
  try{const u=new URL(url);const p=u.pathname.split('/').filter(Boolean);const i=p.indexOf('status');return /^\d+$/.test(p[i+1]||'')?p[i+1]:'';}catch{return '';}
 }
 function ensureWidgets(){
  if(window.twttr?.widgets?.createTweet)return Promise.resolve();
  return new Promise(resolve=>{
   let s=document.querySelector('script[data-ranasports-x-backup-widgets]')||document.querySelector('script[src*="platform.twitter.com/widgets.js"]');
   if(!s){s=document.createElement('script');s.src='https://platform.twitter.com/widgets.js';s.async=true;s.charset='utf-8';s.dataset.ranasportsXBackupWidgets='1';document.body.append(s);}
   const done=()=>resolve();s.addEventListener('load',done,{once:true});setTimeout(done,3500);
  });
 }
 async function renderBackup(url){
  if(!isXPost(url))return;
  const body=document.querySelector('#newsDetail .article-body');if(!body||body.querySelector('.x-backup-block'))return;
  const id=xPostId(url);if(!id||Array.from(body.querySelectorAll('[data-tweet-id]')).some(node=>node.dataset.tweetId===id))return;
  const section=document.createElement('section');section.className='x-backup-block';
  const title=document.createElement('h3');title.textContent='PUBLICACIÓN EN X';title.style.margin='24px 0 10px';
  const wrap=document.createElement('div');wrap.className='x-embed';wrap.dataset.tweetId=id;
  section.append(title,wrap);body.append(section);
  await ensureWidgets();
  if(!window.twttr?.widgets?.createTweet){section.remove();return;}
  try{const rendered=await window.twttr.widgets.createTweet(id,wrap,{theme:'dark',dnt:true,align:'center'});if(!rendered)section.remove();}catch{section.remove();}
 }
 // The article feed already contains the backup URL, including live Sheets updates.
 // Avoid a second full-sheet download and defer the widget until needed.
 let scheduled='';
 function hydrate(){
  const item=window.RS_ARTICLE_DATA;
  const url=item?.backupX;
  if(!isXPost(url)||scheduled===url)return;
  const body=document.querySelector('#newsDetail .article-body');
  if(!body)return;
  scheduled=url;
  if(!('IntersectionObserver' in window)){renderBackup(url);return;}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){
    observer.disconnect();
    if(body.isConnected&&window.RS_ARTICLE_DATA?.backupX===url)renderBackup(url);
   }
  },{rootMargin:'350px 0px'});
  const target=body.lastElementChild||body;
  observer.observe(target);
 }
 document.addEventListener('ranasports:news-updated',hydrate);
 hydrate();
})();
