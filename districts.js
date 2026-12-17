// World coordinates are shared by picking, construction, scenery and traffic.
// Each strip of additional space between lots is a real service lane.
const layouts=[
 {ground:0x91b964,pad:0xc4cbbf,spare:0x82b85c,grass:[0xb9d775,0xb2d371]},
 {ground:0xc4ae88,pad:0xb3aca0,spare:0xbfa376,grass:[0xdcc29a,0xe1c8a0]},
 {ground:0x84af61,pad:0xb8c9bb,spare:0x71a55c,grass:[0xb4d777,0xabcf70]},
 {ground:0xc6d9db,pad:0xb7c5cb,spare:0xc3dbdc,grass:[0xdde9eb,0xd5e5e7]},
 {ground:0x9aaab0,pad:0xc6cdd1,spare:0x8d9da4,grass:[0xcad4cd,0xc1cdc7]}
];
function parcelColor(i,t){
 const d=layouts[scenery];
 return t.type?(t.type==='park'?0x9bbb5a:d.pad):!t.own?d.spare:d.grass[i%2];
}
const strips=[],routes=[];
function route(points){
 const path=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
 const length=path.getLength();
 const nodes=path.getSpacedPoints(Math.ceil(length/(points.length===2?4:.55)));
 const normals=nodes.map((p,i)=>{
  const d=nodes[min(nodes.length-1,i+1)].clone().sub(nodes[max(0,i-1)]).normalize();
  return V(d.z,0,-d.x);
 });
 return {path,length,nodes,normals};
}
function ribbon(r,color,width,y,offset=0){
 const pos=[],faces=[];
 r.nodes.forEach((p,i)=>{
  const n=r.normals[i];
  for(const sign of [-1,1]){
   const dist=offset+sign*width/2;
   pos.push(p.x+dist*n.x,y,p.z+dist*n.z);
  }
  const a=2*i;if(i)faces.push(a-2,a,a-1,a-1,a,a+1);
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setIndex(faces);geo.computeVertexNormals();strips.push(geo);
 const o=new T.Mesh(geo,material(color));earth.add(o);o.receiveShadow=true;
}
function atPath(r,t,side=0){
 const u=clamp(t,0,1),p=r.path.getPointAt(u),d=r.path.getTangentAt(u);
 return [p.x+d.z*side,p.z-d.x*side,Math.atan2(d.x,d.z)];
}
function besideRoad(x,z,extra=0){
 return routes.some(r=>{
  for(let i=1;i<r.nodes.length;i++){
   const a=r.nodes[i-1],b=r.nodes[i],dx=b.x-a.x,dz=b.z-a.z;
   const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
   if((a.x+t*dx-x)**2+(a.z+t*dz-z)**2<(r.width/2+extra)**2)return true;
  }
  return false;
 });
}
function street(points,width=2.75,count=0,style='town'){
 const r=route(points);r.width=width;routes.push(r);
 const dirt=style==='dirt',snow=style==='snow',light=style==='lane';
 const h=.063+.002*routes.length;
 ribbon(r,dirt?0xa28865:snow?0xb2bcc8:0xd2cfc1,width,.018);
 ribbon(r,dirt?0x967b5f:light?0x75828a:snow?0x56657a:0x545e70,width*(dirt?.94:.81),h);
 if(!dirt&&!light){
  for(const sign of [-1,1])ribbon(r,white,.043,h+.002,sign*width*.356);
  for(let i=.6;i<r.length;i+=1.45){
   const [x,z,a]=atPath(r,i/r.length);
   box(earth,0xffda73,x,h+.005,z,.066,.006,.74).rotation.y=a;
  }
 }else if(dirt)for(const f of [-.32,-.14,.14,.32])ribbon(r,0xad9475,.1,h+.002,width*f);
 for(let i=0;i<count;i++){
  const a=truck(scene,0,0,dirt?amber:pick([red,white,0x318ce2,0x963c51,amber]),0,dirt||i%4===1);
  if(dirt){
   a.scale.setScalar(1.36);box(a,amber,0,.66,.25,.69,.18,.81);
   box(a,0x736559,0,.78,.25,.61,.1,.68);
  }
  vehicles(a,r,i%2?1:-1,(i+.19)/count,dirt?1.55:2.3,width*.187,.082);
 }
 return r;
}
function vehicles(a,r,dir,start,speed,lateral,height){
 trafficObjects.push({a,r,dir,start,speed,lateral,height});
}
function driveTraffic(time){
 for(const {a,r,dir,start,speed,lateral,height} of trafficObjects){
  const t=(start+time*speed/r.length)%1;
  const [x,z,angle]=atPath(r,dir===1?t:1-t,-dir*lateral);
  a.position.set(x,height,z);a.rotation.y=angle+(dir>0?pi:0);
 }
}
function crossing(x,z,w=2.8){
 box(earth,0x545e70,x,.069,z,w,.01,w);
 for(const s of [-1,1])for(let i=-3;i<=3;i++)
  box(earth,white,x+i*w*.108,.078,z+s*w*.39,.145,.008,.43);
}
function rock(g,x,z,size,color=0x858888,y=0){
 const a=piece(g,ball,color,x,y,z,size*1.3,size*.9,size);
 a.rotation.y=rand()*pi;return a;
}
function pine(g,x,z,size){
 const a=group(g,x,0,z);a.scale.setScalar(size);
 tube(a,wood,0,.42,0,.1,.9,1,6);
 for(let j=0;j<3;j++){
  tube(a,0x246460,0,.9+j*.55,0,.72-j*.12,1.2,.01,7);
  tube(a,0xeaf5ff,0,1.10+j*.55,0,.53-j*.08,.88,.01,7);
 }
}
function vacant(g,i){
 if(scenery===1){
  for(let j=0;j<5;j++)rock(g,rand()*2.8-1.4,rand()*2-1,.18+rand()*.43,pick([0xc6b69b,0x927d68,0xd6c8b2]),.12);
 }else if(scenery===3){
  pine(g,-.9,.23,.85);pine(g,.51,-.68,.67);
  rock(g,-.18,.92,.46,0x98acb6,.06);
 }else if(scenery===4){
  for(let j=-1;j<=1;j++)box(g,white,j*.78,.11,-.85,.042,.018,1.44);
  box(g,amber,-.43,.255,1.26,1.42,.28,.18);
  for(let j=-1;j<=1;j++)box(g,slate,-.43+j*.46,.26,1.26,.2,.29,.19);
  if(i%3===0)tree(g,1.42,.03,.62);
 }else{
  tree(g,-.94,.32,.67,i%3===0);tree(g,.71,-.617,.85,i%2);
 }
}
function outsideBlocks(id){
 // Keep the street rights-of-way clear and vary the density at the town edges.
 const step=id===3?2.5:3.8;
 for(let i=-42;i<=42;i+=step)for(let j=-42;j<=42;j+=step){
  const x=i+rand()*.8,z=j+rand()*.8;
  if(Math.abs(x)<16&&Math.abs(z)<16||besideRoad(x,z,.96))continue;
  if(id===0){
   if(Math.abs(x)<28&&Math.abs(z)<26)continue;
   if(rand()>.65&&!besideRoad(x,z,2.2))house(earth,x,z,.91,pi*(i%2?1:0));
   else tree(earth,x,z,1.2,rand()>.65);
  }else if(id===1){
   if(x< -16||z< -16||Math.abs(x)<24&&z<25)continue;
   if(rand()<.52)rock(earth,x,z,.64,0xa08e75);else tree(earth,x,z,.75);
  }else if(id===2){
   if(Math.abs(x)<22&&Math.abs(z)<22||parcelAt(2,x,z)>=0||z>18||x< -22&&z> -23||x>11&&x<32||x> -6&&z< -14||x< -13&&z<19&&z> -14)continue;
   if(rand()<.22&&!besideRoad(x,z,1.95))house(earth,x,z,.81);
   else tree(earth,x,z,.78+rand()*.66);
  }else if(id===3){
   if(z>10||Math.abs(x)<23&&Math.abs(z)<20)continue;
   if(rand()>.23)pine(earth,x,z,.68+rand()*.9);else rock(earth,x,z,.84,0x788995);
  }else{
   if(x>13||z>16||x>quay.west-10.25&&z> -24)continue;
   if(!besideRoad(x,z,1.6)&&rand()>.17)highRise(x,z);
  }
 }
}

const crowdPath=[[0,1.33,0],[0,8.07,0],[-6,1.36,0],[0,-.15,.04],[1,1.49,0]];
function plot(g,x,z,w,d,color,y=.012){return box(g,color,x,y,z,w,.029,d)}
function brick(x,z,angle,stores=2,height=2.83){
 const g=group(earth,x,0,z,angle);
 for(let i=0;i<stores;i++){
  const dx=(i-(stores-1)*.5)*2.68;
  const a=group(g,dx),h=height+pick([0,.16,.34]),accent=pick([0x258779,clay,0x405883,amber]);
  box(a,pick([0xad4932,0xc47150,0xe0ad76,0x934638]),0,h/2,0,2.64,h,3.1);
  box(a,cream,0,h,0,2.66,.19,3.2);box(a,slate,0,h+.115,0,2.46,.067,2.95);
  box(a,iron,.63,h+.22,-.53,.74,.26,.74);
  for(let j=-1;j<2;j++){
   box(a,glass,j*.73,.63,1.56,.61,1.04,.074);
   for(let f=1;f<=Math.floor((h-1.26)/.85);f++){
    box(a,glass,j*.73,1.02+f*.86,1.56,.44,.58,.064);
    box(a,cream,j*.73,.71+f*.86,1.61,.57,.086,.106);
   }
  }
  for(let j=-4;j<=4;j++)box(a,j%2?white:accent,j*.277,1.29,1.76,.278,.11,.62).rotation.x=.28;
  registerHome(a,'Above the shop');
 }
}
function clockTower(x,z){
 const g=group(earth,x,0,z);
 box(g,0xb65133,0,1.42,0,4.56,2.84,3.3);
 box(g,cream,0,2.81,0,4.76,.24,3.46);
 for(const side of [-1,1]){
  box(g,0x366664,0,3.25,side*.9,4.98,.2,2.11).rotation.x=.49*side;
  for(let i=-2;i<3;i++)box(g,glass,i*.85,1.59,side*1.67,.4,1.58,.051);
 }
 const tower=group(g,.48,0,.99);
 box(tower,0xcf6942,0,2.52,0,1.68,5,1.68);
 for(const h of [3.48,4.97])box(tower,cream,0,h,0,1.93,.15,1.93);
 for(let i=0;i<4;i++){
  const face=group(tower,0,4.24,0,i*pi/2);
  tube(face,cream,0,0,.871,.554,.075,1,22).rotation.x=pi/2;
  post(face,ink,[0,0,.92],[.22,.17,.92],.046);
  post(face,ink,[0,-.037,.92],[-.13,.39,.92],.041);
 }
 tube(tower,0x286562,0,5.95,0,1.52,1.87,.12,4).rotation.y=pi/4;
 tube(tower,amber,0,7,0,.052,.8);
 box(tower,red,.31,7.19,0,.64,.32,.069);
}
function marketTown(){
 street([[-64,0],[64,0]],3.04,7);
 street([[0,-64],[0,64]],3.05,6);
 street([[-15.25,-60],[-15.25,60]],2.59,5);
 street([[12.7,-60],[12.7,0],[15.4,12],[27,27],[44,60]],2.59,5);
 street([[12.7,0],[38,-27],[54,-55]],2.45,4);
 street([[-60,12.2],[15.4,12.2]],2.4,3);
 street([[-60,-15.4],[60,-15.4]],2.46,5);
 for(const [x,z] of [[0,0],[-15.25,0],[12.7,0],[0,12.2],[0,-15.4],[-15.25,12.2],[-15.25,-15.4]])crossing(x,z);
 plot(earth,18,5.95,6.6,8.53,0xe8c392);
 clockTower(17.78,4.38);
 for(const x of [15.97,18.2,20.28])for(const z of [7.4,9]){
  const a=group(earth,x,0,z),c=pick([red,0x3d9574,amber]);
  box(a,wood,0,.39,0,1.25,.69,.84);
  for(let j=-2;j<=2;j++)box(a,j%2?cream:c,j*.29,1,0,.29,.17,1.15);
 }
 brick(-18.75,-7.65,pi/2,4);brick(-18.75,6.3,pi/2,3,3.32);
 brick(6.4,-19.25,0,3);brick(-7.65,-19.1,0,4,3.74);
 brick(6.45,15.95,pi,3,2.23);
 // Single residential blocks between the streets. Leave the diagonal approach open.
 for(const x of [-22,-18.65,-11.8,-8,-4.2,3.8,7.55,11.3,15.05])house(earth,x,20.2,.86,pi);
 for(const x of [-22,-18.65,-11.8,-8,-4.2,3.8,7.55,16.5,20.3])house(earth,x,-23,.93);
 for(const x of [-11.8,-8,-4.2]){
  house(earth,x,15.7,.94,pi);
  tree(earth,x+1.89,16.8,.54);
 }
 for(const z of [-8,-4,4,8])for(const x of [11.46,-11.78])if(parcelAt(0,x,z)<0)tree(earth,x,z,.61);
 for(let i=0;i<190;i++){
  const x=rand()*50-25,z=rand()*45-22;
  if(besideRoad(x,z,1)||parcelAt(0,x,z)>=0)continue;
  if((x< -21||x>21||x>14&&z< -2&&z> -13)&&!housing.some(({box})=>box.distanceToPoint(V(x,0,z))<1.2))tree(earth,x,z,.49+rand()*.68,i%5===0);
 }
}
function excavator(x,z,yaw){
 const a=group(earth,x,0,z,yaw);
 for(const s of [-1,1]){
  box(a,slate,0,.35,s*.78,3.26,.67,.56);
  for(let i=-2;i<3;i++)tube(a,iron,i*.61,.327,s*1.07,.235,.075,1,9).rotation.x=pi/2;
 }
 box(a,amber,-.34,1,0,3.24,.86,1.82);
 box(a,glass,-.52,1.96,.38,1.28,1.21,1);
 box(a,amber,-.52,2.6,.38,1.48,.15,1.21);
 for(const side of [-1,1])box(a,amber,-1.12,1.93,.38+side*.49,.137,1.25,.134);
 post(a,amber,[.58,1.1,0],[2.06,3.92,0],.34);
 post(a,amber,[2.06,3.92,0],[3.68,.91,0],.218);
 post(a,iron,[1.03,1.23,.33],[2.16,3.74,.33],.076);
 box(a,slate,3.58,.6,0,1.24,.79,1.33).rotation.z=-.42;
}
function quarryTown(){
 street([[-55,-7.5],[-24,-5],[-14,-3.35],[-6,-3.35],[2,-3.35],[8,-3.35],[15,-4],[26,-11],[46,-32]],2.42,6,'dirt');
 street([[-48,18],[-28,12],[-14,8.17],[-8,8.17],[0,8.17],[9,8.17],[14,8.17],[28,14],[54,14]],2.36,6,'dirt');
 street([[-20,-5],[-15,1],[-13,8.1],[-6,15.5],[6,18.8],[44,23]],2.86,0,'dirt');
 street([[17,-5],[19,1],[18,8.6]],2.8,0,'dirt');
 for(let k=0;k<3;k++)for(let j=-13;j<=13;j++){
  const h=1.42+k*1.69+rand()*.63,col=pick([0xa69178,0xc4b297,0x958877]);
  const x=j*3.2,z=-16-k*3.2+Math.sin(j*.77)*.74;
  if(x>16&&besideRoad(x,z,2.4))continue;
  box(earth,col,x,h/2,z,3.36,h,3.66);
  box(earth,0xe1ceb0,x,h,z,3.4,.215,3.64);
  rock(earth,x+.54,z+1.45,.78,0xbda586,h-.35);
  if(j> -1)continue;
  const bx=-18.2-k*3.5+Math.cos(j)*1.3;
  if(besideRoad(bx,x,2.4))continue;
  box(earth,col,bx,h/2,x,4.33,h,3.41);
  box(earth,0xe1ceb0,bx,h,x,4.3,.16,3.5);
 }
 excavator(11.76,-10.35,.36);
 excavator(-10.44,15.44,pi*.93);
 for(const x of [16.5,19.2,21.9]){
  tube(earth,0xd0c5af,x,2.25,-10.28,1.12,4.5);
  tube(earth,0xba5934,x,3.92,-10.28,1.15,.46);
  tube(earth,slate,x,4.76,-10.28,1.2,.6,.09);
 }
 for(let j=0;j<5;j++){
  const x=-14+j*.6,z=-1.84+j*1.88,y=3.82-j*.52;
  box(earth,amber,x,y,z,1.29,.39,2.21).rotation.set(.26,.311,0);
  box(earth,slate,x,y+.19,z,.91,.21,2.22).rotation.set(.26,.311,0);
  for(const s of [-1,1])post(earth,iron,[x+s*.53,0,z],[x+s*.53,y,z],.097);
 }
 for(let j=0;j<8;j++){
  const x=22+rand()*6,z=-5+rand()*10;
  tube(earth,pick([0xb39e84,0x98887a,0xdfcfb9]),x,1,z,2,2.7,.17,9);
 }
 for(let i=-3;i<4;i++)house(earth,i*3.64,23.2,.8,pi);
 for(let j=0;j<125;j++){
  const x=rand()*50-25,z=rand()*32-15;
  if(!besideRoad(x,z,1.2)&&parcelAt(1,x,z)<0)rock(earth,x,z,.19+rand()*.61,0xa6937b);
 }
}

function river(r,w,color){
 ribbon(r,0xe2c297,w+.78,.013);
 ribbon(r,0x59c7bf,w,.023);
 ribbon(r,color,w-.79,.028);
 for(let j=0;j<245;j++){
  const [x,z,a]=atPath(r,rand(),(rand()-.5)*(w-.67));
  box(earth,pick([0x8de3d5,0x61cace,0x63b8b9]),x,.036,z,.053,.008,.46+rand()*1.42).rotation.y=a;
 }
}
function truss(x,z,len){
 plot(earth,x,z,len,3.41,stone,.033);
 for(const s of [-1,1]){
  const b=z+s*1.5;
  box(earth,clay,x,.31,b,len,.32,.152);
  box(earth,red,x,2.68,b,len*.73,.186,.16);
  for(let j=-4;j<=4;j++){
   const a=x+j*len/11;
   post(earth,clay,[a,.2,b],[a,2.68,b],.066);
   post(earth,clay,[a,2.65,b],[a+Math.sign(j||1)*len/8,.2,b],.075);
   if(s===1&&j%2===0)box(earth,0x9c4231,a,2.7,z,.11,.12,3.16);
  }
 }
}
function mill(x,z){
 const g=group(earth,x,0,z);
 box(g,0xb56242,0,1.65,0,6,3.3,3);
 for(let j=-3;j<=3;j++)for(const h of [1,2.35]){
  box(g,cream,j*.78,h,1.51,.58,.96,.06);box(g,glass,j*.78,h,1.57,.48,.87,.053);
  box(g,cream,j*.78,h,1.61,.044,.91,.03);
 }
 for(let j=-1;j<=1;j++)for(const s of [-1,1])
  box(g,slate,j*2+s*.53,3.52,0,1.27,.14,3.3).rotation.z=-s*.41;
 tube(g,0xa4472d,-2.21,3.22,-.69,.455,6.44,.69,12);
 tube(g,cream,-2.21,6.21,-.69,.36,.22);
 for(let j=0;j<10;j++){
  const t=pi*j/5;
  box(g,wood,3.43,1.12+Math.cos(t),Math.sin(t),.84,.21,.52).rotation.x=t;
  post(g,wood,[3.84,1.12,0],[3.84,1.12+Math.cos(t),Math.sin(t)],.061);
 }
}
function riverTown(){
 const r=route([[3,-66],[1,-32],[4,-17],[6.21,-10],[6.62,0],[7.17,10],[4,18],[-8,26],[-26,28],[-65,32]]);
 river(r,7.37,0x2e9cb3);
 street([[-58,0],[60,0]],2.98,7);
 street([[-14.92,-58],[-14.92,60]],2.58,5);
 street([[19,-60],[19,-11],[20.25,0],[22,11],[31,56]],2.88,5);
 street([[-50,-11.48],[1.85,-11.48]],1.66,0,'lane');
 street([[-51,12],[-8,12],[1,12]],2.52,0);
 truss(6.62,0,9.14);
 crossing(-14.92,0);crossing(20.25,0);
 mill(-1.75,15.04);
 for(const x of [-11.95,-8.35])house(earth,x,15,.92,pi);
 for(const z of [-8.35,-4.6,3.3,7.55])house(earth,-18.52,z,.93,pi/2);
 for(let j=0;j<28;j++){
  const x=6.36+(j-13.5)*.245;
  box(earth,stone,x,.115,-5.85,.32,.28,.77);
  box(earth,0xd5f6ef,x,.27,-5.62,.26,.055,.52);
  box(earth,0xaaeee5,x,.069,-5.13,.23,.073,.45+rand()*.61);
 }
 for(let i=0;i<210;i++){
  const [x,z]=atPath(r,.18+rand()*.55,(i%2?1:-1)*(3.94+rand()*.68));
  if(besideRoad(x,z,.4)||parcelAt(2,x,z)>=0)continue;
  if(i%7===0)tree(earth,x,z,.58);
  else tube(earth,0x718f46,x,.26,z,.139,.51+rand()*.42,.12,5);
 }
 for(const z of [-17,-13,14.7,18.7])brick(15,z,-pi/2,1);
 for(const z of [-11,-6,3,8,13])house(earth,24.6+max(z,0)*.18,z,.88,-pi/2);
 for(let i=0;i<6;i++){
  const x=-33+(i%2)*8,z=[-17,-6,6][Math.floor(i/2)];
  plot(earth,x,z,7.85,7.75,i%2?0xe8bd59:0x9fba56,.045);
  for(let j=-4;j<=4;j++)box(earth,0xb79d4c,x+j*.8,.07,z,.09,.068,7.73);
 }
}
function lodge(x,z,dir){
 const g=group(earth,x,0,z,dir);
 box(g,0x9b4e2e,0,.94,0,2.62,1.87,2.84);
 for(let j=0;j<6;j++)box(g,0x683d2e,0,j*.28+.16,0,2.71,.055,2.94);
 for(const s of [-1,1]){
  box(g,0xe9f5ff,s*.84,1.94,0,2.6,.25,3.44).rotation.z=-s*.81;
  box(g,lantern,s*.8,.94,1.45,.48,.64,.082);
 }
 box(g,wood,0,.65,1.48,.63,1.31,.16);
 box(g,clay,.74,2.38,-.67,.4,1.64,.37);
 registerHome(g,'Cabin');
}
function forestTown(){
 const bend=route([[-61,27],[-26,21],[-14,19],[-6,16],[2,17.3],[17,20.3],[32,20],[65,32]]);
 river(bend,8.55,0x357f9f);
 street([[-56,-26],[-26,-10],[-17,-3],[-12,-1],[-3,-.55],[6,-1.01],[16,.33],[24,5],[38,7],[58,8]],2.41,6,'snow');
 street([[-2.72,-56],[-3,-16],[-2.89,-7.8],[-2.1,-.61],[-2.6,7.6],[-2,11]],1.72,0,'lane');
 for(let j=0;j<264;j++){
  const x=rand()*46-23,z=rand()*37-23;
  if(z>10||x< -14&&z>0&&z<12||x>10&&z< -3&&z> -13||besideRoad(x,z,.72)||parcelAt(3,x,z)>=0)continue;
  if(j%5===0)rock(earth,x,z,.78,0x88929d);else pine(earth,x,z,.6+rand()*.85);
 }
 for(let j=0;j<32;j++){
  const x=-20+rand()*43,z=-17-rand()*5;
  if(besideRoad(x,z,2))continue;
  const h=1.2+rand()*2.14;
  rock(earth,x,z,h,0x788995);rock(earth,x,z,h*.9,0xe2edf2,h*.26);
 }
 for(let j=0;j<3;j++){
  lodge(-17.4,j*4+2.23,pi/2);
  pine(earth,-15.37,3.12+j*4,1);
  windmill(13+j*4.16,-10+1.67*j);
 }
 lodge(-21.65,6.23,pi/2);
 for(let j=0;j<10;j++)box(earth,wood,-.15,.13,11.72+j*.48,1.38,.18,.45);
 for(const x of [-.77,.47])tube(earth,wood,x,.26,16.02,.091,.54);
 for(let j=0;j<18;j++){
  const x=14+rand()*8,z=-4-rand()*8;
  if(j%3===0)pine(earth,x,z,1.18);else rock(earth,x,z,.84+rand()*.72,0x909fad);
 }
}

function observationTower(x,z){
 const g=group(earth,x,0,z);
 tube(g,0xbac0ca,0,4,0,.82,8,.43,12);
 for(let j=0;j<3;j++){
  const a=group(g,0,0,0,j*2*pi/3);
  post(a,0xe0dfd7,[0,0,1.24],[0,7.96,.33],.21);
 }
 tube(g,white,0,7.8,0,.56,.91,2.78,22);
 tube(g,glass,0,8.5,0,1.59,.57,1,24);
 tube(g,red,0,8.86,0,1.66,.18);
 tube(g,white,0,9.17,0,1.55,.47,.33,24);
 tube(g,stone,0,10.2,0,.34,1.86,.64);
 for(let j=0;j<7;j++)tube(g,j%2?white:red,0,11.23+j*.42,0,.143-j*.014,.43);
}
const stone=0xb2c2c5;
function freightCrane(x,z){
 const g=group(earth,x,0,z);
 for(const s of [-1,1]){
  for(const t of [-1,1])post(g,amber,[s*1.43,0,t*1.11],[s*.69,4.61,t*.7],.134);
  box(g,slate,s*1.43,.26,0,.65,.52,2.95);
  box(g,amber,1.59,4.66,s*.69,8.2,.32,.24);
  post(g,slate,[-.79,7,s*.66],[5.66,4.66,s*.69],.045);
  post(g,amber,[-.79,4.67,s*.66],[-.79,7,s*.66],.121);
  post(g,ink,[4.58,4.63,s*.49],[4.58,2.47,s*.49],.043);
 }
 box(g,red,4.58,2.48,0,.77,.25,1.42);
 box(g,glass,.97,4.12,0,.84,.87,1.3);
}
function streetcar(r){
 const g=group(scene);
 for(let j=-1;j<=1;j++){
  box(g,red,0,.52,j*1.53,.89,.91,1.48);
  box(g,white,0,1.01,j*1.53,.91,.17,1.48);
  box(g,glass,0,.65,j*1.53,.912,.41,1.492);
  for(const s of [-1,1])box(g,red,0,.65,j*1.53+s*.36,.923,.51,.059);
 }
 box(g,slate,0,1.15,0,.57,.14,1.28);
 vehicles(g,r,1,.44,2.88,0,.096);
}
function portTown(){
 plot(earth,0,0,180,180,0x99a9b3,-.013);
 plot(earth,54,0,90,180,0x2b83a7,.025);
 for(let j=0;j<375;j++){
  const x=9.1+rand()*39,z=rand()*86-43;
  box(earth,pick([0x5ab4c2,0x408faf]),x,.05,z,.061,.019,rand()*1.24+.24);
 }
 for(const [x,z,w,d] of [[14.3,-6.1,14.3,6.44],[12.26,5.8,10.76,6.6],[11.66,14.78,10.23,7.56],[15,-17.4,15,10.86]]){
  plot(earth,x,z,w,d,0x45556b,.064);
  plot(earth,x,z,w-.36,d-.36,0xb5b6af,.084);
  for(let j=-2;j<=2;j++)tube(earth,amber,x+w/2-.29,.27,z+j*1.19,.106,.35);
 }
 // A red tied arch from the quay to a separate district across the channel.
 plot(earth,55,0,49,180,0x91a4a0,.032);
 plot(earth,20,0,25,3.22,stone,.034);
 const main=street([[-64,0],[64,0]],3.15,6);
 for(const s of [-1,1]){
  for(let j=0;j<14;j++){
   const y=i=>.21+3.58*Math.sin(i*pi/14),x=17+j;
   post(earth,red,[x,y(j),s*1.53],[x+1,y(j+1),s*1.53],.15);
   if(j)post(earth,white,[x,.11,s*1.53],[x,y(j),s*1.53],.035);
  }
  box(earth,red,24,.22,s*1.54,14,.26,.21);
  ribbon(main,ink,.057,.085,s*.295);
 }
 streetcar(main);
 street([[quay.east,-60],[quay.east,60]],quay.streetWidth,6);
 street([[quay.west,-60],[quay.west,60]],quay.streetWidth,5);
 street([[-60,-12.62],[8,-12.62]],2.62,0);
 street([[-60,12.75],[8,12.75]],2.78,0);
 for(const x of [quay.west,quay.east])for(const z of [-12.62,0,12.75])crossing(x,z);
 observationTower(quay.west-3.5,3.87);
 for(const z of [-18,-9.5,-5.67,8.61,16.42])for(const x of [quay.west-3.5,quay.west-7])highRise(x,z);
 for(const x of [-9.14,-1,4.66]){
  highRise(x,-17.42);highRise(x,-22);
 }
 brick(quayWestBlock,16.6,pi,1,2.45);brick(2.23,16.6,pi,3,2.45);
 for(const z of [-18.5,-13.5,-8.5,-3.8,4,9,14])highRise(35,z);
 freightCrane(14.42,14.53);freightCrane(19.4,-14.56);
 for(let j=0;j<26;j++){
  const x=8.06+j%5*1.22,z=12.23+(j%3)*2.15;
  box(earth,pick([red,blue,amber,white,0x177d78]),x,j<15?.61:1.64,z,1.12,.98,2.03);
 }
 for(let j=0;j<8;j++){
  const x=9.52+j%4*2.12,z=-16.48+Math.floor(j/4)*2.11;
  tube(earth,0xd8dace,x,2.15,z,1,4.27);
  tube(earth,slate,x,4.4,z,1.04,.51,.13);
 }
 const barge=group(earth,24,.08,-8.85);
 box(barge,slate,0,.32,0,2.51,.63,7.42);
 box(barge,white,0,1.25,-2.54,2,1.45,1.5);
 box(barge,glass,0,1.69,-2.54,2.05,.38,1.52);
 for(let i=0;i<4;i++)box(barge,[red,amber,blue,green][i],0,.98,-.82+i*1.16,2.08,.81,1.03);
}
