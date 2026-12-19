function svg(body,w=48,h=w){return '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'}
function icon(k){
 const path=(d,f,s='none',w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
 const colors={power:'#ffcb4f',water:'#58d4fb',compute:'#b9a1ff',happy:'#ffce5d',money:'#65e7ab'};
 const c=colors[k],navy='#192f3c';
 if(k==='care')return svg(path('M41 15A13 13 0 0 1 25 30L12 43A5 5 0 0 1 5 36L18 23A13 13 0 0 1 34 6L25 15L33 23Z','#75e7ca')+circle(9,39,2,navy));
 if(k==='power')return svg(path('M28 2 7 28H21L17 46 42 18H27Z',c));
 if(k==='water')return svg(path('M24 2 Q7 23 7 30 A17 16 0 1 0 41 30 Q41 23 24 2',c)+path('M15 28Q13 34 20 37','none','white',3));
 if(k==='happy')return svg(circle(24,24,20,c)+circle(17,20,2.4,navy)+circle(31,20,2.4,navy)+path('M15 28Q24 39 33 28','none',navy,3));
 if(k==='money')return svg(path('M4 10H44V38H4Z',c)+path('M8 18 13 14H35L40 18V30L35 34H13L8 30Z','none',navy,2)+circle(24,24,7,navy));
 if(k==='compute')return svg(path('M8 8H40V40H8Z M15 4V44 M24 4V44 M33 4V44 M4 15H44 M4 24H44 M4 33H44',c,c,3)+path('M14 14H34V34H14Z',navy)+path('M19 19H29V29H19Z',c));
 if(k==='layers')return svg(path('M4 14 24 4 44 14 24 24Z M4 24 24 34 44 24 M4 34 24 44 44 34','none','currentColor',3));
 if(k==='sound'||k==='quiet')return svg(path('M4 18H12L24 8V40L12 30H4Z','currentColor')+path(k==='sound'?'M31 17Q37 24 31 31 M36 11Q48 24 36 37':'M31 18L43 30 M43 18L31 30','none','currentColor',3));
 if(k==='more')return svg([6,27].map(x=>[6,27].map(y=>path('M'+x+' '+y+'h15v15h-15Z','#b8c8d0')).join('')).join(''));
 if(k==='contracts')return svg(path('M8 6H38V44H8Z','#faf2cd')+path('M16 13H31M16 20H31M16 27H25','none','#3f647a',3)+circle(35,34,10,'#f9b239')+path('M30 34 34 38 40 30','none','#805928',3));
 if(k==='park')return svg(path('M3 35 25 26 46 35 24 46Z','#8bb753')+path('M24 18V38','none','#aa633b',5)+circle(16,21,10,'#4fb477')+circle(30,21,11,'#49a169')+circle(23,13,12,'#90da62'));
 if(k==='waterTower'||k==='waterWorks')return icon('water');
 if(k==='tower')return svg(path('M16 21 11 43 M32 21 37 43 M14 32H34 M14 41 32 25 M34 41 16 25','none','#d9eeff',3)+path('M8 11V24Q24 32 40 24V11Z','#53c2ed')+path('M8 13Q24 20 40 13V18Q24 25 8 18Z','#f1fbfa')+path('M6 11 24 3 42 11 Q24 18 6 11','#b0e9fd'));
 if(k==='wet'||k==='dry')return svg([0,18].map(x=>'<g transform="translate('+x+' 0)">'+path('M8 16Q10 27 3 39Q14 45 27 39Q21 26 23 16Z','#c7d7e1')+path('M6 32H24L26 37H4Z','#52c6db')+path('M8 16H23','none','#648699',3)+path('M14 10Q9 6 15 3','none','#e3f3fe',3)+'</g>').join(''));
 if(k==='grid'||k==='gas'||k==='battery')return svg(path('M19 5 9 44M29 5 39 44M11 39 36 31 16 19 30 9M37 39 12 31 32 19 18 9M4 14H44M3 25H45','none','#acbbc7',3)+path('M29 10 15 30H24L20 43 37 23H28Z','#ffce42','#9c702e',.8));
 const roof=k==='hall'?'#9bdaff':k==='logo'?'#70efbb':'#ccb9ff';
 return svg(path('M3 14 23 4 45 14V35L24 46 3 35Z','#467caa')+path('M3 14 23 4 45 14 24 25Z',roof)+path('M24 25 45 14V35L24 46Z','#245274')+path('M8 22 20 28 M8 29 20 35 M29 29 40 23M29 36 40 30','none','#b9e6ff',3)+path('M14 14 23 10 33 14 24 19Z','#296186'));
}
function avatar(id){
 const [,,skin,hair,shirt,style,cut]=people[id];
 const beard=style==='moustache';
 return svg(`<circle cx="40" cy="40" r="39" fill="#f7d896"/>
 ${cut==='bun'?'<circle cx="52" cy="12" r="11" fill="'+hair+'"/>':''}
 ${cut==='long'||cut==='bob'?'<path d="M9 60V32Q11 5 40 8Q70 5 71 32V'+(cut==='long'?72:55)+'H9Z" fill="'+hair+'"/>':''}
 <path d="M6 80Q8 59 40 56Q72 59 74 80" fill="${shirt}"/>
 <path d="M26 60 40 76 54 60 40 56Z" fill="#fcf3dc"/>
 <path d="M33 49V63Q40 70 47 63V49" fill="${skin}"/>
 <path d="M16 41Q5 36 10 49L19 53M64 41Q75 36 70 49L61 53" fill="${skin}"/>
 <path d="M14 35Q14 10 40 10Q66 10 66 35L61 52Q41 77 19 52Z" fill="${skin}"/>
 <path d="M14 42Q2 8 31 8Q58 -3 67 21L65 43 58 28Q45 30 27 21L19 29Z" fill="${hair}"/>
 ${cut==='curls'?Array.from({length:7},(_,j)=>'<circle cx="'+(16+j*8)+'" cy="'+(24-10*Math.sin(j*Math.PI/6))+'" r="8" fill="'+hair+'"/>').join(''):''}
 <path d="M21 33 33 31M47 31 59 33" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>
 <g fill="#292b35"><ellipse cx="29" cy="40" rx="2.45" ry="3.42"/><ellipse cx="51" cy="40" rx="2.45" ry="3.42"/></g>
 <path d="M40 42 37 48 42 48" stroke="#9c543c" fill="none" opacity=".6" stroke-width="2"/>
 <path d="M33 53Q40 ${id%3===0?52:60} 47 53" fill="none" stroke="#702c31" stroke-linecap="round" stroke-width="2.4"/>
 ${style==='glasses'?'<g stroke="#233445" stroke-width="2.5" fill="none"><circle cx="28" cy="41" r="9"/><circle cx="52" cy="41" r="9"/><path d="M37 40H43"/></g>':''}
 ${beard?'<path d="M40 50Q29 46 24 55L40 54 56 55Q51 46 40 50" fill="'+hair+'"/>':''}
 ${['hardhat','hat'].includes(style)?'<path d="M13 24Q15 3 39 3Q62 3 66 24L72 25V29H8V25Z" fill="'+(style==='hat'?shirt:'#ffb629')+'"/><path d="M19 17Q24 7 34 8M41 6V19" stroke="#fff" opacity=".65" stroke-width="4" fill="none"/>':''}`,80);
}
