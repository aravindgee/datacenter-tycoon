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
 registerHome(x,z,2.68*k,2.38*k,2.63*k,'House');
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
 registerHome(x,z,2.83,h,2.67,'Apartment');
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
 scenery=id;seed=415+id*837;housing.length=0;
 earth.traverse(o=>{if(o.isInstancedMesh)o.dispose()});earth.clear();
 for(const a of [...rotors,...crowd,...trafficObjects.map(t=>t.a)])remove(a);
 rotors.length=crowd.length=trafficObjects.length=0;
 for(const geo of strips)geo.dispose();
 strips.length=routes.length=0;
 box(earth,layouts[id].ground,0,-.561,0,192,1.09,192);
 [marketTown,quarryTown,riverTown,forestTown,portTown][id]();
 outsideBlocks(id);
 for(let k=0;k<12;k++){
  const g=group(scene,0,0,0);
  const {skin,coat,hair,style,details}=appearances[walkerId(k)];
  const top=['beanie','scarf','cap'].includes(style)?coat:hair;
  g.scale.setScalar(1.4);
  box(g,coat,0,.335,0,.255,.34,.217);
  for(const side of [-1,1]){
   box(g,ink,.063*side,.108,0,.103,.215,.132);
   box(g,coat,.151*side,.34,0,.083,.275,.15);
  }
  box(g,skin,0,.595,0,.231,.226,.235);
  if(style!=='receding')box(g,top,0,.733,0,.26,.105,.256);
  if(style==='cap')box(g,coat,0,.71,.115,.298,.054,.132);
  if(style==='bun')box(g,hair,0,.79,-.09,.14,.12,.13);
  if(['wave','scarf','bob'].includes(style))box(g,top,0,.59,-.102,.27,.24,.086);
  if(details.includes('beard'))box(g,hair,0,.505,.062,.223,.085,.138);
  if(k<6){box(g,wood,.19,.66,0,.025,.94,.025);box(g,white,.2,1.15,0,.63,.4,.046);box(g,red,.2,1.15,.024,.39,.077,.015)}
  crowd.push(g);
 }
 batch(earth);
}
function lotPos(id){return parcelPosition(scenery,id)}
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
 warehouse(g,ai?0x8171bc:[0x208ac6,0xd88436,0x208f86,0x396b91,0x385778][scenery],h);
 if(scenery===3)box(g,0xf2fbff,0,h+.41,0,3.35,.06,2.65);
 if(scenery===4)for(const x of [-1.33,-1.03,-.73])box(g,cyan,x,h*.55+.21,1.42,.074,h,.082);
 if(scenery===1)for(const side of [-1,1])box(g,amber,side*1.75,h*.57+.22,0,.14,h*.85,2.61);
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
  const {x,z,w,d,angle}=parcels[scenery][i],g=group(scene,x,.021,z,angle);models.push(g);
  const c=parcelColor(i,t);
  box(g,0x909d92,0,.028,0,w-.035,.094,d-.035);
  const tile=box(g,c,0,.083,0,w-.145,.019,d-.145);tile.userData.motion=true;utilities.push(tile);
  if(!t.own){
   vacant(g,i);
   box(g,wood,.81,.46,1.24,.091,.85,.093);box(g,cream,.81,.81,1.24,.77,.461,.092);
   box(g,green,.81,.798,1.294,.53,.167,.027);
  }else if(!t.type){
   for(const a of [-1,1])for(const b of [-1,1]){
    box(g,0xfffae5,a*(w/2-.38),.112,b*(d/2-.56),.08,.035,.43);
    box(g,0xfffae5,a*(w/2-.56),.112,b*(d/2-.38),.43,.035,.08);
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
  if(!t.type&&t.own){
   const mark=0xfff5c9;
   box(g,mark,0,.107,0,.46,.013,.081);box(g,mark,0,.107,0,.081,.013,.46);
  }
  batch(g);
 }
 overlay();
}
const cursor=new T.Mesh(new T.BoxGeometry(3.93,.088,3.93),new T.MeshBasicMaterial({color:0xffce46,transparent:true,opacity:.68,depthWrite:false}));
scene.add(cursor);cursor.visible=false;
function overlay(){
 if(scenery!==state.location||utilities.length!==state.sites.length)return;
 state.sites.forEach((t,i)=>{
  let c=parcelColor(i,t);
  if(tool&&!t.type&&t.own)c=invalid(state,i,tool)?0xdeb580:0xbfee7a;
  if(t.own&&needsZone(state,i))c=0xe1ba78;
  utilities[i].material=material(c);
 });
 updateLayer();
}
let focus=V(0,0,0),angle=.74,zoom=1,span=32,anim=0;
function position(){
 const ratio=innerWidth/innerHeight;
 span=max(34,(ratio<.8?40:ratio<1.25?46:52)/ratio)/zoom;
 camera.left=-span*ratio/2;camera.right=span*ratio/2;camera.top=span/2;camera.bottom=-span/2;
 const target=focus.clone();target.y=.36;
 camera.position.copy(target).add(V(Math.sin(angle)*63,52,Math.cos(angle)*63));
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(document.body.classList.contains('mapping')&&scenery===state.location&&layer)paintLayer();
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
 if(layer){
  const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.15),V());
  const i=p?parcelAt(scenery,p.x,p.z):-1;
  if(layerMarks[i])return i;
 }
 if(!tool){
  const found=ray.intersectObjects(models,true)[0];
  const target=neighbourAt(ray.ray,found?.distance??Infinity);
  if(target!==null)return -target-2;
  if(found){
   let a=found.object;while(a.parent&&a.parent!==scene)a=a.parent;
   if(models.includes(a))return models.indexOf(a);
  }
 }
 const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.135),V());
 return p?parcelAt(scenery,p.x,p.z):-1;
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
  if(drag.d>5){pan(x,y*1.56);cursor.visible=false;hideNeighbour();return}
 }
 const i=hit(e.clientX,e.clientY);cursor.visible=i>=0;
 if(i< -1&&!tourStep)hoverNeighbour(-i-2,e.clientX,e.clientY);else hideNeighbour();
 if(i>=0){
  const {x,z,w,d,angle}=parcels[scenery][i];cursor.position.set(x,.181,z);cursor.scale.set(w/4,1,d/4);cursor.rotation.y=angle;
  cursor.material.color.set(tool?(invalid(state,i,tool)?red:0x5ef2ba):0xffdd6a);
 }
};
surface.onpointerleave=()=>{cursor.visible=false;hideNeighbour()};
surface.onpointercancel=()=>drag=null;
surface.onpointerup=e=>{if(drag&&drag.d<6)selectLot(hit(e.clientX,e.clientY));drag=null};
surface.oncontextmenu=e=>{e.preventDefault();if(tourStep)endTour();else chooseTool(null)};
surface.onwheel=e=>{e.preventDefault();dolly(Math.exp(-e.deltaY*.0013))};
function animateWorld(dt){
 anim+=dt;
 driveTraffic(anim);
 for(const m of rotors)m.rotation.z=anim*.86;
 for(const {a,k,gas} of steam){
  const u=(anim*.39+(k%3)/3)%1;
  a.position.set((gas?1:.85)*(k<3?-1:1)+u*.68,(gas?4:2.29)+u*1.84,0);
  a.scale.setScalar(.072+Math.sin(u*pi)*.32);
 }
 crowd.forEach((a,i)=>{
  a.visible=i>5||metrics.happy<47;
  walk(a,i,anim);
 });
 const phase=state.month%12;
 sun.color.set(phase<2?0xfff3dc:phase<5?0xffefcf:phase<8?0xfff6de:0xffdaad);
 renderer.render(scene,camera);
}
buildTown();resize();addEventListener('resize',()=>{resize();animateWorld(0)});
