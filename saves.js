// Storage versions are independent of public release numbers. Always bump
// the storage version with an economy revision so rollback keeps its own slots.
const saveVersion=5,economyVersion=1,maxSaveBytes=512*1024;
const saveKey=(version,slot)=>'tycoon.districts.v'+version+'.'+slot;
const undoKey='tycoon.districts.beforeImport';
function encodeCompany(s){
 return JSON.stringify({game:'too-big-to-cool',version:saveVersion,economy:economyVersion,profit:companyProfit(s),company:s});
}
// Remember what this tab actually loaded or wrote. Looking at the list of
// saves must never authorize overwriting a different tab's newer company.
const savedCopies=new Map();
let saveIssue='',manualIssue='',onSaveIssue=()=>{};
function setSaveIssue(reason){
 if(saveIssue===reason)return;
 saveIssue=reason;
 onSaveIssue(reason);
}
function currentCopy(slot){return readSlot(slot)?.raw??null}
function changedSlot(slot){return currentCopy(slot)!==(savedCopies.get(slot)??null)}
function checkAutosave(){
 try{if(changedSlot('auto'))setSaveIssue('changed')}
 catch{setSaveIssue('storage')}
}
function withSaveLock(write){
 // Serialize the comparison and write across tabs. Keep the comparison on
 // browsers without Web Locks, including restricted offline contexts.
 const locks=typeof navigator!=='undefined'&&navigator.locks;
 return locks?locks.request('tycoon.districts.save',write):write();
}
async function save(slot='auto'){
 if(practice)return false;
 const company=state;
 function status(reason){
  if(slot==='auto')setSaveIssue(reason);
  if(slot==='manual')manualIssue=reason;
  return !reason;
 }
 try{
  const encoded=encodeCompany(company);
  return await withSaveLock(()=>{
   if(company!==state&&company!==practice?.state)return false;
   if(changedSlot(slot))return status('changed');
   localStorage.setItem(saveKey(saveVersion,slot),encoded);
   savedCopies.set(slot,encoded);
   return status('');
  });
 }catch{return status('storage')}
}

// Only accept the fields the simulation owns. No merging arbitrary file keys
// into a live company, and no recursive traversal of unknown objects.
function record(value,required,optional={}){
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 for(const key of Object.keys(required))if(!Object.hasOwn(value,key))return false;
 return Object.keys(value).every(key=>{
  const schema=Object.hasOwn(required,key)?required:optional;
  return Object.hasOwn(schema,key)&&schema[key](value[key]);
 });
}
const listOf=(limit,check)=>items=>Array.isArray(items)&&items.length<=limit&&items.every(item=>check(item));
const maybe=check=>v=>v===null||check(v);
const flag=v=>typeof v==='boolean';
const plainText=v=>typeof v==='string'&&v.length<=1024&&!/[<>\u0000]/.test(v);
const between=(low,high)=>v=>Number.isFinite(v)&&v>=low&&v<=high;
const integer=(low,high)=>v=>Number.isInteger(v)&&v>=low&&v<=high;
const count=integer(0,10000000),amount=between(-1e12,1e12);
const named=table=>v=>typeof v==='string'&&Object.hasOwn(table,v);
const locationId=integer(0,locations.length-1);
const caseId=integer(0,cases.length-1);
function validLot(t){
 if(!t?.type)return record(t,{own:flag});
 const fault=f=>record(f,{major:flag,loss:integer(1,30)});
 const logEntry=e=>Array.isArray(e)&&e.length===2&&count(e[0])&&named(serviceNames)(e[1]);
 const care=c=>record(c,{age:count,condition:integer(0,100),shield:count,refit:flag,fault:maybe(fault),log:listOf(6,logEntry)});
 return record(t,{own:v=>v===true,type:named(catalog),lv:integer(1,3),care},{finish:count,off:flag});
}
function validMail(d){
 const offer=named(requests);
 const mail=m=>record(m,{kind:k=>k==='story'||k==='offer',id:m?.kind==='story'?caseId:offer,at:count,due:count,read:flag});
 const job=j=>record(j,{id:offer,end:count,flex:flag,met:flag});
 const follow=f=>record(f,{id:offer,at:count});
 return record(d,{mail:listOf(16,mail),job:maybe(job),follow:listOf(16,follow),exempt:flag});
}
function validTeam(u){
 const bulletin=b=>record(b,{at:count,location:locationId,i:count,major:flag,detail:plainText,held:flag});
 const discovery=d=>record(d,{location:locationId,at:count,found:flag},{kind:v=>v==='jacket',credited:flag});
 const score=integer(0,100);
 return record(u,{morale:score,skills:score,reputation:score,next:count,bulletin:maybe(bulletin),discovery:maybe(discovery),log:listOf(6,plainText)});
}
function validCompany(s){
 const zone=z=>record(z,{approved:flag,meeting:count,pledge:flag,lobby:flag,refused:count,vote:count,due:count,outcome:plainText},{baseline:count});
 const effect=e=>record(e,{key:named(modNames),n:between(-1000,1000),end:count},{wire:count});
 const stat=a=>record(a,{profit:amount,happy:integer(0,100),sold:between(0,1e6),rel:between(0,100)});
 const campus={location:locationId,mode:integer(0,modes.length-1),month:count,opened:count,zone:maybe(zone),
  sites:listOf(100,validLot),deal:integer(0,deals.length-1),trust:amount,permit:flag,hearing:count,desk:validMail,
  effects:listOf(64,effect),seen:listOf(cases.length,caseId),news:listOf(32,plainText),stats:listOf(12,stat),
  promise:maybe(p=>record(p,{k:named(catalog),due:count})),goal:flag,hasAdded:flag,
  taxDiscount:v=>[0,25,50].includes(v),taxUntil:count,taxRetry:count};
 const credit=c=>record(c,{end:integer(s.month+1,s.month+6),loss:between(0,1e6)});
 if(!record(s,{...campus,cash:amount,bailouts:count,crew:validTeam,
  other:listOf(locations.length-1,c=>record(c,campus))},{transition:credit}))return false;
 const ids=new Set();
 for(const c of campuses(s)){
  if(ids.has(c.location)||c.mode!==s.mode||c.month!==s.month||c.opened>c.month)return false;
  ids.add(c.location);
  if(c.location&&!c.zone||c.sites.length!==parcels[c.location].length)return false;
  if(c.sites.some((t,i)=>!t.own&&parcels[c.location][i].own||t.finish>c.month+1))return false;
  if(!validDesk(c)||c.desk.mail.some(m=>m.at>c.month)||c.effects.some(e=>e.wire>c.month))return false;
 }
 return ids.has(0)&&validOperations(s)&&campuses(s).every(c=>Number.isFinite(compute(c).profit));
}

// Each migration works only on the freshly parsed copy. Original storage keys
// are read-only here, including when previewing a file or a previous version.
function migrateCompany(s,version){
 if(!Array.isArray(s?.other)||s.other.length>=locations.length)throw Error();
 for(const c of campuses(s)){
  if(!Array.isArray(c.sites)||c.sites.length!==parcels[c.location]?.length)throw Error();
  if(version===2){
   c.desk=newDesk();
   if(cityFor(c).cap&&c.month>=12)c.desk.exempt=true;
  }
  if(version<4)for(const t of c.sites)if(t.type)t.care=newCare(offline(c)?0:max(0,c.month-max(c.opened,t.finish||0)));
  if(version<5)for(const [key,value] of Object.entries(noRelief))if(!Object.hasOwn(c,key))c[key]=value;
 }
 if(version<4)s.crew=newCrew();
 return s;
}
function decodeCompany(raw,expected){
 if(typeof raw!=='string'||raw.length>maxSaveBytes)throw Error();
 const data=JSON.parse(raw);
 const version=Object.hasOwn(data,'version')?data.version:2;
 if(!integer(2,saveVersion)(version)||expected!==undefined&&version!==expected)throw Error();
 const fields={version:count,company:v=>!!v};
 if(version>=5){
  if(!record(data,{...fields,game:v=>v==='too-big-to-cool',economy:integer(1,economyVersion),profit:amount}))throw Error();
 }else if(version!==2&&!record(data,fields))throw Error();
 const s=migrateCompany(version===2?data:data.company,version);
 if(!validCompany(s))throw Error();
 if(version>=5&&data.economy<economyVersion){
  const loss=data.profit-companyProfit(s);
  if(loss>0&&loss<=1e6)s.transition={end:s.month+6,loss};
 }
 return s;
}
function readSlot(slot,latest=saveVersion){
 for(let v=latest;v>=2;v--){
  const raw=localStorage.getItem(saveKey(v,slot));
  if(raw!==null)return {raw,version:v};
 }
 return null;
}
function loadSave(slot,resume=false){
 // If the initial read fails, a later menu preview must not silently adopt
 // a save that this tab has never loaded.
 const firstRead=!savedCopies.has(slot);
 if(firstRead)savedCopies.set(slot,null);
 try{
  const item=readSlot(slot);
  const company=item&&decodeCompany(item.raw,item.version);
  if(firstRead||(resume&&company))savedCopies.set(slot,item?.raw??null);
  if(resume&&company&&slot==='auto')setSaveIssue('');
  return company;
 }catch{return null}
}
function replaceAutosave(company,previous){
 const encoded=encodeCompany(company);
 const current=currentCopy('auto');
 if(current!==previous)throw Error('changed');
 const undo=localStorage.getItem(undoKey);
 if(current!==null)localStorage.setItem(undoKey,current);
 try{localStorage.setItem(saveKey(saveVersion,'auto'),encoded)}
 catch(error){
  if(current!==null){
   if(undo===null)localStorage.removeItem(undoKey);
   else localStorage.setItem(undoKey,undo);
  }
  throw error;
 }
 savedCopies.set('auto',encoded);
 setSaveIssue('');
}

function exportCompany(){
 const url=URL.createObjectURL(new Blob([encodeCompany(state)],{type:'application/json'}));
 const a=document.createElement('a');
 const month=state.month;
 a.download='Too-Big-to-Cool_'+locations[state.location].city+'_'+(2026+Math.floor(month/12))+'-'+String(month%12+1).padStart(2,'0')+'.json';
 a.href=url;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function backupList(){
 const backups=[];
 function add(title,raw,version){
  if(!raw)return;
  try{backups.push({title,company:decodeCompany(raw,version)})}catch{}
 }
 add('Before last import or restore',localStorage.getItem(undoKey));
 for(const slot of ['auto','manual']){
  for(let v=saveVersion-1;v>=2;v--){
   add('Before update · '+(slot==='auto'?'Autosave':'Manual')+' v'+v,localStorage.getItem(saveKey(v,slot)),v);
  }
 }
 return backups;
}
function companySummary(s){
 return modes[s.mode]+' · '+dateOf(s.month)+' · '+money(s.cash);
}
let transfer;
function transferPage(start,error=''){
 let backups=[];
 try{backups=backupList()}catch{error='Browser storage is unavailable. Enable site storage to import a company.'}
 transfer={start,backups};
 const list=backups.map(({title,company:s},i)=>action('previewBackup','<b>'+title+'</b><span>'+companySummary(s)+'</span>',i,'item')).join('');
 show('Import company',(error?'<p class="note" role="alert">'+error+'</p>':'')+
  '<p>Choose a company file from this or another device. You’ll see a preview before anything changes.</p>'+
  '<div class="choices">'+action('pickFile','Choose JSON file','','primary')+'</div>'+
  '<input id="companyFile" type="file" accept=".json,application/json" hidden>'+
  '<small>Up to 512 KB · Read on this device only</small>'+
  (list?'<h4>Restore a backup</h4><div class="choices">'+list+'</div>':'')+
  '<div class="choices">'+action('transferBack',start?'Back to start':'Back to menu')+'</div>','Saves & backups',true);
 const input=$('#companyFile');
 input.onchange=async()=>{
  const file=input.files[0];
  if(!file)return;
  if(file.size>maxSaveBytes)return transferPage(start,'This file exceeds 512 KB. Choose a smaller save.');
  input.disabled=true;
  try{
   const raw=await file.text();
   if(input.isConnected)previewCompany(decodeCompany(raw),false);
  }catch{
   if(input.isConnected)transferPage(start,'This file is damaged, from a newer game or in an unsupported format. Your company is unchanged.');
  }
 };
}
function previewCompany(s,restore){
 let previous;
 try{previous=readSlot('auto')?.raw??null}
 catch{return transferPage(transfer.start,'Cannot access browser storage. Your company is unchanged.')}
 transfer.pending={company:s,previous,restore};
 const sites=campuses(s);
 show(restore?'Restore this backup?':'Import this company?',
  rows([['Difficulty',modes[s.mode]],['Game date',dateOf(s.month)],['Cash',money(s.cash)],['Active site',siteName(s)],['Sites owned',sites.length+' of '+locations.length]])+
  '<p>'+sites.map(c=>locations[c.location].name).join(' · ')+'</p>'+
  '<p class="note">'+(previous===null?'This will create an autosave.':'This replaces your autosave. The previous autosave becomes your one undo backup.')+' Your manual save stays untouched.</p>'+
  '<div class="choices">'+action('confirmTransfer',restore?'Restore backup':'Import company','','primary')+action('cancelTransfer','Cancel')+'</div>',
  'Preview · Time paused',true);
}
async function confirmTransfer(){
 const page=transfer,pending=page?.pending;
 if(!pending||practice)return;
 page.pending=null;
 try{
  const applied=await withSaveLock(()=>{
   if(transfer!==page)return false;
   replaceAutosave(pending.company,pending.previous);
   return true;
  });
  if(!applied)return;
 }
 catch(error){
  if(transfer!==page)return;
  return transferPage(page.start,error.message==='changed'?'Your autosave changed. Preview the company again.':'Could not store the save and backup. Check available browser storage. Your company is unchanged.');
 }
 transfer=null;
 install(pending.company);animateWorld(0);
 report(pending.restore?'Backup restored':'Company imported');
}
