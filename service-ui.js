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
 return crewIcon()+'Operations & people'+(b&&!b.held&&campuses(state).some(c=>c.sites.some(t=>t.care?.fault))?'<b>!</b>':'<span>›</span>');
}
function entryLink(unreadOnly=false){
 const d=launchInvite(state);
 if(!d||unreadOnly&&d.found)return '';
 return action('entry',d.found?'The Leather Jacket · Replay keynote ›':'✧  Visitor pass · A supplier has taken over the loading dock  ›','','entryTab');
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
 advisory+entryLink()+'<p class="opsText">These are ongoing jobs after construction. Hiring and upkeep are automatic. Your crew handles one incident at a time across all sites.</p>'+
 '<details class="opsHelp"><summary>What do these numbers change?</summary><p>When morale drops below 50, equipment wears faster. With skills of 55 or more, a fault takes fewer servers or utilities offline. Reach 70 skills and 60 morale to prevent minor outages. An active trade school adds 3 skills each quarter.</p><p>Meeting contracts and keeping council promises build reputation. At 70, customer referrals pay $3M each January. Missed deliveries strain the crew.</p></details>'+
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
    'Automatic repair by '+dateOf(s.month+1)+'. '+(live?(Math.abs(gain)<.005?'Fixing this early barely changes profit.':'Fixing this now changes this month’s profit by '+signedCash(gain)+' before the fee.'):'Restart the building to repair it early.')+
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
  '<p>Upkeep covers automatic service at 86% condition or below. '+(p?'Preventive service protects the next three months. A retrofit improves the existing equipment and prevents minor outages. A level upgrade adds more equipment and raises upkeep.':'')+'</p>'+
  '<div class="shiftLog">'+(log||'<small>No maintenance yet.</small>')+'</div></details>';
 const controls=pending?action('skip','Finish this month'):((t.lv<3?(block?action('upgrade',block,i,'',true):button('upgrade','Upgrade to level '+(t.lv+1),price)):'')+
  action('switch',t.off?'Restart':'Pause operations',i));
 show(name+' · Level '+t.lv,board+care+
  '<div class="choices workButtons">'+controls+'</div>'+
  (t.type==='ai'&&live?entryLink():'')+record+
  '<details class="opsHelp"><summary>What it does · '+money(design.cost*t.lv*(s.mode===2?1.23:1))+'/mo when running</summary><p>Per level · '+desc+' '+why+'</p></details>'+
  '<div class="choices assetLinks">'+(design.units?action('cut','Look inside a server hall'):'')+
  action('crew','Operations & people')+action('remove','Demolish…',i,'danger')+'</div>',
  locations[s.location].name+' · Lot '+(i+1)+(homeSide(s,i)?' · Near homes':'')+' · '+money(s.cash));
}

// The supplier's stage and chip are original artwork for this hidden keynote.
function launchStage(){
 const pins=Array.from({length:6},(_,i)=>'<path d="M'+(6+i*6)+' 0v-5m0 45v5M0 '+(6+i*6)+'h-5m45 0h5"/>').join('');
 return svg(`<defs>
  <linearGradient id="launchSky" x2="1" y2=".4"><stop stop-color="#224451"/><stop offset="1" stop-color="#0c1627"/></linearGradient>
  <linearGradient id="lapel" x2=".6" y2="1"><stop stop-color="#667587"/><stop offset=".4" stop-color="#2c3441"/><stop offset="1" stop-color="#10121d"/></linearGradient>
 </defs>
 <rect width="440" height="168" rx="14" fill="url(#launchSky)"/>
 <g fill="none" stroke="#80ffce" stroke-opacity=".15" stroke-width="2">
  <path d="M0 112H40L87 65H214L270 9H396M0 126H46L95 77H203L268 12M218 168L288 98H440M232 168L287 113H440"/>
  <circle cx="105" cy="90" r="77"/><circle cx="105" cy="90" r="70"/>
 </g>
 <g font-family="Arial,sans-serif">
  <text x="235" y="42" fill="#a0f7d3" font-size="12" font-weight="bold" letter-spacing="3">WORLD PREMIERE</text>
  <text x="232" y="83" font-size="33" font-weight="900" fill="#fff8e4">Encore <tspan fill="#a0f7d3">X2</tspan></text>
  <text x="236" y="109" font-size="15" fill="#d6e7ee">Twice the work per watt.</text>
  <text x="236" y="130" font-size="15" fill="#d6e7ee">Same jacket.</text>
 </g>
 <g stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 168L33 128Q38 111 86 102H123Q166 109 174 140L184 168" fill="#101723" stroke="#617282" stroke-width="3"/>
  <path d="M74 106L103 168L131 105" fill="#414554"/><path d="M85 93V112Q104 130 123 112V88" fill="#bc7954"/>
  <path d="M81 99L52 116L73 120L59 132L101 168ZM128 99L153 116L134 120L147 131L109 168Z" fill="url(#lapel)" stroke="#a4b2be" stroke-width="2"/>
  <path d="M43 139L61 150M121 154L142 139M104 146V168" stroke="#adb4c1" stroke-width="2.5"/>
  <path d="M57 61Q38 54 47 74L60 81M149 61Q169 54 162 74L149 81" fill="#dc986b"/>
  <path d="M55 58Q54 17 103 17Q151 17 152 57L147 82Q143 100 117 111Q101 117 80 106Q55 96 55 58" fill="#e2a271"/>
  <path d="M56 66Q34 41 57 29L48 25Q57 17 81 20L78 12Q111 5 130 16Q162 20 150 63L140 44L133 38Q104 50 73 39L64 45Z" fill="#acb8c4"/>
  <path d="M67 32Q96 20 132 29M60 39L72 36M144 35L148 43" fill="none" stroke="#e4edf0" stroke-width="5"/>
  <path d="M49 61L62 63M99 63Q104 59 109 63M147 63L159 60" stroke="#101c2b" stroke-width="5" fill="none"/>
  <g fill="#f6d2ad" stroke="#142033" stroke-width="4.5"><rect x="60" y="54" width="39" height="22" rx="8"/><rect x="109" y="54" width="39" height="22" rx="8"/></g>
  <path d="M74 66Q79 61 85 66M122 66Q128 61 133 66" stroke="#182332" stroke-width="3.5" fill="none"/>
  <path d="M101 75L99 80H106" stroke="#b46b4b" stroke-width="3" fill="none"/>
  <path d="M88 88Q107 91 121 85Q109 106 88 88" fill="#fff9e2" stroke="#974d38" stroke-width="2"/>
  <path d="M155 168L163 115L196 112L199 168" fill="url(#lapel)" stroke="#8996a6" stroke-width="2"/>
  <path d="M167 117Q151 107 154 88Q156 81 164 90L187 88Q209 78 206 94Q205 109 193 116Z" fill="#e2a271"/>
  <g transform="translate(158 56) rotate(-7 20 20)">
   <g fill="none" stroke="#ffc962" stroke-width="3">${pins}</g>
   <rect width="40" height="40" fill="#166655" stroke="#9bf3bd" stroke-width="2" rx="4"/>
   <rect width="26" height="26" x="7" y="7" fill="#101d2b" rx="4"/>
   <path fill="#99fbca" d="M22 9L12 22H19L17 31L29 17H22Z"/>
  </g>
  <path d="M161 106L171 95M197 107L201 97" stroke="#e2a271" stroke-width="11"/>
 </g>`,440,168);
}
function setDemoLoad(factor){
 const demo=$('#launchDemo');
 if(!demo||![1,2,3].includes(factor))return;
 demo.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===factor));
 demo.querySelector('meter').value=factor*50;
 const result=demo.querySelector('output');
 result.innerHTML='<b>'+factor*50+'% of the original server energy</b>'+
  ['Same jobs, half the electricity.','Twice the jobs and the savings are gone.','Sales tripled the orders. Your utility just sent a thank-you card.'][factor-1];
}
function openEntry(){
 const s=state,d=launchInvite(s);
 if(!d)return;
 const before=s.crew.morale;
 if(claimDiscovery(s)){
  refresh();if(!save())notice('Browser storage unavailable. Keep this tab open.');
  [330,494,659,988].forEach((n,i)=>tone(n,.23,.04,i*.1));
 }
 show('The Leather Jacket',`<section class="launch">
  ${launchStage()}
  <blockquote>“To everyone who bought our flagship yesterday, congratulations. You now own a very expensive antique.”<small>— ${people[10][0]} · ${locations[d.location].name} · ${dateOf(d.at)}</small></blockquote>
  <div id="launchDemo">
   <b>What if demand grows?</b>
   <div role="group" aria-label="Jobs to run with the new chip">${[1,2,3].map(n=>action('demoLoad',n===1?'Same jobs':n+'× jobs',n)).join('')}</div>
   <meter aria-label="Energy relative to original server use, percent" min="0" max="150" value="50"></meter>
   <output aria-live="polite"></output>
   <small>Demo only · Half the electricity per job, excluding cooling. Your actual equipment and bills stay the same.</small>
  </div>
  <div class="passStub"><strong>${s.crew.morale>before?'+'+(s.crew.morale-before)+' crew morale':'Keynote saved'}</strong>${action('crew','Back to the crew','','primary')}</div>
 </section>`,'Secret keynote · Supplier visit');
 setDemoLoad(1);
}
