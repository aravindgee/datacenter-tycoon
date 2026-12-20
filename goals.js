function goalText(mode){
 const g=targets[mode];
 return `From month ${g.months}, sell ${g.sold} compute, earn $${g.profit}M a month and reach ${g.happy}% happiness at one campus.`;
}
function welcome(){
 const auto=loadSave('auto'),manual=loadSave('manual'),s=auto||manual;
 if(!s)return companySetup(1,true);
 show('Welcome back',person(0)+'<p><b>'+modes[s.mode]+' · '+siteName(s)+'</b>'+goalText(s.mode)+
  ' Secure an expansion permit and resolve council and zoning promises.</p><div class="choices">'+
  action('load','Resume company · '+progressLabel(s,compute(s)),auto?'auto':'manual','primary')+
  (auto&&manual?action('load','Load manual save · '+modes[manual.mode]+' · '+dateOf(manual.month),'manual'):'')+
  action('tutorial','Try the crash course')+action('importCompany','Import company or restore backup','start')+action('new','New company…')+'</div>','Data Center Tycoon',true);
}
function companySetup(mode,launch=false){
 const back=launch&&(loadSave('auto')||loadSave('manual'));
 const g=targets[mode];
 const budgets=['$200M','$90M','$70M'];
 const costs=['Free builds, no job fees','Standard costs','+23% upkeep'];
 const cards=modes.map((name,i)=>`<button data-do="difficulty" data-n="${i}" aria-pressed="${mode===i}">
  <small>${['Easy','Standard','Hard'][i]}</small><span>${name}</span><small class="cardBudget">${budgets[i]} start<br>${costs[i]}</small></button>`).join('');
 const figures=[['compute',g.sold,'Compute sold'],['money','$'+g.profit+'M','Profit / month'],['happy',g.happy+'%','Happiness']];
 show('Build a data centre empire',`<div class="difficulty" role="group" aria-label="Difficulty">${cards}</div>
 <p class="modeCost"><span class="startBudget">${budgets[mode]} start · ${costs[mode]} · </span>Up to ${12/requestInterval[mode]} requests/yr · ${5-mode} months to reply</p>
 <div class="mission"><b>Your goal · ${modes[mode]}</b>
 <p>Run one site for at least <b>${g.months} months</b>. Compute is the work your servers sell. Meet all three targets together at month end.</p>
 <div>${figures.map(([symbol,n,label])=>'<div>'+icon(symbol)+'<strong>'+n+'</strong><small>'+label+'</small></div>').join('')}</div>
 <p>Secure an expansion permit and resolve all council and zoning promises. You can keep playing after you win.</p></div>
 <div class="choices">${action('startTour','Start with the crash course →',mode,launch?'primary':'')+action('restart','Start building',mode,launch?'':'primary')+(back?action('welcome','Back to saved company'):launch?action('importCompany','Import company or restore backup','start'):'')}</div>
 <small>${launch&&!back?'Check Goals on the map to see what you still need.':'Starting replaces your active company. Your manual save stays available.'}</small>`,'Choose difficulty · New company · v1.0.0',launch);
}
function progressLabel(s,a){
 const {count,total}=goalProgress(s,a);
 return s.goal?'✓ Won':count+'/'+total;
}
function goalChecklist(s,a){
 const {met,target:g,months,count,total,ready}=goalProgress(s,a);
 const remaining=(key,value)=>Math.ceil((g[key]-value)*10)/10;
 // Round down for display if ordinary rounding would show an unmet target as reached.
 const display=(key,value)=>!met[key]&&fmt(value)>=g[key]?Math.floor(value*10)/10:fmt(value);
 const row=(key,label,value,hint)=>`<div class="goalRow ${met[key]?'met':''}"><span aria-label="${met[key]?'Met':'Pending'}">${met[key]?'✓':'○'}</span><div><b>${label}</b><strong>${value}</strong>${met[key]?'':'<small>'+hint+'</small>'}</div></div>`;
 const promises=[];
 if(s.promise)promises.push('Open a '+catalog[s.promise.k][0].toLowerCase()+' by '+dateOf(s.promise.due)+'.');
 if(s.zone?.due){
  const benefit=catalog[hearings[s.location][2]][0].toLowerCase();
  promises.push('Keep '+(s.zone.baseline+1)+' '+benefit+' level(s) open for inspection in '+dateOf(s.zone.due)+'.');
 }
 const note=s.goal?'You won this campus. Current figures are shown below.':offline(s)?'Win zoning approval to start the operating clock.':ready?'Keep these results through month end to win.':'Meet all six conditions at the same month end. There’s no deadline.';
 const salesTip=a.lack.length?'Improve '+a.lack[0]+' capacity.':a.demand>=a.capacity&&a.units<=g.sold?'Add servers.':a.demand<g.sold?'Sign a larger contract.':'Improve reliability.';
 const permitTip=pauseLeft(s)?'Open Sites → City rules to get a permanent floor area exemption.':lotsOf(s)<3?'Build or upgrade to three server levels to trigger a vote.':'You need 4 votes. Council support is '+a.votes+' of 7.';
 return `<div class="goalsList"><div class="goalHead"><b>${modes[s.mode]}</b><strong>${s.goal?'✓ Won':count+' of '+total+' met'}</strong></div>
 <p>${note}</p>
 ${row('months','Months open',months+' / '+g.months,offline(s)?'Equipment is idle.':(g.months-months)+' more operating months.')}
 ${row('sold','Compute sold',display('sold',a.sold)+' / '+g.sold,remaining('sold',a.sold)+' more units. '+salesTip)}
 ${row('profit','Monthly profit',money(display('profit',a.profit))+' / $'+g.profit+'M',money(remaining('profit',a.profit))+' more profit at this site. Check costs and contracts.')}
 ${row('happy','Happiness',a.happy+'% / '+g.happy+'%',(g.happy-a.happy)+' more points. Try a park near homes.')}
 ${row('permit','Expansion permit',s.permit?'Granted':'Pending',permitTip)}
 ${row('promises','Promises',met.promises?'Clear':promises.length+' open',promises.join(' '))}
 </div>`;
}
