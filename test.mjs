import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=['parcels.js','sim.js','operations.js','events.js','desk.js','news.js','art.js','residents.js','overlays.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
const {fresh,compute,buyExemption,takeRequest,requests,monthEnd,place,invalid,cases,catalog,people,modNames,buyLot,acquire,visit,companyProfit,petition,zoneVotes,offline,cityFor,builtArea,pauseLeft,upgrade,locations,parcels,parcelAt,parcelPosition,tutorialLot,council,residents,portrait,localView,expansionRequest,appearances,avatar,targets,goalProgress,layerMark,mapModes,propertyTax,taxProposal,voteOnTax,localStories,openingLines,headline}=new Function('const pi=Math.PI,fmt=n=>Number(n.toFixed(1));'+source+'\nreturn {fresh,compute,buyExemption,takeRequest,requests,monthEnd,place,invalid,cases,catalog,people,modNames,buyLot,acquire,visit,companyProfit,petition,zoneVotes,offline,cityFor,builtArea,pauseLeft,upgrade,locations,parcels,parcelAt,parcelPosition,tutorialLot,council,residents,portrait,localView,expansionRequest,appearances,avatar,targets,goalProgress,layerMark,mapModes,propertyTax,taxProposal,voteOnTax,localStories,openingLines,headline}')();
assert.equal(Object.keys(catalog).length,20);
assert.equal(cases.length,32);
assert.equal(people.length,18);
for(const [id,title,line,a,b,c,info] of cases){
 assert(people[id]&&title&&line&&info);
 assert([a,b,c].some(([,cost])=>cost<=0));
 for(const [label,cost,trust,k,n,m] of [a,b,c]){
  assert(label&&Number.isFinite(cost+trust));
  if(k)assert(modNames[k]&&Number.isFinite(n)&&m>0);
 }
}
// Keep the optional field guide's claims in step with the economy.
const exampleSite=new Function('const fmt=n=>+n.toFixed(1);'+source+'\nreturn exampleSite')();
const [library,expanded,streaming,air]=[0,1,2,3].map(exampleSite);
assert.equal(expanded.units,library.units*2);
assert(expanded.sold>library.sold&&expanded.profit<library.profit);
assert.equal(streaming.units,expanded.units);
assert.equal(streaming.regular,19.4);
assert.equal(streaming.reliability,97);
assert(streaming.profit>expanded.profit&&streaming.draw>expanded.draw&&streaming.used>expanded.used);
assert.equal(air.used,0);
assert.equal(air.sold,streaming.sold);
assert(air.draw>streaming.draw&&air.happy<streaming.happy);
assert.deepEqual(exampleSite(0),library);
console.log('Field guide comparisons match capacity, sales, energy, water, public support and profit.');
const s=fresh();
assert.equal(compute(s).units,10);
assert(place(s,tutorialLot,'hall'));
assert.equal(compute(s).units,10);
assert.equal(s.cash,72);
monthEnd(s);s.deal=1;
assert(compute(s).sold>18);
assert(place(s,13,'hall'));
assert(invalid(s,3,'hall').includes('permit'));
assert.equal(monthEnd(s),'council');
assert(compute(s).votes>=4);
assert(compute(s).lack.includes('fibre'));
s.permit=true;s.promise={k:'school',due:8};
for(const [i,k] of [[3,'fiber'],[6,'grid'],[9,'school'],[12,'wet'],[15,'water']])assert(place(s,i,k));
monthEnd(s);assert.equal(s.desk.mail.length,0,'The council hearing took priority over the first offer');
assert.equal(compute(s).capacity,30);
while(s.cash<42)monthEnd(s);
assert(place(s,16,'hall')&&place(s,18,'hall'));
monthEnd(s);s.deal=2;
assert(compute(s).sold>45);
console.log('After two new halls',compute(s).happy);
assert(place(s,20,'park'));
const outputs=[];
while(s.month<24)outputs.push(monthEnd(s));
assert.equal(s.trust,8);
assert.equal(outputs.at(-1),'win');
assert.equal(s.goal,true);
const x=fresh();x.promise={k:'school',due:1};monthEnd(x);assert.equal(x.trust,-12);
x.effects=[{key:'grid',n:-14,end:2}];assert.equal(compute(x).sold,0);
monthEnd(x);assert(compute(x).sold>0);
x.deal=3;assert(compute(x).penalty>0);x.cash=0;assert.equal(monthEnd(x),'broke');
const free=fresh(0);assert(place(free,3,'ai'));assert.equal(free.cash,200);
assert(compute(fresh(2)).profit<compute(fresh(1)).profit);
console.log('Passed catalog, event choices, construction, utility limits, contracts, council, promises, effects, bankruptcy, modes and a 24-month win.');

const parcel=fresh();
assert(!place(parcel,0,'hall'));
assert(buyLot(parcel,0)&&parcel.cash===86);
assert(!buyLot(parcel,0));
assert(!place(parcel,0,'hall'));
assert(petition(parcel,'vote'));
assert(!petition(parcel,'lobby'));
assert.equal(monthEnd(parcel),'zoning');
assert.equal(parcel.zone.refused,1);
assert(petition(parcel,'meeting'));
assert(petition(parcel,'vote'));
assert.equal(monthEnd(parcel),'zoning');
assert.equal(parcel.zone.approved,true);
assert(place(parcel,0,'park'));
assert.equal(parcel.sites[0].finish,3);
const multi=fresh();
assert(!acquire(multi,0));
assert(acquire(multi,4));
assert.equal(multi.cash,30);
assert(!acquire(multi,4)&&!acquire(multi,3));
assert.equal(compute(multi).profit,0);
assert(offline(multi)&&!place(multi,18,'hall'));
assert.equal(zoneVotes(multi),1);
assert(petition(multi,'meeting')&&petition(multi,'pledge')&&petition(multi,'vote'));
assert(visit(multi,0));
const expected=multi.cash+compute(multi).profit;
assert.equal(monthEnd(multi),'zoning');
assert.equal(multi.location,4);
assert.equal(multi.cash,expected);
assert.equal(multi.zone.due,7);
assert(!offline(multi)&&compute(multi).revenue>compute(fresh()).revenue);
assert(place(multi,14,'clinic'));
assert(visit(multi,0));assert(!visit(multi,0));
const next=companyProfit(multi)+multi.cash;
monthEnd(multi);assert(Math.abs(multi.cash-next)<1e-8);
assert.equal(multi.other[0].month,multi.month);
assert.equal(compute(multi.other[0]).building,0);
while(multi.month<7)monthEnd(multi);
assert.equal(multi.location,4);
assert.equal(multi.trust,11);
assert.equal(multi.zone.due,0);
const broken=fresh(0);
assert(acquire(broken,1));assert(petition(broken,'pledge')&&petition(broken,'vote'));
for(let i=0;i<7;i++)monthEnd(broken);
assert.equal(broken.trust,-14);
for(const id of [2,3,4]){
 assert(acquire(broken,id));assert(petition(broken,'lobby'));
 assert(!petition(broken,'lobby'));assert.equal(broken.trust,-8);
}
assert(visit(broken,0)&&broken.other.length===4);
assert(JSON.stringify(broken).length<30000);
console.log('Passed land purchase, zoning refusal and appeal, multi-site income, background construction, hearings and community agreements.');

for(const upgrade of [false,true]){
 const town=fresh();
 buyLot(town,1);
 petition(town,'pledge');petition(town,'vote');monthEnd(town);
 assert.equal(town.zone.baseline,1);
 if(upgrade)town.sites[17].lv++;
 for(let j=0;j<6;j++)monthEnd(town);
 assert.equal(town.trust,upgrade?6:-14);
}
console.log('An existing park needs a real upgrade to count towards a new promise.');

assert.equal(new Set(locations.map(d=>d.city)).size,4);
const quay=fresh(0,4);
assert.equal(cityFor(quay).votes,5);
assert.equal(compute(quay).happy,56);
petition(quay,'meeting');petition(quay,'pledge');petition(quay,'vote');
monthEnd(quay);
assert(quay.zone.approved);
assert.equal(pauseLeft(quay),11);
assert(place(quay,7,'ai')); // Construction and the original hall use the full area.
assert.equal(builtArea(quay),5000);
assert(!place(quay,10,'hall'));
assert(!upgrade(quay,12));
quay.sites[12].off=true;
assert(!upgrade(quay,12));
assert(place(quay,10,'grid'));
for(let i=0;i<10;i++)monthEnd(quay);
assert.equal(pauseLeft(quay),1);
assert(!place(quay,14,'hall'));
monthEnd(quay);
assert.equal(pauseLeft(quay),12);
assert(!upgrade(quay,12));
assert(buyExemption(quay));assert(!buyExemption(quay));
assert.equal(pauseLeft(quay),0);
assert(upgrade(quay,12));
assert.equal(builtArea(quay),7000);
assert(!place(quay,14,'hall')); // The separate three-hall permit still applies.
quay.permit=true;
assert(place(quay,14,'hall'));
assert.equal(pauseLeft(fresh(0,4,13)),11);
const river=fresh(0,2);
assert(!petition(river,'vote'));
assert(petition(river,'meeting'));
assert(!petition(river,'vote'));
monthEnd(river);
assert(petition(river,'pledge')&&petition(river,'vote'));
monthEnd(river);
assert(river.zone.approved);
assert(place(river,7,'hall')&&place(river,8,'hall'));
river.deal=1;monthEnd(river);
assert.equal(compute(river).reaction,-8);
assert(place(river,10,'recycle'));monthEnd(river);
assert.equal(compute(river).reaction,5);
const north=fresh(0,3);
north.zone.approved=true;
assert(!place(north,5,'gas'));
assert(place(north,5,'park'));monthEnd(north);
assert.equal(compute(north).reaction,6);
assert.equal(compute(s).reaction,5);
console.log('Passed city zoning, public preferences, meetings, floor area limits, upgrades and recurring votes.');

assert.equal(new Set(parcels.map(p=>p.length)).size,5);
for(const [site,list] of parcels.entries()){
 const town=fresh(1,site);
 assert.equal(town.sites.length,list.length);
 for(const [i,p] of list.entries()){
  assert.equal(parcelAt(site,...parcelPosition(site,i)),i);
  if(town.sites[i].type)assert(p.own);
  for(const x of [-1,1])for(const z of [-1,1]){
   const a=x*(p.w/2-.01),b=z*(p.d/2-.01),c=Math.cos(p.angle),d=Math.sin(p.angle);
   assert.equal(parcelAt(site,p.x+a*c+b*d,p.z-a*d+b*c),i);
  }
 }
 assert.equal(parcelAt(site,0,site===1?-3:0),-1);
}
console.log('All five parcel plans have unique lot counts and pickable centres and corners.');

const towns=locations.map((_,id)=>fresh(1,id));
const rosters=towns.map(council);
assert.deepEqual(rosters[0],rosters[1]);
assert(rosters.every(list=>list.length===7));
assert.equal(new Set(rosters.flat().map(c=>c.name)).size,28);
assert.equal(new Set(rosters.flat().map(c=>portrait(c.id))).size,28);
assert.equal(new Set(towns.map(expansionRequest)).size,4);
assert.equal(residents.length,24);
assert.equal(new Set(residents.map((_,i)=>portrait(i))).size,24);
const community=fresh();
for(const [,role,key,joke,lesson] of residents){
 assert(role&&joke&&lesson);
 assert(localView(community,compute(community),key)[1]);
}
assert.equal(localView(community,compute(community),'park')[2],1);
community.sites[17].off=true;
assert.equal(localView(community,compute(community),'park')[2],-1);
console.log('Passed resident feedback, distinct portraits, city councils and local development pledges.');

assert.equal(appearances.length,52);
for(const [id,look] of appearances.entries()){
 assert(look.hair&&look.coat&&look.skin);
 assert(!portrait(id).includes('undefined'));
}
for(const i of people.keys())assert(!avatar(i).includes('undefined'));
assert.equal(new Set(appearances.map((_,i)=>portrait(i))).size,52);

const sample=fresh();
const mark=(i,key)=>layerMark(sample,compute(sample),i,key);
assert.equal(mark(4,'power').label,'+14');
assert.equal(mark(7,'power').label,'−4.4');
assert.equal(mark(7,'compute').label,'10');
assert.equal(mark(17,'happy').label,'+7');
assert.equal(mark(8,'water').label,'−11.7');
assert.equal(mark(8,'compute'),null);
sample.sites[7].off=true;
assert.equal(mark(7,'compute').label,'Paused');
assert.equal(mark(8,'water').label,'0');
assert(place(sample,3,'park'));
assert.equal(mark(3,'happy').label,'Building');
monthEnd(sample);
assert.equal(mark(3,'happy').label,'+9');
for(const id of locations.keys()){
 const town=fresh(1,id);
 for(const key of Object.keys(mapModes)){
  const data=compute(town);
  town.sites.forEach((_,i)=>{
   const m=layerMark(town,data,i,key);
   if(m&&id)assert.equal(m.label,'Zoning');
  });
 }
}
console.log('Passed character profiles, map values, inactive lots and zoning labels.');

// Run construction, utility upgrades and contracts within the available budget.
// Resolve the hearing with a simple majority and leave random event modifiers out.
for(const mode of [0,2]){
 const town=fresh(mode),g=targets[mode];
 function waitForCash(cost){
  while(town.cash<cost){
   assert(town.month<60&&compute(town).profit>0);
   monthEnd(town);
  }
 }
 function improve(i){
  waitForCash(Math.ceil(catalog[town.sites[i].type][1]*.75));
  assert(upgrade(town,i));
 }
 function build(i,key){
  waitForCash(catalog[key][1]);assert(place(town,i,key));
 }
 build(14,'hall');monthEnd(town);town.deal=1;
 improve(7);build(3,'fiber');
 assert.equal(monthEnd(town),'council');
 assert(compute(town).votes>=4);town.permit=true;
 if(mode===2){
  improve(4);improve(5);improve(8);
  build(9,'school');improve(17);
  improve(7);improve(14);town.deal=2;
  improve(4);improve(5);improve(8);improve(3);
  build(12,'battery');build(13,'clinic');build(15,'recycle');
  improve(14);build(16,'hall');
  improve(17);
 }
 while(town.month<g.months-1)monthEnd(town);
 assert(!town.goal);
 const a=compute(town);
 assert(a.profit>=g.profit&&a.sold>=g.sold&&a.happy>=g.happy,JSON.stringify(a));
 assert.equal(monthEnd(town),'win');
 assert.equal(town.month,g.months);
 assert(town.goal&&goalProgress(town,compute(town)).ready);
 for(const field of ['sold','profit','happy']){
  assert(!goalProgress(town,{...a,[field]:g[field]-.01}).ready);
 }
 assert(!goalProgress({...town,permit:false},a).ready);
 assert(!goalProgress({...town,promise:{k:'school',due:50}},a).ready);
 assert(!goalProgress({...town,zone:{due:50}},a).ready);
 assert(!goalProgress({...town,opened:1},a).ready);
 console.log('Passed month',g.months,'win with',a.sold.toFixed(1),'sold,',a.profit.toFixed(1),'profit and',a.happy,'happiness.');
}

// Build the same scenery with the local Three.js geometry engine, without a GPU.
const THREE=await import('./vendor/three.cjs').then(m=>m.default);
const worldSource=['parcels','sim','operations','desk','residents','districts','world'].map(name=>readFileSync(new URL(name+'.js',import.meta.url),'utf8')).join('\n');
class TestRenderer{shadowMap={};setClearColor(){}setPixelRatio(){}setSize(){}}
const townMap=new Function('THREE','$','addEventListener','document',
 'const innerWidth=1200,innerHeight=760,devicePixelRatio=1;'+worldSource+';return {buildTown,housing,strips}')(
 {...THREE,WebGLRenderer:TestRenderer},()=>({}),()=>{},{body:{classList:{contains:()=>false}}});
for(const site of locations.keys()){
 const {buildTown,housing,strips}=townMap;
 buildTown(site);
 const barriers=strips.map(geo=>{
  geo.computeBoundingBox();
  const points=geo.getAttribute('position'),faces=geo.index.array,triangles=[];
  const v=i=>new THREE.Vector3().fromBufferAttribute(points,faces[i]);
  for(let j=0;j<faces.length;j+=3)triangles.push(new THREE.Triangle(v(j),v(j+1),v(j+2)));
  return {bounds:geo.boundingBox,triangles};
 });
 const plots=parcels[site].map(({x,z,w,d,angle})=>{
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  return new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x,0,z),new THREE.Vector3(w*c+d*s,1,d*c+w*s));
 });
 if(site===4){
  assert.equal(plots.length,25);
  const port=fresh(0,site,12);
  port.zone.approved=true;
  for(const [i,plot] of plots.entries()){
   const margin=plot.clone().expandByScalar(.2);
   assert(!barriers.some(r=>margin.intersectsBox(r.bounds)&&r.triangles.some(t=>margin.intersectsTriangle(t))),
    'Signal Quay lot '+(i+1)+' reaches a street or sidewalk');
   if(!port.sites[i].type)assert(place(port,i,'park'));
  }
 }
 assert(housing.length>=4);
 for(const [i,{box,kind}] of housing.entries()){
  const label=locations[site].name+' '+kind+' '+i;
  assert(!box.isEmpty(),label);
  assert(!housing.slice(0,i).some(h=>box.intersectsBox(h.box)),label+' overlaps another home');
  assert(!plots.some(plot=>box.intersectsBox(plot)),label+' overlaps a campus lot');
  const yard=box.clone().expandByScalar(.08);
  assert(!barriers.some(r=>yard.intersectsBox(r.bounds)&&r.triangles.some(t=>yard.intersectsTriangle(t))),label+' crosses a road or waterway');
 }
 console.log(locations[site].name,housing.length,'homes clear of roads, waterways, lots and other homes.');
}

const taxes=fresh();
const assessed=propertyTax(taxes);
assert.equal(assessed.value,taxes.sites.filter(t=>t.own).length*4+58);
assert.equal(assessed.rate,1.2);
assert(Math.abs(assessed.due-assessed.value*.001)<1e-9);
assert.equal(new Set(locations.map((_,i)=>propertyTax(fresh(1,i)).rate)).size,4);
taxes.sites[7].off=true;
assert.deepEqual(propertyTax(taxes),assessed);
taxes.sites[7].off=false;
assert(place(taxes,14,'hall'));
assert.deepEqual(propertyTax(taxes),assessed);
monthEnd(taxes);
assert.equal(propertyTax(taxes).value,assessed.value+18);
assert(upgrade(taxes,14));
assert.equal(propertyTax(taxes).value,assessed.value+36);
assert(acquire(taxes,1));
assert.equal(propertyTax(taxes).due,0);
assert(!voteOnTax(taxes,25));
taxes.zone.approved=true;
assert(propertyTax(taxes).due>0);
const voteTown=fresh();
assert.equal(taxProposal(voteTown,25).votes,4);
assert.equal(taxProposal(voteTown,50).votes,3);
assert(!voteOnTax(voteTown,100));
assert(voteOnTax(voteTown,50));
assert.equal(voteTown.taxRetry,3);
assert(!voteOnTax(voteTown,25));
for(let i=0;i<3;i++)monthEnd(voteTown);
const beforeTax=compute(voteTown);
assert(voteOnTax(voteTown,25));
const afterTax=compute(voteTown);
assert.equal(afterTax.tax.discount,25);
assert.equal(afterTax.happy,beforeTax.happy-1);
assert(Math.abs(afterTax.profit-beforeTax.profit-beforeTax.tax.full*.25)<1e-9);
assert(!voteOnTax(voteTown,25));
assert(acquire(voteTown,1));
voteTown.zone.approved=true;
assert.equal(propertyTax(voteTown).discount,0);
for(let i=0;i<11;i++)monthEnd(voteTown);
assert.equal(propertyTax(voteTown.other[0]).discount,25);
monthEnd(voteTown);
assert(visit(voteTown,0));
assert.equal(propertyTax(voteTown).discount,0);
voteTown.trust=20;
assert(voteOnTax(voteTown,50));
assert.equal(propertyTax(voteTown).discount,50);
assert.equal(voteTown.trust,15);
console.log('Passed city rates, tax assessments, council votes, cooldowns and 12-month relief at background sites.');

const legacy=fresh();
assert(acquire(legacy,2));legacy.zone.approved=true;
assert(visit(legacy,0));
for(const k of ['taxUntil','taxDiscount','taxRetry'])delete legacy.other[0][k];
assert(voteOnTax(legacy,25));assert(visit(legacy,2));
assert.equal(propertyTax(legacy).discount,0);
assert(visit(legacy,0));assert.equal(propertyTax(legacy).discount,25);

for(const [mode,initial] of [200,90,70].entries()){
 const budget=fresh(mode);
 assert.equal(budget.cash,initial);
 assert(place(budget,14,'hall'));
 assert.equal(budget.cash,initial-(mode?18:0));
 assert(place(budget,3,'grid'));
 assert.equal(budget.cash,initial-(mode?28:0));
}
console.log('Verified server hall and substation prices in all three modes.');

// Check that reports reflect the actual campus and never change simulation state.
assert.deepEqual(Object.keys(openingLines).sort(),Object.keys(catalog).sort());
assert.equal(new Set(Object.values(openingLines)).size,20);
const paper=fresh(0);
const reports=()=>localStories(paper,compute(paper)).join('\n');
assert.match(reports(),/Town library buying 9.7/);
assert.match(reports(),/Maplewick bills \$126k/);
assert(voteOnTax(paper,25));
assert.match(reports(),/25% tax break saves \$31.5k/);
assert(place(paper,14,'hall'));
assert.match(paper.news[0],/lot 15.*Feb 2026/);
monthEnd(paper);
assert.match(paper.news[0],/Feb 2026.*Ten more compute/);
assert.match(reports(),/wants 12 compute/);
paper.deal=3;
assert.match(reports(),/National cloud charges/);
paper.sites[4].off=true;
assert.match(reports(),/Grid squeeze/);
paper.sites[4].off=false;paper.sites[5].off=true;
assert.match(reports(),/Water limits cooling/);
paper.sites[5].off=false;paper.sites[8].off=true;
assert.match(reports(),/server heat/);
paper.sites[8].off=false;
assert(upgrade(paper,14));
assert.match(reports(),/30 compute, room for 24/);
assert.match(reports(),/Expansion poll/);
assert(acquire(paper,2));
assert.match(reports(),/Reedhaven requires a public meeting/);
assert.doesNotMatch(reports(),/Town library buying|Grid squeeze|tax break saves/);
assert(petition(paper,'meeting'));
assert.match(paper.news[0],/Public meeting booked/);
monthEnd(paper);if(paper.location!==2)assert(visit(paper,2));assert(petition(paper,'vote'));
assert.match(paper.news[0],/Council will vote in Apr 2026/);
for(const [i,site] of locations.entries()){
 const campus=fresh(1,i);
 if(campus.zone)campus.zone.approved=true;
 const snapshot=JSON.stringify(campus);
 const items=localStories(campus,compute(campus));
 assert(items.length>=3);
 assert(!items.some(h=>/NaN|undefined|Infinity/.test(h)),site.name);
 assert.equal(JSON.stringify(campus),snapshot);
}
for(let i=0;i<40;i++)headline(paper,'Story '+i);
headline(paper,'Story 39');
assert.equal(paper.news.length,32);assert.match(paper.news[1],/Story 38/);
console.log('Passed context-sensitive news, all 20 openings, multi-site coverage and bounded archives.');

// Play from a fresh company, with no deals from the inbox or cash injections.
// Wait for a profitable home campus to finance Glassport after the second renewal.
for(const mode of [0,1,2]){
 const s=fresh(mode);
 function tick(){
  assert(s.month<96,'Progress stalled');
  const event=monthEnd(s);
  assert(s.cash>=0);
  if(event==='council'){
   assert(compute(s).votes>=4);
   s.permit=true; // call the vote without a pledge
  }
 }
 function afford(price){while(mode&&s.cash<price)tick()}
 function build(i,k){
  afford(catalog[k][1]+(s.sites[i].own?0:4));const reason=invalid(s,i,k);assert(place(s,i,k),[reason,s.location,i,s.month].join(" "));
 }
 function improve(i){
  afford(Math.ceil(catalog[s.sites[i].type][1]*.75));assert(upgrade(s,i));
 }
 build(14,'hall');tick();s.deal=1;
 afford(60+14);
 assert(acquire(s,4));
 for(const step of ['meeting','pledge','vote'])assert(petition(s,step));
 tick();assert(s.zone.approved);
 build(0,'clinic');
 while(s.month<24)tick();
 assert(s.news.some(n=>n.includes('extends its temporary cap')));
 assert(!s.zone.due&&pauseLeft(s)===12);
 const cash=s.cash;
 assert(buyExemption(s));assert.equal(cash-s.cash,mode?12:0);
 improve(12);s.deal=1;improve(8);improve(12);tick();
 assert(s.permit);
 if(mode){
  improve(9);improve(11);build(10,'hall');tick();improve(10);s.deal=2;
 }
 if(mode===2){
  improve(8);improve(9);improve(11);improve(13);
  improve(10);build(16,'hall');build(2,'park');build(1,'battery');build(14,'recycle');
  improve(0);
 }
 while(!s.goal)tick();
 assert.equal(s.bailouts,0);
 console.log('Signal Quay win without optional requests or rescues, mode',mode,'month',s.month);
}

for(const mode of [0,1,2]){
 const t=fresh(mode);
 monthEnd(t);monthEnd(t);
 const m=t.desk.mail[0];
 assert.equal(m.id,'model');assert.equal(m.due-t.month,5-mode);
 const before=compute(t);
 assert(takeRequest(t,m,'accept'));assert(!takeRequest(t,m,'accept'));
 const during=compute(t);
 assert.equal(during.task,6);assert.equal(during.sold,before.sold);
 assert(during.profit>before.profit);
 while(t.month<6)monthEnd(t);
 assert(!t.desk.job&&t.effects.some(f=>f.key==='price'));
 const placementMonth=[14,10,8][mode];
 while(t.month<placementMonth)monthEnd(t);
 const college=t.desk.mail.find(e=>e.id==='apprentices');
 assert(takeRequest(t,college,'accept'));
 while(t.month<placementMonth+4)monthEnd(t);
 assert(t.effects.some(f=>f.key==='uptime'));
 assert(t.desk.mail.every(e=>e.due>t.month));
}
const flex=fresh();
place(flex,14,'hall');monthEnd(flex);monthEnd(flex);
const base=compute(flex);
assert(takeRequest(flex,flex.desk.mail[0],'flex'));
assert.equal(compute(flex).regular,base.regular);
assert(compute(flex).task>0&&compute(flex).draw>base.draw);
flex.deal=1;
assert.equal(compute(flex).task,0);
assert.equal(compute(flex).shortfall,0);
const firm=fresh();monthEnd(firm);monthEnd(firm);
assert(takeRequest(firm,firm.desk.mail[0],'accept'));
firm.sites[7].off=true;
assert.equal(compute(firm).shortfall,requests.model.fine);
assert.equal(compute(firm).extraSales,0);
while(firm.month<6)monthEnd(firm);
assert(!firm.effects.some(f=>f.key==='price'));
console.log('Passed inbox deadlines, capacity, earnings, follow-ups, placements and shortfall charges.');

const saveSource=readFileSync(new URL('saves.js',import.meta.url),'utf8');
const storage=new Map();
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const saves=new Function('localStorage','state','practice',source+'\n'+saveSource+'\nreturn {save,loadSave}')(localStorage,flex,false);
const old=fresh(1);assert(acquire(old,4));
delete old.crew;
for(const c of [old,...old.other]){delete c.desk;c.month=19;for(const t of c.sites)delete t.care}
const raw=JSON.stringify(old);
storage.set('tycoon.districts.v2.auto',raw);
const migrated=saves.loadSave('auto');
assert.equal(pauseLeft(migrated),0);
assert.equal(migrated.cash,old.cash);
assert.deepEqual(migrated.other[0].desk.mail,[]);
assert(await saves.save());
assert.deepEqual(saves.loadSave('auto'),JSON.parse(JSON.stringify(flex)));
assert.equal(storage.get('tycoon.districts.v2.auto'),raw);
assert(await saves.save('manual'));
storage.set('tycoon.districts.v5.auto','{"version":99}');
assert.equal(saves.loadSave('auto'),null);
assert(saves.loadSave('manual'));
console.log('Passed migration, original backups, independent slots and active job restore.');
for(const mode of [0,1,2]){
 const idle=fresh(mode);
 for(let n=0;n<100;n++){
  monthEnd(idle);
  assert(idle.cash>0&&compute(idle).profit>0);
  assert(idle.desk.mail.length<=1);
 }
 const outage=fresh(mode);monthEnd(outage);monthEnd(outage);
 assert(takeRequest(outage,outage.desk.mail[0],'accept'));
 outage.sites[7].off=true;
 assert.equal(compute(outage).shortfall,mode?requests.model.fine:0);
}
console.log('All three starting campuses stay profitable through 100 ignored months. Easy protects missed batches.');
// Run the real dispatcher without a browser. Leave every optional request alone.
const pacing=new Function('const fmt=n=>+n.toFixed(1);'+source+'\n'+readFileSync(new URL('inbox.js',import.meta.url),'utf8')+`
 let state,channel;
 const modal={open:false},tourStep=0;
 hideBanner=()=>{};
 announce=(kind,line,link='inbox')=>channel=link;
 return {urgentPromise,dispatch(s,result){
  state=s;channel=null;dispatchMonth(result);return channel;
 }};
`)();
for(const mode of [0,1,2])for(const multi of [false,true]){
 const portfolio=fresh(mode);
 if(multi){
  portfolio.cash=500;
  for(let i=1;i<locations.length;i++){
   assert(acquire(portfolio,i));portfolio.zone.approved=true;
  }
 }
 const recipients=new Set();
 let last=false,banners=0,stories=0;
 for(let year=0;year<3;year++){
  let letters=0,skipped=0;
  for(let m=0;m<12;m++){
   if(multi)visit(portfolio,m%5);
   const result=monthEnd(portfolio),channel=pacing.dispatch(portfolio,result);
   if(channel){
    assert(!last||channel==='crew');
    banners++;
   }
   last=!!channel;
   const all=[portfolio,...portfolio.other];
   const mail=all.flatMap(c=>c.desk.mail);
   assert(mail.length<=1);
   if(portfolio.crew.bulletin?.held===false){
    assert.equal(channel,'crew');
    assert(!mail.some(m=>m.at===portfolio.month));
    if((portfolio.month-2)%[6,4,3][mode]===0)skipped++;
   }
   for(const c of all)for(const item of c.desk.mail)if(item.at===portfolio.month){
    recipients.add(c.location);letters++;
    if(item.kind==='story')stories++;
   }
  }
  assert.equal(letters+skipped,mode+2);
 }
 assert.equal(recipients.size,multi?locations.length:1);
 assert(stories>=3&&banners>0&&banners<=15);
 console.log('36 months, mode',mode,'sites',recipients.size,'banner months',banners);
}
const hearingMonth=fresh();
assert(place(hearingMonth,14,'hall'));monthEnd(hearingMonth);
assert(place(hearingMonth,13,'hall'));
assert.equal(monthEnd(hearingMonth),'council');
assert.equal(hearingMonth.desk.mail.length,0);
assert.equal(pacing.dispatch(hearingMonth,'council'),null);
const busy=fresh(2);
for(let i=0;i<4;i++)monthEnd(busy);
assert(takeRequest(busy,busy.desk.mail[0],'accept'));
monthEnd(busy);
assert(busy.desk.job&&!busy.desk.mail.length,'No new requests while a job is active');
const overdue=fresh();
assert(acquire(overdue,1));overdue.zone.approved=true;
overdue.zone.due=4;overdue.zone.baseline=20;
assert(visit(overdue,0));
monthEnd(overdue);monthEnd(overdue);
assert.equal(pacing.urgentPromise(overdue).site.location,1);
assert.equal(overdue.desk.mail.length,0);
overdue.promise={k:'school',due:3};
assert.equal(pacing.urgentPromise(overdue).site,overdue);
assert(place(overdue,tutorialLot,'school'));
assert.equal(pacing.urgentPromise(overdue).site.location,1);
const oldMail=fresh();
oldMail.desk.mail.push(...['school','clinic'].map(id=>({kind:'offer',id,due:5,at:0,read:false})));
monthEnd(oldMail);monthEnd(oldMail);
assert.deepEqual(oldMail.desk.mail.map(m=>m.id),['school','clinic']);
while(oldMail.month<6)monthEnd(oldMail);
assert.equal(oldMail.desk.mail.length,1);
assert.equal(oldMail.desk.mail[0].kind,'story');
console.log('Passed company-wide pacing, busy periods, remote promises and overlapping legacy requests.');

// A service ticket is local. Its outcome and the people who respond are shared.
const ops=new Function('const fmt=n=>+n.toFixed(1);'+source+
 '\nreturn {service,startIncident,supportCrew,launchInvite,claimDiscovery,validOperations,systems,production,staffEffects,crewChange}')();
const drill=fresh();
assert(!ops.service(drill,7,'refit'));
assert(ops.supportCrew(drill,'train'));
assert(!ops.supportCrew(drill,'recruit'));
assert.equal(drill.cash,87);
for(let i=0;i<3;i++)monthEnd(drill);
assert(ops.supportCrew(drill,'recruit'));
assert(ops.service(drill,7,'refit'));
assert(!ops.service(drill,7,'refit'));
assert.equal(compute(drill).units,11);
assert.equal(builtArea(drill),2000);
assert.equal(layerMark(drill,compute(drill),7,'care').kind,2);
ops.startIncident(drill,drill,7,false);
assert.equal(drill.sites[7].care.fault,null);
assert(drill.crew.bulletin.held);
assert.equal(pacing.dispatch(drill,''),null);
const serviceTown=fresh();
ops.startIncident(serviceTown,serviceTown,7,false);
assert.equal(compute(serviceTown).units,9);
assert.equal(pacing.dispatch(serviceTown,''),'crew');
assert.equal(layerMark(serviceTown,compute(serviceTown),7,'care').kind,1);
monthEnd(serviceTown);
assert.equal(compute(serviceTown).units,10);
assert.equal(serviceTown.sites[7].care.fault,null);
serviceTown.sites[7].off=true;
const priorAge=serviceTown.sites[7].care.age;
monthEnd(serviceTown);
assert.equal(serviceTown.sites[7].care.age,priorAge);
assert(!ops.service(serviceTown,7,'tune'));
serviceTown.sites[7].off=false;
assert(ops.service(serviceTown,4,'tune'));assert(!ops.service(serviceTown,4,'tune'));
ops.startIncident(serviceTown,serviceTown,4,true);
assert.equal(serviceTown.sites[4].care.fault.loss,5);
assert.equal(compute(serviceTown).grid,14*.95);
const wallet=serviceTown.cash;
assert(ops.service(serviceTown,4,'repair'));
assert.equal(serviceTown.cash,wallet-1.5);
assert.equal(compute(serviceTown).grid,14);
assert(!ops.service(serviceTown,4,'repair'));
assert.equal(compute(drill).jobs,9);
for(const k of Object.keys(ops.systems)){
 const site=fresh();assert(place(site,14,k));monthEnd(site);
 const lot=site.sites[14],component=ops.systems[k][3];
 const full=ops.production(lot)[component];
 ops.startIncident(site,site,14,false);
 assert(ops.production(lot)[component]<full,k);
 for(let i=0;i<3;i++)monthEnd(site);
 assert(ops.service(site,14,'refit'));
 assert(ops.production(lot)[component]>full,k);
}
for(const key of ['store','battery']){
 const site=fresh();place(site,14,key);monthEnd(site);
 ops.startIncident(site,site,4,false);
 assert(!site.sites[4].care.fault);
}
const skilled=fresh();
skilled.crew.skills=70;
ops.startIncident(skilled,skilled,4,false);
assert(!skilled.sites[4].care.fault);
skilled.crew.morale=42;
ops.startIncident(skilled,skilled,4,false);
assert(skilled.sites[4].care.fault);
assert(Object.keys(ops.staffEffects).every(label=>cases.some(c=>c.slice(3,6).some(a=>a[0]===label))));
const graduate=fresh();
place(graduate,14,'school');
while(graduate.month<10)monthEnd(graduate);
assert(graduate.crew.skills>40);
const beforeClass=graduate.crew.skills;
assert(takeRequest(graduate,graduate.desk.mail.find(m=>m.id==='apprentices'),'accept'));
while(graduate.month<14)monthEnd(graduate);
assert(graduate.crew.skills>=beforeClass+10);
const rep=fresh();rep.crew.reputation=70;
while(rep.month<11)monthEnd(rep);
const balance=rep.cash+compute(rep).profit;monthEnd(rep);
assert.equal(rep.cash,balance+3);
console.log('Passed all equipment retrofits, staffing, training, redundancy, fees, reputation and repairs.');

// The visitor counts working accelerator levels, regardless of the selected site.
const visitor=fresh();
assert(!ops.claimDiscovery(visitor));
assert(place(visitor,14,'hall'));
for(let m=1;m<=8;m++)monthEnd(visitor);
assert(!ops.launchInvite(visitor));
assert(place(visitor,13,'ai'));
monthEnd(visitor);
assert(!ops.launchInvite(visitor));
visitor.permit=true; // Three levels already in operation after adding the second hall.
assert(upgrade(visitor,13));
visitor.sites[13].off=true;
monthEnd(visitor);assert(!ops.launchInvite(visitor));
visitor.sites[13].off=false;
monthEnd(visitor);
assert(ops.launchInvite(visitor)&&!visitor.crew.discovery.found);
const morale=visitor.crew.morale;
const archive=new Function('localStorage','state','practice',source+'\n'+saveSource+'\nreturn {save,loadSave}')(localStorage,visitor,false);
assert(await archive.save('invited'));
assert(!ops.launchInvite(archive.loadSave('invited')).found);
assert(ops.claimDiscovery(visitor));assert(!ops.claimDiscovery(visitor));
assert.equal(visitor.crew.morale,morale+3);
assert(await archive.save('keynote'));
const replay=archive.loadSave('keynote');
assert(ops.launchInvite(replay).found);
assert(!ops.claimDiscovery(replay));
assert.equal(replay.crew.morale,morale+3);
const remote=fresh(0);
assert(place(remote,14,'ai'));monthEnd(remote);
assert(acquire(remote,1));
remote.zone.approved=true;
assert(place(remote,remote.sites.findIndex(t=>t.own&&!t.type),'ai'));
remote.zone.approved=false;
monthEnd(remote);
assert(!ops.launchInvite(remote));
remote.zone.approved=true;
assert(visit(remote,0));monthEnd(remote);
assert(ops.launchInvite(remote));
assert(visit(remote,1));
assert(ops.claimDiscovery(remote));
assert(!ops.claimDiscovery(remote));
for(const found of [false,true]){
 const past={version:4,company:JSON.parse(storage.get('tycoon.districts.v5.invited')).company};
 past.company.crew.discovery={location:0,at:8,found};
 storage.set('tycoon.districts.v4.older',JSON.stringify(past));
 const migrated=archive.loadSave('older');
 assert(!ops.launchInvite(migrated)&&!ops.claimDiscovery(migrated));
 monthEnd(migrated);
 const start=migrated.crew.morale;
 assert(ops.claimDiscovery(migrated));
 assert.equal(migrated.crew.morale,start+(found?0:3));
}
const v3=fresh();assert(acquire(v3,4));v3.zone.approved=true;
while(v3.month<5)monthEnd(v3);
delete v3.crew;
for(const c of [v3,...v3.other])for(const t of c.sites)delete t.care;
const legacyEnvelope=JSON.stringify({version:3,company:v3});
storage.set('tycoon.districts.v3.legacyEnvelope',legacyEnvelope);
const restored=archive.loadSave('legacyEnvelope');
assert(restored.crew&&restored.sites[12].care&&restored.other[0].sites[7].care);
assert.deepEqual(restored.other[0].desk,v3.other[0].desk);
assert.equal(restored.cash,v3.cash);assert.equal(restored.month,5);
assert(await archive.save('legacyEnvelope'));assert.equal(storage.get('tycoon.districts.v3.legacyEnvelope'),legacyEnvelope);
console.log('Passed discovery conditions, one-time reward, reload and multi-site v3 migration.');

// Exercise imports separately from real browser storage and the running company.
const portability=(store,code=saveSource)=>new Function('localStorage',source+'\n'+code+
 '\nreturn {encodeCompany,decodeCompany,replaceAutosave,backupList,readSlot,loadSave,saveKey,saveVersion,undoKey,updateCredit}') (store);
const disk=new Map();
const store={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const portable=portability(store);
const {encodeCompany,decodeCompany,replaceAutosave,backupList,saveKey,saveVersion,undoKey}=portable;
const autoKey=saveKey(saveVersion,'auto'),manualKey=saveKey(saveVersion,'manual');
const sampleCompany=fresh();
monthEnd(sampleCompany);monthEnd(sampleCompany);
assert(takeRequest(sampleCompany,sampleCompany.desk.mail[0],'accept'));
assert(acquire(sampleCompany,4)&&petition(sampleCompany,'meeting')&&petition(sampleCompany,'pledge'));
const file=encodeCompany(sampleCompany);
assert.deepEqual(decodeCompany(file),sampleCompany);
assert.deepEqual(decodeCompany(raw),migrated);
assert.deepEqual(decodeCompany(legacyEnvelope),restored);
const oldAuto=JSON.stringify({version:4,company:visitor});
disk.set(saveKey(4,'auto'),oldAuto);
disk.set(manualKey,encodeCompany(flex));
const originalDisk=new Map(disk);
for(const edit of [
 d=>d.version=99,d=>d.game='something else',d=>d.company.sites[8].lv=10,
 d=>d.company.location=99,d=>d.company.other[0].location=d.company.location,
 d=>d.company.other[0].cash=200,d=>d.company.month=-1,d=>d.company.crew.skills=101,
 d=>d.company.crew.bulletin={location:4,i:0,at:2,detail:'Fault',held:false,major:true},
 d=>d.company.zone.outcome='<b>untrusted markup</b>',d=>d.company.sites[8].type='constructor',
 d=>d.company.other[0].desk.job.id='unknown',d=>d.company.sites.pop(),
 d=>d.company.effects=[{key:'unknown',n:10,end:5}],d=>d.company.stats=[{}],
 d=>d.company.crew.log=['<i>invalid</i>'],d=>d.company.sites[8].care.log=[[1,'not-a-service']],
 d=>d.company.other[0].news=[false],d=>d.company.cash='100',d=>d.company.constructor=true
]){
 const data=JSON.parse(file);edit(data);
 assert.throws(()=>decodeCompany(JSON.stringify(data)),edit.toString());
}
for(const bad of ['{','null','{}',' '.repeat(524289),file.replace('"version":5','"version":5,"__proto__":{}')])assert.throws(()=>decodeCompany(bad));
assert.deepEqual(disk,originalDisk,'Validation and preview must leave stored slots unchanged');
assert.throws(()=>replaceAutosave(sampleCompany,null),/changed/);
assert.deepEqual(disk,originalDisk);
replaceAutosave(sampleCompany,oldAuto);
assert.deepEqual(portable.loadSave('auto'),sampleCompany);
assert.equal(disk.get(saveKey(4,'auto')),oldAuto);
assert.equal(disk.get(undoKey),oldAuto);
assert.deepEqual(backupList()[0].company,visitor);
const beforeFailure=new Map(disk);
for(const failed of [autoKey,undoKey]){
 const limited=portability({...store,setItem(k,v){if(k===failed)throw Error('quota');disk.set(k,v)}});
 assert.throws(()=>limited.replaceAutosave(visitor,file),/quota/);
 assert.deepEqual(disk,beforeFailure);
}
replaceAutosave(backupList()[0].company,file);
assert.deepEqual(portable.loadSave('auto'),visitor);
assert.equal(disk.get(manualKey),originalDisk.get(manualKey));
assert.equal(disk.get(undoKey),file);
console.log('Passed portable saves, older formats, invalid files, import undo, concurrent change and storage failure checks.');

// Two independent sessions share one browser store. A menu preview is not a load.
function saveSession(localStorage,navigator){
 return new Function('localStorage','navigator',source+'\n'+saveSource+`
 let state=fresh(),practice=null;
 const warnings=[];
 onSaveIssue=reason=>warnings.push(reason);
 return {save,loadSave,checkAutosave,replaceAutosave,warnings,
  get state(){return state},get issue(){return saveIssue},get manual(){return manualIssue},
  resume(slot){state=loadSave(slot,true)},practice(value){practice=value}};
 `)(localStorage,navigator);
}
{
 const slots=new Map();
 let blocked=false;
 const shared={getItem:k=>slots.get(k)??null,setItem(k,v){
  if(blocked)throw Error('quota');slots.set(k,v);
 }};
 const a=saveSession(shared),b=saveSession(shared);
 for(const tab of [a,b])for(const key of ['auto','manual'])assert.equal(tab.loadSave(key),null);
 assert(await a.save());
 const first=slots.get(autoKey);
 b.checkAutosave();
 assert.equal(b.issue,'changed');
 assert(b.loadSave('auto'));
 assert.equal(await b.save(),false);
 assert.equal(slots.get(autoKey),first);
 b.resume('auto');
 assert.equal(b.issue,'');
 assert(await b.save('manual'));
 assert.equal(await a.save('manual'),false);
 assert.equal(a.manual,'changed');
 assert.equal(a.issue,'');
 blocked=true;
 assert(place(a.state,14,'hall'));
 assert.equal(await a.save(),false);
 assert.equal(await a.save(),false);
 assert.deepEqual(a.warnings,['storage']);
 assert.equal(slots.get(autoKey),first);
 blocked=false;
 a.practice({});assert.equal(await a.save(),false);a.practice(null);
 assert.equal(await a.save('manual'),false);
 assert.equal(a.issue,'storage');
 assert(await a.save());
 assert.deepEqual(a.warnings,['storage','']);
 // No storage event delivered. The comparison at write time must still protect the newer copy.
 b.state.deal=1;
 assert.equal(await b.save(),false);
 assert.equal(b.issue,'changed');
 assert.equal(b.loadSave('auto').sites[14].type,'hall');
 assert.equal(b.state.deal,1);
 assert.equal(await b.save(),false);
 b.resume('auto');
 assert.equal(b.issue,'');
 b.state.deal=1;
 assert(await b.save());
 assert.equal(b.loadSave('auto').deal,1);
 assert.equal(b.loadSave('auto').sites[14].type,'hall');
 const imported=fresh(2);
 a.replaceAutosave(imported,slots.get(autoKey));
 assert.equal(await b.save(),false);
 assert.equal(b.loadSave('auto').mode,2);
 b.checkAutosave();assert.equal(b.issue,'changed');
 slots.clear();
 a.checkAutosave();assert.equal(a.issue,'changed');
 assert.equal(await a.save(),false);
 assert.equal(slots.size,0);
}
{
 let available=false;
 const blocked=saveSession({
  getItem(){if(!available)throw Error('blocked');return file},
  setItem(){assert.fail('A preview must not allow a stale write')}
 });
 assert.equal(blocked.loadSave('auto'),null);
 assert.equal(await blocked.save(),false);
 assert.equal(blocked.issue,'storage');
 available=true;
 assert(blocked.loadSave('auto'));
 assert.equal(await blocked.save(),false);
 assert.equal(blocked.issue,'changed');
}
{
 // Queue concurrent saves, including two from the same tab, under one lock.
 let queue=Promise.resolve();
 const browser={locks:{request(key,write){return queue=queue.then(write)}}};
 const data=new Map(),shared={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const a=saveSession(shared,browser),b=saveSession(shared,browser);
 a.loadSave('auto');b.loadSave('auto');
 const first=a.save();a.state.deal=1;
 assert.deepEqual(await Promise.all([first,a.save(),b.save()]),[true,true,false]);
 assert.equal(a.issue,'');assert.equal(b.issue,'changed');
 assert.equal(a.loadSave('auto').deal,1);
}
console.log('Passed autosave failure, retry, stale tabs, manual checkpoints, import and concurrent save checks.');

// Simulate a later release that cuts monthly profit by $6M.
const later=portability(store,saveSource.replace('saveVersion=5,economyVersion=1','saveVersion=6,economyVersion=2'));
const previous=JSON.parse(file);
previous.profit+=6;
const adjusted=later.decodeCompany(JSON.stringify(previous));
assert.equal(later.updateCredit(sampleCompany),0);
const control=decodeCompany(file);
for(let n=6;n>0;n--){
 assert(Math.abs(later.updateCredit(adjusted)-n)<1e-8);
 assert.equal(companyProfit(adjusted),companyProfit(control));
 if(n===4){visit(adjusted,0);visit(control,0)}
 const difference=adjusted.cash-control.cash;
 monthEnd(adjusted);monthEnd(control);
 assert(Math.abs(adjusted.cash-control.cash-difference-n)<1e-8);
 assert.deepEqual(later.decodeCompany(later.encodeCompany(adjusted)),adjusted);
}
assert.equal(later.updateCredit(adjusted),0);
assert.equal(adjusted.transition,undefined);
assert.throws(()=>decodeCompany(later.encodeCompany(adjusted)));
console.log('Passed simulated economy update, six declining payments, no restart on save and no change to win metrics.');

for(const mode of [0,1,2]){
 const company=fresh(mode);
 // Long-run portfolio stress test. Turn off the acquisition budget only for setup.
 company.cash=500;
 for(let n=1;n<5;n++){assert(acquire(company,n));company.zone.approved=true}
 const shared=company.crew;
 let incidents=0,major=0;
 for(let n=1;n<=120;n++){
  visit(company,n%5);
  monthEnd(company);
  assert(ops.validOperations(company)&&shared===company.crew);
  assert.deepEqual(decodeCompany(encodeCompany(company)),company);
  assert(company.other.every(c=>!c.crew));
  const faults=[company,...company.other].flatMap(c=>c.sites.filter(t=>t.care?.fault));
  assert(faults.length<=1);
  if(shared.bulletin){
   incidents++;major+=Number(shared.bulletin.major);
   assert(n>[18,12,6][mode]);
  }
  assert(Number.isFinite(companyProfit(company)));
 }
 assert.equal(incidents,[9,18,28][mode]);
 assert.equal(major,[0,2,4][mode]);
 console.log('10 years, five sites, mode',mode,'incidents',incidents,'including major',major);
}
