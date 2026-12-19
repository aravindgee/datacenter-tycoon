// The first tour advances the live town. Replays run on a disposable copy.
let tourStep=0,practice=null;
const lessons=[
 null,
 ['Pick a server hall','Servers are computers that do work for customers. We call that work “compute”. Click Server hall below to add 10 units.','#tools [data-n="hall"]',()=>chooseTool('hall')],
 ['Place the hall','Click the yellow arrow. You already own this lot, so there’s no land charge.','#plotMarker',()=>selectLot(tutorialLot)],
 ['Open for business','Servers need power, cooling and internet. This site has all three. Click Next month to open the hall.','#task [data-do="skip"]',()=>advance()],
 ['Find a bigger customer','You built 20 units. The library buys up to 12. Idle computers still cost money. Click Contracts below.','#tools [data-do="contracts"]',()=>contracts()],
 ['Sign a contract','Choose Maple Streaming. At 97% reliability you can deliver 19.4 of your 20 units. That covers the 18 you must deliver to avoid a fee.','#inside [data-do="deal"][data-n="1"]',()=>sign(1)],
 ['Scout the next site','Maple pays you to help stream videos. Click Sites under the date to compare land prices. Looking is free.','#siteButton',()=>siteHub()],
 ['Ready to play','Sites share cash and time. Zoning is council’s permission to use land for a data centre. Each city sets its own taxes. Check Goals for targets. Your advisor flags promises due within two months.','#inside [data-do="tourNext"]',()=>{closePanel();advance()},'Try inbox & crew · +1 month'],
 ['Check the envelope','Open Inbox. It covers every site. News takes effect automatically. Requests are your choice.','#mailButton',()=>inbox()],
 ['Read the offer','A customer wants your computers to teach an AI from examples. Open the request to see the trade-off. A gold inbox border means one month left to reply.','#inside [data-do="letter"]',b=>openLetter(b.dataset.n)],
 ['Protect the main contract','Priority leaves Maple just 13.4 of the 18 compute you promised. Off-peak uses spare servers, and yours are full. You can let the offer expire for free.','#inside [data-do="tourNext"]',()=>closePanel(),'Leave unanswered'],
 ['Meet the crew','Click Operations & people. Hiring and upkeep are automatic. Crews fix faults for free next month.','#task [data-do="crew"]',()=>crewPage()],
 ['Check the team','Drills build skills and relief shifts lift morale. Both are optional. Open your new hall’s record to check its condition.','#inside [data-do="tourNext"]',()=>assetPage(tutorialLot),'Inspect server hall · Lot '+(tutorialLot+1)],
 ['Keep it running','After three working months, you can improve this hall in place. This retrofit adds capacity and protects against minor faults. Click any building to inspect it again, or use the Condition overlay.','#inside [data-do="endTour"]',()=>endTour()]
];
function updateMarker(){
 const mark=document.querySelector('#plotMarker');
 if(mark.hidden)return;
 const [x,z]=lotPos(tutorialLot),p=V(x,.14,z).project(camera);
 mark.style.left=(p.x+1)*innerWidth/2+'px';
 mark.style.top=(1-p.y)*innerHeight/2+'px';
}
function lesson(n){
 tourStep=n;
 document.querySelectorAll('.highlight').forEach(el=>el.classList.remove('highlight'));
 $('#plotMarker').hidden=n!==2;
 document.body.classList.toggle('learning',!!n);
 if(!n)return;
 const [title,line,selector,,nextLabel]=lessons[n];
 const finish=n===7||n===lessons.length-1;
 const exit=action('endTour',practice?'Return to my company':finish?'Finish crash course':'Skip tutorial','',n===lessons.length-1?'primary':'skipTour');
 const stage=n<=7?(practice?'Practice':'Crash course')+' · '+Math.min(n,6)+' / 6':'Inbox & crew · '+(n-7)+' / '+(lessons.length-8);
 if(modal.open){
  const next=nextLabel?action('tourNext',nextLabel,'','primary'):'';
  inside.querySelector('h2').insertAdjacentHTML('afterend','<div class="lesson"><small>'+stage+'</small><b>'+title+'</b>'+line+'<div>'+next+exit+'</div></div>');
  // Show real forecasts and records without letting a tour click spend money.
  for(const b of inside.querySelectorAll('button'))if(!b.matches(selector+', [data-do="endTour"], [data-do="close"]'))b.disabled=true;
 }else{
  $('#task').innerHTML=person(0,stage)+'<h3>'+title+'</h3><p>'+line+'</p>'+
   (n===3?action('skip','Next month →','','primary'):n===11?action('crew',crewShortcut(),'','crewShortcut'):'')+exit;
 }
 if(n===2){resetView();updateMarker()}
 const target=$(selector);
 target.classList.add('highlight');
 if(modal.open)target.scrollIntoView({block:'nearest'});
}
function beginTour(replay=false){
 if(replay){
  practice={state,pace,elapsed,mini,welcome:!!inside.querySelector('[data-do="load"]')&&modal.open};
  state=fresh(state.mode);
 }
 hideBanner();pace=0;elapsed=0;mini=false;chooseTool(null);resetView();refresh(true);lesson(1);
}
function endTour(){
 const done=tourStep>=7;
 lesson(0);chooseTool(null);
 if(practice){
  const fromWelcome=practice.welcome;
  ({state,pace,elapsed,mini}=practice);practice=null;
  resetView();refresh(true);notice('Back to your company. Practice didn’t affect your sites.');
  if(fromWelcome)welcome();
 }else{
  refresh();
  if(done){save();notice('You’re ready! Press play to start the clock.')}
 }
}
function tutorialClick(b){
 if(!tourStep)return false;
 if(b.dataset.do==='endTour'){endTour();return true}
 if(b.dataset.do==='sound'||b.id==='goalsButton'||(b.dataset.do==='close'&&inside.querySelector('.goalsList')))return false;
 if(b.dataset.do==='close'){if(tourStep===5){closePanel();lesson(4)}else endTour();return true}
 const step=tourStep,[,,selector,run]=lessons[step];
 if(!b.matches(selector)){
  if(['book','settings'].includes(b.dataset.do)){endTour();return false}
  notice('Follow the gold outline, or skip the tutorial.');return true;
 }
 run(b);
 if(tourStep===step)lesson(step+1);
 return true;
}
