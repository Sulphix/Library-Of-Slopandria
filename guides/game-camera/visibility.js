// A freestanding screen in the clock yard is the only blocker. The map shows
// both the requested arm and resolved camera. Geometry is shared by the tests.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,smooth,approach,point,lerp,deg,round,distance,orbit,transform,pivot,yard,view,dstr,fmt,add3:add}=C;
  const {sin,cos,min,max,abs,atan2,PI}=Math;
  const R=C.rigs;
  const axes=['x','y','z'];
  const wall=(x,z,w,h,d)=>({x,z,w,h,d,lo:point(x-w/2,0,z-d/2),hi:point(x+w/2,h,z+d/2)});
  // Slab intersection including corner tangencies, normalized over the arm.
  function hit(a,b,box){
    let u=0,v=1;
    for(const k of axes){
      const d=b[k]-a[k];
      if(abs(d)<1e-10){
        if(a[k]<box.lo[k]||a[k]>box.hi[k])return null;
        continue;
      }
      const e=(box.lo[k]-a[k])/d,f=(box.hi[k]-a[k])/d;
      u=max(u,min(e,f));v=min(v,max(e,f));
      if(u>v)return null;
    }
    return u;
  }
  function dist2(a,box){
    let d=0;
    for(const k of axes)d+=(a[k]-clamp(a[k],box.lo[k],box.hi[k]))**2;
    return d;
  }
  // Squared distance to the box is piecewise quadratic along a segment.
  // Break at crossed face planes. Within each piece the active axes are fixed.
  function sweep(a,b,box,r){
    if(r===0)return hit(a,b,box);
    if(dist2(a,box)<=r*r)return 0;
    const pieces=[0,1];
    for(const k of axes){
      const delta=b[k]-a[k];
      if(abs(delta)<1e-10)continue;
      for(const bound of [box.lo[k],box.hi[k]]){
        const t=(bound-a[k])/delta;
        if(t>0&&t<1)pieces.push(t);
      }
    }
    pieces.sort((x,y)=>x-y);
    for(let i=1;i<pieces.length;i++){
      const left=pieces[i-1],right=pieces[i];
      if(right-left<1e-13)continue;
      let A=0,B=0,D=-r*r;
      for(const k of axes){
        const delta=b[k]-a[k];
        const at=a[k]+delta*(left+right)*.5;
        if(at>=box.lo[k]&&at<=box.hi[k])continue;
        const offset=a[k]-clamp(at,box.lo[k],box.hi[k]);
        A+=delta*delta;B+=delta*offset;D+=offset*offset;
      }
      if(A<1e-14){if(D<=1e-10)return left;continue}
      const disc=B*B-A*D;
      if(disc < -1e-10)continue;
      const t=(-B-Math.sqrt(max(0,disc)))/A;
      if(t>=left-1e-9&&t<=right+1e-9)return clamp(t);
    }
    return null;
  }
  Object.assign(C,{wall,hit,sweep,dist2});
  const events=[['Approach',1.22],['Edge',2.45],['Blocked',3],['Clear',4.86]];
  function sight([m,width,arm,...controls],resolver,focus=3,marks=events,labels=['Planned arm','Actual arm']){
    return yard((t,i,s)=>{
      const x=-5+(10*t/6);
      const p=point(x,0,-1.7),aim=pivot(p);
      const requested=orbit(aim,0,14*deg,arm*.1),len=arm*.1;
      const box=wall(0,.95,width*.1,3.05,.48);
      const test=(e,r=0)=>sweep(aim,e,box,r);
      const cutoff=r=>{
        const k=test(requested,r);
        return k==null?len:max(.3,k*len-.04);
      };
      const pull=d=>lerp(aim,requested,d/len);
      const basic=hit(aim,requested,box)!=null;
      const adj=resolver({p,t,i,s,m,box,requested,len,aim,test,pull,cutoff,basic},...controls);
      const {eye=requested,fade=1}=adj;
      const actual=distance(aim,eye),blocked=hit(aim,eye,box)!=null;
      const cue=blocked?fade<1?'Screen fades':'Sightline blocked':basic?'View recovered':'Sightline clear';
      return view(p,eye,aim,[len,actual],cue,'Arm   '+dstr(actual),
        {walls:[box],heading:PI/2,requested,blocked,fade,...adj});
    },focus,labels,marks);
  }
  R.probe=v=>sight(v,({m,cutoff,pull},radius)=>{
    const r=m===2?radius/100:0;
    return m===0?{}:{eye:pull(cutoff(r)),probe:r};
  },3);
  R.detour=v=>sight(v,({p,m,len,basic,test,pull,aim,cutoff},angle)=>{
    const r=.18;
    const blocked=cutoff(r)<len;
    if(!blocked)return {};
    if(m){
      const yaw=m===1?(p.x>=0?-1:1)*angle*deg:0;
      const pitch=m===2?(angle+14)*deg:14*deg;
      const alt=orbit(aim,yaw,pitch,len);
      if(test(alt,r)==null)return {eye:alt,cue:m===1?'Side route clear':'High route clear'};
    }
    return {eye:pull(cutoff(r)),cue:m===0?'Pull inward':'Fallback pull'};
  });
  R.obstacle=v=>sight(v,({m,basic,cutoff,pull,s},opacity)=>{
    if(!basic)return {};
    return m===0?{}:m===1?{fade:opacity*.01}:{eye:pull(cutoff(.15))};
  });
  R.restore=v=>sight(v,({m,s,t,len,cutoff,pull},half,hold)=>{
    const wanted=cutoff(.15);
    s.length??=len;s.release??=0;
    if(wanted<len){s.length=wanted;s.release=t+hold*.001}
    else if(m===0)s.length=len;
    else if(m===1||t>=s.release)s.length=approach(s.length,len,half*.001);
    return {eye:pull(s.length),trace:[wanted,s.length],cue:wanted<len?'Retracted':s.length>=len-.005?'Restored':m===2&&t<s.release?'Holding short':'Re-extending'};
  },4.12,[['Block',3],['Clear',4.12],['Wait',4.36],['Recover',5.15]],['Allowed','Actual arm']);
  R.brief=v=>sight(v,({m,s,t,len,basic,cutoff,pull},wait)=>{
    if(basic)s.in??=t;
    else s.in=null;
    const held=basic?t-s.in:0;
    const use=basic&&(m===0||held>=wait*.001-1e-7);
    return {eye:pull(use?cutoff(.12):len),cue:basic?'Covered   '+round(held,2)+' s':'No cover'};
  },2.96,[['Approach',2.7],['Behind',2.96],['Beyond',3.3]]);

  R.contact=([mode,gap,radius,width])=>yard(t=>{
    const p=point((t-3)*1.6,0,-1.7),a=pivot(p),requested=orbit(a,0,13*deg,6);
    const box=wall(0,requested.z-gap*.1,width*.1,3.8,.46);
    const r=radius*.01;
    const overlapping=dist2(requested,box)<=r*r;
    const line=hit(a,requested,box);
    const first=sweep(a,requested,box,r);
    const use=mode===0?(overlapping?first:null):mode===1?line:first;
    const eye=use===null?requested:lerp(a,requested,max(.1,use-.008));
    const blocked=hit(a,eye,box)!==null;
    return view(p,eye,a,[6,distance(a,eye)],blocked?'Sightline blocked':overlapping?'Overlap resolved':'Sightline clear',
      'Camera gap   '+dstr(Math.sqrt(dist2(eye,box))),{heading:PI/2,walls:[box],requested,blocked,probe:mode===1?0:r});
  },3,['Nominal arm','Actual arm'],events);

  // Targets are decoys on a visible arc. Scores use only the factors named in
  // the study, so the geometry explains every change of selected target.
  R.selection=([mode,spread,weight,range])=>yard((t,i,s)=>{
    const p=point(0,0,2.1),a=pivot(p),eye=orbit(a,0,15*deg,range*.1);
    const b=point(-spread*.1+.85*sin(1.7*t),1.1,-.3+1.1*cos(t*1.35));
    const b2=point(spread*.08+.92*sin(2*t),1.48,-1.25-1.28*cos(t*1.35));
    const score=q=>{
      const distanceCost=distance(a,q)/7;
      const angleCost=abs(C.bearing(eye,q))/(35*deg);
      return mode===0?distanceCost:mode===1?angleCost:distanceCost*(1-weight*.01)+angleCost*weight*.01;
    };
    const f=score(b),h=score(b2),selected=f<=h?b:b2;
    return view(p,eye,lerp(a,selected,.57),[f,h],selected===b?'Focus   A':'Focus   B',
      'Cost   '+round(min(f,h),2),
      {b,b2,selection:selected===b?0:1,heading:C.bearing(a,selected),reticle:true});
  },3.5,['A cost','B cost'],[['Start',.42],['Cross',2.02],['Compete',3.5],['Return',4.27]]);
})();
