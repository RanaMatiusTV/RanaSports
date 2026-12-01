(function competitionModule(test){
'use strict';
const leagues=[
['arg.1','Liga Profesional Argentina'],['arg.2','Primera Nacional'],['arg.copa','Copa Argentina'],
['conmebol.libertadores','CONMEBOL Copa Libertadores'],['conmebol.sudamericana','CONMEBOL Copa Sudamericana'],['conmebol.recopa','CONMEBOL Recopa'],['conmebol.america','CONMEBOL Copa América'],['fifa.worldq.conmebol','Eliminatorias CONMEBOL'],['fifa.world','FIFA Mundial'],['fifa.cwc','FIFA Mundial de Clubes'],['fifa.friendly','Amistosos internacionales'],['uefa.champions','UEFA Champions League'],['uefa.europa','UEFA Europa League'],['eng.1','Premier League'],['eng.league_cup','Carabao Cup'],['esp.1','LaLiga'],['ita.1','Serie A'],['ita.coppa_italia','Coppa Italia'],['ger.1','Bundesliga'],['fra.1','Ligue 1']];
const zone='America/Argentina/Buenos_Aires';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const dateKey=d=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const stat=(entry,names)=>{const s=(entry.stats||[]).find(s=>names.includes(s.name)||names.includes(s.abbreviation));return s?.displayValue??s?.value??'—'};
const numeric=v=>{if(typeof v==='number')return Number.isFinite(v)?v:null;if(typeof v!=='string'||!v.trim()||!/^[-+]?\d+(?:[.,]\d+)?$/.test(v.trim().replace('−','-')))return null;const n=Number(v.trim().replace('−','-').replace(',','.'));return Number.isFinite(n)?n:null};
const numericStat=(e,keys)=>{const wanted=keys.map(k=>k.toLowerCase());const a=(e.stats||[]).find(x=>[x.name,x.abbreviation,x.shortDisplayName].some(k=>wanted.includes(String(k||'').toLowerCase())));return numeric(a?.value)??numeric(a?.displayValue)};
const rank=e=>{const v=numeric(e.rank)??numeric(e.position)??numeric(e.standingRank)??numeric(e.note?.rank)??numericStat(e,['rank','position','RK','Rk','standingRank']);return Number.isInteger(v)&&v>0?v:null};
const points=e=>numericStat(e,['points','PTS','Pts']);
const goalsFor=e=>numericStat(e,['pointsFor','goalsFor','GF','F']);
const goalDifference=e=>numericStat(e,['pointDifferential','goalDifference','goalDifferential','GD','differential','DIFF','+/-'])??(()=>{const f=goalsFor(e),a=numericStat(e,['pointsAgainst','goalsAgainst','GA','A']);return f!==null&&a!==null?f-a:null})();
function orderStandings(entries){
 const ranks=entries.map(rank),official=ranks.every(r=>r!==null)&&new Set(ranks).size===entries.length;
 const hasPoints=entries.every(e=>points(e)!==null),hasGD=entries.every(e=>goalDifference(e)!==null),hasGF=entries.every(e=>goalsFor(e)!==null);
 const sorted=entries.map((e,i)=>({e,i})).sort((a,b)=>official?rank(a.e)-rank(b.e):(hasPoints?points(b.e)-points(a.e):0)||(hasPoints&&hasGD?goalDifference(b.e)-goalDifference(a.e):0)||(hasPoints&&hasGD&&hasGF?goalsFor(b.e)-goalsFor(a.e):0)||a.i-b.i).map(x=>x.e);
 return {entries:sorted,official,hasPoints};
}
const groups=data=>{const out=[];function visit(node,label){if(!node||typeof node!=='object')return;const n=node.name||node.displayName||label;const entries=node.standings?.entries||node.entries;if(Array.isArray(entries)&&entries.some(x=>x.team)){out.push({name:n,entries:entries.filter(x=>x.team)});}for(const child of node.children||[])visit(child,n);}visit(data,'');return out};
function games(data,mode,ym){
 if(!Array.isArray(data?.events))throw Error('Formato de partidos no disponible');
 return data.events.flatMap(e=>{
 const c=e.competitions?.[0],h=c?.competitors?.find(t=>t.homeAway==='home'),a=c?.competitors?.find(t=>t.homeAway==='away'),t=c?.status?.type||e.status?.type||{},d=new Date(e.date||c?.date);
 if(!h?.team||!a?.team||!Number.isFinite(d.getTime()))return [];
 const key=dateKey(d);if(key.slice(0,7)!==ym)return [];
 const cancelled=/postpon|cancel|abandon|suspend/i.test([t.name,t.description,t.detail].join(' '));
 const done=(t.completed===true||t.state==='post')&&!cancelled;
 if(mode==='results'&&!done||mode==='fixture'&&(done||t.state==='in'||cancelled))return [];
 return [{id:String(e.id||c.id||`${h.team.id}-${a.team.id}-${key}`),h,a,d,key,round:e.week?.text||c.series?.summary||'',done}];
 }).sort((a,b)=>mode==='results'?b.d-a.d:a.d-b.d).filter((x,i,all)=>all.findIndex(y=>y.id===x.id)===i);
}
function range(ym){const [y,m]=ym.split('-').map(Number);return `${ym.replace('-','')}01-${ym.replace('-','')}${new Date(Date.UTC(y,m,0)).getUTCDate()}`}
if(test)return{groups,games,range,stat,orderStandings,rank,goalDifference};
if(window.__rsCompetitionCenter)return;window.__rsCompetitionCenter=true;
const cache=new Map();let dialog,select,body,month,monthWrap,refreshBtn,mode='standings',token=0,lastTrigger=null;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=String(txt);if(cls)n.className=cls;return n}
function btn(txt,fn,cls='rscc-btn'){const n=el('button',txt,cls);n.type='button';n.addEventListener('click',fn);return n}
function logo(team){const u=team?.logos?.[0]?.href||team?.logo; if(typeof u!=='string'||!/^https:\/\//i.test(u))return null;const im=el('img');im.src=u;im.alt='';im.loading='lazy';im.addEventListener('error',()=>im.remove());return im}
function teamName(team){return team?.displayName||team?.shortDisplayName||team?.name||'Equipo'}
function teamCell(team){const n=el('span',null,'rscc-team');const im=logo(team);if(im)n.append(im);n.append(el('span',teamName(team)));return n}
const css=`
.rscc-launch,.rscc-mini,.rscc-btn,.rscc-select,.rscc-month{font:inherit;color:inherit;border:1px solid #78818d66;border-radius:7px;background:transparent;padding:8px 10px;cursor:pointer;min-height:34px}
.rscc-launch{margin:0 0 10px;width:100%;font-size:12px;font-weight:850;text-align:left}.rscc-mini{font-size:10px;font-weight:800;align-self:center;white-space:nowrap;padding:5px 8px}
.rscc-league-head{display:flex;align-items:center;gap:4px}.rscc-league-head>.rs-lgh{flex:1;min-width:0}
#rscc-dialog{box-sizing:border-box;width:min(720px,96vw);max-width:96vw;max-height:88dvh;margin:auto;padding:16px;border-radius:12px;background:#11171e;color:#eef2f6;border:1px solid #47525e;overflow:auto;z-index:9999}
#rscc-dialog::backdrop{background:#0009}#rscc-dialog *{box-sizing:border-box}#rscc-dialog h2{font-size:20px;margin:0}#rscc-dialog h3{font-size:13px;margin:14px 0 7px}.rscc-top,.rscc-controls,.rscc-tabs,.rscc-monthwrap{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:10px}.rscc-top{justify-content:space-between}.rscc-select{width:100%;background:#19232d;font-size:14px}.rscc-select option{background:#19232d;color:#fff}.rscc-tabs .rscc-btn{flex:1;font-size:12px;font-weight:800}.rscc-btn[aria-pressed=true]{background:#bd1739;color:#fff;border-color:#bd1739}.rscc-btn:disabled{opacity:.5;cursor:default}.rscc-month{color-scheme:dark}.rscc-note{font-size:12px;opacity:.8;margin:10px 0;line-height:1.5}.rscc-scroll{overflow-x:auto;width:100%}.rscc-table{border-collapse:collapse;width:100%;min-width:450px;font-size:12px;font-variant-numeric:tabular-nums}.rscc-table th,.rscc-table td{padding:7px 5px;border-bottom:1px solid #76818d33;text-align:right;white-space:nowrap}.rscc-table th:nth-child(2),.rscc-table td:nth-child(2){text-align:left;white-space:normal;min-width:130px}.rscc-table td:last-child{font-weight:900}.rscc-team{display:flex;align-items:center;gap:6px;min-width:0}.rscc-team img{width:20px;height:20px;object-fit:contain;flex:none}.rscc-game{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;border-bottom:1px solid #76818d33;padding:10px 0;font-size:12px}.rscc-game .rscc-team:last-child{justify-content:flex-end;text-align:right}.rscc-game strong{white-space:nowrap;text-align:center}.rscc-day{font-size:12px;font-weight:800;margin:15px 0 4px;opacity:.85}.rscc-source{font-size:11px;opacity:.8;margin-top:14px}.rscc-source a{color:inherit;text-decoration:underline}html[data-theme=light] #rscc-dialog{background:#fff;color:#171b21}html[data-theme=light] .rscc-select,html[data-theme=light] .rscc-select option{background:#fff;color:#171b21}html[data-theme=light] .rscc-month{color-scheme:light}

/* Full-width desktop competition center; scroll content, not the controls. */
#rscc-dialog{max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overscroll-behavior:contain}
.rscc-game .rscc-team span{overflow-wrap:anywhere}.rscc-game .rscc-team:last-child img{order:2}
.rscc-results-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:0 16px}
.rscc-results-grid .rscc-day{grid-column:1/-1;border-bottom:1px solid #76818d66;padding:4px 0;opacity:1}
.rscc-results-grid .rscc-game{min-width:0}
.rscc-controls .rscc-select,.rscc-controls .rscc-tabs,.rscc-controls .rscc-monthwrap{margin:0}
.rscc-controls{align-items:stretch;gap:8px}
.rscc-controls .rscc-tabs{width:100%}
.rscc-controls .rscc-monthwrap{flex:1 1 auto}
.rscc-results-body{min-width:0}
@media(min-width:1000px) and (min-height:460px){
 #rscc-dialog[open]{display:flex;flex-direction:column;position:fixed;inset:12px;width:calc(100vw - 24px);max-width:1600px;height:calc(100vh - 24px);height:calc(100dvh - 24px);max-height:none;padding:16px 24px;overflow:hidden}
 #rscc-dialog .rscc-top,#rscc-dialog .rscc-controls,#rscc-dialog .rscc-source{flex:none}
 #rscc-dialog .rscc-top{margin-bottom:8px}
 #rscc-dialog .rscc-controls{display:grid;grid-template-columns:minmax(200px,1fr) minmax(290px,1fr) auto;align-items:center;margin-bottom:8px}
 #rscc-dialog .rscc-select{width:100%;min-width:0}
 #rscc-dialog .rscc-monthwrap{grid-column:1/3;justify-content:flex-start}
 #rscc-dialog .rscc-refresh{grid-column:3;grid-row:1;justify-self:end}
 #rscc-dialog .rscc-results-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable;padding-right:8px;outline-offset:-2px}
 #rscc-dialog .rscc-source{margin:6px 0 0}
 #rscc-dialog .rscc-results-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #rscc-dialog .rscc-game{padding:6px 8px;font-size:13px;gap:8px}
 #rscc-dialog .rscc-day{font-size:13px;margin:10px 0 2px}
 #rscc-dialog .rscc-table{font-size:14px}
 #rscc-dialog .rscc-table td,#rscc-dialog .rscc-table th{padding:6px 8px}
 #rscc-dialog .rscc-table td:nth-child(2){width:46%}
}
@media(min-width:1550px) and (min-height:460px){#rscc-dialog .rscc-results-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:999px),(max-height:459px){#rscc-dialog[open]{overflow:auto}.rscc-controls .rscc-monthwrap{flex-wrap:wrap}.rscc-controls .rscc-select{flex-basis:100%}}
`;
function makeDialog(){
 if(dialog)return;const style=el('style',css);document.head.append(style);dialog=el('dialog');dialog.id='rscc-dialog';dialog.setAttribute('aria-labelledby','rscc-title');
 const top=el('div',null,'rscc-top'),title=el('h2','Campeonatos');title.id='rscc-title';top.append(title,btn('Cerrar ×',()=>dialog.close()));dialog.append(top);
 const controls=el('div',null,'rscc-controls');dialog.append(controls);
 select=el('select',null,'rscc-select');select.setAttribute('aria-label','Elegir campeonato');for(const [id,name] of leagues){const o=el('option',name);o.value=id;select.append(o)}select.addEventListener('change',()=>load());controls.append(select);
 const tabs=el('div',null,'rscc-tabs');for(const [id,name] of [['standings','Posiciones'],['results','Resultados'],['fixture','Fixture']]){const b=btn(name,()=>{mode=id;resetMonth();load()});b.dataset.tab=id;tabs.append(b)}controls.append(tabs);
 monthWrap=el('div',null,'rscc-monthwrap');month=el('input',null,'rscc-month');month.type='month';month.setAttribute('aria-label','Mes de los partidos');month.min='2000-01';month.max='2100-12';month.addEventListener('change',()=>{if(/^\d{4}-\d{2}$/.test(month.value))load()});function shift(delta){const [y,m]=month.value.split('-').map(Number),d=new Date(Date.UTC(y,m-1+delta,1));month.value=d.toISOString().slice(0,7);if(month.value)load()}monthWrap.append(btn('‹ Anterior',()=>shift(-1)),month,btn('Siguiente ›',()=>shift(1)));controls.append(monthWrap);
 refreshBtn=btn('Actualizar',()=>load(true),'rscc-btn rscc-refresh');controls.append(refreshBtn);
 body=el('div',null,'rscc-results-body');body.setAttribute('aria-live','polite');body.setAttribute('role','region');body.setAttribute('aria-label','Datos del campeonato');body.tabIndex=0;dialog.append(body);
 const src=el('p',null,'rscc-source');src.append('Datos del proveedor: ');const a=el('a','ESPN');a.href='https://www.espn.com.ar/futbol/';a.target='_blank';a.rel='noopener noreferrer';src.append(a);dialog.append(src);
 dialog.addEventListener('close',()=>{token++;lastTrigger?.focus()});document.body.append(dialog);
}
function resetMonth(){month.value=dateKey(new Date()).slice(0,7)}
function open(id,trigger){makeDialog();lastTrigger=trigger;select.value=id||select.value||leagues[0][0];mode='standings';resetMonth();if(!dialog.open)dialog.showModal();load()}
async function json(url,force){
 const hit=cache.get(url);if(!force&&hit&&Date.now()-hit.time<300000)return hit.data;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{const r=await fetch(url,{credentials:'omit',cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();cache.set(url,{data,time:Date.now()});if(cache.size>80)cache.delete(cache.keys().next().value);return data}finally{clearTimeout(timer)}
}
function renderStandings(data){
 const gs=groups(data);if(!gs.length){body.append(el('p','No hay tabla de posiciones disponible para este campeonato. Puede tratarse de una copa eliminatoria. Consultá Resultados o Fixture.','rscc-note'));return}
 if(data.season?.displayName)body.append(el('p',`Temporada: ${data.season.displayName}`,'rscc-note'));
 const cols=[['PJ',['gamesPlayed','GP','played']],['G',['wins','W']],['E',['ties','draws','D','T']],['P',['losses','L']],['DG',['pointDifferential','goalDifference','GD','differential']],['Pts',['points','PTS']]];
 for(const g of gs){if(g.name)body.append(el('h3',g.name));const wrap=el('div',null,'rscc-scroll'),table=el('table',null,'rscc-table'),head=el('thead'),row=el('tr');for(const name of ['#','Equipo',...cols.map(c=>c[0])]){const th=el('th',name);th.scope='col';row.append(th)}head.append(row);table.append(head);const tb=el('tbody');
 const ordered=orderStandings(g.entries);ordered.entries.forEach((entry,i)=>{const tr=el('tr'),position=ordered.official?rank(entry):i+1,name=el('td');name.append(teamCell(entry.team));tr.append(el('td',position),name);for(const [label,keys] of cols)tr.append(el('td',label==='DG'?(goalDifference(entry)??stat(entry,keys)):stat(entry,keys)));tb.append(tr)});table.append(tb);wrap.append(table);body.append(wrap);if(!ordered.official)body.append(el('p',ordered.hasPoints?'Orden por puntos, diferencia de gol y goles a favor cuando están disponibles. Los desempates oficiales pueden variar.':'El proveedor no informa una clasificación completa; se conserva el orden recibido.','rscc-note'))}
}
function renderGames(data,ym){
 const list=games(data,mode,ym);if(!list.length){body.append(el('p',mode==='results'?'El proveedor no informa resultados finalizados para este mes. Probá otro mes.':'El proveedor no informa próximos partidos para este mes. Probá otro mes.','rscc-note'));return}
 body.append(el('p',`${list.length} ${mode==='results'?'resultados':'próximos partidos'} · mes seleccionado`,'rscc-note'));const grid=el('div',null,'rscc-results-grid');body.append(grid);
 let last='';for(const g of list){if(last!==g.key){last=g.key;grid.append(el('div',new Intl.DateTimeFormat('es-AR',{timeZone:zone,weekday:'long',day:'numeric',month:'long'}).format(g.d),'rscc-day'))}
 const row=el('div',null,'rscc-game'),score=g.done?`${g.h.score??'—'} – ${g.a.score??'—'}`:new Intl.DateTimeFormat('es-AR',{timeZone:zone,hour:'2-digit',minute:'2-digit',hour12:false}).format(g.d);row.append(teamCell(g.h.team),el('strong',score),teamCell(g.a.team));grid.append(row)}
 if(data.events.length>=1000)body.append(el('p','El proveedor alcanzó el límite de partidos para este mes. Puede haber resultados faltantes.','rscc-note'));
}
async function load(force=false){
 const my=++token,id=select.value,ym=month.value,view=mode;dialog.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===view)));monthWrap.hidden=view==='standings';monthWrap.style.display=view==='standings'?'none':'flex';body.replaceChildren(el('p','Consultando datos…','rscc-note'));body.scrollTop=0;dialog.scrollTop=0;refreshBtn.disabled=true;
 if(!leagues.some(l=>l[0]===id))return;
 const path=`https://site.api.espn.com/apis/`;
 const url=view==='standings'?`${path}v2/sports/soccer/${id}/standings?region=ar&lang=es`: `${path}site/v2/sports/soccer/${id}/scoreboard?dates=${range(ym)}&limit=1000&region=ar&lang=es`;
 try{const data=await json(url,force);if(my!==token||!dialog.open)return;body.replaceChildren();if(view==='standings')renderStandings(data);else renderGames(data,ym);body.append(el('p','Consulta: '+new Intl.DateTimeFormat('es-AR',{timeZone:zone,hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}).format(new Date(cache.get(url)?.time||Date.now()))+' · Hora argentina','rscc-note'))}
 catch(e){if(my!==token||!dialog.open)return;body.replaceChildren(el('p','No pudimos consultar los datos de este campeonato. Reintentá con Actualizar; el marcador en vivo sigue funcionando normalmente.','rscc-note'))}
 finally{if(my===token)refreshBtn.disabled=false}
}
function enhance(){
 if(location.hash!=='#en-vivo')return;const board=document.querySelector('#en-vivo .rs-board');if(!board)return;makeDialog();
 if(!board.querySelector('.rscc-launch')){const launch=btn('▤  CAMPEONATOS · POSICIONES Y RESULTADOS  ›',()=>open(null,launch),'rscc-launch');const top=board.querySelector('.rs-top');if(top)top.after(launch);else board.prepend(launch)}
 for(const header of board.querySelectorAll('.rs-lgh[data-comp]')){if(header.parentElement.classList.contains('rscc-league-head'))continue;let name;try{name=decodeURIComponent(header.dataset.comp)}catch{continue}const league=leagues.find(x=>fold(x[1])===fold(name));if(!league)continue;const wrap=el('div',null,'rscc-league-head'),b=btn('TORNEO ›',()=>open(league[0],b),'rscc-mini');b.setAttribute('aria-label',`Ver posiciones y resultados de ${league[1]}`);header.before(wrap);wrap.append(header,b)}
}
let queued=false;function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;enhance()})}
new MutationObserver(records=>{if(location.hash==='#en-vivo'&&records.some(r=>r.target===document.body||r.target.closest?.('#en-vivo')||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.id==='en-vivo'||n.querySelector?.('#en-vivo')))))schedule()}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',()=>{if(location.hash!=='#en-vivo'&&dialog?.open)dialog.close();schedule()});document.addEventListener('ranasports:navigation-ready',schedule);schedule();
})();
