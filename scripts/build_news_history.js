// Generate immutable monthly CSV shards, using the same taxonomy as the browser.
'use strict';
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const front=fs.readFileSync('assets/news-feed.js','utf8');
const navigation=fs.readFileSync('assets/navigation.js','utf8');
const taxStart=front.indexOf(' const categoryAlias=');
const taxEnd=front.indexOf(' const required=',taxStart);
const csvStart=front.indexOf(' function parseCSV(');
const csvEnd=front.indexOf(' function safeURL(',csvStart);
const navEnd=navigation.indexOf('})();')+5;
if([taxStart,taxEnd,csvStart,csvEnd].some(i=>i<0)||navEnd<5)throw Error('Taxonomy markers missing');
const window={};
new Function('window',navigation.slice(0,navEnd))(window);
const {classifyFootball,parseCSV,timestamp,categoryAlias,categoryLabel}=new Function('globalThis',
 "const normalize=v=>(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim().toLowerCase();"+
 front.slice(taxStart,taxEnd)+front.slice(csvStart,csvEnd)+
 'return {classifyFootball,parseCSV,timestamp,categoryAlias,categoryLabel};')(window);
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const [header,...rows]=parseCSV(fs.readFileSync('assets/news-archive.csv','utf8'));
const keys=header.map(norm);
const idx=k=>keys.indexOf(k);
for(const k of ['publicar','fecha','hora','categoria','titulo','resumen'])if(idx(k)<0)throw Error('Missing '+k);
const bodyCols=['cuerpo','contenido','texto completo'].map(idx).filter(i=>i>=0);
const groups=new Map(),categories=new Map();
const add=(route,month,row)=>{
 const key=JSON.stringify([route,month]);
 if(!groups.has(key))groups.set(key,{route,month,rows:[]});
 groups.get(key).rows.push(row);
};
let valid=0;
for(const raw of rows){
 if(raw.length!==header.length)continue;
 const row=raw.map(v=>String(v||'').trim());
 if(norm(row[idx('publicar')])!=='si')continue;
 const original=row[idx('categoria')],c=categoryAlias[norm(original)]||norm(original);
 const title=row[idx('titulo')],summary=row[idx('resumen')];
 const date=timestamp(row[idx('fecha')],row[idx('hora')]);
 if(!c||!title||!summary||date===null)continue;
 valid++;
 const month=new Date(date-3*3600000).toISOString().slice(0,7);
 const tax=classifyFootball(original,title,summary);
 const sport=window.RanaSportsSportCategory(c);
 categories.set(c,categoryLabel[c]||original);
 const routes=new Set();
 if(c==='independiente')routes.add('independiente');
 if(c==='f1')routes.add('f1');
 if(tax.football)routes.add('futbol');
 if(tax.selection==='mayor')routes.add('seleccion-mayor');
 if(tax.selection.startsWith('femenina'))routes.add('seleccion-femenina');
 if(tax.selection.startsWith('sub-'))routes.add('seleccion-'+tax.selection);
 for(const club of tax.clubs)routes.add('club:'+club);
 for(const tournament of tax.tournaments)routes.add('torneo:'+tournament);
 if(sport)routes.add('deporte:'+sport.key);
 if(c==='otros'||(!['independiente','futbol','f1','seleccion','agenda'].includes(c)&&!tax.football))routes.add('otros');
 const compact=raw.slice();for(const i of bodyCols)compact[i]='';
 for(const route of routes)add(route,month,compact);
}
if(!valid||!groups.size)throw Error('Empty archive index');
const dest='assets/news-history';
fs.mkdirSync(dest,{recursive:true});
const csvLine=row=>row.map(value=>'"'+String(value||'').replace(/"/g,'""')+'"').join(',');
const manifest={version:1,categories:[...categories].sort((a,b)=>a[0].localeCompare(b[0])),routes:Object.create(null)};
const expected=new Set(['index.json']);
for(const group of [...groups.values()].sort((a,b)=>b.month.localeCompare(a.month)||a.route.localeCompare(b.route))){
 const payload=[csvLine(header),...group.rows.map(csvLine)].join('\r\n')+'\r\n';
 const hash=crypto.createHash('sha256').update(payload).digest('hex').slice(0,20);
 const routeHash=crypto.createHash('sha256').update(group.route).digest('hex').slice(0,12);
 const file=routeHash+'-'+group.month+'-'+hash+'.csv';
 expected.add(file);
 if(!fs.existsSync(path.join(dest,file)))fs.writeFileSync(path.join(dest,file),payload);
 (manifest.routes[group.route]??=[]).push(file);
}
fs.writeFileSync(path.join(dest,'index.json'),JSON.stringify(manifest)+'\n');
for(const file of fs.readdirSync(dest))if(/^[a-f0-9]{12}-\d{4}-\d{2}-[a-f0-9]{20}\.csv$/.test(file)&&!expected.has(file))fs.unlinkSync(path.join(dest,file));
console.log('Archive: '+valid+' valid rows, '+Object.keys(manifest.routes).length+' routes, '+groups.size+' monthly shards');
