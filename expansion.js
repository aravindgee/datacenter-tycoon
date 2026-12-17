const siteName=s=>locations[s.location].name+' · '+locations[s.location].city;
const signedCash=n=>(n>=0?'+':'')+money(n);
function zoneStatus(s){
 if(!s.zone)return 'Core zoned';
 if(s.zone.approved)return s.zone.due?'Promise due '+dateOf(s.zone.due):'Zoned';
 return (s.location?'':'Outer lots · ')+(s.zone.vote?'Vote '+dateOf(s.zone.vote):'Rezoning needed');
}
function siteHub(){
 const s=state,profit=companyProfit(s);
 const owned=campuses(s).sort((a,b)=>a.location-b.location).map(c=>{
  const a=compute(c),active=s===c;
  const line=offline(c)?'Equipment idle':signedCash(a.profit)+'/mo · '+fmt(a.sold)+' sold · '+a.happy+'% happy';
  return action('visit',`<b>${siteName(c)} ${active?'· Here':'→'}</b><span>${line}</span><strong>${zoneStatus(c)}</strong>`,c.location,'item',active);
 }).join('');
 const sale=locations.map((d,id)=>campuses(s).some(c=>c.location===id)?'':action('offer',
 `<b>${d.name} · ${d.city} · ${fee(d.price)}</b><span>${d.pitch}</span><strong>${hearings[id][1]} of 7 votes to start · Review land →</strong>`,id,'item')).join('');
 const intro=tourStep?`<div class="lesson"><b>6 / 6 · You’re ready!</b>Sites share money and time. Each has its own customers and council. Buying land opens a zoning case. You can look around for free.</div>${action('endTour',practice?'Return to my company':'Finish crash course','','primary')}`:'';
 show('Your sites',intro+`<p>${money(s.cash)} cash · ${signedCash(profit)}/month across all sites. Every campus keeps running while you’re away.</p>
 <div class="choices">${owned}${s.zone?action('zone','Zoning · '+zoneStatus(s),'','primary'):''}</div>
 ${sale?'<h4>Land for sale</h4><div class="choices">'+sale+'</div>':''}
 <small>For a smaller expansion, select a lot with a sale sign on the map. Prices and voting rules are fictional.</small>`,'Company · '+campuses(s).length+' of '+locations.length+' sites');
}
function offer(id){
 const d=locations[id],[personId,support,benefit]=hearings[id];
 const price=state.mode?d.price:0,short=price>state.cash;
 const preview=fresh(state.mode,id,state.month);preview.zone.approved=true;
 const a=compute(preview);
 show(d.name+' · '+d.city,`<p>${d.pitch}</p>
 <p><b>Included on 16 lots</b>${d.kit.map(([,k])=>catalog[k][0]).join(' · ')}</p>
 ${rows([['Price',fee(d.price)],['Cash after purchase',money(state.cash-price)],['Once zoned',signedCash(a.profit)+'/mo before new builds']])}
 <p class="note">Land ownership gives you a hearing. Equipment stays idle until 4 of 7 councillors approve. You start with ${support} votes. ${people[personId][0]} wants a ${catalog[benefit][0].toLowerCase()}.</p>
 <div class="choices">${action('buySite',short?'Need '+money(price-state.cash)+' more':'Buy land · '+fee(d.price),id,'primary',short)+action('sites','Back to sites')}</div>`,'Land office · '+money(state.cash));
}
function changeMap(){
 chooseTool(null);mini=false;resetView();refresh(true);
 if(!save())notice('Browser storage unavailable. Keep this tab open.');
}
function lotSale(i){
 show('Buy lot '+(i+1)+'?',`<p>Secure this parcel for ${fee(4)}. You have ${money(state.cash)}.</p>
 <p class="note">${needsZone(state,i)?'The outer lots need their own zoning vote. One approval covers the entire outer ring. You still buy each parcel separately.':'Zoning is already in place. Construction is a separate purchase.'}</p>
 ${action('parcel','Buy land · '+fee(4),i,'primary',!!state.mode&&state.cash<4)}`,siteName(state));
}
function zoning(){
 const s=state,z=s.zone;if(!z)return siteHub();
 const [speaker,,k,line]=hearings[s.location],benefit=catalog[k][0],votes=zoneVotes(s);
 const title=s.location?locations[s.location].name:'Town Centre · Outer lots';
 const result=z.outcome?'<p class="note">'+escapeText(z.outcome)+'</p>':'';
 if(z.approved){
  const due=z.due?`<p>Build or upgrade a ${benefit.toLowerCase()} by ${dateOf(z.due)}. Keep ${z.baseline+1} level(s) open for the inspection. Gain 6 happiness for keeping your word or lose 14 for breaking it.</p>`:'';
  show('Zoning approved',result+due+`<p>${s.location?'Equipment can now run. Select Contracts to find buyers.':'You may build on purchased outer lots.'} Expansion beyond three halls still needs a separate permit.</p>
  <div class="choices">${action('close','Back to the map','','primary')}${z.due?action('build','Build '+benefit+' · '+fee(catalog[k][1]),k):''}</div>`,title);
  return;
 }
 const upcoming=z.meeting>s.month;
 const voteRow=`<div class="support">${Array.from({length:7},(_,i)=>'<i class="'+(i<votes?'yes':'')+'"></i>').join('')}<b>${votes}/7 · Need 4</b></div>`;
 const option=(key,head,detail)=>action('petition','<b>'+head+'</b><span>'+detail+'</span>',key,'item',!!z[key]||!!z.vote);
 show(z.refused?'Revise your application':'Win zoning approval',result+person(speaker)+`<blockquote>“${line}”</blockquote>${voteRow}
 <small>Happiness of 70% earns a vote. Below 50% costs one. Current mood is ${metrics.happy}%.</small>
 <div class="choices">${z.vote?'<p>Vote scheduled for '+dateOf(z.vote)+'. All sites advance together.</p>':
 option('meeting',z.meeting?(upcoming?'Public meeting booked':'Residents heard'):'Hold a public meeting',z.meeting?'The public record is open.':'One month · +1 vote and +5 happiness')+
 option('pledge',(z.pledge?'Promised · ':'Promise a new ')+benefit,'+2 votes · Build or upgrade within 6 months · '+fee(catalog[k][1])+' to build')+
 option('lobby',z.lobby?'Private talks disclosed':'Lobby behind closed doors','+1 vote now · −8 happiness')+
 action('petition',z.refused?'File appeal · Vote next month':'File application · Vote next month','vote','primary')}
 ${z.vote||upcoming?action('skip','Advance one month','','primary'):''}${action('close','Back to map')}</div>`,title+' · Land owned');
}
function zoneAdvice(){
 const s=state,z=s.zone;
 if(!z)return null;
 if(!z.approved)return [6,z.vote?'Vote scheduled':'Land is yours',z.vote?'Decision due '+dateOf(z.vote)+'. Your other sites keep running.':(s.location?'This site is idle. ':'Your outer lots are on hold. ')+'Win 4 of 7 zoning votes to build.',z.vote?'Next month':'Talk to residents',z.vote?'skip':'zone'];
 const k=hearings[s.location][2];
 if(z.due&&!agreementMet(s,s.month+1))return [6,'Keep your word','Build or upgrade a '+catalog[k][0].toLowerCase()+' by '+dateOf(z.due)+' to honour the zoning deal.','Build '+catalog[k][0],'build',k];
 return null;
}
