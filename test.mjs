import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=['parcels.js','sim.js','events.js','art.js','residents.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
const {fresh,compute,monthEnd,place,invalid,cases,catalog,people,modNames,buyLot,acquire,visit,companyProfit,petition,zoneVotes,offline,cityFor,builtArea,pauseLeft,upgrade,locations,parcels,parcelAt,parcelPosition,tutorialLot,council,residents,portrait,localView,expansionRequest}=new Function('const pi=Math.PI,fmt=n=>n.toFixed(1);'+source+'\nreturn {fresh,compute,monthEnd,place,invalid,cases,catalog,people,modNames,buyLot,acquire,visit,companyProfit,petition,zoneVotes,offline,cityFor,builtArea,pauseLeft,upgrade,locations,parcels,parcelAt,parcelPosition,tutorialLot,council,residents,portrait,localView,expansionRequest}')();
assert.equal(Object.keys(catalog).length,20);
assert.equal(cases.length,30);
assert.equal(people.length,16);
for(const [id,title,line,a,b,c,info] of cases){
 assert(people[id]&&title&&line&&info);
 assert([a,b,c].some(([,cost])=>cost<=0));
 for(const [label,cost,trust,k,n,m] of [a,b,c]){
  assert(label&&Number.isFinite(cost+trust));
  if(k)assert(modNames[k]&&Number.isFinite(n)&&m>0);
 }
}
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
assert.equal(monthEnd(s),'event');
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
assert.equal(pauseLeft(quay),0);
assert(upgrade(quay,12));
assert.equal(builtArea(quay),7000);
assert(!place(quay,14,'hall')); // The separate three-hall permit still applies.
quay.permit=true;
assert(place(quay,14,'hall'));
assert.equal(pauseLeft(fresh(0,4,13)),0);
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
console.log('Passed city zoning, public preferences, meetings, floor area limits, upgrades and automatic expiry.');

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
