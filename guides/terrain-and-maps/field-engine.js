// A regular grid of square cells. Simulations run at this resolution even while
// dragging so that a change in sampling cannot silently redirect a river.
function fieldEngine(specs,modes){
  const terrain=terrainEngine(240,162)
  const {W,H,area:N,hash,mix,clamp,smooth}=terrain
  const {floor,round,abs,hypot,sqrt,min,max}=Math
  const grid=(value=0)=>new Float32Array(N).fill(value)
  const at=(x,y)=>clamp(y,0,H-1)*W+clamp(x,0,W-1)
  const valid=(x,y)=>x>=0&&x<W&&y>=0&&y<H
  const distance=(i,j)=>hypot(i%W-j%W,floor(i/W)-floor(j/W))
  const azimuth=a=>[Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)]
  const cache=new Map()
  function memo(key,create){
    if(!cache.has(key)){
      if(cache.size>=12)cache.delete(cache.keys().next().value)
      cache.set(key,create())
    }
    return cache.get(key)
  }
  function base(seed,name='chain'){
    return memo('base:'+name+':'+seed,()=>terrain.base(name,seed))
  }
  // Square clipped box. Four integral-image samples per cell regardless of radius.
  function average(a,r){
    const sum=new Float64Array((W+1)*(H+1)),b=grid(),lw=W+1
    for(let i=0;i<N;i++){
      const n=i+floor(i/W)+lw+1
      sum[n]=a[i]+sum[n-1]+sum[n-lw]-sum[n-1-lw]
    }
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W),l=max(0,x-r),t=max(0,y-r),rt=min(W,x+r+1),bt=min(H,y+r+1)
      b[i]=(sum[rt+bt*lw]-sum[l+bt*lw]-sum[rt+t*lw]+sum[l+t*lw])/((rt-l)*(bt-t))
    }
    return b
  }
  function range(a){
    let lo=Infinity,hi=-Infinity
    for(const z of a){lo=min(lo,z);hi=max(hi,z)}
    return [lo,hi]
  }
  const kit={...terrain,N,grid,at,valid,azimuth,memo,base,average,range,distance}
  const models=Object.fromEntries(Object.entries(modes).map(([id,f])=>[id,f(kit)]))
  const ramps={
    earth:['284845','527653','9eab66','dec58a','b39073','c9b8a2','fff6e2'],
    water:['e4d8b5','b2ceb4','5ab7bf','1786af','134777','122c46'],
    heat:['263f53','316e7a','a0b285','f8d37a','ef8b45','a43a2d'],
    change:['143961','287fa4','75bbbe','f3ecd3','f4c27a','de783e','9a322c'],
    ink:['172f40','768e8b','c6bda1','fff3cf'],
    basin:['d3ccb2','b4bf97','83be83','49c19b','19828e','155574'],
    ice:['24455e','4f899d','abd4dd','faf2de'],
    cycle:['923c36','d48044','f3c477','71a078','407d91','38517b','775a82','b15d6e','923c36']
  }
  const colors={}
  for(const [key,ramp] of Object.entries(ramps)){
    const c=ramp.map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)))
    colors[key]=Array.from({length:512},(_,n)=>{
      const f=n/511*(c.length-1),k=min(floor(f),c.length-2)
      return c[k].map((v,j)=>mix(v,c[k+1][j],f-k))
    })
  }
  // h is the physical height. A separate overlay can map any measured value.
  // Non-finite values in a map are intentionally transparent (no downstream target).
  function paint(ctx,scene,seed){
    const {h,map,mask,points=[],palette='heat',strength=map ? .42 : 1,texture=1}=scene
    const img=ctx.createImageData(4*W,4*H),data=img.data
    const earth=colors.earth,tint=colors[palette]
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W),z=h[i]
      const dx=h[at(x+1,y)]-h[at(x-1,y)],dy=h[at(x,y+1)]-h[at(x,y-1)]
      const illumination=.68+.41*(1+12*(dx+dy))/sqrt(1+460*(dx*dx+dy*dy))
      const lit=mix(1,clamp(illumination,.44,1.26),strength)*(1+.045*texture*(hash(x,y,seed)-.5))
      const land=earth[round(clamp(z)*511)],on=map&&Number.isFinite(map[i])
      const ink=on?tint[round(clamp(map[i])*511)]:land
      const missing=scene.missing?.[i]
      const amount=on?(mask?clamp(mask[i]):1):0
      const r=lit*mix(land[0],ink[0],amount),g=lit*mix(land[1],ink[1],amount),b=lit*mix(land[2],ink[2],amount)
      for(let v=0;v<4;v++)for(let j=((y*4+v)*W+x)*16,stop=j+16;j<stop;j+=4){
        data[j]=missing?18:r;data[j+1]=missing?24:g;data[j+2]=missing?32:b;data[j+3]=255
      }
    }
    if(scene.tilt){
      // Project each height column front to back. Interpolate the boundary
      // between successive samples to keep the near face of a cliff closed.
      const level=scene.surface||h,target=ctx.createImageData(4*W,4*H),dst=target.data
      const amount=scene.tilt/100
      const yAt=i=>round(floor(i/W)*4*(1-.16*amount)+(.88-level[i])*173*amount)
      for(let x=0;x<W;x++){
        for(let y=-1;y<H;y++){
          const i=y*W+x
          const a=i<0?0:max(0,yAt(i)),b=y===H-1?H*4:min(H*4,max(a+2,yAt(i+W)))
          for(let row=a;row<b;row++)for(let u=0;u<4;u++){
            const to=(row*4*W+x*4+u)*4
            if(i<0){dst[to]=195;dst[to+1]=217;dst[to+2]=220}
            else {
              const from=(y*4*W+x)*16+u*4
              const scale=y===H-1&&row>a+4 ? .64:1
              dst[to]=data[from]*scale;dst[to+1]=data[from+1]*scale;dst[to+2]=data[from+2]*scale
            }
            dst[to+3]=255
          }
        }
      }
      ctx.putImageData(target,0,0)
    }else ctx.putImageData(img,0,0)
    if(scene.trace)scene.trace(ctx)
    for(const [i,color='#fff9df',radius=9] of points){
      if(i<0||i>=N)continue
      ctx.beginPath();ctx.arc((i%W)*4+2,floor(i/W)*4+2,radius,0,2*Math.PI)
      ctx.strokeStyle='#122b3c';ctx.lineWidth=6;ctx.stroke()
      ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()
    }
  }
  function scene(name,seed,options={}){
    const {family,mode,values}=specs[name]
    return models[family].scene(mode,seed,{...values,...options})
  }
  return {kit,models,scene,draw:(ctx,name,seed,p)=>paint(ctx,scene(name,seed,p),seed)}
}
