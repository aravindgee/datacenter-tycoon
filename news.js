// Keep historical stories as plain strings so older browser saves remain readable.
const dateOf=n=>'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[n%12]+' '+(2026+Math.floor(n/12));
function headline(s,msg){
 const line=dateOf(s.month)+' · '+msg;
 if(s.news[0]!==line)s.news.unshift(line);
 s.news.length=min(s.news.length,32);
}
const openingLines={
 hall:'Ten more compute units available. Sales team starts calling the library again.',
 ai:'AI cluster adds 22 compute. Investors ask when it can answer its own support tickets.',
 grid:'Grid connection adds 14 MW. Local electrician explains that a substation doesn’t make electricity.',
 wet:'Cooling plant opens. Up to 36 kL a day could go up in mist.',
 water:'Town grants another 45 kL per day. Fish ask to see the fine print.',
 park:'Pocket park opens. Residents finally find a patch of cloud-free grass.',
 fiber:'Fibre hub adds room for 40 more compute. The traffic jam moves to sales.',
 office:'Four operations jobs added. Someone can finally answer the red phone.',
 battery:'UPS bank ready for short outages. Long outages asked to make an appointment.',
 solar:'Solar field opens with a 5 MW peak. Night shift remains unconvinced.',
 gas:'Gas turbine offers 15 MW on demand. Neighbours demand earplugs.',
 dry:'Dry cooler opens. Fans take over from water and send the bill to the grid.',
 recycle:'Water reuse plant opens. The same litre is now working a split shift.',
 heat:'Heat exchange opens. Yesterday’s search results could warm tomorrow’s breakfast.',
 school:'Trade school brings six jobs. First lesson covers the difference between a rack and a shelf.',
 lab:'Research lab opens. Engineers hunt for more revenue per chip.',
 media:'PR studio opens. Council support up one vote before the first press release.',
 clinic:'Health centre adds eight local jobs. Walk-ins welcome, walk-in servers refused.',
 store:'Parts depot opens. The correct cable may finally be in this building.',
 pool:'Municipal pool opens. Swimmers claim 8 kL of the daily water budget.'
};
const newsCash=n=>Math.abs(n)>=1?'$'+Math.abs(n).toFixed(2)+'M':'$'+fmt(Math.abs(n)*1000).toLocaleString('en-CA')+'k';
function localStories(s,a){
 const {city,name}=locations[s.location],b=a.b,alerts=[],columns=[];
 const z=s.zone;
 if(z&&!z.approved){
  const votes=zoneVotes(s);
  alerts.push(`${city} zoning tally stands at ${votes} of 7. ${cityFor(s).votes} votes needed for approval.`);
  if(z.vote)alerts.push('Zoning vote set for '+dateOf(z.vote)+'. Both sides claim the same swing voter.');
  else if(meetingNeeded(s))alerts.push('Reedhaven requires a public meeting. Bring a water plan and a very long extension cord.');
  else if(z.refused)alerts.push('Appeal possible after zoning defeat. A swing voter is reconsidering.');
  if(offline(s))return alerts.concat([
   name+' sits idle. Council is the only thing processing requests.',
   'Property tax clock starts after zoning. The treasurer has circled the date in pencil.',
   'No compute sales until approval. The servers are enjoying a surprisingly quiet retirement.'
  ]);
 }
 if(s.promise)alerts.push(`Council checks the promised ${catalog[s.promise.k][0].toLowerCase()} in ${dateOf(s.promise.due)}. The minutes have receipts.`);
 if(z?.due)alerts.push(`Zoning inspection due ${dateOf(z.due)}. ${agreementMet(s)?'The promised upgrade is running.':'A new or upgraded '+catalog[hearings[s.location][2]][0].toLowerCase()+' still needs to open.'}`);
 if(a.penalty>a.shortfall)alerts.push(`${a.client} charges ${newsCash(a.penalty-a.shortfall)} a month for missed deliveries. Fine print becomes front-page news.`);
 const shortages={
  power:`Grid squeeze. Full load needs ${fmt(a.it*(1+a.overhead))} MW and the campus has ${fmt(a.power)} MW.`,
  water:`Water limits cooling. Dry coolers or reuse could ease pressure on the town supply.`,
  cooling:`Only ${fmt(a.cool)} of ${a.it} MW of server heat can be removed. The cloud is sweating.`,
  fibre:`${fmt(a.units)} compute, room for ${fmt(a.link)} on the wire. Fibre crews take the fast lane.`
 };
 for(const key of a.lack)alerts.push(shortages[key]);
 if(a.profit<0)alerts.push(`${name} losing ${newsCash(a.profit)} a month. Finance director switches to single-sided spreadsheets.`);
 if(a.happy<47)alerts.push(`Protesters turn out as happiness hits ${a.happy}%. Local sign maker reports record demand.`);
 if(pauseLeft(s))alerts.push(`Glassport cap renewal vote in ${pauseLeft(s)} month${pauseLeft(s)===1?'':'s'}. ${builtArea(s).toLocaleString('en-CA')} of 5,000 m² allocated.`);
 if(s.taxUntil===s.month+1)alerts.push('Last month of property tax relief. The full bill returns in '+dateOf(s.taxUntil)+'.');
 if(!s.permit&&lotsOf(s)>=3)alerts.push(`Expansion poll gives the campus ${a.votes} of 7 votes. Four unlock more server space.`);
 if(s.desk.job)alerts.push(requests[s.desk.job.id].from+' receives '+fmt(a.task)+' temporary compute. '+(a.shortfall?'Missed batch fee '+newsCash(a.shortfall)+'.':'Contract ends '+dateOf(s.desk.job.end)+'.'));
 if(!a.units)alerts.push('No active servers. The cloud is currently a real estate business.');
 else if(a.capacity>a.demand)columns.push(`${a.client} wants ${a.demand} compute. Campus can run ${fmt(a.capacity)}. Sales team eyes a bigger contract.`);
 else columns.push(`${a.client} buying ${fmt(a.regular)} compute. The cloud has a paying customer.`);
 if(a.tax.discount)columns.push(`${a.tax.discount}% tax break saves ${newsCash(a.tax.full-a.tax.due)} this month. City budget committee checks sofa cushions.`);
 else columns.push(`${city} bills ${newsCash(a.tax.due)} in monthly property tax. Council offers a hearing and lukewarm coffee.`);
 if(a.used>28)columns.push(`Water use reaches ${fmt(a.used)} kL a day. Withdrawals above 28 are costing public support.`);
 else if(b.reuse)columns.push(`Water reuse cuts cooling demand for fresh water by ${fmt(min(65,b.reuse*36))}%. The river gets a breather.`);
 else if(b.wet)columns.push(`Campus draws ${fmt(a.used)} kL of water a day. Cooling towers send some of it back to the clouds.`);
 if(a.heatSales>0)columns.push(`Recovered heat earns ${newsCash(a.heatSales)} this month. Somebody has found a market for hot air.`);
 if(b.solar)columns.push(`Solar field output hits ${fmt(a.solar)} MW. ${a.winter?'Short winter days trim production.':'Clouds remain a surprisingly relevant competitor.'}`);
 if(b.parks)columns.push('Park benches fill up. Neighbours discover the best Wi-Fi is still at the library.');
 if(b.ups)columns.push('Battery backup stands ready for short outages. Facilities team requests that all blackouts keep it brief.');
 if(b.clinics)columns.push('Local clinic takes patients. For once, the waiting list isn’t for a grid connection.');
 if(b.gas)columns.push('Gas turbines offer '+b.gas+' MW. Neighbours ask whether the exhaust is part of the cloud.');
 if(a.winter&&a.it)columns.push('Winter cools the server halls. Engineers give the weather a glowing performance review.');
 if(a.it)columns.push(`${a.summer?'Summer':'Energy'} report puts overhead at ${fmt(a.overhead*100)}% of server load. Keeping cool takes power too.`);
 if(a.profit>0)columns.push(`Monthly profit at ${name} reaches ${newsCash(a.profit)}. The board requests a larger pie chart.`);
 if(a.jobs)columns.push(`${name} supports ${a.jobs} ongoing job${a.jobs===1?'':'s'}. Council asks how many people it takes to keep a cloud indoors.`);
 if(a.happy>=75)columns.push(`Happiness at ${a.happy}%. Mayor asks for a photo before the next utility bill arrives.`);
 if(a.reaction)columns.push({
  Maplewick:'Trade school earns five extra happiness points in Maplewick. Apprentices get the last laugh.',
  Reedhaven:`Reedhaven water policies shift happiness by ${a.reaction} points. River lobby brings its own current.`,
  Frostpine:`Parks and cooling plants shift Frostpine happiness by ${a.reaction} points. Pines decline to comment.`,
  Glassport:`Clinics and noise near homes shift Glassport happiness by ${a.reaction} points. Waterfront residents are all ears.`
 }[city]);
 // Change the lead column each month without drawing from the simulation's random numbers.
 const start=(s.month+s.location)%columns.length;
 return alerts.concat(columns.slice(start),columns.slice(0,start));
}
function monthlyNews(s,a){
 if(offline(s))return;
 const prev=s.stats.at(-1);
 if(prev&&prev.profit<0&&a.profit>=0)return headline(s,'Campus claws its way out of the red. The accountant has stopped refreshing the bank app.');
 if(prev&&prev.profit>=0&&a.profit<0)return headline(s,'Campus slips into the red. Monthly loss reaches '+newsCash(a.profit)+'.');
 if(prev&&Math.abs(a.happy-prev.happy)>=8)return headline(s,`Happiness ${a.happy>prev.happy?'jumps':'drops'} ${Math.abs(a.happy-prev.happy)} points to ${a.happy}%. Council orders another poll.`);
 const stories=localStories(s,a);
 const line=stories.find(msg=>!s.news.slice(0,6).some(item=>item.endsWith(msg)));
 if(line)headline(s,line);
}

let headlines=[],headlineIndex=0,headlineTime=0;
function updatePaper(){
 const today=dateOf(state.month)+' · ';
 const recent=state.news.filter(item=>item.startsWith(today)).map(item=>item.slice(today.length));
 const fresh=localStories(state,metrics);
 const next=[...new Set([...recent.slice(0,2),...fresh,...recent.slice(2)])];
 if(next.length===headlines.length&&next.every((line,i)=>headlines[i]===line))return;
 headlines=next;headlineIndex=0;headlineTime=0;
 $('#headline').textContent=headlines[0];
}
function tickPaper(dt){
 if(headlines.length<2||$('#headline').matches(':hover,:focus-visible'))return;
 headlineTime+=dt;
 if(headlineTime<6)return;
 headlineTime=0;
 headlineIndex=(headlineIndex+1)%headlines.length;
 $('#headline').textContent=headlines[headlineIndex];
}
function readPaper(){
 const main=headlines[headlineIndex],today=dateOf(state.month)+' · ';
 const items=lines=>lines.map(line=>'<p>'+escapeText(line)+'</p>').join('');
 const other=campuses(state).slice(1).map(s=>'<h4>'+siteName(s)+'</h4>'+items([localStories(s,compute(s))[0]])).join('');
 const history=state.news.filter(line=>!line.startsWith(today)||!headlines.includes(line.slice(today.length)));
 show('The Daily Megawatt',`<section class="paper">
 <h3>${escapeText(main)}</h3>
 ${items(headlines.filter(line=>line!==main))}
 ${other?'<h4 class="sectionTitle">Across your company</h4>'+other:''}
 ${history.length?'<details><summary>Earlier editions · '+history.length+'</summary>'+items(history)+'</details>':''}
 </section>`,siteName(state)+' · '+dateOf(state.month));
}
