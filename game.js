let state=fresh(),metrics=compute(state),tool=null,layer='',pace=0,elapsed=0,quiet=false,mini=false,locked=false,noticeTimer,audio,beat=0;
const modal=$('#modal'),inside=$('#inside'),fmt=n=>Number(n.toFixed(1)),money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n))+'M',signed=n=>(n>0?'+':'')+n;
const action=(a,t,n='',cls='',dis=false)=>`<button class="${cls}" data-do="${a}" data-n="${n}" ${dis?'disabled':''}>${t}</button>`;
const fee=n=>!state.mode||!n?'Free':money(n);
const person=(i,line='')=>i===1||i===6?official(i):`<div class="person">${avatar(i)}<div><b>${people[i][0]}</b><small>${line||people[i][1]}</small></div></div>`;
function tone(hz,len=.12,volume=.04,delay=0){
 if(quiet||!audio)return;
 const o=audio.createOscillator(),a=audio.createGain(),now=audio.currentTime+delay;
 o.type='triangle';o.frequency.value=hz;a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(volume,now+.012);a.gain.exponentialRampToValueAtTime(.0001,now+len);
 o.connect(a).connect(audio.destination);o.start(now);o.stop(now+len+.03);
}
function unlock(){if(!quiet&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}}
addEventListener('pointerdown',unlock);
setInterval(()=>{
 if(!pace||modal.open||document.hidden||quiet||!audio)return;
 const bass=[130.81,98,110,87.31][Math.floor(beat/8)%4];
 if(beat%4===0)tone(bass,1.05,.021);
 const n=[2,3,4,0,2.5,3,0,4,3,0,4,5,0,3,2,0][beat%16];
 if(n)tone(bass*n,.62,.012);
 beat++;
},365);
function notice(t){clearTimeout(noticeTimer);$('#notice').textContent=t;noticeTimer=setTimeout(()=>$('#notice').textContent='',3050)}
function show(title,body,label=siteName(state),force=false){
 hideNeighbour();
 locked=force;
 inside.innerHTML=`<div class="caption">${label}</div>${force?'':action('close','×','','close')}<h2>${title}</h2>${body}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;modal.focus();
}
function closePanel(){locked=false;modal.close()}
modal.oncancel=e=>{if(inside.querySelector('.goalsList'))return;if(locked||tourStep)e.preventDefault();if(tourStep)endTour()};
modal.onclick=e=>{if(e.target===modal&&!locked){if(tourStep&&!inside.querySelector('.goalsList'))endTour();else closePanel()}};
const quick=['hall','grid','wet','water','park'];
const sym=k=>icon(k==='water'?'tower':k);
function toolbar(){
 $('#tools').innerHTML=layer?layerButtons()+action('cancel','<strong>×</strong><b>Close</b>'):quick.map(k=>action('build',sym(k)+'<b>'+catalog[k][0]+'</b><small>'+fee(catalog[k][1])+'</small>',k,k===tool?'chosen':'')).join('')+
 action('more',icon('more')+'<b>More</b><small>20 builds</small>','',tool&&!quick.includes(tool)?'chosen':'')+
 action('contracts',icon('contracts')+'<b>Contracts</b><small>Customers</small>','','deals');
 const space=tool&&pauseLeft(state)&&floorSpace[tool]?'After build · '+(builtArea(state)+floorSpace[tool]).toLocaleString('en-CA')+' / 5,000 m².':'';
 $('#buildTip').innerHTML=tool?`<b>${catalog[tool][0]} · ${fee(catalog[tool][1])}</b> ${space||catalog[tool][3]} ${state.mode?'New land +$4M.':''} ${action('cancel','×')}`:
 '';
}
function nextStep(urgent){
 const a=metrics,s=state;
 const g=targets[s.mode];
 if(urgent){
  const {site,k,due,zoning}=urgent,name=catalog[k][0];
  const line=locations[site.location].name+' needs a '+(zoning?'new or upgraded ':'')+name.toLowerCase()+' by '+dateOf(due)+'.';
  return [6,'Promise due soon',line,...(site===s?['Build '+name,'build',k]:['Visit site','visit',site.location])];
 }
 const advice=zoneAdvice();if(advice)return advice;
 const fault=s.sites.findIndex(t=>t.care?.fault&&!t.off);
 if(fault>=0&&!s.crew.bulletin?.held)return [13,'Crew on site',catalog[s.sites[fault].type][0]+' · Lot '+(fault+1)+'. Repairs finish next month. Review the impact or restore output now.','Review repair','asset',fault];
 if(a.shortfall&&s.desk.job)return [3,'Batch running short','Your temporary job needs '+requests[s.desk.job.id].units+' compute. You’re delivering '+fmt(a.task)+'. Check power, cooling and servers.','Review work','inbox'];
 if(s.deal>0&&a.penalty>0&&a.profit<0&&s.mode)return [3,'Stop the losses','Switch to a smaller contract or pause a costly building.','Check contracts','contracts'];
 if(a.building)return [0,'Under construction','Your crew opens '+a.building+' site'+(a.building>1?'s':'')+' next month. '+(pace?'Time is running.':'Press play to continue.'),'Skip to next month','skip'];
 if(!lotsOf(s))return [0,'Start selling compute','Your site needs servers. Place a hall on a marked lot.','Build server hall · '+fee(18),'build','hall'];
 if(!s.hasAdded&&lotsOf(s)<2)return [0,'Double the cloud','Build a second server hall on a marked empty lot. I’ll handle the wiring.','Build server hall · '+fee(18),'build','hall'];
 if(s.promise&&!s.sites.some(t=>t.type===s.promise.k&&!t.off))return [1,'Council is counting','Open a '+catalog[s.promise.k][0].toLowerCase()+' by '+dateOf(s.promise.due)+'.','Keep promise','build',s.promise.k];
 if(a.lack.length){
  const k={power:'grid',water:'water',cooling:'wet',fibre:'fiber'}[a.lack[0]];
  return [0,'Short on '+a.lack[0],'We can only run '+fmt(a.capacity)+' of '+fmt(a.units)+' compute. '+catalog[k][3],'Build '+catalog[k][0].toLowerCase(),'build',k];
 }
 if(s.deal<3&&a.capacity>a.demand&&compute({...s,deal:s.deal+1}).regular>=deals[s.deal+1][3])return [3,'Find a bigger buyer','We can sell more than '+a.demand+' compute. Check the forecast before signing.','Compare contracts','contracts'];
 if(a.happy<g.happy||!s.permit&&a.votes<4)return [2,'Win over the town','Neighbours like parks close to their homes. Aim for '+g.happy+'% happiness and four votes.','Plant a park','build','park'];
 if(lotsOf(s)>=3&&!s.permit)return [6,'Meet the council','We need 4 votes. Current support is '+a.votes+' of 7. Hearing in '+dateOf(max(s.month+1,s.hearing))+'.','Next month','skip'];
 if(cityRestriction(s,'hall'))return [6,'Large projects paused',cityLaw(s)+' Check exemption options.','Show city rules','city'];
 if(a.sold<g.sold&&a.units<=g.sold)return [0,s.permit?'Grow the campus':'Ready to expand?',s.permit?'Add server halls or try an AI cluster. Check your utilities as you grow.':'A third server hall triggers a vote on your expansion permit.','Build server hall','build','hall'];
 if(a.sold<g.sold)return [0,'Reduce downtime','Improve reliability so we can sell more compute. A UPS bank can help.','Build UPS bank','build','battery'];
 return [1,s.goal?'Local legend':'Keep it running',s.goal?'Your cloud has its own weather. Keep expanding or start another town.':goalText(s.mode),'View progress','report'];
}
function hud(){
 const a=metrics,s=state;
 const net=companyProfit(s),loc=locations[s.location];
 inboxBadge();
 $('#goalsButton').innerHTML='Goals <b>'+progressLabel(s,a)+'</b>';
 $('#siteButton').innerHTML='<span>Sites · '+campuses(s).length+'</span><b>'+loc.name+' ▾</b>';
 $('.calendar small').textContent=loc.city;
 surface.setAttribute('aria-label',siteName(s)+'. Drag to pan and scroll to zoom.');
 if(!tourStep){
  const urgent=urgentPromise(s);
  let [who,title,desc,btn,act,k]=nextStep(urgent);
  if(act==='build'&&!urgent&&s.mode&&catalog[k][1]>s.cash&&net>0){who=3;title='Save for '+catalog[k][0].toLowerCase();desc='We need '+money(catalog[k][1])+' and earn '+money(net)+' per month. Let’s save up.';btn='Next month';act='skip'}
  $('#task').innerHTML=action('fold',mini?'+':'−','','fold')+person(who)+(mini?'':`<h3>${title}</h3><p>${desc}</p>${action(act,btn,k,'primary')}`);
  $('#task').insertAdjacentHTML('beforeend',action('crew',crewShortcut(),'','crewShortcut'));
 }
 $('#date').textContent=dateOf(s.month);
 updatePaper();
 $('#audio').innerHTML=icon(quiet?'quiet':'sound');
 const voice=(state.location*5+state.month)%residents.length;
 $('#voices').dataset.n=voice;
 $('#voices').innerHTML=portrait(voice,1)+'Local voices';
 $('#metrics').innerHTML=[
 ['money',s.other.length?'Company':'Cash',money(s.cash), signedCash(net)+'/mo',net<0],
 ['power','Power',fmt(a.draw)+' / '+fmt(a.power),'MW in use',a.lack.includes('power')],
 ['water','Water',fmt(a.used)+' / '+fmt(a.supply),'kL per day',a.lack.includes('water')],
 ['compute','Compute',fmt(a.sold)+' / '+fmt(a.units),'sold / built',a.lack.length],
 ['happy','Happiness',a.happy+'%',a.jobs+' local jobs',a.happy<targets[s.mode].happy]
 ].map(([key,name,v,sub,bad])=>action('metric',icon(key)+`<div><small>${name}</small><b>${v}</b><span>${sub}</span></div>`,key,bad?'warn':'')).join('');
 document.querySelectorAll('#pace button').forEach(b=>b.classList.toggle('active',+b.dataset.n===pace));
}
function refresh(rebuildAll=false){
 metrics=compute(state);if(rebuildAll)rebuild();overlay();hud();toolbar();
}
function chooseTool(k,mode=''){
 hideNeighbour();if(k&&offline(state))return zoning();
 if(k&&cityRestriction(state,k))return cityBrief(floorSpace[k]
  ?'That project would bring the campus to '+(builtArea(state)+floorSpace[k]).toLocaleString('en-CA')+' m². Check the permanent exemption below.'
  :cityRestriction(state,k));
 closePanel();layer=mode;tool=k;cursor.visible=false;toolbar();overlay();surface.classList.toggle('placing',!!tool)
}
function speed(n){pace=n;hud()}
function buildList(){
 show('Construction yard',cityNote(state)+
 ['Compute','Energy','Cooling','Community'].map(c=>'<h4>'+c+'</h4><div class="grid">'+Object.entries(catalog).filter(([,v])=>v[2]===c).map(([k,v])=>{
  const why=cityRestriction(state,k);
  return action('build','<b>'+v[0]+' · '+fee(v[1])+'</b><span>'+(why||v[3])+'</span>',k,'item',!!why);
 }).join('')+'</div>').join(''),'Choose a building · '+money(state.cash));
}
function selectLot(i){
 if(tourStep&&(tourStep!==2||i!==tutorialLot))return notice('Follow the gold outline, or skip the tutorial.');
 if(i< -1&&!tool)return readNeighbour(-i-2);
 if(offline(state))return zoning();
 if(i<0)return notice('Pick a marked parcel. Drag to move the map.');
 const t=state.sites[i];
 if(!t.own&&(!tool||needsZone(state,i)))return lotSale(i);
 if(needsZone(state,i))return zoning();
 if(tool){
  const why=invalid(state,i,tool);if(why)return notice(why);
  if(!t.own&&state.mode)return show('Expand onto new land?',`<p>${catalog[tool][0]} costs ${money(catalog[tool][1])}. Add $4M for land and clearing.</p>${action('place','Buy and build · '+money(cost(state,i,tool)),i,'primary')}`);
  return construct(i);
 }
 if(!t.type)return show(t.own?'Vacant lot':'Land for sale','<p>'+(t.own?'You own this lot.':'Building here includes a '+fee(4)+' land charge.')+(homeSide(state,i)?' Homes are close by. Noise hurts more here, and parks help more.':'')+'</p>'+action('more','Browse buildings','','primary'));
 assetPage(i);
}
function construct(i){
 if(!place(state,i,tool))return notice(invalid(state,i,tool));
 tone(330);tone(495,.22,.04,.1);chooseTool(null);
 refresh(true);save();if(tourStep)return lesson(3);notice('Construction started · Opens '+dateOf(state.month+1));
}
function sign(i){
 state.deal=i;headline(state,deals[i][0]+' signs for up to '+deals[i][1]+' compute. '+(deals[i][3]?'Penalties kick in below '+deals[i][3]+'.':'The library waives minimum delivery requirements.'));closePanel();refresh();tone(810,.18,.04,.1);
 save();
}
function contracts(){
 if(offline(state))return zoning();
 show('Who gets the cloud?',`${tourStep?'':jobSummary(state)+'<p>Pick one main customer. You get paid for work delivered. Miss a minimum and you pay a penalty.</p>'}<div class="choices">${deals.map(([name,d,price,pledge,line],i)=>{
 const a=compute({...state,deal:i});
 return action('deal',`<b>${name} · ${i===state.deal?'Signed':'Sign now'}</b><span>${line} Buys up to ${d} at $${+(price*(locations[state.location].rate||1)).toFixed(3)}M each.</span><strong class="${a.penalty?'bad':''}">${money(a.profit)}/mo profit ${a.penalty?'including '+money(a.penalty)+' penalty':''}</strong>`,i,'item',i===state.deal);
 }).join('')}</div>`,'Sales · '+fmt(metrics.capacity)+' compute available');
}
function rows(items){return items.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}
function metric(k){
 const a=metrics;
 const [title,desc,fields]={
 money:['Monthly budget','M means millions and k means thousands. Property tax applies to owned land and completed buildings after zoning.',[['Sales incl. temporary work',money(a.revenue)],['Of which temporary',money(a.extraSales)],['Power & water',money(a.bill)],['Building upkeep',money(a.upkeep)],['Property tax'+(a.tax.discount?' · −'+a.tax.discount+'%':''),taxMoney(a.tax.due)],['Penalties',money(a.penalty)],['This site’s profit',money(a.profit)],['Company profit',money(companyProfit(state))]]],
 power:['Keep the lights on','Power feeds both servers and cooling. Add a substation to draw more from the grid. Solar output falls in winter.',[['Grid connection',a.grid+' MW'],['Solar + gas',fmt(a.power-a.grid)+' MW'],['Servers using',fmt(a.load)+' MW'],['Cooling + overhead',fmt(a.draw-a.load)+' MW'],['Needed at full load',fmt(a.it*(1+a.overhead))+' MW']]],
 water:['Where the heat goes','Cooling towers use water to remove heat. Dry coolers save water but need more power and struggle on hot days.',[['Water used each day',fmt(a.used*1000)+' L'],['Water available',a.supply*1000+' L'],['Heat at full load',a.it],['Cooling available',fmt(a.cool)],['From dry coolers',fmt(a.dry)]]],
 compute:['Selling the cloud','One compute is a bundle of processing work. This made-up unit keeps the arithmetic simple. Power, cooling, fibre and downtime all limit sales.',[['Available racks',fmt(a.units)],['Fibre limit',fmt(a.link)],['Can run',fmt(a.capacity)],['Reliability',fmt(a.reliability)+'%'],[a.client+' wants',a.demand],['Main contract',fmt(a.regular)],['Temporary job',fmt(a.task)],['Total sold',fmt(a.sold)]]],
 happy:['Meet your neighbours',locations[state.location].city+' · '+cityFor(state).priority,[['Happiness',a.happy+'%'],['Local preferences',signed(a.reaction)],['Ongoing jobs',a.jobs],['Trust from decisions',signed(state.trust)],['Expansion support',a.votes+' / 7'],['Expansion permit',state.permit?'Granted':'Pending']]]
 }[k];
 show(title,'<p>'+desc+'</p>'+rows(fields)+`<div class="choices">${k==='money'?action('taxes','Property tax & tax breaks',25,'primary'):''}${action('crew','Operations & people')+action('board','Meet the council')+action('sites','Manage sites')+action('report','Town report')+action('cut','Explore a server hall')+action('contracts','Compare contracts')}</div>`,'Operations · '+dateOf(state.month));
}
const parts=[
 ['Power','Electricity comes through a substation. Batteries can bridge a brief interruption while the next supply takes over.'],
 ['Servers','Rows of computers process jobs. A busy rack draws electricity and releases nearly all of it as heat.'],
 ['Cooling','Fans move heat away from the racks. A cooling plant rejects it outside or routes some to nearby buildings.'],
 ['Fibre','Fibre links carry requests in and results out. More racks won’t help when this link is full.']
];
function cut(i=1){
 const colors=['#ffd052','#6be9b4','#53ceff','#cdabff'],c=n=>n===i?colors[n]:'#7790a0';
 const racks=Array.from({length:8},(_,n)=>`<g transform="translate(${145+n%4*39-(n>3?36:0)} ${46+n%4*10+(n>3?41:0)})"><path d="M0 0 19 -9 48 0 29 9V68L0 59Z" fill="#152534"/><path d="M29 9 48 0V59L29 68" fill="#36546a"/><path d="M0 0 19 -9 48 0 29 9Z" fill="${c(1)}"/>${[12,23,34,45,56].map(y=>`<path d="M4 ${y}l20 6" stroke="${c(1)}" stroke-width="3"/>`).join('')}</g>`).join('');
 show('Inside a server hall',`<div class="cut">${svg(`<path d="M18 134 171 30 455 112 300 219Z" fill="#46647a"/>
 <path d="M15 111 140 151 243 82" fill="none" stroke="${c(0)}" stroke-width="8"/>
 <path d="M260 126 451 181" fill="none" stroke="${c(3)}" stroke-width="6" stroke-dasharray="10 4"/>
 <g transform="translate(42 74)"><rect width="46" height="66" rx="5" fill="${c(0)}"/><path d="M28 9 9 36H21L17 56 38 27H24Z" fill="#1c3344"/></g>
 ${racks}
 ${[0,1].map(j=>`<g transform="translate(${350+j*40} ${43+j*18})"><rect width="48" height="75" rx="9" fill="#233847"/><circle cx="24" cy="26" r="19" stroke="${c(2)}" fill="none" stroke-width="3"/><path d="M24 10V42M8 26H40M6 57H42M6 65H42" stroke="${c(2)}" stroke-width="5"/></g>`).join('')}
 <path d="M345 106Q313 177 222 184M211 176 222 184 214 193" stroke="${c(2)}" fill="none" stroke-width="5"/>`,470,230)}</div><div class="tabs">${parts.map(([label],n)=>action('cut',label,n,i===n?'primary':'')).join('')}</div><p>${parts[i][1]}</p>`,'Field guide · Select a system');
}
function report(title='Campus goals'){
 const s=state;
 const chart=s.stats.length>1?svg(s.stats.map(({profit:p},i)=>`<rect x="${i*32+5}" width="25" y="${p>0?50-min(48,p*3):50}" height="${max(1,min(48,Math.abs(p)*3))}" fill="${p>=0?'#158b70':'#ce5540'}"/>`).join('')+'<path d="M0 50H384" stroke="#557581"/>',384,100):'';
 show(title,goalChecklist(s,metrics)+
 (chart?'<details><summary>Monthly profit · Latest year</summary>'+chart+'</details>':'')+
 s.effects.map(e=>'<p>'+effectText(e.key,e.n,e.end-s.month)+'</p>').join('')+
 '<div class="choices">'+action('close',s.goal?'Keep playing':tourStep?'Back to the tutorial':'Back to town','','primary')+'</div>',siteName(s)+' · '+dateOf(s.month));
}
function hearing(){
 const v=metrics.votes,request=expansionRequest(state),project=state.sites.some(t=>t.type===request);
 show('Can we get four votes?',person(6)+'<blockquote>“'+debates[locations[state.location].city]+'”</blockquote>'+roll(state,false,v)+'<p>'+v+' of 7 councillors back expansion. Four votes lift your three-hall limit.</p><div class="choices">'+
 action('vote','Call the vote · '+v+' in favour',0)+action('vote','Promise a '+catalog[request][0].toLowerCase()+' within 6 months · +2 votes',1,'',project)+action('vote','Delay 3 months to improve happiness',2)+'</div>',locations[state.location].city+' · Expansion hearing',true);
}
function vote(i){
 const ok=i!==2&&metrics.votes+(i===1?2:0)>=4;
 if(ok){state.permit=true;if(i===1)state.promise={k:expansionRequest(state),due:state.month+6}}
 else state.hearing=state.month+3;
 const msg=ok?'Expansion approved! '+(i===1?'Open a '+catalog[state.promise.k][0].toLowerCase()+' in six months.':'The mayor requests larger scissors.'):'No permit yet. Improve happiness before '+dateOf(state.hearing)+'.';
 headline(state,msg);closePanel();refresh();save();notice(msg);
}
function advance(){
 elapsed=0;
 const prev=state.location,construction=metrics.building,result=monthEnd(state);
 if(prev!==state.location){resetView();mini=false}
 refresh(!!construction||prev!==state.location||result==='zoning');
 if(prev!==state.location)notice('Visiting '+siteName(state)+' for '+({zoning:'a zoning update',council:'an expansion hearing',win:'a campus win'}[result])+'.');
 if(result&&result!=='report'){
  if(!layer||prev!==state.location)chooseTool(null);
  if(result==='broke'){tone(330);tone(220,.25,.04,.15)}
  else{tone(520);tone(780,.3,.03,.15)}
 }
 if(result==='zoning')zoning();
 if(result==='council')hearing();
 if(result==='win')report('Too big to cool!');
 if(result==='broke')show('The cloud is underwater',person(3)+'<p>We ran out of money. Investors will rescue us with $30M for 10 happiness points. The town calls it corporate welfare.</p>'+action('rescue','Take rescue funding','','primary')+action('restart','Restart this mode',state.mode),'Emergency meeting',true);
 dispatchMonth(result);
 if(!locked)save();
}
function guide(){
 show('Too Big to Cool',`${person(0)}<div class="choices">${action('tutorial','Replay the crash course · Practice mode','','primary')}</div><p>Grow a small cloud business in Maplewick. The library already rents your first servers. Build a hall, let it open, then sign a bigger customer.</p>
 <p><b>Follow the advisor.</b> ${goalText(state.mode)} A third server level triggers the expansion vote. Get the permit and resolve council and zoning promises. Select Goals on the map to track your progress.</p>
 <p><b>Operations & people.</b> Click a building for its condition and service log. Routine work and hiring are automatic. After three operating months you can retrofit core equipment. Use the crew button under your advisor to train staff, see faults and review other campuses.</p>
 <p><b>Inbox.</b> One new request at a time across all sites. Ignore it without penalty. A gold border means one month left. Priority jobs reserve compute before your main contract. Off-peak work uses spare capacity. News and council bulletins take effect automatically. The advisor flags promises due within two months, even at another site. Click the envelope to review effects.</p>
 <p><b>Buy land.</b> Open Sites to compare campuses or click a sale sign for a single parcel. Each city has its own zoning rules and residents’ priorities. Click Happiness for local feedback. Click a pedestrian or home with no tool selected to read a neighbour’s thoughts. Local voices also works on small screens. Money and time are shared. Open Cash or Company to see property taxes and request a tax break from council.</p>
 ${cityNote(state)}
 <p><b>Explore the town.</b> Select a building to upgrade or pause it. Tap a top number to see what affects it. Use the stacked layers to see power, water, compute, happiness or equipment condition. Lot labels show direct contributions. Power draw includes cooling. Happiness also depends on town-wide conditions. Press Esc to close the overlay.</p>
 <p>Drag to pan · Scroll to zoom · R to rotate · Space to pause or resume · Esc to cancel. You can inspect and build while paused. Press play when you’re ready.</p>
 <div class="choices">${action('cut','Look inside a server hall','','primary')+action('report','View goals')+action('more','Browse buildings')}</div>
 <small>All cities, laws and characters are fictional. Construction takes one month. Costs, jobs and resource use are illustrative.</small>`,'Field guide');
}
function save(slot='auto'){
 if(practice)return false;
 try{localStorage.setItem('tycoon.districts.v4.'+slot,JSON.stringify({version:4,company:state}));return true}catch{return false}
}
function loadSave(slot){
 try{
 // Keep older slots as backups. Never overwrite them during migration.
 const read=v=>localStorage.getItem('tycoon.districts.v'+v+'.'+slot);
 const version=read(4)!==null?4:read(3)!==null?3:2;
 const stored=JSON.parse(read(version));
 if(version>2&&stored?.version!==version)return null;
 const s=version===2?stored:stored.company;
 if(!s||!Number.isInteger(s.mode)||!modes[s.mode]||!Number.isFinite(s.cash))throw Error();
 if(!Array.isArray(s.other)||s.other.length>=locations.length)throw Error();
 if(version<4)s.crew=newCrew();
 const ids=new Set();
 for(const c of campuses(s)){
  if(!Number.isInteger(c.location)||!locations[c.location]||ids.has(c.location)||c.month!==s.month||c.mode!==s.mode)throw Error();
  ids.add(c.location);
  if(!Array.isArray(c.sites)||c.sites.length!==parcels[c.location].length||c.sites.some(t=>t.type&&!Object.hasOwn(catalog,t.type))||!deals[c.deal]||!c.news.every(v=>typeof v==='string'))throw Error();
  if(c!==s&&['cash','other','bailouts','crew'].some(key=>key in c))throw Error();
  if(version===2){
   c.desk=newDesk();
   // Existing owners whose old moratorium expired retain that right.
   if(cityFor(c).cap&&c.month>=12)c.desk.exempt=true;
  }
  if(version<4)for(const t of c.sites)if(t.type)t.care=newCare(offline(c)?0:max(0,c.month-max(c.opened,t.finish||0)));
  if(!validDesk(c))return null;
  compute(c);
 }
 if(!ids.has(0)||!validOperations(s))throw Error();

 const validate=v=>typeof v==='string'?!/[<>"'&]/.test(v):typeof v==='object'&&v?Object.values(v).every(validate):true;
 if(!campuses(s).every(c=>validate({...c,news:null,other:null})))throw Error();
 compute(s);return s;
 }catch{return null}
}
function install(s){
 hideBanner();state=s;pace=0;elapsed=0;mini=false;chooseTool(null);resetView();refresh(true);notice('Time paused · Press play when ready');
}
function settings(){
 show('Too Big to Cool','<p>'+modes[state.mode]+' · '+dateOf(state.month)+' · '+money(state.cash)+'</p><div class="choices">'+action('sites','Manage sites & zoning')+action('report','Town report & goals')+action('book','Field guide')+action('save','Save all sites')+
 ['manual','auto'].map(k=>{const s=loadSave(k);return action('load',(k==='auto'?'Resume autosave':'Load saved company')+(s?' · '+dateOf(s.month)+' · '+money(s.cash):' · Empty'),k,'',!s)}).join('')+
 action('new','New company…')+'</div><small>Local saves stay in this browser. Autosave runs each month when available.</small>','Data Center Tycoon');
}
function resetView(){angle=.74;zoom=1;focus.set(0,0,0);position()}
function refund(t){return state.mode?Math.floor(catalog[t.type][1]*t.lv*.35):0}
function escapeText(t){return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {do:a,n:k}=b.dataset,i=Number(k),t=state.sites[i];
 if(b.id==='dispatch')hideBanner();
 tone(620,.075,.019);
 if(tutorialClick(b))return;
 switch(a){
 case 'close':closePanel();break;
 case 'crew':hideBanner();crewPage();break;
 case 'asset':assetPage(i);break;
 case 'inspect':{
  const [site,lot]=k.split('-').map(Number);
  if(site!==state.location&&visit(state,site))changeMap();
  assetPage(lot);break;
 }
 case 'tune':case 'repair':case 'refit':
  if(service(state,i,a)){refresh();save();assetPage(i)}break;
 case 'programme':
  if(supportCrew(state,k)){refresh();save();crewPage()}break;
 case 'entry':hideBanner();openEntry();break;
 case 'demoLoad':setDemoLoad(i);break;
 case 'tutorial':beginTour(true);break;
 case 'sites':siteHub();break;
 case 'city':cityBrief();break;
 case 'voices':opinion(k===''?Math.floor(Math.random()*residents.length):i);break;
 case 'board':councilPage();break;
 case 'taxes':taxPage(i||25);break;
 case 'taxVote':taxDecision(i);break;
 case 'seat':inspectSeat(i);break;
 case 'offer':offer(i);break;
 case 'visit':if(visit(state,i)){changeMap();notice(siteName(state))}break;
 case 'buySite':if(acquire(state,i)){changeMap();zoning()}else siteHub();break;
 case 'parcel':if(buyLot(state,i)){chooseTool(null);refresh(true);save();if(needsZone(state,i))zoning();else notice('Land secured. Select a building.')}break;
 case 'zone':zoning();break;
 case 'petition':if(petition(state,k)){refresh();save();zoning()}break;
 case 'fold':mini=!mini;hud();break;
 case 'settings':settings();break;
 case 'book':guide();break;
 case 'cut':cut(k===''?1:i);break;
 case 'report':report();break;
 case 'metric':metric(k);break;
 case 'contracts':contracts();break;
 case 'deal':sign(i);break;
 case 'more':buildList();break;
 case 'build':chooseTool(k===tool?null:k);break;
 case 'place':construct(i);break;
 case 'cancel':chooseTool(null);break;
 case 'switch':t.off=!t.off;headline(state,catalog[t.type][0]+' on lot '+(i+1)+(t.off?' paused. The tax bill keeps running.':' back online. Someone found the right switch.'));closePanel();refresh(true);save();break;
 case 'upgrade':if(upgrade(state,i)){closePanel();refresh(true);save();notice('Upgrade complete · Level '+t.lv)}break;
 case 'remove':show('Demolish '+catalog[t.type][0]+'?','<p>Recover '+money(refund(t))+'. The land stays yours.</p>'+action('demolish','Confirm demolition',i,'danger'));break;
 case 'demolish':headline(state,catalog[t.type][0]+' demolished on lot '+(i+1)+'. The city still taxes the land.');state.cash+=refund(t);state.sites[i]={own:true};if(currentReport(state,i))state.crew.bulletin=null;closePanel();refresh(true);save();break;
 case 'vote':vote(i);break;
 case 'inbox':hideBanner();inbox();break;
 case 'letter':openLetter(k);break;
 case 'respond':case 'request':answer(k);break;
 case 'broadcast':hideBanner();broadcast();break;
 case 'renewal':hideBanner();renewalCard();break;
 case 'exempt':if(buyExemption(state)){refresh();save();cityBrief('Exemption granted. You can now expand past 5,000 m².')}break;
 case 'rescue':headline(state,'Investors deliver $30M rescue. Residents ask where to apply for their own bailout.');state.cash+=30;state.trust-=10;state.bailouts++;closePanel();refresh();save();break;
 case 'skip':closePanel();advance();break;
 case 'speed':speed(i);break;
 case 'in':dolly(1.18);break;
 case 'out':dolly(.85);break;
 case 'home':resetView();break;
 case 'rotate':angle+=pi/2;position();break;
 case 'layers':show('Map overlays','<p>Choose a view, then switch layers along the bottom. Select a highlighted lot to inspect it.</p><div class="mapOptions">'+layerButtons()+'</div>'+(layer?action('cancel','Clear overlay','','primary'):''));break;
 case 'layer':chooseTool(null,k);break;
 case 'sound':quiet=!quiet;if(!quiet){unlock();tone(880)}hud();break;
 case 'news':readPaper();break;
 case 'save':closePanel();notice(save('manual')?'Town saved in this browser.':'Browser storage is unavailable.');break;
 case 'load':{const s=loadSave(k);if(s){install(s);animateWorld(0);report()}else notice('This save is unavailable.');break}
 case 'welcome':welcome();break;
 case 'new':companySetup(state.mode,locked);break;
 case 'difficulty':companySetup(i,locked);break;
 case 'startTour':install(fresh(i));save();beginTour();break;
 case 'restart':install(fresh(i));save();break;
 }
});
addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(tourStep){if(e.key==='Escape')endTour();return}
 if(e.key==='Escape')chooseTool(null);
 if(e.code==='Space'){e.preventDefault();unlock();if(!e.repeat)speed(pace?0:1)}
 if(e.key.toLowerCase()==='r'){angle+=pi/2;position()}
 if(e.key==='+'||e.key==='=')dolly(1.15);if(e.key==='-')dolly(.87);
});
$('.logo').innerHTML=icon('logo');$('#layers').innerHTML=icon('layers');
refresh(true);
animateWorld(0);
welcome();
const clockBar=$('#clockBar');
let last=performance.now();
function tick(now){
 // Keep drawing the map for camera and build controls without advancing paused animations.
 const dt=pace?min(.5,(now-last)/1000):0;
 last=now;
 if(!document.hidden&&!modal.open){
  if(pace){elapsed+=dt*pace;if(elapsed>=16)advance()}
  clockBar.value=elapsed;
  tickPaper(dt);animateWorld(dt);
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
