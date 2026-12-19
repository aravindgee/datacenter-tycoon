// Show direct contributions on top of the 3D lots. Totals include site-wide effects.
const mapModes={
 power:['Power','Available MW','Draw incl. cooling','Backup','#ffdc4c','#ff865d','#b0ecff'],
 water:['Water','Supply in kL/day','Use in kL/day','Water savers','#5ae6ff','#a8a0ff','#7afac2'],
 compute:['Compute','Server units','Extra fibre capacity','','#d5a1ff','#55dcff'],
 care:['Condition','Routine service','Repair underway','Serviced or retrofitted','#87cffa','#ff846c','#76ebbd'],
 happy:['Happiness','Local benefit','Noise penalty','','#68ffba','#ff807e']
};
function layerMark(s,a,i,key){
 const t=s.sites[i];
 if(!t.type)return null;
 const v=production(t),n=t.lv,b=a.b;
 const status=offline(s)?'Zoning':t.off?'Paused':t.finish>s.month?'Building':'';
 const mark=(kind,label)=>status?{kind:3,label:status}:{kind,label};
 const share=(value,k)=>b[k]?value*v[k]*n/b[k]:0;
 const amount=(kind,x)=>mark(kind,(fmt(x)>0?(kind?'−':'+'):'')+fmt(x));
 if(key==='care'){
  const c=t.care;
  return mark(c.fault?1:c.refit||c.shield>s.month?2:0,c.condition+'%');
 }
 if(key==='power'){
  if(v.grid)return amount(0,share(a.grid,'grid'));
  if(v.solar)return amount(0,share(a.solar,'solar'));
  if(v.gas)return amount(0,v.gas*n);
  if(v.it)return amount(1,share(a.draw,'it'));
  if(v.ups)return mark(2,'UPS');
 }
 if(key==='water'){
  if(v.supply)return amount(0,share(a.supply,'supply'));
  if(v.wet)return amount(1,share(max(0,a.used-(b.water||0)),'wet'));
  if(v.water)return amount(1,share(min(a.used,b.water||0),'water'));
  if(v.reuse||v.dry)return mark(2,v.dry?'Dry':'Reuse');
 }
 if(key==='compute'){
  if(v.units)return mark(0,fmt(v.units*n)+'');
  if(v.link)return mark(1,'+'+fmt(v.link*n));
 }
 if(key==='happy'&&(v.love||v.noise))return amount(v.noise?1:0,((v.love||v.noise)+(homeSide(s,i)?2:0))*n);
 return null;
}
function layerButtons(){
 return Object.entries(mapModes).map(([key,[name]])=>action('layer',icon(key)+'<b>'+name+'</b>',key,key===layer?'chosen':'')).join('');
}
let layerMarks=[];
function updateLayer(){
 document.body.classList.toggle('mapping',!!layer);
 $('#layers').setAttribute('aria-pressed',!!layer);
 const legend=$('#legend');
 if(!layer){
  layerMarks=[];$('#mapInk').replaceChildren();legend.replaceChildren();return;
 }
 const a=metrics,mode=mapModes[layer];
 layerMarks=state.sites.map((_,i)=>layerMark(state,a,i,layer));
 const total={
  power:fmt(a.draw)+' of '+fmt(a.power)+' MW used',
  water:fmt(a.used)+' of '+fmt(a.supply)+' kL/day used',
  compute:fmt(a.sold)+' of '+fmt(a.units)+' units sold',
  care:state.sites.filter(t=>t.care?.fault).length+' under repair',
  happy:a.happy+'% happiness'
 }[layer];
 const keys=mode.slice(1,4).map((label,i)=>label&&(i!==2||layerMarks.some(m=>m?.kind===2))?
  '<span>'+swatch(mode[4+i])+label+'</span>':'').join('');
 const extra=layerMarks.some(m=>m?.kind===3)?'<span>'+swatch('#ced6de')+'Inactive</span>':'';
 legend.innerHTML='<b>'+icon(layer)+mode[0]+'</b><strong>'+total+'</strong>'+keys+extra+
 (!layerMarks.some(Boolean)?'<small>No matching buildings here.</small>':'');
 paintLayer();
}
function swatch(colour){return svg('<rect width="48" height="48" rx="12" fill="'+colour+'"/>')}
function paintLayer(){
 const ink=$('#mapInk');
 const mode=mapModes[layer],px=innerHeight/span;
 const project=(x,z)=>{
  const p=V(x,.15,z).project(camera);
  return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
 };
 let areas='',labels='';
 layerMarks.forEach((m,i)=>{
  if(!m)return;
  const {x,z,w,d,angle}=parcels[state.location][i];
  const c=Math.cos(angle),s=Math.sin(angle),[cx,cy]=project(x,z);
  const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
   const u=a*(w/2-.08),v=b*(d/2-.08);
   return project(x+u*c+v*s,z-u*s+v*c).join(',');
  }).join(' ');
  const colour=mode[4+m.kind]||'#ced6de';
  const font=clamp(px*.88,10,16),height=font*1.65;
  const width=min(px*4.3,max(font*2.5,font*(m.label.length*.64+1.1)));
  areas+=`<polygon points="${points}" fill="${colour}" fill-opacity=".38" stroke="${colour}" stroke-width="${clamp(px*.18,2,5)}"/>`;
  labels+=`<g transform="translate(${cx} ${cy})"><rect x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" rx="${font*.5}" fill="#102234" stroke="${colour}" stroke-width="2"/><text y="${font*.34}" font-size="${min(font,(width-4)/(.62*m.label.length))}" text-anchor="middle" font-weight="bold" fill="white">${m.label}</text></g>`;
 });
 ink.innerHTML=areas+labels;
}
