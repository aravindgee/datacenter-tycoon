// The first tour advances the live town. Replays run on a disposable copy.
let tourStep=0,practice=null;
const lessons=[
 null,
 ['Pick a server hall','Click Server hall in the bottom bar. Each hall adds 10 units of computing power to rent out.','#tools [data-n="hall"]'],
 ['Place the hall','Click the yellow arrow on the map. This lot is already yours, so you only pay for the building.','#plotMarker'],
 ['Open for business','Construction takes one month. Click Next month to finish the hall. Time stays paused while you learn.','#task [data-do="skip"]'],
 ['Find a bigger customer','You have 20 compute. The library only buys 12. Click Contracts in the bottom bar.','#tools [data-do="contracts"]'],
 ['Sign a contract','Choose Maple Streaming. You can deliver its minimum of 18 compute.','#inside [data-do="deal"][data-n="1"]'],
 ['Scout the next site','You’re selling 19.4 compute. Click Sites under the date to see what land costs. Looking is free.','#siteButton']
];
function firstVisit(){
 try{return !localStorage.getItem('tycoon.districts.tour')&&!loadSave('auto')&&!loadSave('manual')}catch{return true}
}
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
 const [title,line,selector]=lessons[n];
 $('#task').innerHTML=person(0,(practice?'Practice':'Crash course')+' · '+n+' / 6')+
 '<h3>'+title+'</h3><p>'+line+'</p>'+(n===3?action('skip','Next month →','','primary'):'')+
 action('endTour',practice?'Return to my company':'Skip tutorial','','skipTour');
 if(n===2){resetView();updateMarker()}
 const target=$(selector);target.classList.add('highlight');
 if(n===5)target.scrollIntoView({block:'nearest'});
}
function beginTour(replay=false){
 if(replay){
  practice={state,pace,elapsed,mini,welcome:!!inside.querySelector('[data-do="load"]')&&modal.open};
  state=fresh();
 }
 pace=0;elapsed=0;mini=false;chooseTool(null);resetView();refresh(true);lesson(1);
}
function endTour(){
 const done=tourStep===6&&modal.open;
 lesson(0);chooseTool(null);
 try{localStorage.setItem('tycoon.districts.tour','done')}catch{}
 if(practice){
  const welcome=practice.welcome;
  ({state,pace,elapsed,mini}=practice);practice=null;
  resetView();refresh(true);notice('Back to your company. Practice didn’t affect your sites.');
  if(welcome)settings();
 }else{
  refresh();
  if(done){save();notice('You’re ready! Press play to start the clock.')}
 }
}
function tutorialClick(b){
 if(!tourStep)return false;
 if(b.dataset.do==='endTour'){endTour();return true}
 if(b.dataset.do==='sound')return false;
 if(b.dataset.do==='close'){if(tourStep===5){closePanel();lesson(4)}else endTour();return true}
 if(b.dataset.do==='sites'&&tourStep===6){siteHub();return true}
 if(tourStep===6&&modal.open){
  if(practice){endTour();return true}
  lesson(0);try{localStorage.setItem('tycoon.districts.tour','done')}catch{}
  hud();save();return false;
 }
 if(!b.matches(lessons[tourStep][2])){
  if(['book','settings'].includes(b.dataset.do)){endTour();return false}
  notice('Follow the gold outline, or skip the tutorial.');return true;
 }
 if(tourStep===1){chooseTool('hall');lesson(2)}
 else if(tourStep===2){selectLot(tutorialLot)}
 else if(tourStep===3){advance();lesson(4)}
 else if(tourStep===4){contracts();lesson(5)}
 else if(tourStep===5){sign(1);lesson(6)}
 return true;
}
