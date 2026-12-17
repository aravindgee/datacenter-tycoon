const T=THREE,pi=Math.PI,V=(...v)=>new T.Vector3(...v);
const renderer=new T.WebGLRenderer({canvas:$('#city'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(0xadd8dc);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-25,25,15,-15,.1,240);
scene.fog=new T.Fog(0xc6e4de,97,142);
const sun=new T.DirectionalLight(0xfff2d8,2.26);
sun.position.set(-24,42,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-35,right:35,bottom:-35,top:35,near:1,far:120});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.021;sun.shadow.bias=-.00035;
const hemi=new T.HemisphereLight(0xfffaff,0xbfe2ff,1.91);
scene.add(sun,hemi);
const unit=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),palette=new Map(),cyls=new Map();
let seed=415;
function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)];
function group(g,x=0,y=0,z=0,a=0){const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=a;return o}
function material(c){
 if(!palette.has(c))palette.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.86}));
 return palette.get(c);
}
function piece(g,shape,c,x,y,z,w,h,d){
 const obj=new T.Mesh(shape,c.isMaterial?c:material(c));
 obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);obj.receiveShadow=true;obj.castShadow=h>.07;return obj;
}
const box=(g,c,x,y,z,w,h,d)=>piece(g,unit,c,x,y,z,w,h,d);
function tube(g,c,x,y,z,r,h,top=1,n=14){
 const key=top+','+n;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(top,1,1,n));
 return piece(g,cyls.get(key),c,x,y,z,r,h,r);
}
function post(g,c,a,b,r){
 const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5),v=q.sub(p);
 const o=tube(g,c,...mid.toArray(),r,v.length(),1,6);
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
}
function batch(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),sets=new Map();
 g.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.userData.motion)return;
  const key=[o.geometry.id,o.material.id,o.castShadow].join('/');
  if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)
 });
 for(const list of sets.values()){
  if(list.length<2)continue;
  const o=list[0],m=new T.InstancedMesh(o.geometry,o.material,list.length);
  m.castShadow=o.castShadow;m.receiveShadow=true;
  list.forEach((v,i)=>{m.setMatrixAt(i,inv.clone().multiply(v.matrixWorld));v.removeFromParent()});g.add(m)
 }
}
function remove(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.removeFromParent()}
const white=0xf7faf2,slate=0x354761,glass=0x266380,blue=0x489ad8,cyan=0x6ce1e7,clay=0xd15c3e,cream=0xffe7b1,amber=0xffb536,green=0x54a572,red=0xe85347,iron=0x72889b,wood=0x995634,ink=0x233551;
const lantern=new T.MeshBasicMaterial({color:0xffed94});
const earth=group(scene),trafficObjects=[],clouds=[],steam=[],crowd=[];
function tree(g,x,z,k=1,pine=false){
 const a=group(g,x,0,z);a.scale.setScalar(k);
 tube(a,wood,0,.48,0,.102,.96,.77,6);
 if(pine){
  for(let i=0;i<3;i++)tube(a,[0x287462,0x338464,0x4ca266][i],0,.92+i*.41,0,.61-i*.1,1.03,.015,7);
 }else{
  const c=pick([0x7eb844,0x96c449,0x4f9d56,0x77b54b,0xe2a236]);
  for(let j=0;j<4;j++)piece(a,ball,c,.32*Math.cos(j*2),1.05+.19*j,.28*Math.sin(j*2),.61,.68,.58);
 }
}
function house(g,x,z,k=1,dir=0){
 const a=group(g,x,0,z,dir);a.scale.setScalar(k);
 const roof=pick([clay,slate,0x7a4853,0x3f807d]),wall=pick([cream,0xffc78e,0xfdf5da,0xb5deec]);
 box(a,wall,0,.65,0,2.5,1.31,1.93);
 for(const s of [-1,1]){
  box(a,roof,0,1.59,s*.57,2.84,.185,1.4).rotation.x=.51*s;
  box(a,glass,s*.79,.75,.967,.52,.56,.05);box(a,white,s*.79,.75,1,.045,.54,.05);
  box(a,white,s*.79,.44,.992,.61,.095,.15);
 }
 box(a,wall,0,1.31,0,2.49,1,1).rotation.x=pi/4;
 box(a,roof,0,.43,.99,.47,.86,.08);
 box(a,clay,.7,1.88,-.18,.32,.75,.34);
 box(a,0xd3d4bf,0,.018,1.51,.7,.045,1);
}
function road(g,x,z,length,a=0,bridge=false){
 const r=group(g,x,bridge?.24:0,z,a);
 box(r,0xc5cec0,0,.016,0,2.94,.062,length);
 box(r,0x576176,0,.048,0,2.33,.04,length);
 for(let i=.45;i<length;i+=1.45)box(r,0xffde8a,0,.073,i-length/2,.065,.012,.75);
 for(const s of [-1,1]){
  box(r,white,s*1.054,.071,0,.047,.009,length);
  if(bridge){
   box(r,stoneColor,s*1.36,.18,0,.16,.39,length);
   box(r,cream,s*1.36,.41,0,.21,.08,length);
   for(let j=1;j<length;j+=2.4)box(r,stoneColor,s*1.18,-.43,j-length/2,.36,1.1,.5);
  }
 }
}
const stoneColor=0x88999b;
function truck(g,x,z,c,dir,kind){
 const a=group(g,x,.08,z,dir);
 box(a,c,0,.21,0,.59,.227,1.1);
 box(a,glass,0,.365,0,.52,.24,.64);box(a,c,0,.49,0,.55,.052,.65);
 for(const s of [-1,1])for(const k of [-1,1]){
  box(a,ink,s*.27,.114,k*.36,.11,.21,.22);
  box(a,k===-1?cream:red,s*.184,.222,k*.55,.105,.07,.035)
 }
 if(kind)box(a,white,0,.437,.25,.614,.54,.78);
 return a;
}
function windmill(x,z){
 const a=group(earth,x,0,z);
 tube(a,white,0,2.36,0,.18,4.75,.49);box(a,white,0,4.8,0,.38,.36,.58);
 const rotor=group(scene,x,4.8,z+.34);tube(rotor,slate,0,0,0,.154,.18).rotation.x=pi/2;
 for(let i=0;i<3;i++){
  const b=group(rotor,0,0,0,i*2*pi/3);
  tube(b,white,0,1,0,.118,2,.13,6);tube(b,red,0,1.91,0,.024,.21,.31);
 }
 rotors.push(rotor);
}
const rotors=[];
let scenery=-1;
function highRise(x,z){
 const floors=3+Math.floor(rand()*6),h=floors*.87;
 const g=group(earth,x,0,z);
 const color=pick([0x386385,0x4e8194,0x627298]);
 box(g,color,0,h/2,0,2.79,h,2.65);
 for(let i=1;i<=floors;i++)box(g,0xc9d6d8,0,i*.87,0,2.9,.14,2.78);
 for(let j=-1;j<=1;j++){
  box(g,0x91b0bf,j*.67,h/2,1.34,.07,h,.05);
  box(g,0x91b0bf,1.41,h/2,j*.63,.05,h,.07);
 }
 box(g,slate,.45,h+.27,0,1.26,.49,1.37);
}
function buildTown(id=0){
 if(scenery===id)return;
 scenery=id;seed=415+id*837;
 earth.traverse(o=>{if(o.isInstancedMesh)o.dispose()});earth.clear();
 for(const a of [...rotors,...crowd,...trafficObjects.map(t=>t.a)])remove(a);
 rotors.length=crowd.length=trafficObjects.length=0;
 const ground=[0x88b953,0xb7ac77,0x83b866,0x659972,0x92ac99][id];
 box(earth,ground,-25,-.56,0,81,1.09,130);
 box(earth,id?ground:0x8fbe5a,43,-.56,0,39,1.09,130);
 box(earth,id===3?0x348abe:0x3db4c4,19.55,-.47,0,8.1,.21,130);
 for(let s of [15.52,23.48]){
  box(earth,0x6dd8cd,s,-.376,0,.97,.055,130);
  box(earth,0xffdc97,s,-.16,0,.46,.17,130);
 }
 for(let i=0;i<280;i++){
  box(earth,pick([0x8bddd1,0x4fc3cd,0x50c6d2]),16.3+rand()*6.7,-.358,rand()*80-40,.054,.012,.38+rand()*1.38);
 }
 for(let x=-40;x<=40;x+=4)for(let z=-40;z<=40;z+=4){
  if(x>13&&x<25||Math.abs(x)<15&&Math.abs(z)<15)continue;
  if(id===4&&(x<=-24||z<=-20||x>=32)&&rand()>.25){highRise(x,z);continue}
  if(id===1&&(x<=-24||z<=-16)&&rand()>.27){
   for(let j=0;j<4;j++)piece(earth,ball,pick([0x9f9582,0xa2a19a,0xc6b8a0]),x+rand()*2-1,.2,z+rand()*2-1,1.31,.6+rand()*1.4,1.18);
   continue;
  }
  if(id===2&&z<=-16&&x<=12){warehouse(group(earth,x,0,z),pick([0x56a6a4,0x8aa3b2,clay]),1+rand());continue}
  if(id!==3&&x<-25&&z< -16){
   box(earth,pick([0xf0c667,0xd8b156]),x,.002,z,3.95,.05,3.96);
   for(let i=0;i<7;i++)box(earth,0xd29842,x-1.74+i*.54,.04,z,.1,.04,3.82);
   continue;
  }
  if((x===-16||x===-24||z===16||z===-16)&&rand()>.18){
   const a=x===-16?pi/2:z===16?pi:0;
   house(earth,x,z,.86+rand()*.24,a);tree(earth,x+1.31,z-1.2,.68);
  }else if(rand()>.21){
   for(let i=0;i<3;i++)tree(earth,x+rand()*3-1.5,z+rand()*3-1.5,.56+rand()*.93,id===3||rand()>.45);
  }
 }
 for(const x of [-13.5,13.5,-20.2,27.4])road(earth,x,0,88);
 for(const z of [-13.5,13.5]){
  road(earth,-14,z,58,pi/2);road(earth,19.47,z,9.04,pi/2,true);road(earth,35,z,22,pi/2);
  for(const x of [-13.5,13.5,-20.2,27.4]){
   box(earth,0x576176,x,.075,z,2.37,.03,2.37);
   for(let i=-3;i<=3;i++)box(earth,cream,x+i*.285,.1,z+.85,.135,.018,.53);
  }
 }
 for(let i=0;i<10;i++){
  const a=truck(scene,0,0,pick([red,amber,white,0x217abb,0x8b4690]),0,i%3===0);
  trafficObjects.push({a,lane:i%4,offset:i*19.27,v:1.3+rand()*.98});
 }
 if(id===0||id===3)for(let i=0;i<3;i++)windmill(-9+i*7,-20-i%2*4);
 for(let i=0;i<6;i++){
  const x=-10+i*4;
  for(const s of [-1,1]){
   tube(earth,slate,x,.74,12.09*s,.044,1.5);box(earth,lantern,x,1.52,s*12.09,.17,.2,.16);
   box(earth,slate,x,1.65,s*12.09,.23,.06,.23);
  }
 }
 for(const s of [-1,1]){
  box(earth,0xe3d8b7,s*12,.04,0,.16,.14,24);
  box(earth,0xe3d8b7,0,.04,s*12,24,.14,.16);
 }
 for(let k=0;k<12;k++){
  const g=group(scene,0,0,0);
  box(g,pick([red,cream,blue,amber]),0,.32,0,.237,.36,.224);
  box(g,ink,0,.1,0,.206,.21,.14);box(g,0xd3895b,0,.588,0,.221,.23,.223);
  box(g,k%2?amber:slate,0,.728,0,.26,.088,.24);
  if(k<6){box(g,wood,.19,.66,0,.025,.94,.025);box(g,white,.2,1.15,0,.63,.4,.046);box(g,red,.2,1.15,.024,.39,.077,.015)}
  crowd.push(g);
 }
 batch(earth);
}
function lotPos(id){return [(id%6-2.5)*4,(Math.floor(id/6)-2.5)*4]}
const models=[],utilities=[];
function roofFan(g,x,y,z,r){
 tube(g,iron,x,y,z,r,.12);tube(g,ink,x,y+.068,z,r*.83,.04);
 for(let i=0;i<4;i++)box(g,0x94aabb,x,y+.098,z,r*1.4,.046,r*.23).rotation.y=pi*i/4;
 tube(g,white,x,y+.132,z,.08,.041);
}
function warehouse(g,c,h=1.4,w=3.35,d=2.68){
 box(g,slate,0,.19,0,w+.1,.26,d+.1);
 box(g,c,0,h*.5+.27,0,w,h,d);
 box(g,white,0,h+.285,0,w+.12,.15,d+.12);
 box(g,0xb3c6d4,0,h+.366,0,w-.17,.036,d-.17);
 for(const s of [-1,1]){
  box(g,glass,0,h+.01,s*d*.501,w-.15,.22,.053);
  for(let i=-3;i<=3;i++)box(g,white,i*w/7,h*.52+.249,s*d*.504,.06,h,.077);
  for(let j=-2;j<=2;j++){
   box(g,glass,s*w*.5,h*.51+.23,j*d/5,.075,h*.64,d*.136);
   box(g,white,s*w*.506,h*.51+.23,j*d/5,.082,.061,d*.136);
  }
 }
 box(g,slate,.59,.61,d/2+.058,.65,.72,.08);
 box(g,cream,.59,1.03,d/2+.086,.84,.09,.29);
 box(g,slate,-.68,.637,d/2+.085,.877,.637,.083);
 for(let i=0;i<4;i++)box(g,iron,-.68,.397+i*.14,d/2+.142,.791,.053,.04);
}
function serverHall(g,ai,h){
 warehouse(g,ai?0x8171bc:0x208ac6,h);
 for(const z of [-.56,.56])for(const x of [-1.1,0,1.1])roofFan(g,x,h+.43,z,.426);
 for(const s of [-1,1]){
  box(g,iron,s*1.59,h+.48,0,.093,.16,2.54);
  box(g,amber,s*1.56,h*.53+.23,1.42,.15,h,.14);
 }
}
function buildStation(g){
 for(let i=-1;i<2;i++){
  const x=1.09*i;
  box(g,iron,x,.77,.4,.83,1.16,1.45);
  for(let j=0;j<6;j++)box(g,slate,x,.36+j*.146,.41,.91,.061,1.54);
  for(const s of [-1,1]){
   tube(g,slate,x+s*.24,1.49,.4,.085,.46);
   tube(g,amber,x+s*.24,1.76,.4,.094,.127);
   post(g,ink,[x+s*.24,1.77,.4],[x,2.46,-1.24],.016);
  }
  box(g,amber,x,.77,1.21,.32,.39,.072);
  post(g,ink,[x-.06,.86,1.26],[x+.08,.68,1.26],.04);
 }
 for(const x of [-1.54,1.54]){
  post(g,iron,[x,.2,-1.23],[x,2.61,-1.23],.076);
  post(g,iron,[x,.19,-.84],[x,2.41,-1.24],.055);
 }
 box(g,slate,0,2.56,-1.24,3.4,.13,.17);
}
function cooler(g,dry){
 if(dry){
  for(let i=-1;i<=1;i++){
   box(g,iron,i*1.13,.69,0,1.02,1.08,3);
   for(let z=-1;z<=1;z++)roofFan(g,i*1.13,1.32,z,.453);
  }
 }else for(const x of [-.853,.853]){
  tube(g,blue,x,.39,0,.83,.49,.93);
  tube(g,white,x,1.03,0,.78,.91,.723,20);
  tube(g,white,x,1.77,0,.566,.62,1.146,20);
  tube(g,0x5496ac,x,2.087,0,.66,.147,1,20);
  tube(g,ink,x,2.17,0,.552,.048,1,20);
 }
 for(const z of [-1.29,1.29])post(g,cyan,[-1.6,.368,z],[1.6,.368,z],.105);
}
function waterTower(g){
 for(const i of [-1,1])for(const j of [-1,1]){
  post(g,white,[i*.84,.09,j*.84],[i*.58,2.496,j*.58],.087);
  post(g,slate,[i*.84,.272,j*.84],[-i*.59,2.24,j*.591],.032);
 }
 tube(g,cyan,0,1.35,0,.19,2.56);
 tube(g,blue,0,2.28,0,.49,.72,2.21,20);
 tube(g,0x4ca3d3,0,2.977,0,1.091,.69,1,20);
 tube(g,white,0,2.91,0,1.113,.134,1,20);
 tube(g,white,0,3.43,0,1.13,.34,.129,20);
 tube(g,slate,0,3.75,0,.087,.29);
}
function civic(g,k,h){
 if(k==='pool'){
  box(g,white,0,.26,0,3.4,.28,2.61);box(g,cyan,0,.416,0,3.19,.06,2.32);
  for(const z of [-.5,.5])box(g,red,0,.47,z,3.1,.06,.038);
  tube(g,white,-1.2,1,1.24,.05,1.64);tube(g,red,-1.2,1.8,1.24,.69,.27,.05);return;
 }
 if(k==='park'){
  for(let x of [-1.14,1.14])for(let z of [-1,1])tree(g,x,z,.81,z<0);
  tube(g,cream,0,.167,0,.829,.186);tube(g,blue,0,.265,0,.698,.11);
  tube(g,cyan,0,.574,0,.086,.68);return;
 }
 if(k==='solar'){
  for(const z of [-1,0,1]){
   box(g,iron,0,.39,z,2.78,.4,.25);
   const p=group(g,0,.674,z);p.rotation.x=.39;
   box(p,white,0,0,0,3.48,.087,.97);
   for(let i=-2;i<3;i++)box(p,0x214791,i*.683,.05,0,.632,.045,.911);
   box(p,0x74a9d0,0,.08,0,3.41,.022,.039);
  }return;
 }
 if(k==='gas'){
  warehouse(g,iron,1.69,3.2,2);
  for(let i=-1;i<=1;i++){
   tube(g,slate,i,2.5,-.48,.234,2.77,.78);
   for(let j=0;j<3;j++)tube(g,red,i,3+j*.332,-.48,.227,.17);
  }return;
 }
 if(k==='recycle'||k==='heat'){
  for(const x of [-.86,.86])for(const z of [-.86,.86]){
   tube(g,white,x,.71,z,.76,1.14);tube(g,k==='heat'?amber:blue,x,1.31,z,.667,.07);
   box(g,iron,x,1.4,z,1.46,.09,.083);
  }return;
 }
 if(k==='battery'){
  for(const x of [-1.17,0,1.17])for(const z of [-.78,.78]){
   box(g,white,x,.86,z,1.04,1.37,1.44);
   for(let j=0;j<4;j++)box(g,green,x,.56+j*.21,z+.74,.56,.144,.038);
   box(g,slate,x,1.56,z,.956,.04,1.28);
  }return;
 }
 const accent={office:clay,fiber:green,lab:0x7a79de,school:amber,media:0xea76a5,clinic:0x52c7ad,store:0xc98943}[k];
 warehouse(g,accent,h,3.17,2.48);
 if(k==='fiber'||k==='media'||k==='lab'){
  tube(g,iron,0,h+.94,0,.081,1.35);
  const antenna=group(g,0,h+1.53,0);antenna.rotation.z=.62;
  tube(antenna,white,0,0,0,.15,.41,5);tube(antenna,slate,0,.271,0,.046,.68);
  tube(antenna,red,0,.67,0,.113,.201);
 }else if(k==='clinic'){
  box(g,red,0,h+.4,0,.42,.067,1.71);box(g,red,0,h+.4,0,1.71,.067,.42);
 }else{
  box(g,slate,-.5,h+.51,0,1.36,.29,1.32);
  roofFan(g,-.5,h+.71,0,.49);roofFan(g,.81,h+.46,0,.45);
  if(k==='office')for(let j=0;j<3;j++)box(g,white,0,.84+j*.63,0,3.31,.109,2.58);
 }
}
function project(g,k,t){
 const h=1.28+.71*(t.lv-1);
 if(k==='hall'||k==='ai')serverHall(g,k==='ai',h);
 else if(k==='grid')buildStation(g);
 else if(k==='wet'||k==='dry')cooler(g,k==='dry');
 else if(k==='water')waterTower(g);
 else civic(g,k,k==='office'?h+1:h);
 if(t.lv>1)for(let j=1;j<t.lv;j++)box(g,amber,1.57,.391+j*.24,1.63,.39,.16,.24);
}
function rebuild(){
 buildTown(state.location);
 seed=91425;
 while(models.length)remove(models.pop());
 steam.length=0;utilities.length=0;
 for(const [i,t] of state.sites.entries()){
  const [x,z]=lotPos(i),g=group(scene,x,.021,z);models.push(g);
  const c=t.type?(t.type==='park'?0x9bbb5a:0xb5c6c2):!t.own?0x80ad53:(i%2?0xb4d673:0xadd16e);
  box(g,c,0,.028,0,3.93,.094,3.93);
  const tile=box(g,c,0,.083,0,3.84,.019,3.84);tile.userData.motion=true;utilities.push(tile);
  if(!t.own){
   tree(g,-.94,.32,.67,i%3===0);tree(g,.71,-.617,.85,i%2);
   box(g,wood,.81,.46,1.24,.091,.85,.093);box(g,cream,.81,.81,1.24,.77,.461,.092);
   box(g,green,.81,.798,1.294,.53,.167,.027);
  }else if(!t.type){
   for(const a of [-1,1])for(const b of [-1,1]){
    box(g,0xe4eca6,a*1.62,.112,b*1.44,.08,.035,.43);
    box(g,0xe4eca6,a*1.44,.112,b*1.62,.43,.035,.08);
   }
  }else if(t.finish>state.month){
   for(const a of [-1,1])for(const b of [-1,1])box(g,amber,a*1.29,.681,b*1.23,.126,1.24,.13);
   for(const a of [-1,1])box(g,wood,a*1.29,1.31,0,.21,.127,2.68);
   box(g,amber,-1,1.99,0,.26,3.92,.24);box(g,amber,0,3.94,0,3.73,.21,.24);
   box(g,slate,1.381,3.09,0,.05,1.67,.06);box(g,red,1.38,2.27,0,.26,.22,.25);
   truck(g,.23,1.35,amber,pi/2);
  }else{
   project(g,t.type,t);
   if(t.off||offline(state))box(g,red,0,3.21,0,1,.19,.24);
   if(!offline(state)&&!t.off&&['wet','gas'].includes(t.type))for(let k=0;k<6;k++){
    const a=piece(g,ball,t.type==='wet'?white:0x959698,0,3,0,.2,.26,.2);
    a.userData.motion=true;a.castShadow=false;
    steam.push({a,k,gas:t.type==='gas'});
   }
  }
  batch(g);
 }
 overlay();
}
const cursor=new T.Mesh(new T.BoxGeometry(3.93,.088,3.93),new T.MeshBasicMaterial({color:0xffce46,transparent:true,opacity:.68,depthWrite:false}));
scene.add(cursor);cursor.visible=false;
function overlay(){
 if(!utilities.length)return;
 const key={power:'it',water:'wet',compute:'units',happy:'love'}[layer];
 state.sites.forEach((t,i)=>{
  const info=catalog[t.type]?.[5]||{};
  let c=t.type?(t.type==='park'?0x9bbb5a:0xb5c6c2):!t.own?0x80ad53:(i%2?0xb4d673:0xadd16e);
  if(key&&t.type){
   const producer=layer==='power'&&(info.grid||info.gas||info.solar)||layer==='water'&&(info.supply||info.reuse)||info.love&&layer==='happy';
   c=producer?0x55ffbd:info[key]||layer==='happy'&&info.noise?0xff9952:0x8d9baa;
  }
  if(tool&&!t.type&&t.own)c=invalid(state,i,tool)?0xdeb580:0xbfee7a;
  if(t.own&&needsZone(state,i))c=0xe1ba78;
  utilities[i].material=material(c);
 });
}
let focus=V(0,0,0),angle=.74,zoom=1,span=32,anim=0;
function position(){
 const ratio=innerWidth/innerHeight;
 span=max(30,(ratio<.8?30:ratio<1.25?38:48)/ratio)/zoom;
 camera.left=-span*ratio/2;camera.right=span*ratio/2;camera.top=span/2;camera.bottom=-span/2;
 const target=focus.clone();target.y=.87;
 camera.position.copy(target).add(V(Math.sin(angle)*63,52,Math.cos(angle)*63));
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(typeof updateMarker==='function')updateMarker();
}
function resize(){
 renderer.setPixelRatio(min(devicePixelRatio||1,innerWidth<640?2:1.4,1820/innerWidth));renderer.setSize(innerWidth,innerHeight,false);position();
}
function pan(x,y){
 focus.x=clamp(focus.x+(x*Math.cos(angle)+y*Math.sin(angle))*span/innerHeight,-21,22);
 focus.z=clamp(focus.z+(-x*Math.sin(angle)+y*Math.cos(angle))*span/innerHeight,-22,22);position();
}
function dolly(factor){zoom=clamp(zoom*factor,.61,2.8);position()}
function hit(x,y){
 const ray=new T.Raycaster();ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 if(!tool){
  const found=ray.intersectObjects(models,true)[0];if(found){
   let a=found.object;while(a.parent&&a.parent!==scene)a=a.parent;
   if(models.includes(a))return models.indexOf(a);
  }
 }
 const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.135),V());
 return !p||Math.abs(p.x)>=12||Math.abs(p.z)>=12?-1:Math.floor((p.z+12)/4)*6+Math.floor((p.x+12)/4);
}
let drag=null;
const surface=$('#city');
surface.onpointerdown=e=>{
 if(e.button!==0)return;surface.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,d:0};
};
surface.onpointermove=e=>{
 if(drag){
  const x=drag.x-e.clientX,y=drag.y-e.clientY;
  drag.d+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY;
  if(drag.d>5){pan(x,y*1.56);cursor.visible=false;return}
 }
 const i=hit(e.clientX,e.clientY);cursor.visible=i>=0;
 if(i>=0){
  const [x,z]=lotPos(i);cursor.position.set(x,.181,z);
  cursor.material.color.set(tool?(invalid(state,i,tool)?red:0x5ef2ba):0xffdd6a);
 }
};
surface.onpointerleave=()=>cursor.visible=false;
surface.onpointercancel=()=>drag=null;
surface.onpointerup=e=>{if(drag&&drag.d<6)selectLot(hit(e.clientX,e.clientY));drag=null};
surface.oncontextmenu=e=>{e.preventDefault();if(tourStep)endTour();else chooseTool(null)};
surface.onwheel=e=>{e.preventDefault();dolly(Math.exp(-e.deltaY*.0013))};
function animateWorld(dt){
 anim+=dt;
 for(const {a,lane,offset,v} of trafficObjects){
  const p=(anim*v+offset)%79-39.5,s=lane<2?1:-1;
  if(lane%2){
   a.position.set(s*p,.092+clamp(1-(Math.abs(s*p-19.53)-4.26)*2,0,1)*.24,s*14.02);
   a.rotation.y=-s*pi/2;
  }else{a.position.set(s*14.02,.09,-p*s);a.rotation.y=s>0?0:pi}
 }
 for(const m of rotors)m.rotation.z=anim*.86;
 for(const {a,k,gas} of steam){
  const u=(anim*.39+(k%3)/3)%1;
  a.position.set((gas?1:.85)*(k<3?-1:1)+u*.68,(gas?4:2.29)+u*1.84,0);
  a.scale.setScalar(.072+Math.sin(u*pi)*.32);
 }
 crowd.forEach((a,i)=>{
  a.visible=i>5||metrics.happy<47;
  a.position.set(i<6?-3+i*.53:Math.sin(anim*.18+i)*11.4,.082+Math.abs(Math.sin(anim*5+i))*.066,i<6?12.25:-12.21);
 });
 const phase=state.month%12;
 sun.color.set(phase<2?0xfff3dc:phase<5?0xffefcf:phase<8?0xfff6de:0xffdaad);
 renderer.render(scene,camera);
}
buildTown();resize();addEventListener('resize',resize);
