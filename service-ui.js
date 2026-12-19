function staffImpact(label){
 const delta=staffEffects[label];
 return delta?delta.map((v,i)=>v?signed(v)+' '+['morale','skills','reputation'][i]:'').filter(Boolean).join(' · '):'';
}
function currentReport(s,i){
 const b=s.crew.bulletin;
 return b?.location===s.location&&b.i===i?b:null;
}
function crewIcon(){
 return svg('<g fill="currentColor"><circle cx="23" cy="14" r="8"/><circle cx="39" cy="18" r="5"/><circle cx="8" cy="18" r="5"/><path d="M10 40Q10 25 23 25Q36 25 36 40ZM1 37Q1 24 12 27Q7 32 7 37ZM46 37Q46 24 35 27Q40 32 40 37Z"/></g>');
}
function crewShortcut(){
 const b=state.crew.bulletin;
 return crewIcon()+'Operations & people'+(b&&campuses(state).some(c=>c.sites.some(t=>t.care?.fault))?'<b>!</b>':'<span>›</span>');
}
function entryLink(){
 const d=state.crew.discovery;
 if(!d||!d.found&&d.location!==state.location)return '';
 return action('entry',d.found?'Night shift · Meet Dot again':'✧  A loose page in the service log  ›','','entryTab');
}
function crewPage(){
 const u=state.crew,all=campuses(state),b=u.bulletin;
 const total=all.reduce((n,c)=>n+compute(c).jobs,0);
 const tile=(label,n)=>'<div><small>'+label+'</small><b>'+n+'<em> /100</em></b><progress value="'+n+'" max="100">'+n+'</progress></div>';
 const inspect=(c,i,text)=>action('inspect',text,c.location+'-'+i,'item');
 const active=b&&all.find(c=>c.location===b.location);
 const advisory=b?'<div class="choices caseNote">'+inspect(active,b.i,
  '<small>'+siteName(active)+' · Lot '+(b.i+1)+'</small><b>'+systems[active.sites[b.i].type][+b.major]+' →</b><span>'+
  (active.sites[b.i].care.fault?escapeText(b.detail):'Full service available. Review the response.')+'</span>')+'</div>':'';
 const training=Object.entries(programmes).map(([k,[title,price,m,h,line]])=>action('programme',
  '<b>'+title+' · '+fee(price)+'</b><span>'+[m&&'+'+m+' morale',h&&'+'+h+' skills'].filter(Boolean).join(' · ')+'</span><span>'+line+'</span>',k,'item',
  u.next>state.month||!!state.mode&&price>state.cash||u[h?'skills':'morale']>=100)).join('');
 const records=all.map(c=>{
  if(offline(c))return '<p>'+siteName(c)+' · Waiting for zoning</p>';
  const assets=c.sites.map((t,i)=>t.type?inspect(c,i,'<b>'+catalog[t.type][0]+' · '+(i+1)+'</b><span>'+
   (t.finish>c.month?'Under construction':t.off?'Paused':t.care.fault?'Repair in progress':t.care.condition+'% · Level '+t.lv+(t.care.refit?' · Retrofitted':''))+'</span>'):'').join('');
  return '<details class="buildingList"><summary>'+locations[c.location].name+' · '+compute(c).jobs+' jobs'+(c!==state?' · Visit to inspect':'')+'</summary><div class="grid">'+assets+'</div></details>';
 }).join('');
 show('Operations & people',
 '<div class="crewBoard"><div class="shift">'+crewIcon()+'<b>'+total+' local jobs · '+all.length+' site'+(all.length===1?'':'s')+'</b></div><div class="counts">'+
 tile('Morale',u.morale)+tile('Skills',u.skills)+tile('Reputation',u.reputation)+'</div></div>'+
 advisory+entryLink()+'<p class="opsText">Hiring and routine service are automatic. Your team handles one incident at a time across the company.</p>'+
 '<details class="opsHelp"><summary>What do these numbers change?</summary><p>Below 50 morale equipment wears faster. At 55 skills faults cost less capacity. Reach 70 skills and 60 morale to prevent minor outages. An active trade school adds 3 skills each quarter.</p><p>Meeting contracts and keeping council promises build reputation. At 70, customer referrals pay $3M each January. Missed deliveries strain the crew.</p></details>'+
 '<h4>Staff programmes · '+(u.next>state.month?'Available '+dateOf(u.next):'Pick one per quarter')+'</h4>'+
 '<div class="grid">'+training+'</div>'+
 '<h4>Shift log</h4><div class="shiftLog">'+(u.log.length?u.log.map(v=>'<small>'+escapeText(v)+'</small>').join(''):'<small>First shift checked in. No unresolved tickets.</small>')+'</div>'+
 '<h4>Building records</h4>'+action('layer','Show condition on map','care','teamLink')+records+'<div class="choices">'+action('inbox','Review requests')+'</div>',
 'Company · '+dateOf(state.month)+' · '+money(state.cash));
}
function assetPage(i){
 const s=state,t=s.sites[i];
 if(!t?.type||offline(s))return;
 const [name,base,,desc,why,design]=catalog[t.type],pending=t.finish>s.month;
 const c=t.care,p=systems[t.type],v=production(t),block=growthBlock(s,t.type);
 const live=staffed(s,t),fault=c.fault,price=Math.ceil(base*.75);
 const status=pending?'Opens '+dateOf(t.finish):t.off?'Paused':fault?'Under repair':'Online';
 const metric=(label,val)=>'<div><small>'+label+'</small><b>'+val+'</b></div>';
 const output=p?fmt(v[p[3]]*t.lv)+' '+p[5]:'Level '+t.lv;
 const report=currentReport(s,i);
 const load=v.units&&live?' · '+Math.round(100*metrics.sold/metrics.units)+'% fleet utilization':'';
 const board='<section class="crewBoard"><div class="shift"><b>'+status+'</b><small>'+output+load+'</small></div>'+
  (pending?'':'<div class="counts">'+metric('Condition',c.condition+'%')+metric('In service',c.age+' mo')+metric('Staff on site',live?(design.jobs||1)*t.lv:0)+'</div>')+'</section>';
 const button=(key,title,charge,disabled=false)=>action(key,title+' · '+fee(charge),i,'',disabled||!!s.mode&&charge>s.cash);
 let care='';
 if(!pending&&p){
  const charge=servicePrice(s,t,'refit');
  let incident='';
  if(fault){
   const restored={...s,sites:s.sites.map((a,index)=>index===i?{...a,care:{...c,fault:null}}:a)};
   const gain=compute(restored).profit-metrics.profit;
   incident='<div class="repairBox"><b>'+p[+fault.major]+' · −'+fault.loss+'% output</b>'+
    'Automatic repair by '+dateOf(s.month+1)+'. '+(live?(Math.abs(gain)<.005?'No material profit change from an early repair.':'Early repair changes operating profit by '+signedCash(gain)+' before the fee.'):'Restart to expedite service.')+
    (report?.held?' Spare capacity covered deliveries.':'')+'</div>';
  }else if(report)incident='<div class="municipal">'+(report.detail.includes('prevented')?escapeText(report.detail):'Repairs complete. Full output restored.')+'</div>';
  const remaining=c.shield-s.month;
  care=incident+'<div class="refit"><b>'+p[2]+(c.refit?' · Installed':' · +'+p[4]+' '+p[5]+' per level')+'</b>'+
   '<small>'+p[6]+'</small>'+
   (c.refit?'':c.age<3?'<small>Retrofit unlocks after '+(3-c.age)+' more operating month'+(c.age===2?'':'s')+'.</small>':'')+
   (remaining>0?'<small>Preventive protection through '+dateOf(c.shield-1)+'.</small>':'')+
   '<div class="workButtons">'+(fault?button('repair','Restore now',servicePrice(s,t,'repair'),!live):
    (!c.refit&&c.age>=3?button('refit','Retrofit',charge,!live):'')+
    (remaining<=0?button('tune','Preventive service',servicePrice(s,t,'tune'),!live):''))+'</div></div>';
 }
 const log=c.log.map(([at,code])=>'<small>'+dateOf(at)+' · '+serviceNames[code]+'</small>').join('');
 const record=pending?'':'<details class="opsHelp"><summary>Service log · '+(c.log.length||'New')+'</summary>'+
  '<p>Upkeep covers automatic service at 86% condition or below. '+(p?'Preventive work protects the next three months. Retrofits also protect against future minor incidents.':'')+'</p>'+
  '<div class="shiftLog">'+(log||'<small>No maintenance yet.</small>')+'</div></details>';
 const controls=pending?action('skip','Finish this month'):((t.lv<3?(block?action('upgrade',block,i,'',true):button('upgrade','Upgrade to level '+(t.lv+1),price)):'')+
  action('switch',t.off?'Restart':'Pause operations',i));
 show(name+' · Level '+t.lv,board+care+
  '<div class="choices workButtons">'+controls+'</div>'+
  (['grid','hall'].includes(t.type)?entryLink():'')+record+
  '<details class="opsHelp"><summary>What it does · '+money(design.cost*t.lv*(s.mode===2?1.23:1))+'/mo when running</summary><p>Per level · '+desc+' '+why+'</p></details>'+
  '<div class="choices assetLinks">'+(design.units?action('cut','Look inside a server hall'):'')+
  action('crew','Operations & people')+action('remove','Demolish…',i,'danger')+'</div>',
  locations[s.location].name+' · Lot '+(i+1)+(homeSide(s,i)?' · Near homes':'')+' · '+money(s.cash));
}
// A hand-drawn visitor on a page of the shift book.
function nightVisitor(){
 const wing=side=>`<g transform="translate(190 85) scale(${side} 1)">
 <path d="M2 3Q112 -91 130 -49Q135 -14 104 8Q141 47 53 64Q14 56 2 3" fill="#e8ae59" stroke="#202f41" stroke-width="5"/>
 <path d="M8 4Q42 -24 100 -46Q99 -11 75 11Q98 37 59 57Q28 47 8 4" fill="#b35238"/>
 <path d="M3 1Q54 27 99 7M13 14Q62 38 68 58M32 -12Q74 -5 103 6" fill="none" stroke="#20374b" stroke-width="4"/>
 <path d="M100 -50Q99 -17 81 -3M91 19Q102 41 72 54" stroke="#fae9b2" stroke-width="6" fill="none"/>
 <g fill="#1d3748" stroke="#ffe3a1" stroke-width="5"><circle cx="65" cy="-13" r="14"/><circle cx="51" cy="34" r="10"/></g>
 <circle cx="62" cy="-16" r="5" fill="#87dfca"/>
 <path d="M9 -10Q12 -45 34 -53" fill="none" stroke="#152e40" stroke-width="4"/>
 <circle cx="33" cy="-53" r="5" fill="#15485b"/></g>`;
 return svg(`<rect width="380" height="170" rx="8" fill="#203748"/>
 <g stroke="#617f86" stroke-width="1.3">${Array.from({length:7},(_,n)=>'<path d="M0 '+(15+n*23)+'h380"/>').join('')}</g>
 <g fill="#ffe5a2"><path d="M30 45l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path d="M342 96l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><circle cx="136" cy="12" r="3"/><circle cx="92" cy="143" r="3"/><circle cx="268" cy="18" r="3"/></g>
 ${wing(1)}${wing(-1)}
 <ellipse cx="190" cy="104" rx="16" ry="42" fill="#223c46" stroke="#f5d67e" stroke-width="4"/>
 <path d="M178 116h24M180 128h20" stroke="#f5d67e" stroke-width="5"/>
 <circle cx="190" cy="76" r="28" fill="#fae3ad" stroke="#1a3443" stroke-width="4"/>
 <g stroke="#1e3245" fill="#75c7b2" stroke-width="4"><circle cx="177" cy="74" r="11"/><circle cx="203" cy="74" r="11"/><path d="M188 73h4M183 90q7 7 14 0" fill="none"/></g>
 <path d="M170 75l7-7M196 75l7-7" stroke="#fff" stroke-width="3"/>`,380,170);
}
function openEntry(){
 const s=state,d=s.crew.discovery;
 if(!d||!d.found&&d.location!==s.location)return;
 const before=s.crew.morale;
 if(claimDiscovery(s)){
  refresh();save();
  [392,494,587,784].forEach((n,i)=>tone(n,.2,.04,i*.09));
 }
 show('A bug in the system',`<div class="nightBook">${nightVisitor()}
 <div><b>Dot · Night shift debugger</b><small>${locations[d.location].name} · ${dateOf(d.at)}</small></div></div>
 <blockquote>“Your incident report says I’m a single point of failure. I prefer essential personnel.”</blockquote>
 <p>On September 9, 1947, engineers found a moth caught in a relay of the Harvard Mark II computer. They taped it into the logbook. Engineers already called faults “bugs”. This one had wings.</p>
 <p class="note">Your crew released Dot outside. She came back for the desk lamp. ${s.crew.morale>before?'+'+(s.crew.morale-before)+' morale.':''}</p>
 ${action('crew','Back to the shift log','','primary')}`,'Service log · September insert');
}
