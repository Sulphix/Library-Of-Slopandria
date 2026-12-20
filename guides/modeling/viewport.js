// A CPU 3D viewport with a depth buffer and interpolated corner normals.
// It uses the same geometry for the colored surface, wires, counts and PNG.
// No GPU, server or WebGL context is required.
(() => {
  'use strict';
  const M=window.meshLab;
  const {rad,cos,sin,pi,abs,max,min,hypot,dot,unit,mix,mul,add,sub,mean,clamp,inspect,cornerNormals}=M;
  const W=1440,H=710;
  const palette=[[73,173,168],[236,140,68],[49,110,128],[213,205,172],[219,93,76],[120,147,177],[136,193,113]];
  const highlight=[254,214,119],edge=[12,51,60],error=[255,96,98],cool=[168,242,219];
  const modes=['Study view','Faces + edges','Surface','X-ray','Face orientation','Normals','Check borders'];
  const labels=['','Mesh edges','Shaded surface','Hidden edges dotted','Blue front · red back','Normal directions','Gold open · red conflicts'];
  const view={mode:0,turn:null,lift:null,zoom:1};
  const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;return el};
  const vertexLabel=n=>n===1?'1 vertex':n+' vertices';
  function turntable(state){
    if(state.before)return {};
    const {canvas,tools,redraw}=state;
    canvas.classList.add('turntable');
    canvas.tabIndex=0;
    canvas.setAttribute('aria-describedby','model-help');
    const select=text('select','');
    select.setAttribute('aria-label','Inspect mesh');
    modes.forEach((s,i)=>select.add(new Option(s,i)));
    select.onchange=()=>{view.mode=+select.value;redraw()};
    const tip=text('span','Drag to orbit. Use the arrow keys to turn, + and − to zoom, or Home to reset.');
    tip.id='model-help';
    const metrics=text('span','');metrics.id='model-count';
    function aim(turn,lift){
      view.turn=turn;view.lift=lift;redraw();
    }
    function reset(){view.zoom=1;aim(null,null)}
    function orbit(dx,dy){
      const [x,y]=state.camera||[28,22];
      aim(((view.turn??x)+dx+540)%360-180,clamp((view.lift??y)+dy,-90,90));
    }
    function zoom(factor){view.zoom=clamp(view.zoom*factor,.48,3);redraw()}
    const button=(label,fn,name)=>{
      const b=text('button',label);
      if(name)b.setAttribute('aria-label',name);
      b.type='button';b.onclick=fn;return b;
    };
    tools.append(select,button('Front',()=>aim(0,0)),button('Top',()=>aim(0,90)),
      button('−',()=>zoom(1/1.16),'Zoom out'),button('+',()=>zoom(1.16),'Zoom in'),
      button('Reset view',reset),metrics,tip);
    let anchor;
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY];
    };
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId)||!anchor)return;
      orbit((anchor[0]-e.clientX)*225/canvas.clientWidth,(e.clientY-anchor[1])*140/canvas.clientHeight);
      anchor=[e.clientX,e.clientY];
    };
    canvas.onlostpointercapture=()=>{anchor=null};
    canvas.ondblclick=reset;
    canvas.onkeydown=e=>{
      const n=e.shiftKey?1:10;
      const step={ArrowLeft:()=>orbit(-n,0),ArrowRight:()=>orbit(n,0),ArrowUp:()=>orbit(0,n),ArrowDown:()=>orbit(0,-n),
        Home:reset,'+':()=>zoom(1.16),'=':()=>zoom(1.16),'-':()=>zoom(1/1.16)}[e.key];
      if(step&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopPropagation();step()}
    };
    state.updateReadout=(stats)=>{
      if(metrics.textContent!==stats)metrics.textContent=stats;
      const label=state.baseLabel+' '+stats;
      if(state.baseLabel&&label!==canvas.getAttribute('aria-label'))canvas.setAttribute('aria-label',label);
    };
    return {
      update(){state.baseLabel=canvas.getAttribute('aria-label')},
      saveTime:t=>state.item.motion?t%4:0,
      saveView:()=>({...view}),
      restoreView(saved){
        if(!saved)return;
        if(Number.isInteger(saved.mode)&&modes[saved.mode])select.value=String(view.mode=saved.mode);
        if(Number.isFinite(saved.zoom))view.zoom=clamp(saved.zoom,.48,3);
        if(Number.isFinite(saved.turn)&&Number.isFinite(saved.lift))
          aim(clamp(saved.turn,-180,180),clamp(saved.lift,-90,90));
      },
      promptSettings(){
        const [x,y]=state.camera||[28,22];
        return '- Inspection view · '+modes[view.mode]+', yaw '+Math.round(view.turn??x)+'°, elevation '+
          Math.round(view.lift??y)+'°, zoom '+view.zoom.toFixed(2)+'×';
      }
    };
  }
  function viewport(){
    const buffer=new Float32Array(W*H),image=new ImageData(W,H),pix=image.data;
    let last='';
    const rgb=(offset,col,a)=>{
      if(!pix[offset+3]||a>=1){
        pix[offset]=col[0];pix[offset+1]=col[1];pix[offset+2]=col[2];pix[offset+3]=255*a;
      }else{
        const b=1-a;
        pix[offset]=pix[offset]*b+col[0]*a;
        pix[offset+1]=pix[offset+1]*b+col[1]*a;
        pix[offset+2]=pix[offset+2]*b+col[2]*a;
        pix[offset+3]=255*(a+b*pix[offset+3]/255);
      }
    };
    // Pixel coordinates are in supersampled output space. Larger depth is nearer.
    function triangle(A,B,C,na,nb,nc,rgb,plain,back){
      const ax=A[0],ay=A[1],az=A[2],bx=B[0]-ax,by=B[1]-ay,cx=C[0]-ax,cy=C[1]-ay;
      const area=bx*cy-cx*by;
      if(abs(area)<1e-8)return;
      const x0=max(0,Math.ceil(min(ax,B[0],C[0]))),x1=min(W-1,Math.floor(max(ax,B[0],C[0]))),
        y0=max(0,Math.ceil(min(ay,B[1],C[1]))),y1=min(H-1,Math.floor(max(ay,B[1],C[1])));
      const dx=cy/area,dy=-cx/area,ex=-by/area,ey=bx/area;
      const flat=plain;
      const bz=B[2]-az,cz=C[2]-az,sign=back?-1:1;
      const nx=na[0],ny=na[1],nz=na[2];
      const bX=nb[0]-nx,bY=nb[1]-ny,bZ=nb[2]-nz,cX=nc[0]-nx,cY=nc[1]-ny,cZ=nc[2]-nz;
      const r=rgb[0],g=rgb[1],bl=rgb[2];
      for(let y=y0;y<=y1;y++){
        let u=(x0-ax)*dx+(y-ay)*dy,v=(x0-ax)*ex+(y-ay)*ey;
        for(let x=x0,i=y*W+x0;x<=x1;x++,i++,u+=dx,v+=ex){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          const depth=az+u*bz+v*cz;
          if(depth<buffer[i])continue;
          buffer[i]=depth;
          const a=nx+u*bX+v*cX,b=ny+u*bY+v*cY,c=nz+u*bZ+v*cZ;
          const scale=flat?sign:sign/Math.sqrt(a*a+b*b+c*c+1e-12);
          const light=max(0,(-.43*a+.73*b+.531*c)*scale);
          const rim=1-min(1,abs(c*scale));
          const half=max(0,(-.244*a+.417*b+.875*c)*scale);
          const a2=half*half,a4=a2*a2,a8=a4*a4,a16=a8*a8;
          const shine=65*a16*a16+26*rim*rim;
          const fill=.55+.65*light+.09*b*scale;
          const k=i*4;
          pix[k]=r*fill+shine;
          pix[k+1]=g*fill+shine;
          pix[k+2]=bl*fill+shine+7*(1-light);
          pix[k+3]=255;
        }
      }
    }
    // A segment samples the same depth field as the surface. The allowance
    // grows at grazing angles so front wires don't break up along the contour.
    function line(a,b,col,r,alpha,through=false,front=false){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const len2=dx*dx+dy*dy,len=sqrtSafe(len2);
      const bias=1.6+r*min(3,abs(dz)/(len+.001));
      const xa=max(0,Math.floor(min(a[0],b[0])-r)),xb=min(W-1,Math.ceil(max(a[0],b[0])+r));
      const ya=max(0,Math.floor(min(a[1],b[1])-r)),yb=min(H-1,Math.ceil(max(a[1],b[1])+r));
      const horizontal=abs(dx)>abs(dy),pad=1.6*r+1;
      for(let y=ya;y<=yb;y++){
        const mid=a[0]+(y-a[1])*dx/(dy||1);
        const left=horizontal?xa:max(xa,Math.floor(mid-pad)),right=horizontal?xb:min(xb,Math.ceil(mid+pad));
        for(let x=left;x<=right;x++){
          const sx=x-a[0],sy=y-a[1],u=clamp((sx*dx+sy*dy)/(len2||1),0,1);
          const d2=(sx-u*dx)**2+(sy-u*dy)**2;
          if(d2>(r+.5)**2)continue;
          const i=y*W+x;
          const hide=!front&&a[2]+u*dz+bias<buffer[i];
          if(hide&&(!through||Math.floor(u*len/7)%2))continue;
          rgb(i*4,col,alpha*(hide?.33:1)*min(1,r+.5-Math.sqrt(d2)));
        }
      }
    }
    function dotMark(p,col,r){
      for(let y=max(0,Math.floor(p[1]-r));y<=min(H-1,p[1]+r);y++)
        for(let x=max(0,Math.floor(p[0]-r));x<=min(W-1,p[0]+r);x++){
          const d=(p[0]-x)**2+(p[1]-y)**2;
          if(d>r*r||p[2]+r+2<buffer[y*W+x])continue;
          rgb(4*(y*W+x),d>(r-2)**2?edge:col,1);
        }
    }
    function sqrtSafe(v){return Math.sqrt(max(0,v))}
    let analysis;
    return function draw(m,turn,lift,zoom,mode){
      if(analysis?.mesh!==m){
        const info=inspect(m);
        analysis={mesh:m,info,normals:cornerNormals(m,info)};
        last='';
      }
      const {info,normals}=analysis;
      const stamp=[turn,lift,zoom,mode].join(',');
      if(last===stamp)return {image,info};
      last=stamp;
      const a=turn*rad,b=lift*rad;
      const X=[cos(a),0,-sin(a)],Y=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],Z=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
      const target=m.at||[0,0,0],scale=310*zoom/(m.radius||2);
      const orient=v=>[dot(v,X),dot(v,Y),dot(v,Z)];
      const project=v=>{
        const q=sub(v,target);
        return [W/2+dot(q,X)*scale,H/2-dot(q,Y)*scale,dot(q,Z)*scale];
      };
      const points=m.p.map(project);
      buffer.fill(-1e10);pix.fill(0);
      m.f.forEach((f,i)=>{
        const n=orient(info.normals[i]),back=n[2]<0;
        const col=mode===4?(back?[217,78,65]:[70,152,218]):palette[m.t[i]];
        const ns=normals?.[i].map(orient);
        // All generated polygons are convex. Diagonals used for fill stay hidden.
        for(let j=2;j<f.length;j++){
          triangle(points[f[0]],points[f[j-1]],points[f[j]],ns?.[0]||n,ns?.[j-1]||n,ns?.[j]||n,col,!ns,back);
        }
      });
      const issues=mode===6;
      if(mode!==2){
        const crowded=m.f.length>700;
        for(const e of info.edges.values()){
          const silhouette=e.faces.length===1||e.faces.some(i=>dot(info.normals[i],Z)<0)&&e.faces.some(i=>dot(info.normals[i],Z)>=0);
          const radius=silhouette?1.6:crowded?.75:1;
          line(points[e.a],points[e.b],edge,radius,silhouette?.96:mode===5||issues?.34:.76,mode===3);
        }
        if(issues){
          for(const e of info.boundary)line(points[e.a],points[e.b],highlight,3.8,1,true);
          for(const e of info.forks.concat(info.flips))line(points[e.a],points[e.b],error,4.2,1,true);
        }else if(mode!==4){
          for(const [a,b] of m.trace||[])line(points[a],points[b],[240,245,222],2.2,1,mode===3);
          for(const k of m.hot){
            const e=info.edges.get(k);
            if(e)line(points[e.a],points[e.b],highlight,3.3,1,mode===3);
          }
          for(const i of m.pins)dotMark(points[i],highlight,8);
        }
      }
      if(mode===5){
        const sample=max(1,Math.ceil(m.f.length/100));
        for(let i=0;i<m.f.length;i+=sample){
          const n=info.normals[i],origin=info.centers[i];
          const nudge=normals?mean(normals[i]):n;
          const p=project(origin),q=project(add(origin,mul(unit(nudge),22/scale)));
          line(p,q,cool,1.8,1);dotMark(q,highlight,3.7);
        }
      }
      if(mode!==2)for(const [p,q,tint] of m.guides||[])line(project(p),project(q),tint||highlight,1.8,.85,true);
      return {image,info};
    };
  }
  function render(kit,item,v,t,state){
    const {c,box,word,head,foot,gradient,line,oval}=kit;
    const frame=item.motion?Math.floor((t%4)*60+1e-8):0;
    const stamp=[item.id,...v,frame].join(',');
    if(stamp!==state.stamp){
      state.model=item.build(...v,frame/60);
      state.stamp=stamp;
    }
    const m=state.model;
    state.camera=m.camera||[29,24];
    const turn=view.turn??state.camera[0],lift=view.lift??state.camera[1],mode=view.mode||m.mode||1;
    const draw=state.drawMesh??=viewport();
    const {image,info}=draw(m,turn,lift,view.zoom,mode);
    const count=vertexLabel(m.p.length)+' · '+info.edges.size+' edges · '+m.f.length+' faces · '+info.tris+' tris';
    let metric=m.metric||count;
    if(mode===6)metric=info.boundary.length+' open · '+info.forks.length+' shared by 3+ · '+info.flips.length+' winding conflicts';
    state.updateReadout?.(metric===count?count:count+'  •  '+metric);
    head(item.title,labels[mode],'#f6f2e7');
    box(0,50,720,355,gradient(0,50,0,405,'#263f4c','#193541','#102731'));
    c.save();c.beginPath();c.rect(0,50,720,355);c.clip();
    for(let i=0;i<720;i+=36)line([[i,50],[i,405]],'#a7dad50e');
    for(let j=51;j<405;j+=36)line([[0,j],[720,j]],'#a7dad50e');
    c.save();c.translate(360,383);c.scale(1,.125);
    const shadow=c.createRadialGradient(0,0,0,0,0,212);
    shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');
    oval(0,0,212,212,shadow);c.restore();
    // Alpha in the pixel buffer lets the stage show through holes.
    const picture=state.picture??=document.createElement('canvas');
    if(picture.width!==W){picture.width=W;picture.height=H}
    picture.getContext('2d').putImageData(image,0,0);
    c.drawImage(picture,0,50,720,355);
    const a=turn*rad,b=lift*rad;
    const axes=[['X',cos(a),sin(a)*sin(b),'#f69e82'],['Y',0,-cos(b),'#9be1bd'],['Z',-sin(a),cos(a)*sin(b),'#8ec9ff']];
    for(const [name,x,y,color] of axes){
      if(hypot(x,y)<.13)continue;
      line([[53,344],[53+27*x,344+27*y]],color,2);
      word(name,53+39*x,349+39*y,13,color,700,'center');
    }
    oval(53,344,3,3,'#fbefd8');
    c.restore();
    foot(metric,m.label||'Model space');
  }
  M.turntable=turntable;
  M.render=render;
})();
