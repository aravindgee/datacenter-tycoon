// A campus owns its inbox, jobs and follow-ups. Save stable IDs, never HTML.
function newDesk(){return {mail:[],job:null,follow:[],exempt:false}}
const requests={
 model:{person:9,from:'Alden AI',title:'A small training run',units:6,rate:.65,months:3,fine:.8,
  pitch:'Could you train our meeting summarizer? It should tell us which meetings could have been emails.',
  result:'The new model cancelled its own launch meeting. Alden AI signs a referral deal.'},
 apprentices:{person:5,from:'Municipal college',title:'Twenty paid placements',cost:4,trust:6,
  pitch:'We have twenty graduates, three spare hard hats and a practical exam on cooling systems. Could you host our next class?',
  result:'The first class graduates. A former student catches a loose cable before it takes out a rack.'},
 film:{person:13,from:'Lantern Pictures',title:'Render the last scene',units:12,rate:.72,months:2,fine:1,
  pitch:'The director wants a more convincing sunset. Our first attempt has already won a daytime award.',
  result:'The film premieres locally. Your technicians get a credit just ahead of the catering truck.'},
 weather:{person:2,from:'Watershed laboratory',title:'Run a flood forecast',units:4,rate:.31,months:3,fine:.3,
  pitch:'We need a few thousand virtual rainstorms before the next real one.',
  result:'The lab publishes a better flood map and shares its cooling research with your engineers.'},
 launch:{person:17,from:'Marsden Orbital',title:'Rehearse a satellite launch',units:18,rate:.8,months:4,fine:1.5,
  pitch:'I posted a launch date over breakfast. Can your servers tell us which year I meant?',
  result:'The satellite reaches orbit. It takes three ground stations to receive the first photo of a car.'},
 school:{person:12,from:'School board',title:'Sponsor a computer lab',cost:3,trust:5,
  pitch:'The school has a cloud computing class. So far we have been going outside and pointing up.',
  result:'Students build a live power meter. Parents discover what the cloud draws after school.'},
 games:{person:13,from:'Lan Party Studios',title:'Launch weekend',units:9,rate:.68,months:2,fine:.9,
  pitch:'We promised a seamless online world. We would settle for a working login screen.',
  result:'The servers survived opening night. The studio recommends your team to its publisher.'},
 clinic:{person:5,from:'Regional hospital',title:'Process a scan backlog',units:5,rate:.46,months:4,fine:.7,
  pitch:'Our imaging team has a backlog. Can you run a batch of anonymized research scans?',
  result:'The research team finishes its backlog and publishes the results for other hospitals.'}
};
const offerOrder=Object.keys(requests);
const renewals=[
 'Staff need another year to finish the impact study.',
 'The independent review of last year’s study needs an independent reviewer.',
 'The consultation was well attended. Council will consult the people who missed it.',
 'The election is approaching. The report will be safer in a drawer.',
 'The temporary sign has qualified for heritage protection.'
];
function renewal(s){
 const year=Math.floor(s.month/12);
 return {year,votes:4+(year+1)%3,reason:renewals[(year-1)%renewals.length]};
}
// Supply shocks and public policy arrive independently of the player's choices.
const wire=[
 [16,'Off-peak power deal clears cabinet','After an exhaustive review, we have concluded that night is cheaper.','bill',-.16,3],
 [15,'Imported switchgear held at the border','The exemptions list is final. A more final list arrives on Friday.','grid',-2,2],
 [14,'New transmission line opens','Folks, the power line is ready. The expressway beside it was just good planning.','grid',5,4],
 [9,'Investors ask AI firms for receipts','We are moving from a growth phase to a phase in which we explain the growth phase.','price',-.12,3],
 [2,'Low river levels trigger pumping limits','The river is taking a short break from being a cooling system.','supply',-12,3],
 [10,'New chips sell out before lunch','If you missed the launch, the next launch is already in the queue.','price',.12,2],
 [16,'Domestic cloud rebate begins','Our national data strategy now has a budget as well as a very handsome cover.','price',.09,4],
 [13,'Regional fibre route cut','The backup line and the original line met the same shovel.','uptime',-4,2],
 [17,'Launch postponed, grid gets a breather','This is a successful test of our postponement procedures.','bill',-.18,2],
 [8,'Summer peak rates approved','I used to check the weather before running the dryer. Now I check the stock market.','bill',.22,3],
 [12,'New technician certification takes effect','A plug labelled do not unplug is finally on the practical exam.','uptime',2,4],
 [11,'Reservoir refills after record rain','For once the clouds are supplying the water.','supply',14,3]
];
function wireAt(month){
 if(month<5||(month-5)%6)return null;
 return wire[((month-5)/6)%wire.length];
}
function storyKind(i){
 const p=cases[i][0];
 return [1,6,14,15].includes(p)?'Government bulletin':[9,10,7].includes(p)?'Business enquiry':[0,3,13].includes(p)?'Internal operations':'Community request';
}
function mailInfo(m){
 if(m.kind==='story')return {kind:storyKind(m.id),title:cases[m.id][1]};
 const r=requests[m.id];
 return {kind:r.cost?'Community request':'Business enquiry',title:r.title};
}
function deliver(s,kind,id){
 const m={kind,id,at:s.month,due:s.month+5-s.mode,read:false};
 s.desk.mail.push(m);
 const info=mailInfo(m);
 headline(s,info.kind+' · '+info.title+'. Reply before '+dateOf(m.due)+'.');
}
function queueStory(s,preferWorkplace){
 const voices=cityFor(s).voices;
 if(s.seen.length>=cases.length)s.seen=[];
 const bag=cases.flatMap(([p],i)=>s.seen.includes(i)?[]:voices.includes(p)?[i,i,i]:[i]);
 // Every third story slot favours a workplace question.
 const workplace=bag.filter(i=>cases[i].slice(3,6).some(([label])=>staffEffects[label]));
 const deck=preferWorkplace&&workplace.length?workplace:bag;
 const id=deck[Math.floor(Math.random()*deck.length)];
 s.seen.push(id);deliver(s,'story',id);
}
function takeRequest(s,m,choice){
 const d=s.desk,r=requests[m.id];
 if(!d.mail.includes(m)||m.kind!=='offer'||m.due<=s.month||!r||offline(s))return false;
 if(choice==='decline'){
  headline(s,r.from+' receives a polite no. The servers remain available.');
 }else if(r.cost){
  if(choice!=='accept'||s.mode&&s.cash<r.cost)return false;
  spend(s,r.cost);s.trust+=r.trust;d.follow.push({id:m.id,at:s.month+4});
  headline(s,r.from+' gets the go-ahead. Community update due '+dateOf(s.month+4)+'.');
 }else{
  if(d.job||!['accept','flex'].includes(choice))return false;
  d.job={id:m.id,end:s.month+r.months,flex:choice==='flex',met:true};
  headline(s,r.from+' books '+(d.job.flex?'spare':'priority')+' compute until '+dateOf(d.job.end)+'.');
 }
 d.mail.splice(d.mail.indexOf(m),1);return true;
}
// Only flag promises still short after buildings already in progress open.
function urgentPromise(company){
 const pending=[];
 for(const c of campuses(company)){
  const by=c.month+2;
  if(c.promise&&c.promise.due<=by&&!c.sites.some(t=>t.type===c.promise.k&&!t.off&&!(t.finish>c.promise.due)))
   pending.push({site:c,...c.promise});
  if(c.zone?.due&&c.zone.due<=by&&!agreementMet(c,c.zone.due))
   pending.push({site:c,k:hearings[c.location][2],due:c.zone.due,zoning:true});
 }
 return pending.sort((a,b)=>a.due-b.due)[0];
}
// Use one company calendar. Busy slots lapse instead of building a backlog.
const requestInterval=[6,4,3];
function distributeMail(company){
 const t=company.month,slot=(t-2)/requestInterval[company.mode];
 if(slot<0||!Number.isInteger(slot))return;
 const all=campuses(company);
 if(company.crew.bulletin?.held===false||urgentPromise(company))return;
 if(all.some(c=>c.desk.mail.length||c.desk.job))return;
 const eligible=all.filter(c=>!offline(c)&&t-c.opened>=2).sort((a,b)=>a.location-b.location);
 if(!eligible.length)return;
 const site=eligible[slot%eligible.length];
 if(slot%2)queueStory(site,slot%6===3);
 else deliver(site,'offer',offerOrder[(slot/2)%offerOrder.length]);
}
function updateDesk(s,a,crew){
 const d=s.desk,t=s.month;
 if(cityFor(s).cap&&t%12===0){
  const {votes,reason}=renewal(s);
  headline(s,'Glassport extends its temporary cap 12 months, '+votes+'–'+(7-votes)+'. '+reason+(d.exempt?' Your exemption stands.':''));
 }
 if(offline(s))return;
 if(d.job){
  const j=d.job,r=requests[j.id];
  if(a.task+.0001<r.units)j.met=false;
  if(t>=j.end){
   if(j.met||!j.flex)crewChange(crew,t,r.from+' delivery',0,0,j.met?4:-2);
   if(j.met)d.follow.push({id:j.id,at:t+1});
   headline(s,r.from+' contract ended. '+(j.met?'Every batch delivered.':j.flex?'Only spare cycles were billed.':'Missed batches incurred penalties.'));
   d.job=null;
  }
 }
 for(const f of d.follow)if(f.at===t){
  if(f.id==='apprentices')crewChange(crew,t,'Apprentices graduate',4,10,3);
  const [key,n]=f.id==='apprentices'?['uptime',3]:f.id==='weather'?['bill',-.1]:['model','games'].includes(f.id)?['price',.06]:['trust',3];
  if(key==='trust')s.trust+=n;
  else s.effects.push({key,n,end:t+6});
  headline(s,requests[f.id].result+' '+(key==='trust'?'+3 happiness.':effectText(key,n,6)));
 }
 d.follow=d.follow.filter(f=>f.at>t);
 d.mail=d.mail.filter(m=>m.due>t);
 const w=wireAt(t);
 if(w){
  const [p,title,,key,n,duration]=w;
  s.effects.push({key,n,end:t+duration,wire:t});
  headline(s,title+'. '+people[p][0]+' · '+effectText(key,n,duration));
 }
}
function validDesk(c){
 const d=c.desk,t=c.month;
 const future=v=>Number.isInteger(v)&&v>t;
 const offer=id=>typeof id==='string'&&Object.hasOwn(requests,id);
 return !!d&&typeof d.exempt==='boolean'&&
  (!d.job||offer(d.job.id)&&requests[d.job.id].units&&future(d.job.end)&&typeof d.job.flex==='boolean'&&typeof d.job.met==='boolean')&&
  Array.isArray(d.follow)&&d.follow.every(f=>future(f.at)&&offer(f.id))&&
  Array.isArray(d.mail)&&d.mail.every(m=>future(m.due)&&Number.isInteger(m.at)&&typeof m.read==='boolean'&&
    (m.kind==='offer'?offer(m.id):m.kind==='story'&&Number.isInteger(m.id)&&!!cases[m.id]))&&
  c.effects.every(e=>!e.wire||Number.isInteger(e.wire)&&wireAt(e.wire));
}
