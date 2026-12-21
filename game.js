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
 if(a.sold<g.sold)return [0,'Reduce downtime','Improve reliability so we can sell more compute. A UPS bank uses backup batteries to cover brief power cuts.','Build UPS bank','build','battery'];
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
 show('Who gets the cloud?',`${tourStep?'':jobSummary(state)+'<p>Customers pay for work delivered. Fall below the promised minimum and you pay a fee. Compare monthly profit after costs.</p>'}<div class="choices">${deals.map(([name,d,price,pledge,line],i)=>{
 const a=compute({...state,deal:i});
 return action('deal',`<b>${name} · ${i===state.deal?'Signed':'Sign now'}</b><span>${line} Buys up to ${d}. Base rate $${+(price*(locations[state.location].rate||1)).toFixed(3)}M per unit.</span><span>Can deliver ${fmt(a.regular)} · Minimum ${pledge}</span><strong class="${a.penalty?'bad':''}">${money(a.profit)}/mo profit ${a.penalty?'including '+money(a.penalty)+' penalty':''}</strong>`,i,'item',i===state.deal);
 }).join('')}</div>`,'Sales · '+fmt(metrics.capacity*metrics.reliability/100)+' compute before temporary jobs');
}
function rows(items){return items.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}
// Describe where work is lost before a player spends money on another hall.
function salesExplanation(a){
 if(offline(state))return 'This site needs zoning approval before it can serve customers.';
 if(!a.units)return 'Open a server hall to give customers computers to rent.';
 const why={power:'the electricity supply',water:'water for cooling',cooling:'heat removal',fibre:'the internet connection'};
 const possible=a.capacity*a.reliability/100;
 const limit=a.lack.length?'Check '+a.lack.map(k=>why[k]).join(' and ')+'. You can run '+fmt(a.capacity)+' of '+fmt(a.units)+' units. ':'';
 const buyer=a.sold+.05<possible?' You have spare capacity. Compare customers before buying more servers.':'';
 return limit+'At '+fmt(a.reliability)+'% reliability, up to '+fmt(possible)+' units can reach customers.'+buyer;
}
function metric(k){
 const a=metrics;
 const [title,desc,fields]={
 money:['Where did the money go?', 'Cash is what you have now. Profit is what’s left each month after expenses. Building is a one-time expense. Upkeep and property tax continue even on Easy, where construction is free. M means million and k means thousand.',[
  ['Sales including temporary work',money(a.revenue)],['Of that, temporary work',money(a.extraSales)],['Power & water',money(a.bill)],['Building upkeep',money(a.upkeep)],['Property tax'+(a.tax.discount?' · −'+a.tax.discount+'%':''),taxMoney(a.tax.due)],['Penalties',money(a.penalty)],['This site’s profit',money(a.profit)],['Company profit',money(companyProfit(state))],...(state.transition?[['Temporary update credit',money(updateCredit(state))]]:[])]],
 power:['Why does the cloud need power?', 'A megawatt (MW) measures how fast electricity is used. Running at 1 MW for an hour uses 1,000 kilowatt-hours, the unit on a home electricity bill. Fans and pumps need power too.',[
  ['Grid connection',fmt(a.grid)+' MW'],['Solar + gas',fmt(a.power-a.grid)+' MW'],['Servers using',fmt(a.load)+' MW'],['Cooling and other equipment',fmt(a.draw-a.load)+' MW'],['Total in use',fmt(a.draw)+' MW'],['Needed at full speed',fmt(a.it*(1+a.overhead))+' MW']]],
 water:['Why does the cloud need water?', 'Warm servers need cooling. Some systems let water evaporate to carry heat away. Dry coolers save water here but use more electricity. Each kL on the map is 1,000 litres.',[
  ['Water used each day',Math.round(a.used*1000).toLocaleString('en-CA')+' L'],['Daily supply',Math.round(a.supply*1000).toLocaleString('en-CA')+' L'],['Heat at full speed',fmt(a.it)+' MW'],['Heat we can remove',fmt(a.cool)+' MW'],['Of that, dry cooling',fmt(a.dry)+' MW']]],
 compute:['How much can you sell?', 'Compute is our game unit for computer work, like preparing video for streaming. '+salesExplanation(a),[
  ['Server capacity',fmt(a.units)],['Internet connection limit',fmt(a.link)],['Can run',fmt(a.capacity)],['Reliability',fmt(a.reliability)+'%'],[a.client+' buys up to',a.demand],['Delivered to main customer',fmt(a.regular)],['Temporary job',fmt(a.task)],['Total sold',fmt(a.sold)]]],
 happy:['Who benefits from this site?', 'Jobs and parks can win support. Fan noise near homes and heavy water use can cost it. The score is a game estimate. Click a home to hear one resident’s view. '+cityFor(state).priority,[
  ['Public support',a.happy+'%'],['Local preferences',signed(a.reaction)],['Ongoing jobs',a.jobs],['Trust from decisions',signed(state.trust)],['Expansion votes',a.votes+' / 7'],['Expansion permit',state.permit?'Granted':'Pending']]]
 }[k];
 const links={money:action('taxes','Property tax & tax breaks',25,'primary'),happy:action('voices','Hear a local opinion','','primary')};
 show(title,'<p>'+desc+'</p>'+rows(fields)+'<div class="choices">'+(links[k]||action('example','Try a change without spending money','','primary'))+
 action('crew','Operations & people')+action('board','Meet the council')+action('sites','Manage sites')+action('report','Town report')+action('cut','Explore a server hall')+action('contracts','Compare contracts')+'</div>','Operations · '+dateOf(state.month));
}
const parts=[
 ['Power','When you press Play on a movie, computers somewhere need electricity. A substation changes the voltage from the grid. Backup batteries can bridge a brief power cut.'],
 ['Servers','A rack is a cabinet full of computers called servers. When you press Play, a server finds the video and sends it to you in small pieces. Even a server waiting for the next viewer uses power.'],
 ['Cooling','Like a warm laptop, busy servers give off heat. Fans carry it away from the racks. Outside, a cooling system can release that heat into the air or send it to a nearby building.'],
 ['Fibre','Your request travels to the server. Video travels back. Fibre cables carry data as pulses of light. A busy link can leave your movie buffering even when the servers have room.']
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
 <path d="M345 106Q313 177 222 184M211 176 222 184 214 193" stroke="${c(2)}" fill="none" stroke-width="5"/>`,470,230)}</div><div class="tabs">${parts.map(([label],n)=>action('cut',label,n,i===n?'primary':'')).join('')}</div><p>${parts[i][1]}</p><div class="choices">${action('example','See what a new customer changes')+action('book','Field guide')}</div>`,'Field guide · Select a system');
}
function report(title='Campus goals'){
 const s=state;
 const chart=s.stats.length>1?svg(s.stats.map(({profit:p},i)=>`<rect x="${i*32+5}" width="25" y="${p>0?50-min(48,p*3):50}" height="${max(1,min(48,Math.abs(p)*3))}" fill="${p>=0?'#158b70':'#ce5540'}"/>`).join('')+'<path d="M0 50H384" stroke="#557581"/>',384,100):'';
 show(title,goalChecklist(s,metrics)+
 (s.transition?'<p class="note">Update credit · '+money(updateCredit(s))+' this month. This temporary payment eases changes in operating costs. It falls each month and ends in '+dateOf(s.transition.end)+'.</p>':'')+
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
function example(i=0){
 const before=exampleSite(i),after=exampleSite(i+1);
 const lessons=[
  ['Add a hall','Will more servers earn more?', 'The library buys up to 12 units. A second hall doubles capacity, but most of the extra servers sit idle. You still pay for electricity, upkeep and tax.'],
  ['Stream video','What happens when you press Play?', 'Maple Streaming can sell to more viewers. It rents the same two halls the library used. Busier servers earn more money and give off more heat, so cooling uses more water.'],
  ['Cool with air','Can we save water?', 'Adding a dry cooler lets fans handle all the heat on this mild day. They use more power and make noise near homes. On a hot day the water system may need to help again.']
 ];
 const [,question,answer]=lessons[i];
 const line=(label,format)=>`<tr><th scope="row">${label}</th><td>${format(before)}</td><td>${format(after)}</td></tr>`;
 const price=i===1?0:catalog[i===0?'hall':'dry'][1];
 show(question,`<div class="tabs compareTabs">${lessons.map(([name],n)=>action('example',name,n,n===i?'primary':'')).join('')}</div>
 <p>${answer}</p>
 <table class="compare"><thead><tr><th>Same month</th><th>Before</th><th>After</th></tr></thead><tbody>
 ${line('Compute sold',a=>fmt(a.sold))}${line('Power (MW)',a=>fmt(a.draw))}
 ${line('Litres/day on site',a=>Math.round(a.used*1000).toLocaleString('en-CA'))}
 ${line('Ongoing jobs',a=>a.jobs)}${line('Public support',a=>a.happy+'%')}
 ${line('Profit/month',a=>'$'+a.profit.toFixed(2)+'M')}</tbody></table>
 <p>${price?'Building costs $'+price+'M once, separate from monthly profit.':'Switching customers costs nothing in this game.'}</p>
 <small>Standard mode · Maplewick in March. These are game estimates. Your company and saves stay untouched.</small>
 <div class="choices">${action('book','Back to field guide')+action('close','Back to town','','primary')}</div>`,'Try a change · Example only');
}
function guide(){
 show('Too Big to Cool',`${person(0)}<p>When you stream a movie, a computer somewhere sends it to your screen. A data centre can house thousands of these computers. In this game you rent out their work, measured in units called compute.</p>
 <div class="choices">${action('tutorial','Replay the crash course · Practice mode','','primary')+action('cut','Look inside a server hall')+action('example','Try a change without spending money')}</div>
 <details open><summary>What should I do first?</summary><p>The library already rents your servers. Build a second hall, wait one month, then compare customers in Contracts. Tap any number along the top to see what affects it.</p>
 <p>${goalText(state.mode)} Three server levels trigger an expansion vote. Two halls with one upgraded to level two also count. Select Goals to check progress and promises.</p></details>
 <details><summary>How does a site get built?</summary><p>First, check whether the city allows a data centre on that land. That’s zoning. Ask the electricity and water providers what they can supply and arrange a fibre internet connection.</p>
 <p>Next, build the hall, wire in power and backup batteries, and install cooling and racks of servers. Before serving customers, teams test what happens when equipment fails. Here, your starter site has those connections and the crew handles testing.</p></details>
 <details><summary>What keeps customers online?</summary><p>When a part fails, a spare can keep work moving. Click a building to see its condition and service history. Crews handle upkeep and repairs automatically. After three operating months you can retrofit equipment by improving it in place.</p>
 <p>Open Operations & people below the advisor to train staff. Use the Condition overlay to find equipment under repair.</p></details>
 <details><summary>Should I accept another job?</summary><p>Compare the forecast with the amount you promised your main customer. Priority jobs go first. Off-peak jobs use spare capacity and pay less. Unanswered offers expire without a penalty.</p>
 <p>The envelope covers every site. A gold border means one month left. News takes effect automatically. Review active effects in the inbox.</p></details>
 <details><summary>What does the town get?</summary><p>Construction brings temporary work. The job counter shows ongoing roles. Property tax can pay for services. A tax break saves you money and leaves the city less to spend.</p>
 <p>Fans can disturb sleep and cooling can compete with other water users. Click a home or pedestrian, or open Local voices. Even neighbours on the same street can disagree.</p>
 <p>Before a vote, ask how many jobs stay after construction, who pays for new power lines and how much water the site needs in summer. Click councillors’ faces to hear their priorities.</p>
 <p>Open Sites to compare land and councils. Money and time are shared. The advisor flags promises due within two months across all sites.</p>${cityNote(state)}</details>
 <details><summary>What does the game simplify?</summary><p>One month stands in for construction and testing. Real projects can take years. Here, a single reliability percentage reduces sales. Actual outages vary in length and who they affect.</p>
 <p>The water meter counts water used on site. Electricity generation and chip manufacturing can use water elsewhere. The profit figure leaves out costs such as financing. Prices, city rules, votes and jobs are fictional.</p></details>
 <details><summary>Map and controls</summary><p>Drag to pan · Scroll to zoom · R to rotate · Space to pause or resume · Esc to cancel. You can build while paused. Select the stacked layers for power, water, compute, happiness or equipment condition.</p></details>
 <div class="choices">${action('report','View goals')+action('more','Browse buildings')}</div>`,'Field guide');
}
let playingCompany=false;
function warnBeforeLeaving(e){e.preventDefault();e.returnValue=true}
onSaveIssue=reason=>{
 const warning=$('#saveWarning'),hint=$('#saveHint');
 const label=reason==='changed'?'Autosave changed in another tab':'Autosave failed';
 warning.textContent=label+' · Save options →';
 hint.textContent=label+'. Keep this tab open and export your progress.';
 warning.hidden=hint.hidden=!reason;
 $('footer').hidden=!!reason;
 if(reason)addEventListener('beforeunload',warnBeforeLeaving);
 else removeEventListener('beforeunload',warnBeforeLeaving);
};
addEventListener('storage',e=>{
 if(playingCompany&&(e.key===null||e.key.startsWith('tycoon.districts.')&&e.key.endsWith('.auto')))checkAutosave();
});
function saveHelp(){
 const changed=saveIssue==='changed';
 const current=loadSave('auto');
 show('Protect your progress',
  '<p>'+(changed?'This tab won’t overwrite the changed autosave.':'Your browser may be out of space or blocking storage. Free up space or allow site storage, then retry.')+
  ' Export this company to keep a copy of your progress before closing or loading another save.</p>'+
  '<div class="choices">'+action('exportCompany','Export this company','','primary')+
  (changed?'':action('retrySave','Retry autosave'))+
  (current?action('load','Discard this tab’s changes and load autosave · '+companySummary(current),'auto'):'')+
  action('close','Keep playing in this tab')+'</div>','Save options');
}
function install(s){
 playingCompany=true;
 hideBanner();state=s;pace=0;elapsed=0;mini=false;chooseTool(null);resetView();refresh(true);notice('Time paused · Press play when ready');
}
function settings(){
 show('Too Big to Cool','<p>'+modes[state.mode]+' · '+dateOf(state.month)+' · '+money(state.cash)+'</p><div class="choices">'+(saveIssue?action('saveHelp','Review autosave problem','','primary'):'')+action('sites','Manage sites & zoning')+action('report','Town report & goals')+action('book','Field guide')+action('save','Save all sites')+
 '<div class="grid">'+action('exportCompany','Export company')+action('importCompany','Import company')+'</div>'+
 ['manual','auto'].map(k=>{const s=loadSave(k);return action('load',(k==='auto'?'Resume autosave':'Load saved company')+(s?' · '+dateOf(s.month)+' · '+money(s.cash):' · Empty'),k,'',!s)}).join('')+
 action('new','New company…')+'</div><small>Export a file to move all sites to another device. Import also lets you restore a backup.</small>','Data Center Tycoon');
}
function resetView(){angle=.74;zoom=1;focus.set(0,0,0);position()}
function refund(t){return state.mode?Math.floor(catalog[t.type][1]*t.lv*.35):0}
function escapeText(t){return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {do:a,n:k}=b.dataset,i=Number(k),t=state.sites[i];
 if(b.id==='dispatch')hideBanner();
 tone(620,.075,.019);
 if(a==='saveHelp'&&tourStep)endTour();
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
 case 'visit':if(visit(state,i))changeMap(siteName(state));break;
 case 'buySite':
  if(acquire(state,i))changeMap('Land acquired · '+siteName(state));
  else siteHub();
  break;
 case 'parcel':
  if(buyLot(state,i))changeMap('Lot '+(i+1)+' acquired · '+(needsZone(state,i)?'Zoning required':'Ready to build'),i);
  break;
 case 'zone':zoning();break;
 case 'petition':if(petition(state,k)){refresh();save();zoning()}break;
 case 'fold':mini=!mini;hud();break;
 case 'settings':settings();break;
 case 'book':guide();break;
 case 'example':example(i);break;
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
 case 'exportCompany':exportCompany();break;
 case 'importCompany':transferPage(k==='start');break;
 case 'pickFile':$('#companyFile').click();break;
 case 'previewBackup':previewCompany(transfer.backups[i].company,true);break;
 case 'cancelTransfer':transferPage(transfer.start);break;
 case 'transferBack':if(transfer.start)welcome();else settings();transfer=null;break;
 case 'confirmTransfer':confirmTransfer();break;
 case 'saveHelp':saveHelp();break;
 case 'retrySave':
  closePanel();
  notice(await save()?'Autosave restored.':'Still unsaved. Export this company to keep your progress.');
  break;
 case 'save':
  closePanel();
  notice(await save('manual')?'Manual checkpoint saved.':manualIssue==='changed'?'Checkpoint changed in another tab. Export this company or load the latest checkpoint.':'Manual save failed. Export this company to keep your progress.');
  break;
 case 'load':{const s=loadSave(k,true);if(s){install(s);animateWorld(0);report()}else notice('This save is unavailable.');break}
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
