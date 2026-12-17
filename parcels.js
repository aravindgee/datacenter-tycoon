// Each block has its own centre, orientation and lot dimensions.
// o = owned, x = for sale, H/h = owned/for sale next to homes.
function block(cx,cz,w,d,angle,...rows){
 const plots=[],c=Math.cos(angle),s=Math.sin(angle);
 rows.forEach((row,r)=>[...row].forEach((code,col)=>{
  if(code==='.')return;
  const u=(col-(row.length-1)/2)*w,v=(r-(rows.length-1)/2)*d;
  plots.push({x:cx+u*c+v*s,z:cz-u*s+v*c,w,d,angle,own:'oH'.includes(code),homes:'Hh'.includes(code)});
 }));
 return plots;
}
// The two north–south streets frame two four-unit lots with a setback on each side.
const quay={west:-16.2,east:-4.9,streetWidth:2.8,setback:.25};
const quayWestBlock=(quay.west+quay.east)/2;
const quayEastBlock=quay.east+quay.streetWidth/2+quay.setback+6;
const parcels=[
 [ // Market crossroads
  ...block(-7.6,-7.6,4,4,0,'hhh','Hoo','Hoo'),
  ...block(6.2,-6.1,4.6,4.5,0,'ox','oo'),
  ...block(-6.2,6,4.6,4.4,0,'Ho','HH'),
  ...block(7.6,6,4,4.4,0,'oox','HHh')
 ],
 [ // Staggered limestone benches
  ...block(-4.1,-8.8,4.3,4.1,0,'xooox','xoooo'),
  ...block(1.5,2.25,4.5,4.25,0,'xoooox','xoooox'),
  ...block(4.7,12,4.25,4.9,0,'hHHhh')
 ],
 [ // Two banks and a bend in the river
  ...block(-6.1,-6.1,4.8,4.4,0,'hoo','Hoo'),
  ...block(-5.8,6.1,4.7,4.4,0,'Hoo','hHH'),
  ...block(13.73,-6,4.1,4.05,.11,'xx','oo'),
  ...block(14.6,6.3,4.2,4.25,.11,'oo','xh'),
  ...block(-7.6,-14.75,4.1,4.1,.06,'xxo'),...block(-10.52,-19.33,4.1,4.25,.06,'x')
 ],
 [ // Separate woodland clearings around a fork
  ...block(-8.9,-7.7,4.6,4.7,-.19,'xx','Ho'),
  ...block(4.4,-7.2,4.35,4.2,.18,'ooo','ooo'),
  ...block(-8.7,4.5,4.1,4.5,.15,'Ho','ho'),
  ...block(3.9,5.1,4.55,4.5,-.21,'oo','oH'),
  ...block(13.4,7.6,4.15,5,-.21,'xh')
 ],
 [ // Port blocks and two narrow freight piers
  ...block(quayWestBlock,-6.4,4,4.55,0,'Ho','Ho'),
  ...block(quayWestBlock,6.4,4,4.55,0,'Ho','ho'),
  ...block(quayEastBlock,-6.1,4,4.3,0,'ooo','ooo'),
  ...block(quayEastBlock,6.1,4,4.3,0,'ooo','Hox'),
  ...block(15,-6.1,4,5.4,0,'xxx'),
  ...block(13,5.8,4,5.6,0,'xx')
 ]
];
const tutorialLot=14;
function parcelPosition(site,i){const p=parcels[site][i];return [p.x,p.z]}
function parcelAt(site,x,z){
 return parcels[site].findIndex(p=>{
  const u=x-p.x,v=z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle);
  return Math.abs(u*c-v*s)<p.w/2&&Math.abs(u*s+v*c)<p.d/2;
 });
}
