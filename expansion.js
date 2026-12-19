const siteName=s=>locations[s.location].name+' · '+locations[s.location].city;
const signedCash=n=>(n>=0?'+':'')+money(n);
function cityLaw(s){
 const c=cityFor(s),left=pauseLeft(s);
 if(!c.cap)return c.rule;
 if(!left)return 'Permanent exemption granted. The normal expansion permit still applies.';
 return '5,000 m² cap. Council renews it every year. Next vote in '+dateOf(s.month+left)+'. A permanent exemption costs '+(s.mode===0?'nothing':'$12M')+' after zoning.';
}
function cityNote(s){
 const c=cityFor(s),area=builtArea(s).toLocaleString('en-CA');
 const sizes=pauseLeft(s)?'<span>'+area+' m² allocated. Each hall level adds 2,000 m² and each AI level adds 3,000 m².</span>':'';
 return '<div class="municipal"><b>'+locations[s.location].city+' · '+c.votes+' of 7 votes for zoning</b>'+cityLaw(s)+sizes+'<span>'+c.priority+'</span><span>Annual property tax · '+c.taxRate+'%</span></div>';
}
function cityBrief(message=''){
 const s=state,a=metrics;
 show('City rules', (message?'<p class="note">'+message+'</p>':'')+cityNote(s)+
 rows([['Starting public support',cityFor(s).mood+'%'],['Local preferences',signed(a.reaction)],['Happiness now',a.happy+'%']])+
 '<div class="choices">'+(pauseLeft(s)&&!offline(s)?action('exempt','Permanent exemption · '+fee(exemptionCost),'','',!!s.mode&&s.cash<exemptionCost):'')+
 (cityFor(s).cap&&s.month>=12?action('renewal','Review latest vote'):'')+action('sites','Compare sites')+action('close','Back to the map','','primary')+'</div>',siteName(s));
}
function zoneStatus(s){
 if(!s.zone)return 'Core zoned';
 if(s.zone.approved)return s.zone.due?'Promise due '+dateOf(s.zone.due):'Zoned';
 return (s.location?'':'Outer lots · ')+(s.zone.vote?'Vote '+dateOf(s.zone.vote):'Rezoning needed');
}
function siteHub(){
 const s=state,profit=companyProfit(s);
 const owned=campuses(s).sort((a,b)=>a.location-b.location).map(c=>{
  const a=compute(c),active=s===c;
  const progress=goalProgress(c,a);
  const line=offline(c)?'Equipment idle':signedCash(a.profit)+'/mo · '+fmt(a.sold)+' sold · '+a.happy+'% happy';
  return action('visit',`<b>${siteName(c)} ${active?'· Here':'→'}</b><span>${line}</span><strong>${zoneStatus(c)} · ${c.goal?'Goal won':'Goals '+progress.count+'/'+progress.total}</strong>${pauseLeft(c)?'<span>'+cityLaw(c)+'</span>':''}`,c.location,'item',active);
 }).join('');
 const sale=locations.map((d,id)=>campuses(s).some(c=>c.location===id)?'':action('offer',
 `<b>${d.name} · ${d.city} · ${fee(d.price)}</b><span>${d.pitch}</span><span>${cityLaw({location:id,month:s.month,mode:s.mode})}</span><strong>${cities[d.city].mood}% support · ${hearings[id][1]} of ${cities[d.city].votes} votes secured · Review →</strong>`,id,'item')).join('');
 show('Your sites',`<p>${money(s.cash)} cash · ${signedCash(profit)}/month across all sites. Every campus keeps running while you’re away.</p>
 <div class="choices">${owned}${action('city','City rules · '+locations[s.location].city)+action('board','Meet the council')+action('taxes','Property tax & tax breaks',25)}${s.zone?action('zone','Zoning · '+zoneStatus(s),'','primary'):''}</div>
 ${sale?'<h4>Land for sale</h4><div class="choices">'+sale+'</div>':''}
 <small>For a smaller expansion, select a lot with a sale sign on the map. Prices and voting rules are fictional.</small>`,'Company · '+campuses(s).length+' of '+locations.length+' sites');
}
function offer(id){
 const d=locations[id],[personId,support,benefit]=hearings[id];
 const price=state.mode?d.price:0,short=price>state.cash;
 const preview=fresh(state.mode,id,state.month);preview.zone.approved=true;
 const a=compute(preview);
 show(d.name+' · '+d.city,`<p>${d.pitch}</p>
 <p><b>Included on ${parcels[id].filter(p=>p.own).length} of ${parcels[id].length} lots</b>${d.kit.map(([,k])=>catalog[k][0]).join(' · ')}</p>
 ${rows([['Price',fee(d.price)],['Cash after purchase',money(state.cash-price)],['Once zoned',signedCash(a.profit)+'/mo before new builds']])}
 ${cityNote(preview)}
 <p>Buying land gives you ownership. Zoning gives you permission to run a data centre here. Equipment stays idle until council agrees. You start with ${support} ${support===1?'vote':'votes'}. ${people[personId][0]} wants a ${catalog[benefit][0].toLowerCase()}.</p>
 <div class="choices">${action('buySite',short?'Need '+money(price-state.cash)+' more':'Buy land · '+fee(d.price),id,'primary',short)+action('sites','Back to sites')}</div>`,'Land office · '+money(state.cash));
}
function changeMap(message='',lot=null){
 hideBanner();chooseTool(null);mini=false;
 if(lot===null)resetView();
 else{
  const [x,z]=lotPos(lot);
  focus.set(x,0,z);position();
 }
 refresh(true);
 // Draw this site even when a follow-up dialog would suspend the next frame.
 animateWorld(0);
 if(!save())notice('Browser storage unavailable. Keep this tab open.');
 else if(message)notice(message);
}
function lotSale(i){
 show('Buy lot '+(i+1)+'?',`<p>Secure this parcel for ${fee(4)}. You have ${money(state.cash)}.</p>
 <p class="note">${needsZone(state,i)?'The annex lots need their own zoning vote. One approval covers the entire annex. You still buy each parcel separately.':'Zoning is already in place. Construction is a separate purchase.'}</p>
 ${action('parcel','Buy land · '+fee(4),i,'primary',!!state.mode&&state.cash<4)}`,siteName(state));
}
function zoning(){
 const s=state,z=s.zone;if(!z)return siteHub();
 const [speaker,,k,line]=hearings[s.location],benefit=catalog[k][0],votes=zoneVotes(s);
 const title=locations[s.location].city+' · '+(s.location?locations[s.location].name:'Annex');
 const result=z.outcome?'<p class="note">'+escapeText(z.outcome)+'</p>':'';
 if(z.approved){
  const due=z.due?`<p>Build or upgrade a ${benefit.toLowerCase()} by ${dateOf(z.due)}. Keep ${z.baseline+1} level(s) open for the inspection. Gain 6 happiness for keeping your word or lose 14 for breaking it.</p>`:'';
  show('Zoning approved',result+due+cityNote(s)+`<p>${s.location?'Equipment can now run. Select Contracts to find buyers.':'You may build on purchased annex lots.'} A separate vote on expansion starts at three server levels.</p>
  <div class="choices">${action('close','Back to the map','','primary')}${z.due?action('build','Build '+benefit+' · '+fee(catalog[k][1]),k):''}</div>`,title);
  return;
 }
 const upcoming=z.meeting>s.month,c=cityFor(s),wait=meetingNeeded(s);
 const voteRow='<b>'+votes+' of 7 in favour · Need '+c.votes+'</b>'+roll(s,true,votes);
 const option=(key,head,detail)=>action('petition','<b>'+head+'</b><span>'+detail+'</span>',key,'item',!!z[key]||!!z.vote);
 show(z.refused?'Revise your application':'Win zoning approval',result+person(speaker)+`<blockquote>“${line}”</blockquote>${voteRow}
 <small>${cityLaw(s)} Happiness of 70% earns a vote. Below 50% costs one. Current mood is ${metrics.happy}%.</small>
 <div class="choices">${z.vote?'<p>Vote scheduled for '+dateOf(z.vote)+'. All sites advance together.</p>':
 option('meeting',z.meeting?(upcoming?'Public meeting booked':'Residents heard'):'Hold a public meeting',z.meeting?'The public record is open.':'One month · '+(c.meetingVotes?'+2 votes':'+1 vote')+' and +5 happiness')+
 option('pledge',(z.pledge?'Promised · ':'Promise a new ')+benefit,'+2 votes · Build or upgrade within 6 months · '+fee(catalog[k][1])+' to build')+
 option('lobby',z.lobby?'Private talks disclosed':'Lobby behind closed doors','+1 vote now · −8 happiness')+
 action('petition',wait?'Public meeting required first':z.refused?'File appeal · Vote next month':'File application · Vote next month','vote','primary',wait)}
 ${z.vote||upcoming?action('skip','Advance one month','','primary'):''}${action('close','Back to map')}</div>`,title+' · Land owned');
}
function zoneAdvice(){
 const s=state,z=s.zone;
 if(!z)return null;
 if(!z.approved)return [6,z.vote?'Vote scheduled':'Land is yours',z.vote?'Decision due '+dateOf(z.vote)+'. Your other sites keep running.':(s.location?'This site is idle. ':'Your annex lots are on hold. ')+'Win '+cityFor(s).votes+' of 7 zoning votes to build.',z.vote?'Next month':'Review zoning',z.vote?'skip':'zone'];
 const k=hearings[s.location][2];
 if(z.due&&!agreementMet(s,s.month+1))return [6,'Keep your word','Build or upgrade a '+catalog[k][0].toLowerCase()+' by '+dateOf(z.due)+' to honour the zoning deal.','Build '+catalog[k][0],'build',k];
 return null;
}

const taxMoney=n=>'$'+fmt(n*1000).toLocaleString('en-CA')+'k';
const taxJokes={
 Maplewick:'I’ve seen your jobs forecast. Is the person who cuts the ribbon really a permanent position?',
 Reedhaven:'The river gives you water. Now you want the town to chip in for the straw?',
 Frostpine:'Every winter we debate whether to plough the roads or subsidize the cloud. Only one of them gets the school bus here.',
 Glassport:'You want a waterfront discount? Our last affordable unit was a shipping container.'
};
function taxPage(percent=25){
 const s=state,t=metrics.tax,city=locations[s.location].city;
 let body=rows([['Taxable property value',money(t.value)],['Annual city rate',t.rate+'%'],['Monthly property tax',taxMoney(t.due)]]);
 if(offline(s))body+='<p>The city starts billing once zoning passes. You can request a break then.</p>';
 else if(t.discount)body+=`<div class="municipal"><b>${t.discount}% tax break until ${dateOf(s.taxUntil)}</b>
  Your bill is ${taxMoney(t.full-t.due)} lower this month. The city collects that much less for local services.</div>`;
 else if(s.taxRetry>s.month)body+='<p>Last request denied. You can return to council in '+dateOf(s.taxRetry)+'.</p>';
 else{
  const {votes,saving,cost}=taxProposal(s,percent);
  body+=`<div class="municipal"><b>${council(s)[0].name} · Mayor</b>“${taxJokes[city]}”</div>
   <div class="grid taxOptions">${[25,50].map(p=>action('taxes',p+'% break',p,p===percent?'primary':'item')).join('')}</div>
   <p>Save <b class="taxSaving">${taxMoney(saving)}/month</b> at today’s value for 12 months. That leaves the city ${taxMoney(saving*12)} less for services over the year. Approval costs ${cost} happiness.</p>
   ${roll(s,false,votes)}
   <div class="choices">${action('taxVote','Call vote · '+votes+' of 7 in favour · Need 4',percent,'primary')}</div>
   <small>Happiness, 12 or more jobs and a trade school help. Unpopular local impacts hurt. The smaller request gets one extra vote. A rejection means a three-month wait.</small>`;
 }
 show('Property tax',body+'<details><summary>How the city calculates tax</summary><p>Each owned lot counts for $4M. Completed buildings add their full build price per level, even when paused. The city multiplies the total by its annual rate and bills one twelfth each month. Rates and valuations are fictional.</p></details><div class="choices">'+
 action('metric','Monthly budget','money')+action('close','Back to town')+'</div>',siteName(s));
}
function taxDecision(percent){
 const {votes,cost}=taxProposal(state,percent),ballot=roll(state,false,votes);
 if(!voteOnTax(state,percent))return taxPage();
 refresh();save();
 const result=votes>=4?'Your new monthly bill is '+taxMoney(metrics.tax.due)+' at the current valuation. The break ends in '+dateOf(state.taxUntil)+'. −'+cost+' happiness.':
  'Your bill stays at '+taxMoney(metrics.tax.due)+' per month. Try again in '+dateOf(state.taxRetry)+'.';
 show(votes>=4?'Tax break approved':'Tax break denied',person(1)+'<blockquote>“'+(votes>=4?'We’ve voted to give you a break. Please tell the library their new wing is now a shelf.':'We ran the numbers. Have you considered selling more cloud?')+'”</blockquote>'+
 ballot+'<p>'+votes+' of 7 voted for a '+percent+'% break. '+result+'</p><div class="choices">'+action('metric','Check monthly budget','money')+action('close','Back to town','','primary')+'</div>',siteName(state));
}
