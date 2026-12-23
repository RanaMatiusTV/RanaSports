/* RanaRojo: compact match centre. ESPN provides structured live results; official fixture is the offline fallback. */
(function(root){
'use strict';
const TZ='America/Argentina/Buenos_Aires',HOUR=3600000,MIN=60000,TEAM='11';
const API='https://site.api.espn.com/apis/site/v2/sports/soccer/',QUERY='lang=es&region=ar';
const LOGO=id=>'https://a.espncdn.com/i/teamlogos/soccer/500/'+id+'.png';
const CLUB={id:TEAM,name:'Independiente',logo:LOGO(TEAM)};
const OFFICIAL='https://www.ligaprofesional.ar/notas/primera/2026/12/22/se-conocio-el-fixture-2027/';
const SOURCE='https://www.espn.com.ar/futbol/equipo/calendario/_/id/11/independiente';
const IDS={'deportivo madryn':'18260','estudiantes (lp)':'8','talleres (cba.)':'19','huracan':'10','deportivo riestra':'17702','sarmiento':'10158','atletico tucuman':'9785','rosario central':'17','banfield':'235','instituto':'2975','boca juniors':'5','racing club':'15','platense':'7764','velez sarsfield':'21','independiente rivadavia':'9744','godoy cruz':'6756','gimnasia (lp)':'9','belgrano':'4','san lorenzo':'18','barracas central':'10060','defensa y justicia':'8950','central cordoba (sde)':'11989','newell’s':'14','newell\'s':'14','lanus':'12','union':'20','river plate':'16','argentinos juniors':'3','tigre':'7767','gimnasia (mza.)':'11972'};
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const safeLogo=u=>{try{const a=new URL(u);return a.protocol==='https:'&&a.hostname==='a.espncdn.com'?a.href:''}catch{return ''}};
const time=s=>{const n=Date.parse(s);return Number.isFinite(n)?n:0;};
const fmt=(ts,options)=>new Intl.DateTimeFormat('es-AR',{timeZone:TZ,...options}).format(new Date(ts));
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(typeof v==='object'?(v.value??v.displayValue):v);return Number.isFinite(n)?n:null;};
const team=(t)=>{const id=String(t?.id||'');return {id,name:String(t?.displayName||t?.name||'Por confirmar'),logo:safeLogo(t?.logo||t?.logos?.find(x=>x.rel?.includes('default'))?.href||t?.logos?.[0]?.href)||(id&&/^\d+$/.test(id)?LOGO(id):'')};};
function normalizeEvent(raw,prior={}){
 const c=raw?.competitions?.[0];if(!c)return null;
 const h=c.competitors?.find(x=>x.homeAway==='home'),a=c.competitors?.find(x=>x.homeAway==='away');if(!h||!a)return null;
 const home=team(h.team),away=team(a.team);if(home.id!==TEAM&&away.id!==TEAM)return null;
 const start=time(c.date||raw.date)||prior.start||0;const id=String(raw.id||c.id||prior.id||'');if(!start||!/^\d+$/.test(id))return null;
 const st=c.status||raw.status||{},typ=st.type||{},statusName=String(typ.name||prior.statusName||''),state=typ.state||prior.state||'pre';
 const completed=typ.completed===true||(/^STATUS_(FULL_TIME|FINAL|END|FINAL_PEN|FINAL_AET)/.test(statusName)&&state==='post');
 const postponed=/POSTPON|CANCEL|ABANDON/i.test(statusName);const pending=(home.id==='18260'||away.id==='18260')&&start>=Date.parse('2027-01-23T00:00:00-03:00')&&start<Date.parse('2027-01-27T00:00:00-03:00')&&state==='pre';
 return {id,league:String(raw.league?.slug||prior.league||'arg.1'),competition:String(raw.season?.name||raw.league?.shortName||prior.competition||'Liga Profesional'),start,home,away,pending,venue:String(c.venue?.fullName||prior.venue||''),state,completed,postponed,statusName,clock:String(st.displayClock||st.type?.shortDetail||prior.clock||''),detail:String(typ.detail||typ.description||prior.detail||''),timeValid:!pending&&raw.timeValid!==false&&c.timeValid!==false,homeScore:num(h.score),awayScore:num(a.score),homePens:num(h.shootoutScore??h.score?.shootoutScore),awayPens:num(a.shootoutScore??a.score?.shootoutScore),endAt:prior.endAt||0,rows:prior.rows||[],updatedAt:prior.updatedAt||0};
}
function eventKind(d){
 const k=fold(d.type?.type||d.type?.text||'').replace(/\s+/g,'-');
 if(d.shootout===true||/shootout/.test(k)&&!/^start|end/.test(k))return'';
 if(/disallow|anulad|goal-cancel/.test(k))return'var';
 if(d.redCard===true||/second-yellow|segunda-amarilla|red-card|tarjeta-roja/.test(k))return'red';
 if(/yellow-card|tarjeta-amarilla/.test(k))return'yellow';
 if(d.scoringPlay===true||/^goal(?:-|$)|^gol(?:-|$)/.test(k))return'goal';
 if(/substitution|sustituci/.test(k))return'sub';
 if(/penalty.*miss|penalty.*saved|penal.*fall|penal.*ataj/.test(k))return'penalty';
 if(/var|video-review/.test(k))return'var';
 if(/start-delay/.test(k))return'delay';
 if(/end-delay/.test(k))return'resume';
 if(/kickoff/.test(k))return'kickoff';
 if(/halftime/.test(k))return'half';
 if(/start-2nd|start-extra-time/.test(k))return'restart';
 if(/end-match|end-regular-time|end-extra-time/.test(k))return'end';
 if(/start-shootout/.test(k))return'shootout';
 if(/shot-on-target/.test(k))return'shot';
 if(/woodwork/.test(k))return'woodwork';
 if(/shot-off-target|shot-blocked/.test(k))return'miss';
 if(/corner-awarded/.test(k))return'corner';
 if(/offside/.test(k))return'offside';
 if(/foul|handball/.test(k))return'foul';
 return'';
}
const LABEL={goal:'Gol',yellow:'Tarjeta amarilla',red:'Tarjeta roja',sub:'Cambio',penalty:'Penal fallado o atajado',var:'Revisión VAR / gol anulado',delay:'Juego detenido',resume:'Juego reanudado',kickoff:'Comenzó el partido',half:'Entretiempo',restart:'Se reanudó el partido',end:'Fin de período',shootout:'Definición por penales',shot:'Remate al arco',woodwork:'Remate al palo',miss:'Remate desviado o bloqueado',corner:'Tiro de esquina',offside:'Posición adelantada',foul:'Falta'};
function eventsFromSummary(data){
 const c=data?.header?.competitions?.[0]||{};
 const all=[...(data?.keyEvents||[]),...(data?.commentary||[]).map(x=>x.play).filter(Boolean),...(data?.plays||[]),...(c.details||[])];
 const by=new Map();
 for(const d of all){const kind=eventKind(d);if(!kind)continue;
  const people=(d.participants||d.athletesInvolved||[]).map(p=>String((p.athlete||p).displayName||(p.athlete||p).shortName||'')).filter(Boolean);
  const player=people[0]||'',other=kind==='sub'?people[1]||'':'';
  const side=String(d.team?.displayName||d.team?.name||''),teamId=String(d.team?.id||'');
  const minute=String(d.clock?.displayValue||d.time?.displayValue||'').replace(/'/g,'′');
  const sec=Number(d.clock?.value??d.time?.value)||0;
  let label=LABEL[kind];if(kind==='goal'&&d.ownGoal===true)label='Gol en contra';else if(kind==='goal'&&d.penaltyKick===true)label='Gol de penal';
  if(kind==='red'&&/second-yellow/.test(fold(d.type?.type)))label='Doble amarilla / roja';
  const message=kind==='sub'&&player?(other?'Entra '+player+' · Sale '+other:'Ingresa '+player):(player?label+' · '+player:label);
  const signature=[kind,sec,fold(player),fold(side),kind==='sub'?fold(other):''].join('|');
  const existing=by.get(signature);
  if(!existing||(!existing.teamId&&teamId)||(!existing.wall&&d.wallclock))by.set(signature,{kind,minute,sec,message,team:side,teamId,wall:time(d.wallclock)});
 }
 return [...by.values()].sort((a,b)=>(b.wall&&a.wall?b.wall-a.wall:b.sec-a.sec)||b.sec-a.sec);
}
function summaryData(data,prior,now){
 const raw=data?.header;if(!raw)return prior;
 const m=normalizeEvent({...raw,league:{slug:prior.league},season:{name:raw.season?.name||prior.competition}},prior);if(!m||m.id!==prior.id)return prior;
 const rows=eventsFromSummary(data);m.rows=rows.length?rows:prior.rows||[];m.updatedAt=now;if(m.state==='in'&&!/\d/.test(m.clock)){const latest=m.rows.find(x=>x.minute);if(latest)m.clock=latest.minute+' · último dato';}
 m.venue=data.gameInfo?.venue?.fullName||m.venue;
 if(m.completed){const final=(data.keyEvents||[]).filter(d=>/end-match|end-regular-time|end-extra-time/.test(fold(d?.type?.type))).map(d=>time(d.wallclock)).filter(Boolean);
  const last=Math.max(0,...final);m.endAt=last||prior.endAt||((now-m.start<6*HOUR)?now:m.start+2*HOUR);
 }
 return m;
}
function selectMatch(matches,official,now){
 const clean=matches.filter(m=>!m.postponed);
 const live=clean.filter(m=>m.state==='in'&&now-m.start<8*HOUR).sort((a,b)=>b.start-a.start)[0];if(live)return {mode:'live',item:live};
 const final=clean.filter(m=>m.completed&&now>=(m.endAt||m.start+90*MIN)&&now<(m.endAt||m.start+2*HOUR)+12*HOUR).sort((a,b)=>(b.endAt||b.start)-(a.endAt||a.start))[0];
 if(final)return {mode:'final',item:final};
 const future=clean.filter(m=>m.state==='pre'&&m.start>=now-4*HOUR).sort((a,b)=>a.start-b.start)[0];
 if(future)return {mode:'pre',item:future};
 const next=official.filter(m=>m.start+2*24*HOUR>=now).sort((a,b)=>a.start-b.start)[0];
 return {mode:'pre',item:next||null};
}
const finalRows=rows=>rows.filter(r=>['goal','yellow','red'].includes(r.kind));
if(typeof module==='object'&&module.exports){module.exports={normalizeEvent,eventsFromSummary,summaryData,selectMatch,finalRows};return;}
const d=root.document,card=d?.getElementById('rrMatchCard');if(!card)return;
const $=id=>d.getElementById(id);
const el=(tag,cls,txt)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const storeKey='rr-match-centre-v1';
let cached={matches:[],scheduleAt:0,summaryAt:0,scoreboardAt:0};try{const x=JSON.parse(localStorage.getItem(storeKey)||'{}');cached={...cached,...x,matches:Array.isArray(x.matches)?x.matches:[]}}catch{}
let matches=cached.matches,loading=false,error=false,expanded=false,expansionSet=false,timer=null,lastMode='',lastRender='';
const official=[];
for(const [id,competition] of [['rrfx-apertura','Apertura 2027'],['rrfx-clausura','Clausura 2027']]){
 for(const row of d.querySelectorAll('#'+id+' tbody tr')){const cells=row.cells;if(cells.length<4)continue;const date=cells[1].textContent.match(/(\d{2})\/(\d{2})/);if(!date)continue;const name=cells[2].childNodes[0]?.textContent.trim()||cells[2].textContent.trim();const rivalId=IDS[fold(name)]||'';const rival={id:rivalId,name,logo:rivalId?LOGO(rivalId):''};const local=fold(cells[3].textContent).includes('local');
 official.push({id:'fixture-'+id+'-'+cells[0].textContent,start:time('2027-'+date[2]+'-'+date[1]+'T00:00:00-03:00'),home:local?CLUB:rival,away:local?rival:CLUB,competition:competition+' · Fecha '+cells[0].textContent,venue:name==='Deportivo Madryn'?'Estadio Abel Sastre':local?'Libertadores de América – Ricardo E. Bochini':'',timeValid:false,state:'pre',fallback:true,pending:name==='Deportivo Madryn'});
 }}
const fallbackLast={home:{name:'River Plate'},away:CLUB,homeScore:6,awayScore:1};
function put(x){if(!x||!x.id)return;const prior=matches.find(m=>m.id===x.id);if(prior?.rows?.length&&!x.rows?.length)x.rows=prior.rows;if(prior?.endAt&&!x.endAt)x.endAt=prior.endAt;if(prior?.updatedAt&&!x.updatedAt)x.updatedAt=prior.updatedAt;matches=matches.filter(m=>m.id!==x.id);matches.push(x);}
function keep(){const now=Date.now(),past=matches.filter(m=>m.completed).sort((a,b)=>b.start-a.start).slice(0,4),future=matches.filter(m=>!m.completed&&m.start>now-12*HOUR).sort((a,b)=>a.start-b.start).slice(0,24);matches=[...past,...future];cached.matches=matches;try{localStorage.setItem(storeKey,JSON.stringify(cached))}catch{}}
function link(text,url,cls){const a=el('a',cls,text);a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer'}return a;}
function clubView(t){const col=el('div','rrm-team');if(t.logo){const img=el('img','rrm-logo');img.src=t.logo;img.alt='';img.width=46;img.height=46;img.decoding='async';img.loading='eager';img.addEventListener('error',()=>{img.replaceWith(el('span','rrm-no-logo','⚽'))},{once:true});col.append(img)}else col.append(el('span','rrm-no-logo','⚽'));col.append(el('strong',t.id===TEAM?'rrm-rojo':'',t.name));return col;}
function rowView(r){const li=el('li','rrm-event');const symbol=el('span','rrm-event-icon rrm-'+r.kind,r.kind==='goal'?'⚽':r.kind==='yellow'?'':r.kind==='red'?'':r.kind==='sub'?'↔':r.kind==='var'?'VAR':'•');if(r.kind==='yellow'||r.kind==='red')symbol.setAttribute('aria-label',r.kind==='yellow'?'Tarjeta amarilla':'Tarjeta roja');const minute=el('b','rrm-minute',r.minute||'—');const body=el('span','rrm-event-body',r.message);if(r.team)body.append(el('small','rrm-event-team',r.team));li.append(minute,symbol,body);return li;}
function isVisible(){let h='';try{h=decodeURIComponent(root.location.hash.slice(1)).toLowerCase()}catch{return false}return h===''||h==='independiente'||h==='independiente:partidos'||h==='ultimas';}
function render(){
 card.hidden=!isVisible();if(card.hidden)return;
 const now=Date.now(),{mode,item:m}=selectMatch(matches,official,now);
 const stale=mode==='live'&&m?.updatedAt&&now-m.updatedAt>3*MIN;const {updatedAt:_,...stable}=m||{};const sig=JSON.stringify([mode,stable,error,Boolean(stale)]);if(sig===lastRender)return;lastRender=sig;const oldScroll=card.querySelector('.rrm-events')?.scrollTop||0;
 if(lastMode!==mode){expanded=mode==='final';expansionSet=false;lastMode=mode;}
 const top=el('div','rrm-top'),status=el('strong','rrm-state',mode==='live'?'● EN VIVO':mode==='final'?'FINAL':'PRÓXIMO PARTIDO');status.classList.toggle('rrm-live',mode==='live');
 const date=el('span','rrm-date',m?(mode==='live'?(/HALFTIME/i.test(m.statusName)?'Entretiempo':m.clock&&m.clock!=='F'?m.clock:m.detail||'En juego'):mode==='final'?'Terminado':(m.fallback?'Fecha base: ':'')+fmt(m.start,{weekday:'short',day:'numeric',month:'short'})+(m.timeValid?' · '+fmt(m.start,{hour:'2-digit',minute:'2-digit',hour12:false}):' · Hora a confirmar')):'A confirmar');
 top.append(status,date);
 const outer=el('div','rrm-inner');outer.append(top);
 if(!m){outer.append(el('p','rrm-note','Todavía no hay un partido programado.'));outer.append(link('Ver fixture →','/seccion/fixture-2027/#independiente:partidos','rrm-link'));card.replaceChildren(outer);return;}
 const match=el('div','rrm-scoreboard');const middle=el('div','rrm-middle');
 const scored=mode!=='pre'&&m.homeScore!==null&&m.awayScore!==null;
 middle.append(el('span','rrm-score',scored?m.homeScore+' – '+m.awayScore:'VS'));
 if(scored&&m.homePens!==null&&m.awayPens!==null)middle.append(el('small','rrm-penalties','Penales '+m.homePens+' – '+m.awayPens));
 match.append(clubView(m.home),middle,clubView(m.away));outer.append(match);
 const detailsLine=el('div','rrm-competition',[m.competition,m.venue].filter(Boolean).join(' · '));outer.append(detailsLine);
 if(m.pending)outer.append(el('p','rrm-note','Fecha 1: posible reprogramación. Día y horario definitivos pendientes.'));
 else if(m.fallback)outer.append(el('p','rrm-note','Fecha base del sorteo. Programación definitiva a confirmar.'));
 if(mode==='live'||mode==='final'){
  const rows=mode==='final'?finalRows(m.rows||[]):m.rows||[];
  if(error||mode==='live'&&m.updatedAt&&now-m.updatedAt>3*MIN)outer.append(el('p','rrm-note','Sin actualización reciente; se conserva el último dato.'));
  if(mode==='live'){const latest=rows.find(x=>!['foul','miss','offside','corner'].includes(x.kind))||rows[0];outer.append(el('p','rrm-latest',latest?(latest.minute?latest.minute+' · ':'')+latest.message+(latest.team?' ('+latest.team+')':''):'Esperando incidencias confirmadas.'));}
  const detail=el('details','rrm-detail');detail.open=expanded;const toggle=el('summary','rrm-summary',mode==='final'?'Goles y tarjetas':'Minuto a minuto');if(rows.length)toggle.append(el('span','rrm-count',String(rows.length)));detail.append(toggle);
  if(rows.length){const list=el('ol','rrm-events');rows.forEach(x=>list.append(rowView(x)));detail.append(list)}else detail.append(el('p','rrm-note','Sin incidencias individuales disponibles por el momento.'));
  detail.addEventListener('toggle',()=>{expanded=detail.open;expansionSet=true;});outer.append(detail);
 }
 const bottom=el('div','rrm-bottom');
 if(mode==='pre'){const past=matches.filter(v=>v.completed&&v.homeScore!==null&&v.awayScore!==null).sort((a,b)=>b.start-a.start)[0]||fallbackLast;bottom.append(el('small','rrm-last','Último: '+past.home.name+' '+past.homeScore+'–'+past.awayScore+' '+past.away.name));}
 else bottom.append(el('small','rrm-last',mode==='live'?'Actualización automática mientras estás en la portada.':'Resumen visible durante 12 horas tras el final.'));
 bottom.append(link('Ver fixture →','/seccion/fixture-2027/#independiente:partidos','rrm-link'));outer.append(bottom);
 const credit=el('small','rrm-credit');credit.append('Datos: ',link(m.fallback?'Liga Profesional':'ESPN',m.fallback?OFFICIAL:SOURCE));outer.append(credit);
 card.replaceChildren(outer);const list=card.querySelector('.rrm-events');if(list&&expanded&&oldScroll)list.scrollTop=oldScroll;
}
async function get(url){const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),8000);try{const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('Fuente no disponible');return await r.json()}finally{clearTimeout(t)}}
function argDay(now){return fmt(now,{year:'numeric',month:'2-digit',day:'2-digit'}).split('/').reverse().join('')}
function seasonYears(now){const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'numeric'}).formatToParts(new Date(now));const y=Number(p.find(x=>x.type==='year').value),mo=Number(p.find(x=>x.type==='month').value);return mo>=11?[y,y+1]:mo===1?[y-1,y]:[y];}
async function refreshSchedule(now){const outcomes=await Promise.allSettled(seasonYears(now).map(y=>get(API+'all/teams/11/schedule?season='+y+'&'+QUERY)));let success=false;
 for(const r of outcomes){if(r.status!=='fulfilled'||!Array.isArray(r.value?.events))continue;success=true;for(const raw of r.value.events){const prior=matches.find(m=>m.id===String(raw.id))||{};const v=normalizeEvent(raw,prior);if(v)put(v)}}
 if(success)cached.scheduleAt=now;else throw Error('Calendario no disponible');}
async function refreshBoard(now){const results=await Promise.allSettled(['arg.1','arg.copa'].map(l=>get(API+l+'/scoreboard?dates='+argDay(now)+'&limit=100&'+QUERY).then(x=>({l,x}))));let success=false;for(const r of results){if(r.status!=='fulfilled')continue;success=true;const {l,x}=r.value;for(const raw of x.events||[]){const prior=matches.find(p=>p.id===String(raw.id))||{};const v=normalizeEvent({...raw,league:{slug:l,shortName:l==='arg.copa'?'Copa Argentina':'Liga Profesional'}},prior);if(v)put(v)}}if(success)cached.scoreboardAt=now;}
async function tick(force=false){
 if(loading||!isVisible()||d.hidden){render();return}loading=true;const now=Date.now();
 try{
  const first=selectMatch(matches,official,now),near=first.item&&Math.abs(first.item.start-now)<24*HOUR;
  const ttl=near?5*MIN:6*HOUR;
  if(!cached.scheduleAt||now-cached.scheduleAt>ttl){try{await refreshSchedule(now);error=false}catch{error=true}}
  let current=selectMatch(matches,official,now);
  if(current.item?.fallback&&Math.abs(current.item.start-now)<2*24*HOUR&&now-cached.scoreboardAt>4*MIN){try{await refreshBoard(now);current=selectMatch(matches,official,now)}catch{}}
  // The event summary contains real-clock timestamps and structured goals/cards.
  const m=current.item;
  if(m&&!m.fallback&&!m.postponed&&(current.mode==='live'||current.mode==='final'||(m.state==='pre'&&m.start-now<15*MIN&&m.start-now>-4*HOUR))){
   const same=cached.summaryId===m.id;
   const interval=current.mode==='final'&&m.endAt?10*MIN:45*1000;
   if(!same||now-cached.summaryAt>=interval){
    try{const result=await get(API+encodeURIComponent(m.league)+'/summary?event='+encodeURIComponent(m.id)+'&'+QUERY);put(summaryData(result,m,Date.now()));cached.summaryAt=now;cached.summaryId=m.id;error=false}catch{error=true;}
   }
  }
  keep();
 }finally{loading=false;render();}
}
function schedule(){clearInterval(timer);if(!isVisible()||d.hidden)return;timer=setInterval(()=>tick(),45000);tick();}
render();root.addEventListener('hashchange',()=>{render();schedule()});root.addEventListener('popstate',()=>{render();schedule()});d.addEventListener('visibilitychange',schedule);
if(root.requestIdleCallback)root.requestIdleCallback(schedule,{timeout:2500});else setTimeout(schedule,750);
})(typeof window==='undefined'?globalThis:window);
