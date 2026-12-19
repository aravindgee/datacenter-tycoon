// Stable local identities. A move to another district changes the cast, not a resident's face.
const skins=['#f3bd91','#91553b','#d8925d','#55322c','#ffdbb7','#ae6749','#754135','#e0a072'];
const coats=['#cf5351','#21688c','#494481','#14806f','#9e436d','#d89031','#30645d','#72579c','#365179'];
const hairColours={black:'#201c26',brown:'#533129',auburn:'#ad4c2e',blonde:'#d49a58',silver:'#d3cdca',grey:'#645b61'};
function look(skin,coat,description){
 const [cut,colour,...details]=description.split(' ');
 return {skin:skins[skin],coat:coats[coat],style:cut,hair:hairColours[colour],details};
}
const residents=[
 ['Dina Patel','Night-shift nurse','noise','I can sleep through an ambulance. That fan is rehearsing a solo.','A noise barrier or more distance helps. Measure sound when the street is quietest.',look(2, 0, 'bun black round studs')],
 ['Elijah Grant','Union electrician','jobs','I like a company that pays me to put the cloud on the ground.','Construction hires a large crew. Keeping servers running usually takes fewer people.',look(1, 1, 'curls black beard')],
 ['Sofía Marín','Tenant organizer','power','My toaster and somebody’s chatbot are fighting over the last outlet.','A new substation connects a site to the grid. The utility still needs enough generation and wires.',look(7, 2, 'wave brown studs')],
 ['Nadia Hassan','Greenhouse owner','heat','I grow tomatoes. You grow hot air. We should talk.','A heat exchanger can warm nearby buildings. Pipes cost money, and summer demand drops.',look(5, 3, 'scarf black round')],
 ['Kenji Sato','Retired millwright','training','I’ll believe the jobs poster when my grandson gets a shift.','Paid apprenticeships help locals move from temporary construction work into operations.',look(0, 6, 'receding silver square moustache')],
 ['Ivy Brooks','College student','link','Please keep my exam portal alive. I have other plans for my excuses.','A second fibre path can keep customers connected if a cable gets cut.',look(3, 7, 'curls brown studs round')],
 ['Rowan Bell','Bird survey volunteer','park','The herons have declined your offer of a rooftop parking space.','Green buffers leave space between industry and homes. A pocket park alone cannot replace a wetland.',look(4, 3, 'cap auburn square')],
 ['Amal Saeed','Family doctor','clinic','We need more appointments in town. The servers already get checkups every minute.','A local clinic is a lasting community benefit if someone covers its staffing costs.',look(7, 8, 'bob black square')],
 ['Rosa Alvarez','Bakery owner','jobs','My best customer is the guy who orders forty croissants for a safety briefing.','Local shops can gain customers during construction and lose them again after opening.',look(2, 0, 'bun brown studs')],
 ['Tariq Mensah','Water operator','reuse','I’ve read the water meter. It has aspirations to become a waterfall.','Reusing treated water can cut withdrawals. Water lost to evaporation still needs replacing.',look(6, 5, 'short black beard square')],
 ['Maeve O’Neil','New parent','noise','I finally got the baby to sleep. Could the cooling tower take a nap too?','Fans and pumps run overnight. Keep noisy facilities away from homes.',look(4, 6, 'wave auburn round')],
 ['Jules Fontaine','Community librarian','link','Our digital archive has a new home. I hope it comes with a spare key.','Hosting data locally can help response times. Backups still belong in a second location.',look(0, 8, 'swept brown')],
 ['Grace Chen','Reservoir angler','water','The trout want a seat on council. They’re willing to attend remotely.','Cooling towers trade water for lower electrical demand. Dry cooling can ease a water shortage.',look(0, 4, 'bob black studs')],
 ['Arjun Das','Transit driver','jobs','I used to drive an empty bus at dawn. Now I have regulars and opinions about coffee.','Shift work can support local transit if routes and schedules reach the site.',look(5, 5, 'short black moustache round')],
 ['Helen Adeyemi','School trustee','training','We have a robotics club and twelve very confident screwdrivers.','A trade school can train people to repair electrical and cooling equipment safely.',look(6, 2, 'bun black studs square')],
 ['Leon Ward','Apartment caretaker','heat','If the cloud heats this building, I might finally retire the boiler named Frank.','Waste heat works best near a customer. A heat pump may be needed to raise the temperature.',look(3, 3, 'beanie grey beard')],
 ['Mei Lin','Community solar organizer','solar','I’d like the sun to get a bigger share of your electricity bill.','Solar can lower daytime grid use. Cloud cover and winter reduce production.',look(4, 6, 'bun black square')],
 ['Mateo Silva','Paramedic','battery','When I radio the hospital, I’m not looking for a spinning wheel.','Backup batteries, called a UPS, keep equipment running through brief power cuts. Longer outages need another supply.',look(7, 0, 'swept brown beard')],
 ['Avery Fox','Wheelchair basketball coach','park','A green space is nice. A path I can actually use would be a plot twist.','Accessible recreation space can make an industrial district more useful to residents.',look(1, 7, 'cap black')],
 ['Miriam Levi','Retired bookkeeper','power','I read utility bills for fun. It’s a small club and we are furious.','Who pays for upgraded wires depends on the utility agreement. Ask before offering tax breaks.',look(0, 4, 'wave silver square studs')],
 ['Owen Park','Small game developer','link','My game finally has a server. Now I need a second player.','Local computing can reduce delay. Extra capacity only earns money when someone rents it.',look(4, 8, 'swept black round')],
 ['François Roy','Farm co-op member','water','My beans and your servers both need water. Only one of them makes soup.','A shared water supply can limit growth. Check the daily draw before adding another hall.',look(0, 6, 'cap grey moustache')],
 ['Niko Petrov','Former quarry worker','training','I’m happy to switch from rocks to racks. Please pay me while I learn.','Training commitments can turn a construction boom into a smaller pool of long-term jobs.',look(4, 1, 'short brown beard')],
 ['Zuri James','Air quality researcher','air','If your clean cloud needs a smokestack, I have some follow-up questions.','On-site gas power can help meet demand, but burning fuel adds local pollution.',look(3, 5, 'curls black square studs')]
];
function localView(s,a,key){
 const b=a.b;
 const responses={
  noise:[a.happy>=65&&!(b.gas||b.wet>12),a.happy+'% local happiness'],
  jobs:[a.jobs>=8,a.jobs+' ongoing jobs'],
  power:[a.power>0&&a.draw<a.power*.75,fmt(a.draw)+' of '+fmt(a.power)+' MW drawn'],
  heat:[!!b.heat,b.heat?'Heat recovery running':'No heat recovery'],
  training:[!!b.training,b.training?'Trade school open':'No trade school'],
  link:[a.sold>0&&!a.lack.includes('fibre'),fmt(a.sold)+' compute sold · '+a.link+' fibre capacity'],
  park:[!!b.parks,b.parks?'Park open':'No public park on site'],
  clinic:[!!b.clinics,b.clinics?'Health centre open':'No health centre'],
  reuse:[!!b.reuse,b.reuse?'Water recovery running':'No water recovery'],
  water:[a.used<20,fmt(a.used)+' kL of water per day'],
  solar:[!!b.solar,fmt(a.solar)+' MW from solar'],
  battery:[!!b.ups,b.ups?'UPS protection active':'No UPS bank'],
  air:[!b.gas,(b.gas||0)+' MW of on-site gas capacity']
 };
 const [good,detail]=responses[key];
 if(offline(s))return ['Undecided','Waiting for zoning approval',0];
 const rank=good?(a.happy<45?0:1):(a.happy>=75?0:-1);
 return [rank>0?'Supportive':rank<0?'Concerned':'Mixed feelings',detail,rank];
}
const boards={
 Maplewick:[
  ['Asha Gill','jobs',look(2, 4, 'wave black studs round')],
  ['Milo Finch','training',look(4, 6, 'swept auburn beard')],
  ['Frank Ellis','power',look(6, 8, 'receding grey square')],
  ['Hana Mori','clinic',look(0, 0, 'bun black studs round')],
  ['Dev Shah','link',look(5, 2, 'short black square beard')],
  ['Tess Green','park',look(4, 3, 'bob blonde')],
  ['Bea Campos','noise',look(7, 5, 'curls brown studs')]
 ],
 Reedhaven:[
  ['Luc Tremblay','water',look(4, 8, 'receding silver moustache round')],
  ['Nia Chen','reuse',look(7, 3, 'wave black square')],
  ['Iris Costa','park',look(2, 4, 'curls brown round studs')],
  ['Kit Miles','jobs',look(1, 5, 'swept black')],
  ['Emil Tran','heat',look(0, 6, 'short black round')],
  ['Reem Malik','power',look(2, 7, 'scarf brown studs')],
  ['Pia Kaur','air',look(5, 1, 'bun black round')]
 ],
 Frostpine:[
  ['Faye Laurent','park',look(4, 2, 'bun silver studs')],
  ['Bo Huang','air',look(0, 8, 'short grey square')],
  ['Joy Henry','noise',look(3, 0, 'curls black round')],
  ['Lee Arnold','solar',look(4, 3, 'beanie brown')],
  ['Anika Bose','jobs',look(5, 5, 'bob black studs square')],
  ['Ola Reed','heat',look(6, 7, 'curls black studs')],
  ['Vic James','battery',look(1, 1, 'short grey beard')]
 ],
 Glassport:[
  ['Livia Chao','clinic',look(7, 0, 'bob black round')],
  ['Sami Khan','noise',look(2, 8, 'swept black beard square')],
  ['Eli Kim','link',look(4, 3, 'short black square')],
  ['Luz Santos','jobs',look(5, 4, 'curls black round')],
  ['Ajay Nair','power',look(6, 6, 'receding black moustache square')],
  ['Naomi King','water',look(1, 7, 'bun brown studs')],
  ['Ruth Adler','training',look(4, 2, 'bob silver square studs')]
 ]
};
const causes={jobs:'Local jobs',training:'Apprenticeships',power:'Power costs',clinic:'Health care',link:'Connectivity',park:'Green space',noise:'Quiet streets',water:'Water supply',reuse:'Water reuse',heat:'Heat recovery',air:'Clean air',solar:'Solar power',battery:'Backup power'};
function council(s){
 const city=locations[s.location].city;
 return boards[city].map(([name,key],i)=>({name,key,id:residents.length+Object.keys(boards).indexOf(city)*7+i}));
}
const cheers={
 noise:'I slept through the night. Please pass my compliments to whoever moved the industrial hair dryer.',
 power:'There’s room left on the grid. The kettle and the cloud have signed a peace treaty.',
 training:'A local apprentice just got hired. Finally, an entry-level job that accepts beginners.',
 park:'There’s a park! Apparently “green infrastructure” can include an actual tree.',
 clinic:'The new health centre is open. I’m glad somebody budgeted for humans.',
 reuse:'They’re using some water twice. I’m framing the meter reading.',
 water:'Water use is low for now. The fish have withdrawn their petition.',
 solar:'The roof is earning money while the sun shines. I should ask for a shift up there.',
 battery:'There’s a battery bank. Now a hiccup in the grid won’t cause a full medical drama.'
};
const doubts={
 jobs:'The ribbon cutting had more people than the permanent payroll.',
 link:'The cloud seems to have misplaced its internet connection.',
 air:'I wanted clean air. Our new neighbour appears to be a chimney.',
 clinic:'The servers get round-the-clock care. Our waiting room could use a little of that.',
 park:'The proposed park appears to be an especially green slide in a presentation.'
};
const appearances=[...residents,...Object.values(boards).flat()].map(row=>row.at(-1));
function portrait(id,mood=0){
 const {skin,coat,style,hair,details}=appearances[id];
 const has=detail=>details.includes(detail);
 const bg=['#f9cb7c','#9adad3','#ffc4b7','#b7c7fe','#bdda99'][coats.indexOf(coat)%5];
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const line=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const curls=Array.from({length:7},(_,j)=>circle(16+j*8,23-10*Math.sin(j*pi/6),9,hair)).join('');
 const cuts={
  curls:curls,
  swept:path('M14 40Q4 11 32 11Q54 -3 63 19L66 39L57 27L28 23L20 31Z',hair),
  wave:path('M13 48Q1 16 24 10Q57 -3 68 28L65 48L56 28L47 22Q39 32 18 34Z',hair),
  beanie:path('M12 33Q12 12 40 6Q68 11 68 33Q36 23 12 33Z',coat)+line('M16 23Q40 8 61 21M23 27L46 12','#ffffff70',3),
  receding:path('M14 43Q5 24 23 15L19 34ZM66 43Q75 24 57 15L61 34Z',hair),
  bun:path('M12 49Q4 12 35 9Q69 4 68 44L59 34L56 24Q28 20 20 35Z',hair)+circle(52,11,11,hair),
  scarf:path('M10 43Q3 8 40 4Q77 8 70 43L61 44Q55 23 40 21Q23 24 19 44Z',coat),
  cap:path('M13 36Q11 9 40 12Q64 9 67 35L60 25Q42 16 20 26Z',hair)+path('M14 26Q18 5 42 7Q63 8 66 26Z',coat)+line('M12 26H69','#243953',4),
  bob:path('M14 43Q2 9 39 7Q72 6 66 44L56 26L54 32L31 23L20 28Z',hair),
  short:path('M13 37Q8 6 42 8Q70 10 66 37L60 35L55 25L24 23L19 38Z',hair)
 };
 const back=style==='scarf'?path('M8 74L10 30Q36 -19 70 30L73 72Z',coat):
 ['wave','bun','bob'].includes(style)?path('M9 65L10 30Q14 4 40 8Q69 7 70 35L75 64Z',hair):'';
 const face=has('beard')||style==='short'?'M15 36Q14 11 40 11Q66 11 65 36L61 56Q40 75 19 56Z':
 ['swept','cap','bob'].includes(style)?'M16 34Q15 10 40 10Q65 10 64 34L62 52L47 65H33L18 52Z':'M14 38Q14 10 40 10Q66 10 66 38Q66 64 40 64Q14 64 14 38';
 const glasses=has('square')?line('M18 36H36V43Q36 49 27 49Q18 49 18 43ZM44 36H62V43Q62 49 53 49Q44 49 44 43ZM36 39H44','#153044',2.25):
 has('round')?line('M36 40A9 9 0 1 1 36 39.9M62 40A9 9 0 1 1 62 39.9M36 40H44','#463335',2.2):'';
 const beard=has('beard')?path('M16 43Q24 56 29 49Q40 45 51 49Q57 55 64 43Q62 67 40 68Q17 64 16 43',hair):'';
 return svg(circle(40,40,40,bg)+back+path('M3 80Q4 59 40 57Q76 59 77 80Z',coat)+path('M25 59L40 78L55 59Z','#faf6e2')+
 path('M33 49V65L40 70L47 65V49',skin)+circle(15,42,6,skin)+circle(65,42,6,skin)+path(face,skin)+cuts[style]+beard+
 line('M22 33L33 '+(32-mood)+'M47 '+(32-mood)+'L58 33',hair,3)+circle(28,40,4,'#fff4e3')+circle(52,40,4,'#fff4e3')+circle(28,40,2.7,'#222032')+circle(52,40,2.7,'#222032')+glasses+
 line('M40 40L37 47H42','#86372188')+line('M33 54Q40 '+(55+6*mood)+' 47 54',beard?'#ffc7a0':'#722e2b',2.5)+
 (has('studs')?line('M12 47V51M68 47V51','#ffe483',3):'')+(has('moustache')?path('M40 50Q31 46 24 55L40 53L56 55Q49 46 40 50',hair):''),80);
}
function citizenHeader(name,title,id,mood=0){
 return `<div class="person">${portrait(id,mood)}<div><b>${name}</b><small>${title}</small></div></div>`;
}
function official(role){
 const seat=council(state)[role===1?0:1];
 return citizenHeader(seat.name,role===1?'Mayor':'Planning chair',seat.id);
}
function roll(s,zoningVote,count){
 const seats=council(s),a=compute(s);
 // Assign the simulation's support total to councillors according to their priorities.
 const priority=seats.map(({key},i)=>{
  const local=localView(s,a,key)[2];
  const pledge=zoningVote&&s.zone.pledge&&({park:'park',recycle:'reuse',clinic:'clinic',school:'training'})[hearings[s.location][2]]===key;
  return {i,score:local*10+(pledge?30:0)+(zoningVote&&s.zone.meeting&&i===1?4:0)+(i*3+s.location*5+(zoningVote?2:0))%7};
 }).sort((a,b)=>b.score-a.score);
 const yes=new Set(priority.slice(0,count).map(o=>o.i));
 return `<div class="roll">${seats.map(({name,id,key},i)=>{
  const backs=yes.has(i),label=backs?'Yes':'No';
  return `<button class="seat ${backs?'aye':''}" data-do="seat" data-n="${i}" aria-label="${name} · ${causes[key]} · ${label}">${portrait(id,backs?1:-1)}<span>${name.split(' ')[0]}</span><b>${label}</b></button>`;
 }).join('')}</div><div id="seatInfo" aria-live="polite">Select a face to see what matters to that councillor.</div>`;
}
function inspectSeat(i){
 const {name,key}=council(state)[i];
 const line=localView(state,metrics,key)[1],vote=$('.roll').children[i].classList.contains('aye');
 const quotes={jobs:'How many badges still open the door after the cranes leave?',training:'I want the first shift hired from the graduating class.',power:'Which line on my bill pays for your substation?',clinic:'Can we open the clinic before we name it?',link:'Will that fibre stop at the school on its way past?',park:'A green roof is a long climb with a stroller.',noise:'Please run the fans at the hearing so we can hear ourselves think.',water:'The river gets a vote. I have its proxy.',reuse:'I would like to meet the water a second time.',heat:'The pool is next door. Why are we paying to heat the sky?',air:'Backup generators have neighbours too.',solar:'I would like the roof to earn its keep.',battery:'What stays on when the lights go out?'};
 $('#seatInfo').textContent=name+' · '+causes[key]+' · '+(vote?'In favour':'Opposed')+' · '+line+' “'+quotes[key]+'”';
}
function councilPage(){
 const s=state,rezone=s.zone&&!s.zone.approved;
 show(locations[s.location].city+' council',cityNote(s)+
 '<h4>'+(rezone?'Zoning':'Expansion')+' · Current support</h4>'+roll(s,rezone,rezone?zoneVotes(s):metrics.votes)+
 '<p>These are projected votes. Public support and local commitments can change the result.</p><div class="choices">'+
 action('voices','Hear from residents')+action('taxes','Request a property tax break',25)+(s.zone?action('zone','View zoning case'):'')+'</div>',siteName(s));
}
function opinion(id,source='Neighbourhood'){
 const [name,role,key,joke,lesson]=residents[id];
 const [label,detail,rank]=localView(state,metrics,key);
 const comment=(rank>0?cheers[key]:rank<0?doubts[key]:null)||joke;
 show('Local voices',citizenHeader(name,role,id,rank)+
 `<blockquote>“${comment}”</blockquote><b class="attitude mood${rank}">${label} · ${detail}</b><p>${lesson}</p>
 <div class="choices">${action('voices','Another neighbour →',(id+1)%residents.length,'primary')+action('board','Meet the council')+action('metric','Check public opinion','happy')}</div>`,
 locations[state.location].city+' · '+source);
}
function expansionRequest(s){return {Maplewick:'school',Reedhaven:'dry',Frostpine:'solar',Glassport:'park'}[locations[s.location].city]}
const debates={
 Maplewick:'You promised jobs. Can we please stop counting the printer as a full-time employee?',
 Reedhaven:'Our river already has two banks. Neither one has approved an overdraft.',
 Frostpine:'We asked for green space. A spreadsheet with green cells is not a park.',
 Glassport:'Your fans can run all night. My constituents would prefer to sleep through the performance.'
};
const housing=[];
function registerHome(building,kind){
 // Capture the rotated roof and walls in world space before scenery is batched.
 building.updateWorldMatrix(true,true);
 const box=new T.Box3().setFromObject(building);
 const id=(housing.length*7+scenery*5+8)%residents.length;
 housing.push({id,kind,box});
}
const sidewalks=[
 [[-7,1.36,4.4,0],[6.5,-1.38,4.2,0],[1.37,6.3,0,4.42]],
 [[0,7.06,5,0],[-3,-4.46,5,0],[6,9.29,5,0]],
 [[-6,1.34,4.4,0],[-6,-1.33,4.7,0],[14,1.34,3.73,0]],
 [[-8,-1.97,3.51,.26],[4.5,.25,4.19,-.04],[.77,10.81,2.73,.61]],
 [[quayEastBlock,1.44,4.67,0],[quayWestBlock,-1.46,3.55,0],[quay.east-1.25,6.6,0,4.57]]
];
const walkerId=k=>(scenery*5+k*5)%residents.length;
function walk(a,i,time){
 const [x,z,u,v]=sidewalks[scenery][i<6?0:i%3];
 const t=i<6?(i-2.5)*.18:Math.sin(time*.216+i*1.48);
 a.position.set(x+u*t,.086+Math.abs(Math.sin(time*5+i))*.065,z+v*t);
 a.rotation.y=i<6?0:Math.atan2(u,v)+(Math.cos(time*.216+i*1.48)<0?pi:0);
}
function neighbourAt(ray,limit){
 const point=V(),bounds=new T.Box3(),size=V(.87,1.28,.87);
 let nearest=null;
 function test(box,id){
  if(!ray.intersectBox(box,point))return;
  const distance=point.distanceTo(ray.origin);
  if(distance<limit){limit=distance;nearest=id}
 }
 crowd.forEach((a,i)=>{
  if(a.visible)test(bounds.setFromCenterAndSize(V(a.position.x,.67,a.position.z),size),i);
 });
 housing.forEach(({box},i)=>test(box,crowd.length+i));
 return nearest;
}
function localTarget(i){
 if(i>=crowd.length)return housing[i-crowd.length];
 return {id:walkerId(i),kind:i<6?'Protester':'Pedestrian'};
}
function hideNeighbour(){
 $('#neighbourTip').hidden=true;
 surface.classList.remove('listening');
}
function hoverNeighbour(i,x,y){
 const {id,kind}=localTarget(i),el=$('#neighbourTip');
 el.textContent=residents[id][0]+' · '+kind+' · Click to listen';
 el.hidden=false;
 el.style.left=clamp(x-el.offsetWidth/2,5,innerWidth-el.offsetWidth-5)+'px';
 el.style.top=max(10,y-52)+'px';
 surface.classList.add('listening');
}
function readNeighbour(i){
 const {id,kind}=localTarget(i);opinion(id,kind);
}
