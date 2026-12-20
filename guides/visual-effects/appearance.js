// Attribute drivers and render choices. These studies share the same flight
// path and time coordinates so that a material change cannot move a particle.
(() => {
  'use strict';
  const fx=window.guide.fx,{rand,noise,fract,clamp,mix,ease,smooth,ramp,tau,amber,mint,aqua,rose,ivory,purple}=fx;
  const {min,max,sin,cos,PI,floor,abs,round,exp,atan2,hypot,sqrt}=Math;
  const m=fx.models,draw=fx.scenes;
  m.path=(u,h,life)=>{
    const dx=500/life,dy=(2*u-1)*4*h/life;
    return {x:110+u*500,y:284-4*h*u*(1-u),dx,dy,speed:hypot(dx,dy),heading:atan2(dy,dx)};
  };
  m.scale=(mode,u,speed)=>{
    const n=mode===0?.12+.88*u:mode===1?1-.94*u:mode===2?.06+.94*ease(0,.23,u)*(1-ease(.23,1,u)):1;
    return mode===3?[.25+.75*clamp(speed/420),.24]:[n,n];
  };
  m.tint=(mode,u,speed,i)=>{
    const f=mode===0?u:mode===1?clamp((speed-105)/280):rand(i,4);
    return ramp('#ff754d','#62e6fe',f);
  };
  m.angleAt=(mode,u,angle,i,life)=>[angle,rand(i,19)*tau,(u*life*4.5),angle+.55*sin(u*tau*2)][mode];
  const shard=(k,x,y,a,w,h,col,opacity=1)=>{
    if(h<=0||w<=0)return;
    const c=k.c;
    c.save();c.translate(x,y);c.rotate(a);
    k.fade(opacity,()=>{
      k.glow(0,0,w*1.65,col,.38);
      k.line([[-w*.69,-h*.63],[w,0],[-w*.62,h*.67],[-w*.32,0],[-w*.69,-h*.63]],'#ecffffbb',1,col);
      k.line([[-w*.32,0],[w,0],[-w*.62,h*.67],[-w*.32,0]],null,0,ramp(col,'#112042',.45));
      k.line([[-w*.66,-h*.61],[w,0],[-w*.32,0],[-w*.66,-h*.61]],null,0,ramp(col,ivory,.48));
      k.line([[-w*.32,0],[w,0]],'#fffacd',1.25);
    });
    c.restore();
  };
  fx.shard=shard;
  function flight(k,[mode,life,height,size],t,item){
    const type=item.fxKey,count=15,u0=fract(t/life),samples=[];
    const position=u=>m.path(u,height,life);
    k.dash(Array.from({length:61},(_,i)=>{const a=position(i/60);return [a.x,a.y]}));
    k.platform(110,314,.57);k.platform(610,314,.57);
    for(let i=0;i<count;i++){
      const u=fract(t/life+i/count),a=position(u);
      const [rx,ry]=type==='size'?m.scale(mode,u,a.speed):[.76,.76];
      const col=type==='tint'?m.tint(mode,u,a.speed,i):type==='size'?amber:aqua;
      const theta=type==='rotation'?m.angleAt(mode,u,a.heading,i,life):a.heading;
      const x=a.x,y=a.y+(i%2?.5:-.5)*sin(i*.1)*23;
      if(type==='tint')k.spark(x,y,size*.53,col,.96);
      else shard(k,x,y,theta,size*rx,size*ry,col);
      samples.push({x,y,col});
    }
    const a=position(u0),p=samples[0];
    k.circle(p.x,p.y,size+6,'#f1ffee',1.8);
    k.arrow(p.x,p.y-28,.083*a.dx,.083*a.dy);
    if(k.guides){
      k.tagged('Birth',110,367);k.tagged('End',610,367);
      if(type==='size'){
        const plot=Array.from({length:81},(_,i)=>{
          const u=i/80;
          return [193+u*334,373-39*m.scale(mode,u,position(u).speed)[0]];
        });
        k.line(plot,amber,2.4);
        k.oval(193+334*u0,373-39*m.scale(mode,u0,a.speed)[0],4,4,ivory);
      }else if(type==='tint'){
        for(let i=0;i<80;i++){
          const u=i/79;
          k.box(190+i*4.25,346,4.6,13,m.tint(mode,u,position(u).speed,0));
        }
        k.line([[190+340*u0,339],[190+340*u0,366]],ivory,2);
        k.word('Tracked spark',360,382,14,ivory,600,'center');
      }else{
        const theta=m.angleAt(mode,u0,a.heading,0,life);
        k.arrow(360,353,43*cos(theta),43*sin(theta),amber,3);
        k.word('Facing',298,358,16,amber,600,'right');
      }
    }
    return ['Marked age  '+round(u0*100)+'%  ·  '+(u0*life).toFixed(2)+' s',round(a.speed)+' px/s speed'];
  }
  draw.size=draw.tint=draw.rotation=flight;

  // A camera with an orthographic projection and variable elevation. World Y
  // is up. A horizontal disc foreshortens by sin(elevation) and a vertical
  // disc by cos(elevation). The mesh has eight independently shaded faces.
  m.cardRatio=(mode,deg)=>[1,cos(deg*PI/180),sin(deg*PI/180),1][mode];
  m.project=(x,y,z,theta)=>[x,-y*cos(theta)+z*sin(theta),z*cos(theta)+y*sin(theta)];
  function octahedron(k,x,y,r,t,angle){
    const pos=(u,h,z)=>{
      const [a,b,d]=m.project(u,h,z,angle);return [x+r*a,y+r*b,r*d];
    };
    const circle=Array.from({length:4},(_,i)=>pos(cos(t+i*PI/2),0,sin(t+i*PI/2)));
    const tris=[];
    for(const sign of [-1,1])for(let i=0;i<4;i++){
      const tri=[circle[i],circle[(i+1)%4],pos(0,1.3*sign,0)];
      tris.push({tri,z:tri.reduce((sum,p)=>sum+p[2],0),value:clamp(.24+.27*sign+.46*sin(t+(i+.5)*PI/2))});
    }
    for(const {tri,value} of tris.sort((a,b)=>a.z-b.z)){
      const color=ramp('#116187','#86ffed',value);
      k.line([...tri,tri[0]],'#b1fff1',1,color);
    }
  }
  draw.facing=(k,[mode,degrees,size,count],t)=>{
    const e=degrees*PI/180,ratio=m.cardRatio(mode,degrees);
    const points=[];
    for(let i=0;i<count;i++){
      const a=i*tau/count+t*tau/6,[x,y,z]=m.project(209*cos(a),22*sin(a*3+2*t),116*sin(a),e);
      points.push([360+x,219+y,z,a]);
    }
    if(k.guides)k.oval(360,219,209,116*sin(e),null,'#bde3e38a',1.6);
    for(const [x,y,z,a] of points.sort((a,b)=>a[2]-b[2])){
      if(mode===3)octahedron(k,x,y,size,t+a,e);
      else{
        const c=k.c;
        c.save();c.translate(x,y);c.scale(1,ratio);
        k.glow(0,0,2.8*size,aqua,.48);
        k.oval(0,0,size,size,'#195579af',mint,2);
        k.arc(0,0,size*.68,a,a+3.1,ivory,2.5);
        k.star(0,0,size*.76,amber,1,-a);
        c.restore();
      }
    }
    k.tagged('Camera elevation  '+degrees+'°',360,369);
    return [mode===3?count*8+' triangular faces':count+' circular cards',mode===3?'Solid geometry':round(ratio*100)+'% height'];
  };
  // One small hand-authored texture sheet, drawn once at startup on demand.
  // Frame selection in the experiment uses actual source rectangles.
  let atlas;
  const tile=180,frames=8;
  function sheet(){
    if(atlas)return atlas;
    atlas=document.createElement('canvas');atlas.width=tile*frames;atlas.height=tile;
    const c=atlas.getContext('2d');
    for(let i=0;i<frames;i++){
      const u=i/frames,ang=u*tau;
      c.save();c.translate(tile*(i+.5),91);
      const wave=(x,y,r,p,color)=>{
        c.beginPath();
        for(let j=0;j<=64;j++){
          const a=tau*j/64,w=1+.09*sin(3*a+ang+p)+.08*cos(4*a-p-ang);
          const X=x+r*w*cos(a),Y=y+r*w*sin(a);
          if(!j)c.moveTo(X,Y);else c.lineTo(X,Y);
        }
        c.closePath();c.fillStyle=color;c.fill();
      };
      wave(0,0,67,0,'#1ccdcd54');
      wave(0,0,57,1,'#43dfdaed');
      wave(0,0,49,2,'#174671');
      for(let j=0;j<3;j++){
        const a=tau*j/3+ang;
        wave(35*cos(a),35*sin(a),11+6*(j===0),j,j===0?'#ffad54':'#96faf1');
      }
      wave(0,0,17+5*sin(ang),0,'#fff7cd');c.restore();
    }
    return atlas;
  }
  m.frame=(mode,age,life,offset,salt)=>{
    const f=mode===0?age*frames/life:mode===1?age*4:mode===2?age*frames/life+rand(salt,33)*frames:age*frames/life;
    const x=(f+offset)%frames;
    return [floor(x),(floor(x)+1)%frames,mode===3?fract(x):0];
  };
  function tileSprite(k,index,x,y,w,a=1){
    k.fade(a,()=>k.c.drawImage(sheet(),index*tile,0,tile,tile,x-w/2,y-w/2,w,w));
  }
  draw.sheet=(k,[mode,life,offset],t)=>{
    const age=t%life;
    const [frame,next,f]=m.frame(mode,age,life,offset,0);
    for(let i=0;i<3;i++){
      const a=m.frame(mode,age,life,offset,i),x=360+[0,-194,194][i],w=i?118:214;
      const y=188+9*sin(t*PI+i);
      k.glow(x,y,w*.61,aqua,.41);
      if(a[2]){
        // Add premultiplied samples in a transparent scratch layer so the
        // crossfade preserves opacity before the composite over the harbor.
        const layer=k.c.canvas._flip??=document.createElement('canvas');
        if(layer.width!==tile)layer.width=layer.height=tile;
        const c=layer.getContext('2d');c.clearRect(0,0,tile,tile);
        c.globalCompositeOperation='lighter';
        for(const [index,alpha] of [[a[0],1-a[2]],[a[1],a[2]]]){
          c.globalAlpha=alpha;
          c.drawImage(sheet(),index*tile,0,tile,tile,0,0,tile,tile);
        }
        c.globalAlpha=1;k.c.drawImage(layer,x-w/2,y-w/2,w,w);
      }else tileSprite(k,a[0],x,y,w);
    }
    if(k.guides){
      for(let i=0;i<frames;i++){
        const x=150+i*60,border=i===frame?amber:i===next&&f?mint:'#5c7b91';
        k.box(x-28,311,56,56,'#091830',6,border,i===frame?3:1.6);
        tileSprite(k,i,x,339,58);
      }
    }
    return ['Center cell  '+(frame+1)+' of 8',f?round(100*f)+'% toward cell '+(next+1):'Age  '+age.toFixed(2)+' s'];
  };

  const threshold=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  m.opacity=(mode,p,n,x,y)=>{
    if(mode===0)return 1-p;
    if(mode===1)return n>p?1:0;
    if(mode===2)return ease(p-.14,p+.14,n);
    if(mode===3)return (threshold[(x%4)+4*(y%4)]+.5)/16<1-p?1:0;
    return n>p?1:0;
  };
  const maskSide=140;
  let grain;
  function texture(){
    if(grain)return grain;
    grain=new Float32Array(maskSide*maskSide);
    for(let y=0;y<maskSide;y++)for(let x=0;x<maskSide;x++)
      grain[x+y*maskSide]=.53*noise(x/21,y/21)+.31*noise(x/9,y/9)+.16*noise(x/4,y/4);
    return grain;
  }
  function bitmap(k,w,h){
    const scratch=k.c.canvas._bitmap??=document.createElement('canvas');
    if(scratch.width!==w||scratch.height!==h){scratch.width=w;scratch.height=h}
    const ctx=scratch.getContext('2d');
    const pixel=scratch._image??=ctx.createImageData(w,h);
    if(pixel.width!==w||pixel.height!==h)scratch._image=ctx.createImageData(w,h);
    return [scratch,ctx,scratch._image];
  }
  fx.bitmap=bitmap;
  draw.fade=(k,[mode,progress,size],t)=>{
    const n=texture(),[node,ctx,image]=bitmap(k,maskSide,maskSide);
    const data=image.data,p=progress/100;
    let coverage=0,area=0;
    for(let y=0;y<maskSide;y++)for(let x=0;x<maskSide;x++){
      const j=x+y*maskSide,i=4*j,X=x-69.5,Y=y-69.5,a=atan2(Y,X),r=hypot(X,Y);
      const d=(r+8*sin(a*4+t*PI)+4*sin(a*7-t*tau))/55;
      if(d>1){data[i+3]=0;continue}
      const alpha=m.opacity(mode,p,n[j],x,y),edge=mode===4&&n[j]-p<.064;
      area++;coverage+=alpha;
      data[i]=edge?255:24+89*(1-d);data[i+1]=edge?168:132+95*n[j];data[i+2]=edge?68:212+50*(1-d);
      data[i+3]=round(alpha*255);
    }
    ctx.putImageData(image,0,0);
    k.c.imageSmoothingEnabled=false;
    k.c.drawImage(node,360-size/2,220-size/2,size,size);
    k.c.imageSmoothingEnabled=true;
    k.tagged('Average opacity inside the shape',360,380);
    return ['Dissolve setting  '+progress+'%','Mean alpha  '+round(100*coverage/area)+'%'];
  };

  draw.blend=(k,[mode,opacity,size],t)=>{
    const c=k.c;const op=['source-over','lighter','multiply','screen'][mode];
    k.box(103,97,514,236,'#22395b',12);
    k.box(360,97,257,236,'#d7e3de',[0,12,12,0]);
    for(let i=0;i<8;i++)k.line([[123,112+28*i],[597,112+28*i]],'#8da4a281',1.5);
    c.save();c.globalCompositeOperation=op;
    for(let i=0;i<3;i++){
      const a=i*tau/3+t*tau/6;
      k.fade(opacity/100,()=>k.oval(360+size*.46*cos(a),214+size*.46*sin(a),size,size,[rose,mint,amber][i]));
    }
    c.restore();
    k.tagged('Dark field',211,361);k.tagged('Light field',508,361);
    return [['Source over','Add and clamp','Multiply','Screen'][mode]+'  ·  '+opacity+'% opacity','3 overlapping layers'];
  };

  const names=['Amber','Violet','Mint'];
  m.layers=(mode,t,orbit)=>{
    const points=[0,1,2].map(i=>{
      const a=t*tau/6+i*tau/3;
      return {id:i,x:360+orbit*cos(a),y:217+34*sin(a),z:sin(a),remaining:[8.2,6.6,7.4][i]-t};
    });
    return points.sort((a,b)=>mode===0?a.id-b.id:mode===1?a.z-b.z:mode===2?a.remaining-b.remaining:b.remaining-a.remaining);
  };
  draw.order=(k,[mode,width,opacity],t)=>{
    const layers=m.layers(mode,t,width);
    k.dash([[134,217],[586,217]]);
    for(const p of layers){
      const col=[amber,purple,mint][p.id];
      k.fade(opacity/100,()=>k.oval(p.x,p.y,98,98,col));
      k.oval(p.x,p.y,98,98,null,col,1.7);
      k.star(p.x,p.y,26,ivory,.85,t+p.id);
    }
    if(k.guides){
      k.word('Back',164,367,16,ivory,550,'right');
      for(const [i,p] of layers.entries()){
        const col=[amber,purple,mint][p.id];
        k.box(193+116*i,346,102,29,col,6);k.word(names[p.id],244+116*i,366,15,'#142d44',650,'center');
      }
      k.word('Front',561,367,16,ivory,550);
    }
    return ['On top  ·  '+names[layers.at(-1).id],'Closest  ·  '+names[layers.slice().sort((a,b)=>a.z-b.z).at(-1).id]];
  };
  // Compare filtering two texels, then compositing onto an opaque background.
  // Store the opaque result in the canvas. No browser interpolation is assumed.
  m.filter=(mode,col,bg,f)=>col.map((v,i)=>{
    const a=1-f,bad=mode===0?f*[.97,.18,.38][i]:0;
    return round(255*(f*bg[i]+(mode===0?a*(v*a+bad):mode===1?a*v:a*a*v)));
  });
  draw.alpha=(k,[mode,softness,light],t)=>{
    const [node,ctx,img]=bitmap(k,258,128);
    const bg=[.91,.96,1].map(x=>x*light/100),col=[.05,.82,.7];
    const sample=.5+.4*sin(t*PI/3);
    for(let y=0;y<128;y++)for(let x=0;x<258;x++){
      const j=(x+258*y)*4;
      const r=hypot(x-129,y-64),f=clamp(.5+(r-40)/softness);
      const rgb=m.filter(mode,col,bg,f);
      img.data[j]=rgb[0];img.data[j+1]=rgb[1];img.data[j+2]=rgb[2];img.data[j+3]=255;
    }
    ctx.putImageData(img,0,0);k.c.drawImage(node,102,83,516,256);
    const x=360+80+2*softness*(sample-.5);
    k.circle(x,211,5,'#fffce4',2);
    k.dash([[x,216],[x,349]]);
    k.tagged('Edge sample  '+round(sample*100)+'%',x,370);
    return ['Output RGB  '+m.filter(mode,col,bg,sample).join(' · '),['Straight filtering','Premultiplied filtering','Alpha applied twice'][mode]];
  };
})();
