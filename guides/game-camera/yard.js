// A shared low-poly 3D orchard. Static triangles are uploaded once. The
// WebGL and painter paths consume the same camera pose and colored geometry.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {sin,cos,hypot,PI,max,min,tan}=Math;
  const {bearing,pitchOf,deg}=C;
  const tau=PI*2;
  const navy=0x203949,black=0x152634,roof=0xc75138,cream=0xffefbf,
    golden=0xffb424,melon=0xff7752,sage=0x79a260,pine=0x326759,teal=0x1ba494;
  const xyz=(x,y,z)=>[x,y,z];
  const rgb=color=>[color>>16&255,color>>8&255,color&255];
  const tone=(color,q)=>rgb(color).map(x=>min(x*q,255)/255);
  const local=(x,y,z,yaw=0)=>((dx,dy,dz)=>[x+dx*cos(yaw)-dz*sin(yaw),y+dy,z+dx*sin(yaw)+dz*cos(yaw)]);
  const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  const vec=(a,b)=>a.map((x,i)=>x-b[i]);
  const unit=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  function mesh(){
    const data=[];
    function triangle(a,b,c,color,q=1){
      const shade=tone(color,q);
      data.push(...a,...shade,...b,...shade,...c,...shade);
    }
    function quad(a,b,c,d,color,q=1){
      triangle(a,b,c,color,q);triangle(c,d,a,color,q);
    }
    function box(P,color,x,y,z,w,h,d){
      const corner=(a,b,c)=>P(x+a*w*.5,y+b*h*.5,z+c*d*.5);
      const a=corner(-1,-1,1),b=corner(1,-1,1),c=corner(1,1,1),e=corner(-1,1,1);
      const a2=corner(-1,-1,-1),b2=corner(1,-1,-1),c2=corner(1,1,-1),e2=corner(-1,1,-1);
      quad(a,b,c,e,color,.98);quad(b,b2,c2,c,color,.76);
      quad(b2,a2,e2,c2,color,.82);quad(a2,a,e,e2,color,.93);
      quad(e,c,c2,e2,color,1.08);quad(a,a2,b2,b,color,.62);
    }
    function round(P,color,x,y,z,w,h,d,n=9,r=4){
      const slices=[];
      for(let j=0;j<=r;j++){
        const a=PI*(j/r-.5);
        const ring=[];
        for(let i=0;i<n;i++)ring.push(P(x+w*cos(tau*i/n)*cos(a),y+h*sin(a),z+d*sin(tau*i/n)*cos(a)));
        slices.push(ring);
        if(j)for(let i=0;i<n;i++){
          const a=slices[j-1],b=ring,k=(i+1)%n;
          quad(a[i],a[k],b[k],b[i],color,.65+.34*(j/r)-.106*cos((i+.5)*tau/n));
        }
      }
    }
    function cone(P,color,x,y,z,bottom,top,h,n=9){
      const a=P(x,y,z),b=P(x,y+h,z);
      const ring=(r,k,u)=>P(x+r*cos(tau*k/n),y+u,z+r*sin(tau*k/n));
      for(let i=0;i<n;i++){
        const p=ring(bottom,i,0),q=ring(bottom,i+1,0),r=ring(top,i+1,h),s=ring(top,i,h);
        quad(p,q,r,s,color,.87-.16*cos((i+.5)*tau/n)+.03*sin((i+.5)*tau/n));
        if(bottom>0)triangle(p,q,a,color,.66);
        if(top>0)triangle(s,r,b,color,1.13);
      }
    }
    function beam(color,a,b,r){
      const dir=vec(b,a),U=unit(dir),R=unit(cross(U,Math.abs(U[1])<.95?[0,1,0]:[1,0,0])),F=cross(U,R);
      const center=mix(a,b,.5);
      box((x,y,z)=>center.map((e,i)=>e+x*R[i]+y*U[i]+z*F[i]),color,0,0,0,r,hypot(...dir),r);
    }
    function disk(P,color,x,y,z,rx,rz,n=10){
      for(let i=0;i<n;i++)triangle(P(x,y,z),P(x+rx*cos(tau*i/n),y,z+rz*sin(tau*i/n)),P(x+rx*cos(tau*(i+1)/n),y,z+rz*sin(tau*(i+1)/n)),color);
    }
    return {triangle,quad,box,cone,round,beam,disk,array:()=>new Float32Array(data)};
  }
  function landscape(){
    const m=mesh();
    const {box,cone,disk,quad,triangle}=m;
    const P=xyz;
    quad(P(-60,-.04,-60),P(60,-.04,-60),P(60,-.04,60),P(-60,-.04,60),0x8da563);
    box(P,0xcbae77,0,-.037,0,16,.059,22);
    box(P,0xe3c58d,0,-.02,0,4,.034,27);
    box(P,0xeaca91,0,-.012,0,25,.023,3.8);
    for(let i=-6;i<=6;i++){
      for(const s of [-1,1]){
        box(P,0xf6deaa,s*1.95,.002,i*1.9,.13,.004,1.69);
        box(P,0xf8ddaa,i*1.9,.002,s*1.78,1.69,.004,.13);
      }
    }
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      if(i===0&&j===0)continue;
      const n=sin(i*35.89+j*17.38);
      box(P,(i+j)%2?0xd4b982:0xd9bb81,i*1.8+n*.36,.002,j*1.7+n*.2,.36+.2*n,.003,.18);
    }
    // A brass compass in the square helps distinguish turning from panning.
    disk(P,0xb87e43,0,.005,0,1.68,1.68,28);
    disk(P,cream,0,.006,0,1.58,1.58,28);
    for(let j=0;j<8;j++){
      const A=local(0,.009,0,j*PI/4);
      triangle(A(-.2,0,-.1),A(0,0,-(j%2?1:1.55)),A(.2,0,-.1),j===0?roof:0x68877a);
    }
    disk(P,golden,0,.014,0,.26,.26);
    for(let i=0;i<22;i++){
      const a=tau*i/22;
      const h=12+8*cos(i*7.26),x=38*sin(a),z=-38*cos(a);
      cone(P,i%3?0x608880:0x8da792,x,-.2,z,12,0,h,6);
      if(h>=12)cone(P,0xffefd6,x,h*.74-.2,z,3.17,0,h*.26,6);
    }
    for(let i=0;i<18;i++){
      const angle=i*tau/18;
      const L=local(sin(angle)*18,0,-cos(angle)*18,angle),h=i===0?8.6:2.7+.8*sin(i*7.72);
      const wallColor=[0xf1d190,0xf7dfae,0xe9aa7e,0xe4c3a9][i%4];
      const color=i%4?roof:0x445462;
      box(L,wallColor,0,h*.5,0,4.7,h,4.1);
      box(L,color,0,h+.04,0,5.04,.2,4.62);
      if(i===0){
        cone(L,roof,0,h,0,3.45,.17,3.4,8);
        cone(L,golden,0,h+3.4,0,.13,.08,.8);
        box(L,navy,0,h-2,2.1,2.4,2.4,.2);
        box(L,cream,0,h-2,2.23,1.97,1.97,.1);
        box(L,navy,0,h-1.66,2.3,.14,.7,.07);
        box(L,navy,.28,h-2,2.3,.58,.14,.07);
      }else{
        quad(L(-2.51,h,2.3),L(2.51,h,2.3),L(2.51,h+1.54,0),L(-2.51,h+1.54,0),color,1.12);
        quad(L(-2.51,h,-2.3),L(2.51,h,-2.3),L(2.51,h+1.54,0),L(-2.51,h+1.54,0),color,.74);
        for(const s of [-1,1])triangle(L(2.48*s,h,2.3),L(2.48*s,h,-2.3),L(2.48*s,h+1.54,0),wallColor);
        box(L,wallColor,1.4,h+1,0,.42,1.9,.46);
      }
      box(L,0x6a483d,0,1,2.09,.98,2,.15);
      for(const s of [-1,1]){
        box(L,navy,1.44*s,1.47,2.09,.95,1.13,.14);
        box(L,0x80b1a3,1.44*s,1.47,2.17,.77,.94,.06);
        box(L,cream,1.44*s,1.47,2.23,.09,1,.04);
      }
    }
    for(let i=0;i<35;i++){
      const a=tau*i/35,x=12.8*sin(a),z=-12.8*cos(a);
      if(i%9===0)continue;
      const h=2+2.7*(sin(i*3.67)+1)/2;
      disk(P,0x688058,x,.013,z,1.32,.81);
      box(P,0x815338,x,h*.22,z,.23,h*.44,.23);
      cone(P,pine,x,h*.2,z,h*.32,.02,h*.64,7);
      cone(P,0x4a8062,x,h*.44,z,h*.245,0,h*.63,7);
    }
    for(const s of [-1,1])for(const z of [-8,-3.6,3.6,8]){
      const x=8.2*s;
      disk(P,0x817143,x,.022,z,.86,.54);
      box(P,navy,x,1.25,z,.13,2.5,.13);
      cone(P,navy,x,.02,z,.23,.15,.65,6);
      box(P,cream,x,2.52,z,.45,.6,.45);
      cone(P,navy,x,2.8,z,.41,.035,.43,4);
      box(P,z>0?roof:teal,x+s*.54,2.02,z,.98,.46,.085);
      box(P,cream,x+s*.54,2.02,z+.05,.42,.12,.02);
      box(P,cream,x+s*.54,2.02,z-.05,.42,.12,.02);
    }
    return m.array();
  }
  function actors(f){
    const m=mesh();
    const {box,cone,beam,round,disk}=m;
    const P=local(f.p.x,f.p.y,f.p.z,f.heading),t=f.t,phase=t*11;
    const step=f.moving*sin(phase);
    disk(P,0xaa895b,0,.019,.04,.48,.29,15);
    const y=absStep(step)*.05;
    for(const s of [-1,1]){
      const x=s*.127,z=step*.23*s;
      const knee=P(x,.335+y,z*.65-.11),ankle=P(x,.13+max(0,s*cos(phase))*f.moving*.14,z);
      beam(navy,P(x,.63+y,0),knee,.17);beam(black,knee,ankle,.15);
      box(P,black,x,ankle[1]-.03,z-.055,.22,.15,.33);
    }
    cone(P,0x985032,0,.5+y,0,.3,.28,.13);
    cone(P,golden,0,.56+y,0,.32,.231,.57);
    for(const s of [-1,1]){
      const elbow=P(.34*s,.86+y,-s*.13*step),hand=P(.32*s,.65+y,-.14-s*.2*step);
      beam(0xe59525,P(.212*s,1.09+y,0),elbow,.19);
      beam(golden,elbow,hand,.16);
      round(P,navy,.32*s,.63+y,-.14-s*.2*step,.098,.11,.105,7,3);
    }
    box(P,0x7d4230,0,.88+y,.26,.42,.48,.21);
    box(P,0xae603c,0,.98+y,.29,.45,.22,.21);
    box(P,cream,0,.98+y,.41,.2,.125,.02);
    cone(P,0xcf3c29,0,1.08+y,0,.317,.279,.133);
    beam(roof,P(-.14,1.18+y,.2),P(-.37,1+y,.49),.112);
    beam(roof,P(-.37,1+y,.49),P(-.44+.084*cos(phase),.98+y+.09*sin(phase),.78),.112);
    round(P,navy,0,1.354+y,0,.272,.295,.25,11,6);
    round(P,0xffc079,0,1.362+y,-.119,.229,.216,.213,11,5);
    for(const s of [-1,1])round(P,black,.093*s,1.39+y,-.305,.026,.043,.033,6,3);
    cone(P,roof,0,1.499+y,0,.31,.234,.135,12);
    cone(P,melon,0,1.634+y,0,.236,.055,.12,12);
    cone(P,0xff9f41,0,1.484+y,-.069,.34,.34,.05,12);
    round(P,golden,0,1.771+y,0,.074,.074,.074,7,4);
    [f.b,f.b2].forEach((q,i)=>{
      if(!q)return;
      const A=local(q.x,q.y,q.z,-t*.7+i);
      const accent=i?0xa35aa4:teal;
      disk(xyz,0xb49664,q.x,.012,q.z,.38,.24);
      cone(A,navy,0,-.15,0,.17,.34,.17);
      cone(A,accent,0,0,0,.34,.21,.21);
      cone(A,cream,0,.18,0,.22,.08,.06);
      box(A,navy,0,.3,0,.032,.24,.032);
      box(A,accent,0,.42,0,.9,.03,.075);
      box(A,cream,0,-.21,0,.26,.14,.22);
      for(const s of [-1,1])box(A,cream,0,.06,.298*s,.29,.086,.055);
    });
    return m.array();
  }
  const absStep=s=>Math.abs(s);
  function obstacle(f){
    const m=mesh();
    for(const w of f.walls||[]){
      const P=local(w.x,0,w.z);
      m.box(P,0xa44934,0,w.h*.5,0,w.w,w.h,w.d);
      const trim=min(.12,w.w*.15);
      m.box(P,cream,0,w.h-.1,0,w.w,.12,w.d+.001);
      m.box(P,navy,0,.18,0,w.w,.32,w.d+.001);
      for(const s of [-1,1])m.box(P,0x813622,s*(w.w-trim)*.5,w.h*.5,0,trim,w.h,w.d+.004);
      for(const s of [-1,1]){
        const side=s*(w.d/2+.006);
        const x=min(w.w*.33,.56),y=w.h*.52;
        m.quad(P(0,y+x,side),P(x,y,side),P(0,y-x,side),P(-x,y,side),0xf9cb81);
      }
    }
    return m.array();
  }
  function webgl(world){
    const src=document.createElement('canvas');
    src.width=960;src.height=540;
    const gl=src.getContext('webgl2',{alpha:true,antialias:true});
    if(!gl)return;
    const vertex=`#version 300 es
      layout(location=0) in vec3 p;
      layout(location=1) in vec3 color;
      uniform vec3 eye;
      uniform mat3 view;
      out vec3 shade;
      void main(){
        vec3 cam=view*(p-eye);
        float near=.1,far=85.;
        gl_Position=vec4(cam.xy,((far+near)*cam.z-2.*near*far)/(far-near),cam.z);
        float fog=smoothstep(9.,54.,cam.z);
        shade=mix(color,vec3(.99,.88,.68),fog*.82);
      }`;
    const fragment=`#version 300 es
      precision mediump float;
      in vec3 shade;
      uniform float opacity;
      out vec4 pixel;
      void main(){pixel=vec4(shade,opacity);}`;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const pos=gl.getUniformLocation(program,'eye'),mat=gl.getUniformLocation(program,'view'),alpha=gl.getUniformLocation(program,'opacity');
    const fixed=gl.createBuffer(),live=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,fixed);gl.bufferData(gl.ARRAY_BUFFER,world,gl.STATIC_DRAW);
    const draw=(buf,data,k=1)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      if(buf===live)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
      for(let j=0;j<2;j++){
        gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,24,j*12);
      }
      gl.uniform1f(alpha,k);
      gl.drawArrays(gl.TRIANGLES,0,data.length/6);
    };
    return (ctx,f,w,h,body,screen)=>{
      if(gl.isContextLost())return false;
      const yaw=bearing(f.eye,f.aim),pitch=pitchOf(f.eye,f.aim);
      const x=sin(yaw),z=cos(yaw),u=sin(pitch),v=cos(pitch);
      const dy=1/tan(f.fov*deg*.5),dx=dy/f.ratio;
      gl.uniform3f(pos,f.eye.x,f.eye.y,f.eye.z);
      gl.uniformMatrix3fv(mat,false,[z*dx,-x*u*dy,x*v,0,v*dy,u,x*dx,z*u*dy,-z*v]);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      draw(fixed,world);draw(live,body);
      if(screen){
        // Draw transparent blockers once at their nearest depth so rear faces
        // do not add another layer of opacity.
        const fade=f.fade??1;
        if(fade<1){
          gl.colorMask(false,false,false,false);draw(live,screen);gl.colorMask(true,true,true,true);
          gl.depthFunc(gl.EQUAL);gl.enable(gl.BLEND);
          gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        }
        draw(live,screen,fade);
        if(fade<1){gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
      }
      ctx.drawImage(src,0,0,w,h);
      return true;
    };
  }
  // Painter fallback when the browser does not expose WebGL. Sort after
  // near-plane clipping. The map and numerical visibility tests stay exact.
  function illustrated(c,f,w,h,world,body,screen){
    const project=C.basis(f),rows=[];
    const p=(a,i)=>project({x:a[i],y:a[i+1],z:a[i+2]});
    const add=(data,layer,opacity=1)=>{
      for(let j=0;j<data.length;j+=18){
        const ps=[p(data,j),p(data,j+6),p(data,j+12)];
        if(ps.every(v=>v.depth<=.1))continue;
        const clip=[];
        for(let i=0;i<3;i++){
          const a=ps[i],b=ps[(i+1)%3];
          if(a.depth>.1)clip.push(a);
          if((a.depth>.1)!==(b.depth>.1)){
            const x=j+6*i,y=j+6*((i+1)%3);
            const t=(.1-a.depth)/(b.depth-a.depth);
            const at=k=>data[x+k]+(data[y+k]-data[x+k])*t;
            clip.push(project({x:at(0),y:at(1),z:at(2)}));
          }
        }
        if(clip.every(q=>q.x<-1)||clip.every(q=>q.x>1)||clip.every(q=>q.y<-1)||clip.every(q=>q.y>1))continue;
        const priority=layer===0&&j<18*303?1000:0;
        const z=clip.reduce((n,q)=>n+q.depth,0)/clip.length;
        const fog=C.clamp((z-9)/40)*.78;
        const rgb=[252,224,175].map((to,i)=>Math.round(data[j+3+i]*255*(1-fog)+to*fog));
        rows.push({depth:priority+z,clip,color:'rgba('+rgb.join(',')+','+opacity+')'});
      }
    };
    add(world,0);add(body,1);if(screen)add(screen,2,f.fade??1);
    rows.sort((a,b)=>b.depth-a.depth);
    for(const {clip,color} of rows){
      c.beginPath();
      for(const q of clip)c.lineTo((1+q.x)*w*.5,(1-q.y)*h*.5);
      c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=color;c.lineWidth=.42;c.stroke();
    }
  }
  let world,renderer;
  C.drawYard=(kit,f,width,height,debug)=>{
    const {c,box,line,oval,word,gradient}=kit;
    if(!world){
      world=landscape();
      try{renderer=webgl(world)}catch{renderer=null}
    }
    const w=min(width,height*f.ratio),h=w/f.ratio;
    box(0,0,width,height,'#0c2731');
    c.save();c.translate((width-w)*.5,(height-h)*.5);
    c.beginPath();c.rect(0,0,w,h);c.clip();
    box(0,0,w,h,gradient(0,0,0,h,'#80bec6','#f8e6bf','#f8eca8'));
    const body=actors(f),screen=f.walls?obstacle(f):null;
    const live=renderer?.(c,f,w,h,body,screen);
    if(!live)illustrated(c,f,w,h,world,body,screen);
    C.isWebGL=!!live;
    if(debug){
      const project=C.basis(f);
      function location(q){
        const a=project(q);
        return [(1+a.x)*w*.5,(1-a.y)*h*.5];
      }
      const [x,y]=location(C.pivot(f.p));
      if(f.angularWindow){
        const margin=h*.5*tan(f.angularWindow*deg)/tan(f.fov*deg*.5);
        c.save();c.setLineDash([6,5]);
        for(const x of [w/2-margin,w/2+margin])line([[x,0],[x,h]],'#17303a',2);
        c.restore();
      }
      if(f.reticle){
        const u=w*.5,v=h*.5;
        for(const [color,d] of [['#12313a',3.5],['#fff9d6',1.7]]){
          line([[u-11,v],[u+11,v]],color,d);
          line([[u,v-11],[u,v+11]],color,d);
        }
      }
      if(f.samples){
        f.samples.forEach((p,i)=>{
          const [x,y]=location(p);
          oval(x,y,5,5,f.exposed[i]?'#8efad0':'#ed7954','#122f36',1.8);
        });
      }else if(!f.blocked&&C.visible(f,C.pivot(f.p))){
        const a=location(C.add3(f.p,0,2.1,0));
        line([[a[0]-5,a[1]-3],[a[0],a[1]+4],[a[0]+5,a[1]-3]],'#17303a',1.5,'#ffde72');
      }
      if(f.b2)[f.b,f.b2].forEach((b,i)=>{
        const [u,v]=location(b);
        if(f.selection===i)oval(u,v,19,19,null,'#fff6ab',2.2);
        if(u<=0||u>=w||v<=0||v>=h)return;
        const cx=C.clamp(u,13,w-13),cy=C.clamp(v-31,13,h-13);
        oval(cx,cy,11,11,'#172e38ee');
        word(i?'B':'A',cx,cy+5,14,'#fff5cd',700,'center');
      });
      if(f.blocked)oval(x,y,9,9,null,'#ffe4a0',2);
    }
    c.restore();
  };
})();
