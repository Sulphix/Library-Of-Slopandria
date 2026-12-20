// Share the actual room mesh and the original controls, but only expose the
// variables this study uses. Distinct layouts can therefore share one camera.
(()=>{
'use strict';
const g=window.guide,fields=g.roomFields,base=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f[3]]));
for(const item of g.items)item.chapter='lounge-'+item.id;
g.scope='These cutaways are original design experiments in model metres. Museum references describe particular examples. A room borrows individual ideas without reconstructing the building. Product dimensions, color and light in the model are illustrative. Verify fit with actual users, furnishings and site conditions. Measurements here cannot establish compliance with local requirements.';
function control(label,min,max,value,step=.05,unit=' m',hint=''){
  return [label,min,max,value,step,unit,hint];
}
function choice(label,values,value=0,hint=''){
  const options=values.split('|');
  return [label,0,options.length-1,value,1,'',hint,options];
}
function series({group,question,selector,controls,rows,refs,note,test,pair,defaults={},more='',lounge=false,hideLamp=false,autoDetail=false,draw,inactive}){
  const keys=['mode',...Object.keys(controls),...more.split(' ').filter(Boolean)];
  if(new Set(keys).size!==keys.length)throw Error('Repeated control in '+group);
  const defs={...fields,...controls,mode:choice(selector,rows.map(row=>row[2]).join('|'))};
  const study={base:{...base,...(lounge?{}:{storage:0,green:0,art:0,lamp:0,drape:0,grid:0}),...defaults},draw,inactive,lounge,hideLamp,autoDetail,items:[]};
  const chapter=rows[0][0];
  for(const [index,[id,title,label,why,watch,limit,prompt,verify,tags='']] of rows.entries()){
    const item={id,title,group,keys,chapter,why,watch,limit,prompt,verify,refs,
      aliases:[tags,index===0?question:''].filter(Boolean).join(' '),
      fields:keys.map(k=>{
        const f=defs[k].slice();
        if(k==='mode')f[3]=index;
        else if(k in defaults)f[3]=defaults[k];
        else if(!controls[k]&&k in study.base)f[3]=study.base[k];
        return f;
      })};
    Object.defineProperty(item,'study',{value:study});
    study.items.push(item);g.items.push(item);
  }
  g.studies.push([study.items.map(t=>t.id).join(' '),question,refs,note,test]);
  for(const [a,b,label,cue] of pair)g.pairs.push([rows[a][0],rows[b][0],label,cue]);
}
g.preview=(item,v=item.values)=>v&&item.study?.items[v[0]]||item;
g.inactive=(item,v)=>{
  if(!item.study?.inactive)return {};
  const o=Object.fromEntries(item.keys.map((k,i)=>[k,v[i]]));
  const result={};
  for(const [k,why] of Object.entries(item.study.inactive(o)))if(why)result[item.keys.indexOf(k)]=why;
  return result;
};
g.pairValues=([a,b],v)=>{
  const item=g.items.find(s=>s.id===a),target=g.items.find(s=>s.id===b);
  if(!item.study||item.study!==target.study)return {item,values:item.values.slice()};
  return {item,values:[item.fields[0][3],...v.slice(1)]};
};

// Helpers express dimensions in model metres. A ticked segment is the actual
// measured span, not a colormapped recommendation or an approval threshold.
function ruler(r,x1,z1,x2,z2,y=.065,color=0x187577){
  const dx=x2-x1,dz=z2-z1,d=Math.hypot(dx,dz);
  if(d<1e-6)return;
  r.bar(color,x1,y,z1,x2,y,z2,.014,r.bright);
  for(const [x,z] of [[x1,z1],[x2,z2]])r.bar(color,x-.075*dz/d,y,z+.075*dx/d,x+.075*dz/d,y,z-.075*dx/d,.016,r.bright);
}
function ring(r,x,z,rx,rz,y=.06,color=0x187577,a=0,b=2*Math.PI){
  const n=Math.max(2,Math.ceil(Math.abs(b-a)*10));
  for(let i=0;i<n;i++){
    const u=a+i*(b-a)/n,v=a+(i+1)*(b-a)/n;
    r.bar(color,x+rx*Math.cos(u),y,z+rz*Math.sin(u),x+rx*Math.cos(v),y,z+rz*Math.sin(v),.014,r.bright);
  }
}
function outline(r,x,z,w,d,y=.06,color=0x187577){
  for(const s of [-1,1]){
    r.box(color,x,y,z+s*d/2,w,.025,.025,r.bright);
    r.box(color,x+s*w/2,y,z,.025,.025,d,r.bright);
  }
}
const metres=d=>d.toFixed(2)+' m';
const css=c=>'#'+c.toString(16).padStart(6,'0');
g.room={series,control,choice,ruler,ring,outline,metres,css,models:{}};
})();
