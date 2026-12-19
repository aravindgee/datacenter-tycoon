// Inbox and news share one calendar. Only opening a message pauses the clock.
function inboxBadge(){
 const mail=campuses(state).flatMap(c=>c.desk.mail);
 const last=mail.filter(m=>m.due===state.month+1).length;
 const invite=launchInvite(state),extra=invite&&!invite.found?1:0;
 const unread=mail.filter(m=>!m.read).length+extra,button=$('#mailButton');
 button.innerHTML=svg('<rect x="3" y="8" width="42" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M5 12L24 26 43 12" fill="none" stroke="currentColor" stroke-width="4"/>')+
 '<span>Inbox</span>'+(unread?'<b>'+unread+'</b>':'')+(campuses(state).some(c=>c.effects.length)?'<i title="Active effects">●</i>':'');
 button.title='Inbox · '+unread+' unread · '+(mail.length+extra)+' open'+(last?' · '+last+' expiring this month':'');
 button.classList.toggle('expiring',!!last);
 button.setAttribute('aria-label',button.title);
}
function jobSummary(s){
 const j=s.desk.job;if(!j)return '';
 const a=compute(s),r=requests[j.id];
 return '<div class="municipal"><b>'+r.from+' · '+(j.flex?'Off-peak':'Priority')+' until '+dateOf(j.end)+'</b>'+
 fmt(a.task)+' / '+r.units+' compute · '+money(a.extraSales)+'/mo'+(a.shortfall?' · '+money(a.shortfall)+' missed batch fee':'')+
 '<span>'+a.client+' gets '+fmt(a.regular)+' compute. '+(a.regular<a.pledge?'Below its minimum.':'')+'</span></div>';
}
function inbox(){
 const all=campuses(state),t=state.month;
 const mail=all.flatMap(c=>c.desk.mail.map((m,i)=>({c,m,i}))).sort((a,b)=>a.m.due-b.m.due);
 const list=mail.map(({c,m,i})=>{
  const {kind,title}=mailInfo(m);
  return action('letter','<small>'+kind+' · '+locations[c.location].name+'</small><b>'+(m.read?'':'● ')+title+'</b><span>'+
   (c!==state?'Visit site to read · ':'')+'Reply before '+dateOf(m.due)+' · '+(m.due-t===1?'Last month':(m.due-t)+' months left')+'</span>',c.location+'-'+i,'item mailItem'+(m.read?' read':''));
 }).join('');
 const active=all.map(c=>{
  const details=jobSummary(c)+c.effects.map(e=>'<p>'+(e.wire?wireAt(e.wire)[1]+' · ':'')+effectText(e.key,e.n,e.end-t)+'</p>').join('')+
   c.desk.follow.map(f=>'<p>'+requests[f.id].from+' · Follow-up in '+dateOf(f.at)+'</p>').join('');
  return details?'<h4>'+siteName(c)+'</h4>'+details:'';
 }).join('');
 show('Company inbox',action('crew','Operations & people','','teamLink')+entryLink(true)+'<p>Requests are optional. Unanswered offers expire without a penalty.</p>'+
  (wireAt(t+1)?'<div class="note">Developing · '+wireAt(t+1)[1]+' next month. '+wireImpact(t+1)+'</div>':'')+
  '<div class="choices">'+(list||'<p>No open requests. Your inbox is enjoying the quiet.</p>')+'</div>'+
  (active?'<h3>In progress</h3>'+active:'')+
  '<div class="choices">'+(wireAt(t)?action('broadcast','Replay news bulletin'):'')+
  (t>=12?action('renewal','Glassport · Latest council vote'):'')+action('news','Read The Daily Megawatt')+'</div>',
  dateOf(t)+' · All sites');
}
function openLetter(ref){
 const [id,i]=ref.split('-').map(Number);
 if(id!==state.location){if(!visit(state,id))return;changeMap()}
 const m=state.desk.mail[i];if(!m)return inbox();
 m.read=true;inboxBadge();save();
 const info=mailInfo(m),label=info.kind+' · '+locations[id].name;
 const back=action('inbox','Back to inbox');
 const due='<small>Optional · Reply before '+dateOf(m.due)+'</small>';
 if(m.kind==='story'){
  const [p,,line,...options]=cases[m.id];
  show(info.title,person(p)+'<blockquote>“'+line+'”</blockquote>'+due+'<div class="choices">'+options.slice(0,3).map(([text,c,t,k,n,months],choice)=>
   action('respond','<b>'+text+'</b><span>'+[c<0?'+'+money(-c):fee(c),t?signed(t)+' happiness':'',effectText(k,n,months),staffImpact(text)].filter(Boolean).join(' · ')+'</span>',i+'-'+choice,'item',!!state.mode&&c>state.cash)).join('')+back+'</div><details><summary>Why it matters</summary>'+options[3]+'</details>',label);
  return;
 }
 const r=requests[m.id],s=state;
 const option=(key,text,disable=false)=>action('request',text,i+'-'+key,'item',disable);
 let terms,buttons;
 if(r.cost){
  terms=rows([['Sponsorship',fee(r.cost)],['Happiness','+'+r.trust],['Follow-up',dateOf(s.month+4)]]);
  buttons=option('accept','Fund the programme',!!s.mode&&s.cash<r.cost);
 }else{
  const forecast=flex=>compute({...s,desk:{...s.desk,job:{id:m.id,flex}}});
  const firm=forecast(false),spare=forecast(true);
  const warning=firm.task+.0001<r.units?'Too little capacity to finish each batch.':firm.regular<metrics.pledge?
   'Priority would miss '+metrics.client+'’s minimum of '+metrics.pledge+'.':firm.regular<metrics.regular?
   'Priority would divert '+fmt(metrics.regular-firm.regular)+' compute from '+metrics.client+'.':'Spare capacity covers this job.';
  terms=rows([['Requested',r.units+' compute × '+r.months+' months'],['Full value',money(r.units*r.rate*r.months)],['Missed batch fee',s.mode?money(r.fine)+'/month':'Waived on Easy']])+
   (s.desk.job?jobSummary(s)+'<p>Only one temporary job per campus. Check back after it ends.</p>':
    '<p class="note">'+warning+(spare.task?'':' No spare capacity for off-peak work.')+'</p>');
  buttons=[firm,spare].map((a,k)=>option(k?'flex':'accept',
   '<b>'+(k?'Off-peak · 70% rate, no batch fee':'Priority · Full rate')+'</b><span>'+fmt(a.task)+' compute for this job · '+fmt(a.regular)+' for '+a.client+'</span><strong class="'+(a.profit<metrics.profit||a.penalty?'bad':'')+'">'+signedCash(a.profit-metrics.profit)+'/mo profit change'+(a.penalty?' · Includes '+money(a.penalty)+' in fees':'')+'</strong>',!!s.desk.job||!a.task)).join('');
 }
 show(r.title,person(r.person,r.from)+'<blockquote>“'+r.pitch+'”</blockquote>'+terms+due+
  '<div class="choices">'+buttons+'<div class="mailFoot">'+option('decline','Decline politely')+back+'</div>'+'</div>'+
  (r.cost?'':'<small>Forecast based on current capacity. Off-peak work only uses idle servers. You earn revenue on delivered compute.</small>'),label);
}
function answer(ref){
 const [index,key]=ref.split('-'),m=state.desk.mail[index];
 if(!m)return inbox();
 let tax=false;
 if(m.kind==='offer'){
  if(!takeRequest(state,m,key))return inbox();
 }else{
  const e=cases[m.id],choice=Number(key),[label,c,t,mod,n,months]=e[3+choice];
  if(state.mode&&c>state.cash)return;
  spend(state,c);state.trust+=t;
  if(staffEffects[label])crewChange(state.crew,state.month,label,...staffEffects[label]);
  if(mod)state.effects.push({key:mod,n,end:state.month+months});
  headline(state,e[1]+' — '+label+'. '+e[6]);
  state.desk.mail.splice(index,1);
  tax=e[1]===taxDebate&&choice===0;
 }
 closePanel();refresh();
 const ok=save();notice(ok?state.news[0]:'Decision applied. Browser storage unavailable.');
 if(tax)taxPage();
}
function wireImpact(t){
 const [,,,key,n,duration]=wireAt(t);
 return effectText(key,n,duration);
}
function broadcast(){
 const [p,title,line]=wireAt(state.month);
 show(title,person(p)+'<blockquote>“'+line+'”</blockquote><div class="note"><b>'+wireImpact(state.month)+'</b>External event · Already applied to operating campuses. No action required.</div>'+
 '<div class="choices">'+action('close','Continue','','primary')+action('inbox','Review active effects')+'</div>','Breaking news · The Daily Megawatt');
}
function renewalCard(){
 const {year,votes,reason}=renewal(state);
 const quay=campuses(state).find(c=>c.location===4);
 const seats=council({location:4});
 const ballot=seats.map(({id,name},i)=>{
  const yes=i===0||(i+year)%6<votes-1;
  return '<div class="'+(yes?'aye':'nay')+'">'+portrait(id,yes?1:-1)+'<small>'+name.split(' ')[0]+'</small><b>'+(yes?'Yes':'No')+'</b></div>';
 }).join('');
 show('One more year. Again.',citizenHeader(seats[0].name,'Mayor of Glassport',seats[0].id)+
  '<blockquote>“'+reason+'”</blockquote><b>Renewal '+year+' passes '+votes+'–'+(7-votes)+'</b><div class="ballot">'+ballot+'</div>'+
  '<p>Government decision · No action required. The 5,000 m² cap stays until the next vote in '+dateOf((year+1)*12)+'. '+(quay?.desk.exempt?'Your exemption stands.':'Zoned campuses can buy a permanent exemption.')+'</p>'+
  '<div class="choices">'+(state.location===4?action('city','Review exemption'):'')+action('close','Continue','','primary')+'</div>','Glassport council · '+dateOf(year*12));
}
let bannerTimer,pendingDispatch;
function resumeDispatch(){
 if(!pendingDispatch||modal.open)return;
 const {company,month,result}=pendingDispatch;
 pendingDispatch=null;
 if(state===company&&state.month===month)dispatchMonth(result);
}
function hideBanner(){clearTimeout(bannerTimer);$('#dispatch').hidden=true}
function announce(kind,line,link='inbox',style='mail'){
 hideBanner();
 const b=$('#dispatch');
 b.className=style;b.dataset.do=link;b.innerHTML='<small>'+kind+'</small><b>'+line+' ›</b>';b.hidden=false;
 const tones={mail:[660,990],news:[330,440,660],gov:[392,294,392],watch:[440,523],community:[523,659,784],ops:[494,370]};
 tones[style].forEach((hz,i)=>tone(hz,.16,.035,i*.115));
 bannerTimer=setTimeout(hideBanner,5200);
}
function dispatchMonth(result){
 hideBanner();
 pendingDispatch=null;
 if(tourStep)return;
 if(modal.open){
  pendingDispatch={company:state,month:state.month,result};
  return;
 }
 const all=campuses(state),t=state.month;
 const bulletin=state.crew.bulletin;
 if(bulletin){
  const c=all.find(v=>v.location===bulletin.location),lot=c.sites[bulletin.i];
  if(systems[lot.type])return announce((bulletin.major?'Major incident':'Operations')+' · '+locations[c.location].name,
   systems[lot.type][+bulletin.major]+' · '+bulletin.detail,'crew','ops');
 }
 if(t%12===0){
  const quay=all.find(c=>c.location===4);
  if(quay)return announce('Government bulletin · No action required','Glassport extends the cap another year','renewal','gov');
  if(result==='report')return announce('Annual report · Year '+t/12,'Review goals and monthly profit','report','ops');
 }
 if(wireAt(t)&&all.some(c=>c.effects.some(e=>e.wire===t))){
  return announce('Breaking news · No action required',wireAt(t)[1]+' · '+wireImpact(t),'broadcast','news');
 }
 if(wireAt(t+1))return announce('Developing · Next month',wireAt(t+1)[1]+' · '+wireImpact(t+1),'inbox','watch');
 const invite=launchInvite(state);
 if(invite?.at===t&&!invite.found)return announce('Visitor pass · '+locations[invite.location].name,'A supplier just booked your loading dock for a keynote','entry','community');
 const pending=all.flatMap(c=>c.desk.mail.map(m=>({c,m})));
 const fresh=pending.find(({m})=>m.at===t);
 if(fresh){
  const {kind,title}=mailInfo(fresh.m);
  const style={'Community request':'community','Internal operations':'ops','Government bulletin':'gov'}[kind]||'mail';
  return announce(kind+' · Optional · '+locations[fresh.c.location].name,title,'inbox',style);
 }
 const last=pending.find(({m})=>m.due===t+1);
 if(last)return announce('Last month to reply · Optional',mailInfo(last.m).title,'inbox','watch');
}
