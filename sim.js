'use strict';
const min=Math.min,max=Math.max,clamp=(x,a,b)=>min(b,max(a,x));
const modes=['Dad Owns the Grid','Just Add AI','Cash Bonfire'];
// All targets apply to one operating campus at the same month end.
const targets=[
 {months:12,sold:25,profit:3,happy:55},
 {months:24,sold:45,profit:5,happy:60},
 {months:36,sold:60,profit:12,happy:75}
];
function goalProgress(s,a){
 const target=targets[s.mode],months=offline(s)?0:s.month-s.opened;
 const met={months:months>=target.months,sold:a.sold>=target.sold,profit:a.profit>=target.profit,
  happy:a.happy>=target.happy,permit:s.permit,promises:!s.promise&&!s.zone?.due};
 const checks=Object.values(met);
 return {target,months,met,count:checks.filter(Boolean).length,total:checks.length,ready:checks.every(Boolean)};
}
// Values are illustrative. Money is in millions, power in MW, water in thousands of litres per day.
const catalog={
 hall:['Server hall',18,'Compute','Add 10 compute. Allow 4 MW for servers, plus cooling and a fast internet link.','A server is a computer that works for other people over a network. Even idle servers draw power. Find a buyer before building too far ahead.',{it:4,units:10,cost:.46,noise:1}],
 grid:['Substation',10,'Energy','Connect to another 14 MW from the electricity grid.','A substation changes voltage and connects you to the utility. It cannot generate electricity. You pay for the power you draw.',{grid:14,cost:.22,noise:2}],
 wet:['Cooling plant',9,'Cooling','Remove up to 12 MW of heat using up to 36,000 litres of water a day.','Evaporation carries away heat. Water use grows as more servers run. This system also needs fans and pumps.',{wet:12,cost:.19,noise:3}],
 water:['Water tower',6,'Cooling','Secure up to 45,000 litres a day from the town.','This represents a supply agreement and storage. A tower alone cannot make water. Big withdrawals strain a shared supply.',{supply:45,cost:.12,noise:2}],
 park:['Pocket park',5,'Community','Gain 7 happiness. Especially popular beside homes.','Green buffers and landscaping can soften industrial development. Residents still care about actual noise and water use.',{parks:1,love:7,cost:.1}],
 ai:['AI cluster',32,'Compute','Add 22 compute. Allow 10 MW for the chips, plus cooling and a fast internet link.','Special chips do many calculations at once, helping AI learn from examples. Packing them together concentrates heat in a small space.',{it:10,units:22,cost:.9,noise:2}],
 fiber:['Fibre hub',8,'Compute','Connect another 40 compute to customers.','Fibre cables carry data as pulses of light. If the connection fills up, more computers cannot get results to customers any faster.',{link:40,cost:.15}],
 office:['Operations',10,'Compute','Add 3 reliability points and 4 permanent jobs.','Technicians perform maintenance, respond to alarms and replace faulty parts. Being staffed around the clock costs money.',{reliable:3,cost:.28,jobs:4}],
 battery:['UPS bank',13,'Energy','Backup batteries cover brief power cuts. Gain 6 reliability points.','An uninterruptible power supply uses batteries to carry a load for a short time. It cannot power a campus indefinitely.',{reliable:6,ups:1,cost:.19}],
 solar:['Solar field',11,'Energy','Generate up to 5 MW in daylight. Output drops in winter.','Sunlight varies. Our monthly average drops in winter and storms. Solar reduces the grid bill but takes land.',{solar:5,cost:.08}],
 gas:['Gas turbine',19,'Energy','Generate 15 MW on site. Lose 9 happiness.','Burning gas can keep servers running when the grid falls short. It also creates noise and releases carbon dioxide.',{gas:15,noise:9,cost:.74}],
 dry:['Dry cooler',14,'Cooling','Remove up to 9 MW of heat with fans. Save water but use more power.','Fans blow outside air over hot pipes. On hot days the smaller temperature difference makes it harder to cool them.',{dry:9,cost:.25,noise:2}],
 recycle:['Water reuse',12,'Cooling','Cut the fresh water needed for wet cooling by 36%, up to 65% total.','Treat and recirculate some of the water otherwise discharged. Treatment needs energy and cannot recover all evaporated water.',{reuse:1,cost:.21,love:3}],
 heat:['Heat exchange',16,'Cooling','Sell recovered heat in cold months. Gain 5 happiness.','A nearby heat customer and pipes turn server heat into a useful resource. There is little demand in summer.',{heat:1,love:5,cost:.13}],
 school:['Trade school',12,'Community','Gain 9 happiness, 2 reliability and 6 skilled jobs.','Apprenticeships help residents qualify for the smaller number of permanent operations jobs after construction.',{training:1,reliable:2,love:9,jobs:6,cost:.24}],
 lab:['Research lab',17,'Compute','Improve revenue per compute by 8%, up to 24%.','Better scheduling fits useful work into existing infrastructure. Returns eventually taper off.',{lab:1,cost:.25,jobs:5}],
 media:['PR studio',7,'Community','Add 5 happiness and 1 council vote point.','Good communication helps residents understand a project. Broken promises can still cost you the vote.',{love:5,vote:1,cost:.2}],
 clinic:['Health centre',14,'Community','Gain 14 happiness and 8 local jobs.','Community investments can bring lasting benefits. Taxpayers and your company still need to cover operating costs.',{clinics:1,love:14,cost:.37,jobs:8}],
 store:['Parts depot',9,'Energy','Add 4 reliability points and spare equipment.','Spare parts shorten repair times. The benefit depends on whether the right part is stocked.',{reliable:4,cost:.13}],
 pool:['Municipal pool',9,'Community','Gain 11 happiness. Uses 8,000 litres a day.','A popular amenity draws from the same local water allocation as the campus, especially during dry weather.',{love:11,cost:.2,water:8}]
};
const deals=[
 ['Town library',12,.37,0,'Flexible little contract. No penalties. The librarians will remember you.'],
 ['Maple Streaming',30,.43,18,'Promise 18 compute. Subscribers hate buffering.'],
 ['Alden AI',64,.49,42,'Promise 42 compute. An investor has already announced it.'],
 ['National cloud',125,.54,80,'Promise 80 compute. Big penalties, big expectations.']
];
// All cities, politics and project sizes are fictional. Parcel layouts are defined in parcels.js.
const cities={
 Maplewick:{taxRate:1.2,votes:4,mood:65,rule:'A simple majority approves zoning. Public meetings are optional.',priority:'Jobs come first. An operating trade school adds 5 extra happiness.',voices:[5,7,12],
  reaction:b=>b.training?5:0},
 Reedhaven:{taxRate:1.8,votes:4,mood:59,meetingRequired:true,rule:'Hold a public meeting before filing for zoning.',priority:'Water use over 20,000 litres a day costs 8 happiness. Water reuse earns 5 extra.',voices:[2,11,8],
  reaction:(b,used)=>(b.reuse?5:0)-(used>20?8:0)},
 Frostpine:{taxRate:.9,votes:4,mood:68,gasBan:true,rule:'New gas turbines are prohibited. Use the grid or solar.',priority:'Residents defend green space. A park adds 6 extra happiness. Each cooling plant level costs 2 extra.',voices:[11,4,2],
  reaction:b=>(b.parks?6:0)-2*(b.wet||0)/12},
 Glassport:{taxRate:2.4,votes:5,mood:56,meetingVotes:2,cap:5000,priority:'Neighbours value quiet streets. Each noisy level near homes costs 3 extra happiness. A clinic adds 6 extra.',voices:[4,8,6],
  reaction:(b,used,nearby)=>(b.clinics?6:0)-3*nearby}
};
const locations=[
 {city:'Maplewick',name:'Town Centre',price:0,kit:[[4,'grid'],[5,'water'],[7,'hall'],[8,'wet'],[11,'office'],[17,'park']]},
 {city:'Maplewick',name:'Quarry Road',price:22,kit:[[7,'grid'],[13,'dry']],pitch:'An old quarry with dry cooling. Add a hall to start selling.'},
 {city:'Reedhaven',name:'River Bend',price:34,kit:[[4,'grid'],[2,'water'],[5,'wet'],[14,'fiber']],pitch:'Extra fibre for a bigger campus. Add servers and watch water use.'},
 {city:'Frostpine',name:'Pine Ridge',price:42,kit:[[7,'grid'],[8,'hall'],[15,'dry']],energy:.8,pitch:'A fitted hall with dry cooling and a 20% discount on grid power.'},
 {city:'Glassport',name:'Signal Quay',price:60,kit:[[8,'grid'],[9,'water'],[11,'wet'],[12,'hall'],[13,'fiber'],[15,'office']],rate:1.15,pitch:'A fitted hall and a fibre hub. Customers pay 15% more for compute.'}
];
const cityFor=s=>cities[locations[s.location].city];
const floorSpace={hall:2000,ai:3000};
const builtArea=s=>s.sites.reduce((n,t)=>n+(floorSpace[t.type]||0)*(t.lv||0),0);
const pauseLeft=s=>cityFor(s).cap&&!s.desk?.exempt?12-s.month%12:0;
const exemptionCost=12;
function buyExemption(s){
 if(!pauseLeft(s)||offline(s)||(s.mode&&s.cash<exemptionCost))return false;
 spend(s,exemptionCost);s.desk.exempt=true;
 headline(s,'Signal Quay secures a permanent floor area exemption. The permit comes with its own filing cabinet.');
 return true;
}
const meetingNeeded=s=>cityFor(s).meetingRequired&&(!s.zone.meeting||s.zone.meeting>s.month);
function cityRestriction(s,k){
 const c=cityFor(s);
 if(c.gasBan&&k==='gas')return 'Frostpine prohibits new gas turbines. Try solar or a substation.';
 if(pauseLeft(s)&&floorSpace[k]&&builtArea(s)+floorSpace[k]>c.cap)
  return 'Glassport limits server space to 5,000 m² for '+pauseLeft(s)+' more month'+(pauseLeft(s)===1?'':'s')+'.';
 return '';
}
function growthBlock(s,k){
 return cityRestriction(s,k)||(!s.permit&&catalog[k][5].units&&lotsOf(s)>=3?'Expansion permit required':'');
}
// One public application covers the new campus or the starter town’s annex.
const hearings=[
 [4,2,'park','You bought the trees between my bedroom and the fans. Where exactly do the birds file their objection?'],
 [5,3,'school','The quarry closed and took our jobs with it. Are you hiring locals or just importing people to unplug things?'],
 [2,2,'recycle','Our river already has a full-time job being a river. Show us how you’ll reuse water.'],
 [11,2,'park','That trail was here before your cloud. Give people somewhere green to walk.'],
 [8,1,'clinic','You can get a transformer in six months. I’ve been waiting two years for a family doctor.']
];
function newZone(){return {approved:false,meeting:0,pledge:false,lobby:false,refused:0,vote:0,due:0,outcome:''}}
function offline(s){return s.location!==0&&!s.zone.approved}
function outer(i){return !parcels[0][i].own}
function needsZone(s,i){return offline(s)||(!s.location&&outer(i)&&!s.zone?.approved)}
function zoneVotes(s){
 const z=s.zone,h=compute(s).happy;
 return clamp(hearings[s.location][1]+(h>=70?1:h<50?-1:0)+(z.meeting&&z.meeting<=s.month?(cityFor(s).meetingVotes||1):0)+(z.pledge?2:0)+(z.lobby?1:0)+min(2,z.refused),0,7);
}
function benefitLevels(s,month=s.month){
 const k=hearings[s.location][2];
 return s.sites.reduce((n,t)=>n+(t.type===k&&!t.off&&!(t.finish>month)?t.lv:0),0);
}
function agreementMet(s,month=s.month){return benefitLevels(s,month)>(s.zone.baseline||0)}
function petition(s,key){
 const z=s.zone;
 if(!z||z.approved||z.vote||z[key]||!['meeting','pledge','lobby','vote'].includes(key))return false;
 if(key==='vote'&&meetingNeeded(s))return false;
 if(key==='vote')z.vote=s.month+1;
 if(key==='meeting')z.meeting=s.month+1;
 if(key==='lobby'){z.lobby=true;s.trust-=8}
 if(key==='pledge'){z.pledge=true;z.baseline=benefitLevels(s)}
 headline(s,{
  meeting:'Public meeting booked for '+dateOf(z.meeting)+'. Folding chair shortage expected.',
  lobby:'Private lobbying wins one vote and costs eight happiness points. The walls had ears.',
  pledge:'Developer pledges a new or upgraded '+catalog[hearings[s.location][2]][0].toLowerCase()+'. Council adds two votes and a calendar reminder.',
  vote:'Zoning application filed. Council will vote in '+dateOf(z.vote)+'.'
 }[key]);
 return true;
}
function resolveZone(s){
 const z=s.zone;
 if(!z)return '';
 if(z.meeting===s.month){s.trust+=5;headline(s,'Public meeting ends before midnight. Residents gain a voice. +5 happiness.')}
 if(z.vote&&z.vote<=s.month){
  const v=zoneVotes(s);z.vote=0;z.approved=v>=cityFor(s).votes;
  if(z.approved){
   if(z.pledge)z.due=s.month+6;
   if(s.location)s.opened=s.month;
  }else{z.refused++;s.trust-=3}
  z.outcome=v+' of 7 in favour. '+(z.approved?'Data centre zoning granted.':'Rezoning denied. A swing voter will reconsider on appeal. −3 happiness.');
  headline(s,z.outcome);
  return 'zoning';
 }
 if(z.due&&s.month>=z.due){
  const k=hearings[s.location][2];
  const ok=agreementMet(s);
  s.trust+=ok?6:-14;z.due=0;
  z.outcome=(ok?'Community agreement honoured. +6 happiness.':'Broken zoning promise. −14 happiness.')+' The town checked your '+catalog[k][0].toLowerCase()+'.';
  headline(s,z.outcome);return 'zoning';
 }
 return '';
}
// Reset optional fields on site changes, including when loading older companies.
const noRelief={taxUntil:0,taxDiscount:0,taxRetry:0};
function fresh(mode=1,location=0,month=0){
 const sites=parcels[location].map(({own})=>({own}));
 for(const [id,type] of locations[location].kit)Object.assign(sites[id],{type,lv:1,care:newCare()});
 return {...noRelief,mode,location,other:[],zone:location?newZone():null,opened:month,sites,cash:[200,90,70][mode],month,trust:0,deal:0,permit:false,hearing:0,
  crew:newCrew(),desk:newDesk(),effects:[],seen:[],news:[dateOf(month)+' · '+(location?locations[location].name+' joins your company. The ribbon budget doubles.':'Mayor cuts ribbon on a building with no windows. Sunlight files an appeal.')],
  promise:null,goal:false,stats:[],bailouts:0,hasAdded:false};
}
function campuses(s){return [s,...s.other]}
function companyProfit(s){return campuses(s).reduce((total,c)=>total+compute(c).profit,0)}
// Only the active campus holds the company treasury and list of other campuses.
function parkCampus({cash,other,bailouts,crew,transition,...local}){return local}
function visit(s,id){
 const target=s.other.find(c=>c.location===id);
 if(!target)return false;
 const rest=s.other.filter(c=>c!==target);
 rest.push(parkCampus(s));
 Object.assign(s,noRelief,target,{other:rest});
 return true;
}
function acquire(s,id){
 const offer=locations[id];
 if(!offer||campuses(s).some(c=>c.location===id)||(s.mode&&offer.price>s.cash))return false;
 const next=fresh(s.mode,id,s.month);
 headline(s,offer.name+' joins the company. '+offer.city+' council gets the next word on zoning.');
 spend(s,offer.price);
 s.other.push(parkCampus(next));
 return visit(s,id);
}
function buyLot(s,id){
 const lot=s.sites[id];
 if(!lot||lot.own||lot.type||offline(s)||(s.mode&&s.cash<4))return false;
 if(!s.location&&!s.zone)s.zone=newZone();
 spend(s,4);lot.own=true;
 headline(s,'Lot '+(id+1)+' acquired. '+(needsZone(s,id)?'A deed gets you land. Council still controls the zoning.':'Zoning cleared. Contractors begin circling.'));
 return true;
}
// Fictional assessments use replacement value, even in free-build mode.
function propertyTax(s){
 let value=0;
 for(const lot of s.sites){
  if(lot.own)value+=4;
  if(lot.type&&!(lot.finish>s.month))value+=catalog[lot.type][1]*lot.lv;
 }
 const rate=cityFor(s).taxRate;
 const full=offline(s)?0:value*rate/100/12;
 const discount=s.taxUntil>s.month?s.taxDiscount:0;
 return {value,rate,full,discount,due:full*(1-discount/100)};
}
function taxProposal(s,percent){
 const a=compute(s),large=percent===50;
 const votes=clamp(Math.floor(a.happy/18)+(a.jobs>=12?1:0)+(a.b.training?1:0)+(a.reaction<0?-1:0)+(large?0:1),0,7);
 return {votes,cost:large?5:1,saving:a.tax.full*percent/100};
}
function voteOnTax(s,percent){
 if(![25,50].includes(percent)||offline(s)||s.taxRetry>s.month||s.taxUntil>s.month)return false;
 const {votes,cost}=taxProposal(s,percent),passed=votes>=4;
 if(passed){
  s.taxUntil=s.month+12;s.taxDiscount=percent;s.trust-=cost;
 }else s.taxRetry=s.month+3;
 headline(s,locations[s.location].name+' · '+votes+' of 7 for a '+percent+'% tax break. '+(passed?
  'Approved. The library has been invited to try crowdfunding.':'Rejected. Council asks if the cloud has considered a bake sale.'));
 return true;
}
const homeSide=(s,i)=>parcels[s.location][i].homes;
function compute(s){
 const b={},scale=s.mode===2?1.23:1;
 let jobs=0,building=0,locals=0,works=0,nearby=0;
 for(const [i,t] of s.sites.entries()){
  if(!t.type||t.off||offline(s))continue;
  if(t.finish>s.month){building++;continue}
  const v=production(t),n=t.lv;
  for(const key in v)b[key]=(b[key]||0)+v[key]*n;
  if(homeSide(s,i))locals+=((v.love?2:0)-(v.noise?2:0))*n;
  if(homeSide(s,i)&&v.noise)nearby+=n;
  works+=n; jobs+=(v.jobs||1)*n;
 }
 const mods={};
 for(const f of s.effects)if(f.end>s.month)mods[f.key]=(mods[f.key]||0)+f.n;
 const winter=s.month%12<2||s.month%12===11,summer=s.month%12>=5&&s.month%12<=7;
 const grid=max(0,(b.grid||0)+(mods.grid||0)+(mods.grid<0&&b.ups?min(4,-mods.grid):0));
 const solar=(b.solar||0)*(winter?.5:1)*(mods.sun?.5:1),power=grid+solar+(b.gas||0);
 const supply=max(0,(b.supply||0)+(mods.supply||0)),water=max(0,supply-(b.water||0));
 const dry=(b.dry||0)*(mods.heat?.55:summer?.88:1);
 const litres=3*(1-min(.65,(b.reuse||0)*.36));
 const wet=min(b.wet||0,water/litres),cool=dry+wet;
 const link=24+(b.link||0),it=b.it||0,units=b.units||0;
 const overhead=(winter?.12:summer?.26:.19)+(mods.heat?.17:0)+(dry?.08:0);
 const ratio=it?min(1,power/(it*(1+overhead)),cool/it,link/units):0;
 const capacity=units*ratio,[client,demand,price,pledge]=deals[s.deal];
 const reliability=clamp(94+(b.reliable||0)+(mods.uptime||0)-max(0,works-9)*.52,60,99.99);
 // Firm jobs reserve delivered compute first. Flexible runs only use idle servers.
 const delivered=capacity*reliability/100,normal=min(demand,capacity)*reliability/100;
 const job=s.desk.job,order=job&&requests[job.id];
 const task=job?min(order.units,job.flex?max(0,delivered-normal):delivered):0;
 const regular=min(normal,delivered-task),sold=regular+task;
 const extraSales=job?task*order.rate*(job.flex?.7:1):0;
 const shortfall=s.mode&&job&&!job.flex&&task+.0001<order.units?order.fine:0;
 const load=units?it*(.28*ratio+.72*sold/units):0;
 const draw=load*(1+overhead),used=min(supply,max(0,load-dry)*litres+(b.water||0));
 const city=cityFor(s),reaction=city.reaction(b,used,nearby);
 const happy=clamp(Math.round(city.mood+reaction+s.trust+(b.love||0)-(b.noise||0)+locals-max(0,used-28)*.27),0,100);
 const heatSales=min(load,6*(b.heat||0))*(winter?.23:summer?0:.07);
 const region=locations[s.location];
 const revenue=extraSales+regular*price*(region.rate||1)*(1+min(3,b.lab||0)*.08+(mods.price||0))+heatSales;
 const bill=max(0,draw-solar)*.11*(region.energy||1)*max(.5,1+(mods.bill||0))+used*.009;
 const penalty=max(0,pledge-regular)*.33+shortfall;
 const tax=propertyTax(s),upkeep=(b.cost||0)*scale;
 const expenses=upkeep+bill+penalty+tax.due;
 const profit=revenue-expenses;
 const lack=[];
 if(power+.001<it*(1+overhead))lack.push('power');
 if(cool+.001<it)lack.push(wet<(b.wet||0)?'water':'cooling');
 if(link<units)lack.push('fibre');
 const votes=clamp(Math.floor(happy/14)+(b.vote||0),0,7);
 return {regular,task,extraSales,shortfall,b,tax,upkeep,grid,solar,power,water,supply,used,cool,dry,it,link,units,capacity,load,draw,happy,reaction,revenue,bill,expenses,profit,penalty,reliability,jobs,building,client,demand,sold,pledge,price,heatSales,overhead,lack,votes,winter,summer};
}
// Hold weather, prices and the location fixed. No clock ticks, mail or saves.
function exampleSite(stage){
 const s=fresh(1,0,1);
 if(stage>=1)place(s,tutorialLot,'hall');
 if(stage>=2)s.deal=1;
 if(stage>=3)place(s,13,'dry');
 s.month++;
 return compute(s);
}
function lotsOf(s){return s.sites.reduce((n,t)=>n+(t.type&&catalog[t.type][5].units?t.lv:0),0)}
function cost(s,id,k){return (s.sites[id].own?0:4)+catalog[k][1]}
function invalid(s,id,k){
 const p=s.sites[id];
 if(!p||!catalog[k])return 'Pick a campus lot';
 if(p.type)return 'Already occupied';
 if(needsZone(s,id))return 'Zoning required';
 const block=growthBlock(s,k);if(block)return block;
 if(s.mode&&cost(s,id,k)>s.cash)return 'Not enough money';
 return '';
}
function spend(s,n){if(!s.mode&&n>0)return;s.cash-=n}
function upgrade(s,id){
 const lot=s.sites[id];
 if(!lot?.type||lot.lv>=3||lot.finish>s.month||needsZone(s,id)||growthBlock(s,lot.type))return false;
 const price=Math.ceil(catalog[lot.type][1]*.75);
 if(s.mode&&s.cash<price)return false;
 spend(s,price);lot.lv++;logService(lot,s.month,'upgrade');
 headline(s,catalog[lot.type][0]+' on lot '+(id+1)+' reaches level '+lot.lv+'. The tax assessor noticed.');
 if(catalog[lot.type][5].units)s.hasAdded=true;
 return true;
}
function place(s,id,k){
 if(invalid(s,id,k))return false;
 const fee=cost(s,id,k);
 spend(s,fee);s.sites[id]={own:true,type:k,lv:1,finish:s.month+1,care:newCare()};
 headline(s,catalog[k][0]+' breaks ground on lot '+(id+1)+'. Opening scheduled for '+dateOf(s.month+1)+'.');
 if(catalog[k][5].units)s.hasAdded=true;
 return true;
}
function settle(s,a,crew){
 monthlyNews(s,a);
 s.stats.push({profit:a.profit,happy:a.happy,sold:a.sold,rel:a.reliability});
 if(s.stats.length>12)s.stats.shift();
 s.month++;
 if(!offline(s))ageAssets(s,crew);
 if(s.taxUntil===s.month)headline(s,'Property tax break expired. The library can afford the second half of the alphabet again.');
 s.effects=s.effects.filter(f=>f.end>s.month);
 for(const [i,t] of s.sites.entries())if(t.finish===s.month)headline(s,catalog[t.type][0]+' · Lot '+(i+1)+' — '+openingLines[t.type]);
 if(s.promise&&s.promise.due<=s.month){
  const ok=s.sites.some(t=>t.type===s.promise.k&&!t.off&&!(t.finish>s.month));
  crewChange(crew,s.month,ok?'Kept council pledge':'Missed council pledge',0,0,ok?4:-4);
  s.trust+=ok?8:-12;headline(s,ok?'Promise kept. Residents mildly stunned. +8 happiness.':'Missed your council promise. The minutes have receipts. −12 happiness.');s.promise=null;
 }
 updateDesk(s,a,crew);
 const inspection=s.zone?.due===s.month;
 if(resolveZone(s)){
  if(inspection)crewChange(crew,s.month,'Zoning inspection',0,0,agreementMet(s)?4:-4);
  return 'zoning';
 }
 if(offline(s))return '';
 if(!s.goal&&goalProgress(s,a).ready){s.goal=true;headline(s,locations[s.location].name+' hits all six goals. Mayor names a pothole after the founder.');return 'win'}
 if(!s.permit&&lotsOf(s)>=3&&s.month>=s.hearing)return 'council';

 if(s.month%12===0)return 'report';
 return '';
}
// Only a future economy migration can create this six-month credit.
// It belongs to the company, never to a site's operating profit or win targets.
function updateCredit(s){
 return s.transition?s.transition.loss*max(0,s.transition.end-s.month)/6:0;
}
function monthEnd(s){
 if(s.transition){
  s.cash+=updateCredit(s);
  if(s.transition.end<=s.month+1)delete s.transition;
 }
 const reports=[];
 const results=campuses(s).map(c=>{
  const a=compute(c);
  s.cash+=a.profit;reports.push(a);
  return {location:c.location,result:settle(c,a,s.crew)};
 });
 runOperations(s,reports);
 if(s.cash<0&&s.mode)return 'broke';
 // Resolve hearings even when construction finished on a different map.
 const remote=results.find(r=>r.result==='zoning')||results.find(r=>r.result==='council')||results.find(r=>r.result==='win');
 if(remote){
  if(remote.location!==s.location)visit(s,remote.location);
  return remote.result;
 }
 distributeMail(s);
 return results[0].result;
}
