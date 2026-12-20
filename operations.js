// All campuses share one crew and one incident calendar. Individual buildings
// retain their own service records when the player visits another campus.
function newCrew(){
 return {morale:70,skills:40,reputation:50,next:0,bulletin:null,discovery:null,log:[]};
}
function newCare(age=0){
 return {age,condition:100,shield:0,refit:false,fault:null,log:[]};
}
const serviceNames={
 routine:'Routine service completed',tune:'Preventive service',repair:'Expedited repair',
 restore:'Crew restored full output',refit:'Equipment retrofitted',upgrade:'Capacity upgraded',
 minor:'Minor fault',major:'Major incident',saved:'Safeguards held'
};
function logService(t,month,code){
 t.care.log.unshift([month,code]);
 t.care.log.length=min(6,t.care.log.length);
}
// One permanent retrofit per asset. Production faults leave fixed costs and
// installed floor area intact. Server power and heat track the active racks.
const systems={
 hall:['Rack fan failure','Smoke in a rack','Isolated rack bays','units',1,'compute','Separate bays let staff isolate faulty racks while the other servers run.'],
 ai:['Hot accelerator','Chip cooling leak','Cold plates','units',2,'compute','Metal plates carry heat away so hot AI chips can keep working at full speed.'],
 grid:['Relay trip','Transformer fire','Sectional switches','grid',2,'MW','Switches cut off the damaged section. Backup batteries can keep servers on while the supply switches over.'],
 wet:['Pump vibration','Pump room flood','Standby pump','wet',2,'cooling','A second pump keeps water circulating while the first one is serviced.'],
 dry:['Fan belt failure','Storm damage','Spare fans','dry',2,'cooling','Parallel fans share the load when one is stopped for service.'],
 water:['Valve leak','Burst supply pipe','Split tanks','supply',6,'kL/day','Isolating one tank allows the other to stay connected.'],
 fiber:['Damaged splice','Backhoe strike','Diverse routes','link',6,'network','A second path avoids the same trench and the same backhoe.'],
 solar:['Inverter trip','Hail damage','Independent strings','solar',1,'MW','Separate strings limit how many panels a single fault affects.'],
 gas:['Fuel filter clog','Fuel delivery cut','Dual filters','gas',2,'MW','Parallel filters allow one filter to be serviced while the other runs.'],
 battery:['Cell imbalance','Battery recall','Modular packs','reliable',1,'reliability','Modular packs can be replaced separately during a short grid dip.'],
 office:['Pager outage','Dispatch outage','Shift handover','reliable',1,'reliability','Written notes tell the next shift what broke and what the last crew already tried.']
};
function production(t){
 const base=catalog[t.type][5],p=systems[t.type],c=t.care;
 if(!p||!c||(!c.refit&&!c.fault))return base;
 const k=p[3],ratio=1-(c.fault?.loss||0)/100;
 const v={...base,[k]:(base[k]+(c.refit?p[4]:0))*ratio};
 if(k==='units')v.it*=ratio;
 return v;
}
const staffed=(s,t)=>!!t.type&&!t.off&&!offline(s)&&!(t.finish>s.month);
const serviceRate=[0,.5,.8];
function servicePrice(s,t,kind){
 if(kind==='refit')return s.mode?Math.ceil(catalog[t.type][1]/4):0;
 return (t.care.fault?.major?3:1)*serviceRate[s.mode];
}
function service(s,i,kind){
 const t=s.sites[i],c=t?.care;
 if(!c||!staffed(s,t))return false;
 if(kind==='refit'){
  if(!systems[t.type]||c.refit||c.age<3||c.fault)return false;
 }else if(kind==='repair'){
  if(!c.fault)return false;
 }else if(kind!=='tune'||c.fault||c.shield>s.month||!systems[t.type])return false;
 const price=servicePrice(s,t,kind);
 if(price>s.cash&&s.mode)return false;
 spend(s,price);
 if(kind==='refit')c.refit=true;
 c.fault=null;c.condition=100;c.shield=s.month+4;
 logService(t,s.month,kind);
 headline(s,catalog[t.type][0]+' · Lot '+(i+1)+' · '+serviceNames[kind]+'. Protected for three more months.');
 return true;
}
function crewChange(crew,month,detail,morale=0,skills=0,reputation=0){
 const delta=[];
 for(const [key,amount] of Object.entries({morale,skills,reputation})){
  const old=crew[key];
  crew[key]=clamp(old+amount,0,100);
  if(crew[key]!==old)delta.push((crew[key]>old?'+':'')+(crew[key]-old)+' '+key);
 }
 if(!delta.length)return;
 crew.log.unshift(dateOf(month)+' · '+detail+' · '+delta.join(', '));
 crew.log.length=min(6,crew.log.length);
}
const programmes={
 recruit:['Hire relief staff',2,14,0,'Rested staff cover extra shifts.'],
 train:['Run a repair drill',3,2,10,'Practice prepares technicians for equipment faults.']
};
function supportCrew(s,key){
 const p=programmes[key],c=s.crew;
 if(!Object.hasOwn(programmes,key)||c.next>s.month||s.mode&&s.cash<p[1]||c[p[3]?'skills':'morale']===100)return false;
 spend(s,p[1]);c.next=s.month+3;
 crewChange(c,s.month,p[0],p[2],p[3]);
 headline(s,key==='train'?'Emergency drill ends on time. Staff find the spare key before the spare manager.':'Relief team arrives. The night shift sees daylight voluntarily.');
 return true;
}
const staffEffects={
 'Start apprenticeships':[4,8,2],'Hire a contractor':[2,0,0],'Keep looking':[-3,0,0],
 'Hire relief staff':[10,1,0],'Slow the rollout':[5,0,0],'Negotiate a shift swap':[6,0,0],
 'Close for a picnic':[8,0,0],'Stagger shifts':[5,1,0],'Send a fruit basket':[-4,0,-1],
 'Publish payroll numbers':[1,0,4],'Start another training round':[3,7,2],'Count the printers':[-4,0,-5],
 'Match their offer':[8,3,0],'Promote an apprentice':[4,6,2],'Wish them well':[-2,-3,0],
 'Agree to a rota':[7,0,3],'Invite a mediator':[3,1,2],'Keep the old schedule':[-5,0,-3]
};
function ageAssets(s,crew){
 for(const t of s.sites){
  if(!t.care)continue;
  const c=t.care;
  if(c.fault){
   c.fault=null;c.condition=100;
   logService(t,s.month,'restore');
   headline(s,catalog[t.type][0]+' repaired. Full capacity restored by the crew.');
  }
  if(!staffed(s,t)||t.finish===s.month)continue;
  c.age++;
  if(c.shield>s.month)continue;
  c.condition-=crew.morale<50?3:2;
  if(c.condition<=86){
   c.condition=100;logService(t,s.month,'routine');
  }
 }
}
function incidentCalendar(month,mode){
 const first=[20,14,8][mode],interval=[12,6,4][mode];
 // Defer January work to let the annual report and council vote go first.
 const slot=month%12===1?month-1:month;
 if(month%12===0||slot<first||(slot-first)%interval)return null;
 const number=1+(slot-first)/interval;
 return {number,major:number%[10,8,6][mode]===0};
}
function startIncident(company,site,i,major){
 const t=site.sites[i],c=t.care,team=company.crew,p=systems[t.type],a=compute(site);
 const has=k=>site.sites.some(v=>v.type===k&&staffed(site,v));
 const protection=c.shield>site.month?'Preventive service':has('store')?'On-site spare parts':
  t.type==='grid'&&a.b.ups?'UPS ride-through':c.refit?p[2]:
  team.skills>=70&&team.morale>=60?'Experienced crew':'';
 const loss=protection&&!major?0:protection?5:
  (major?25:10)+(c.condition<90?3:0)-(team.skills>=55?3:0);
 const title=p[major?1:0];
 if(loss){
  c.fault={major,loss};c.condition-=major?30:15;
  logService(t,site.month,major?'major':'minor');
 }else logService(t,site.month,'saved');
 const after=compute(site);
 const held=after.sold+.0001>=a.sold;
 const detail=!loss?protection+' prevented downtime.':
  'Output reduced '+loss+'% for one month. '+(held?'Spare capacity covered deliveries.':'Crew is restoring service.');
 const message=locations[site.location].name+' · '+title+' · '+detail;
 team.bulletin={at:site.month,location:site.location,i,major,detail,held};
 headline(site,message);
 if(!held)crewChange(team,site.month,title,-2,1,0);
 else crewChange(team,site.month,'Deliveries protected',1,1,2);
}
function runOperations(s,reports){
 const team=s.crew,all=campuses(s).filter(c=>!offline(c)).sort((a,b)=>a.location-b.location);
 team.bulletin=null;
 if(s.month%3===0){
  const trained=reports.some(a=>a.b.training);
  const rushed=reports.some(a=>a.penalty>0);
  crewChange(team,s.month,trained?'Trade school placements':rushed?'Delivery pressure':'Quarterly review',
   rushed?-3:team.morale<75?2:0,trained?3:0,rushed?-2:1);
 }
 if(s.month%12===0&&team.reputation>=70){
  s.cash+=3;headline(s,'Customer referrals earn $3M. The sales team takes credit for the repair crew.');
 }
 // Commissioned accelerator levels count across the whole company. An older
 // save may have earned the morale bonus from the previous hidden encounter.
 if(team.discovery?.kind!=='jacket'){
  const fleet=all.flatMap(site=>site.sites.filter(t=>t.type==='ai'&&staffed(site,t))
   .map(t=>({site,levels:t.lv})));
  if(fleet.reduce((sum,row)=>sum+row.levels,0)>=2){
   const host=fleet.find(row=>row.site===s)||fleet[0];
   team.discovery={kind:'jacket',location:host.site.location,at:s.month,found:false,credited:!!team.discovery?.found};
  }
 }
 const cycle=incidentCalendar(s.month,s.mode);
 if(!cycle)return;
 const options=all.flatMap(site=>site.sites.flatMap((t,i)=>staffed(site,t)&&systems[t.type]&&t.care.age>=3?[{site,i,t}]:[]));
 if(!options.length)return;
 // Vary the equipment at risk without rolling again on a save reload.
 const kinds=[...new Set(options.map(o=>o.t.type))];
 const kind=kinds[(cycle.number-1)%kinds.length];
 const targets=options.filter(o=>o.t.type===kind).sort((a,b)=>a.t.care.condition-b.t.care.condition);
 const {site,i}=targets[0];
 startIncident(s,site,i,cycle.major);
}
function launchInvite(s){
 const d=s.crew.discovery;
 return d?.kind==='jacket'?d:null;
}
function claimDiscovery(s){
 const d=launchInvite(s);
 if(!d||d.found)return false;
 d.found=true;
 if(!d.credited)crewChange(s.crew,s.month,'Surprise chip keynote',3);
 const host=campuses(s).find(c=>c.location===d.location);
 headline(host,'Jenson Hsu unveils a chip twice as efficient. Sales immediately triples the workload. Local utility sends flowers.');
 return true;
}

function validOperations(s){
 const score=x=>Number.isInteger(x)&&x>=0&&x<=100;
 const time=x=>Number.isInteger(x)&&x>=0;
 const u=s.crew,b=u.bulletin,d=u.discovery;
 const owned=id=>campuses(s).find(c=>c.location===id);
 if(![u.skills,u.morale,u.reputation].every(score)||!time(u.next)||!u.log.every(v=>typeof v==='string'))return false;
 if(d&&(!owned(d.location)||!time(d.at)||d.at>s.month||typeof d.found!=='boolean'))return false;
 if(d?.kind!==undefined&&(d.kind!=='jacket'||typeof d.credited!=='boolean'))return false;
 if(b&&(!systems[owned(b.location)?.sites[b.i]?.type]||b.at!==s.month||typeof b.detail!=='string'||typeof b.major!=='boolean'))return false;
 return campuses(s).every(c=>c.sites.every(t=>{
  if(!t.type)return !t.care;
  const a=t.care;
  return a&&time(a.age)&&score(a.condition)&&time(a.shield)&&typeof a.refit==='boolean'&&
   (!a.fault||systems[t.type]&&score(a.fault.loss)&&a.fault.loss<=30&&typeof a.fault.major==='boolean')&&
   Array.isArray(a.log)&&a.log.every(([date,key])=>time(date)&&Object.hasOwn(serviceNames,key));
 }));
}
