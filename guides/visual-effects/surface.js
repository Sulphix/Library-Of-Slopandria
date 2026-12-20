// Procedural materials. Evaluate the projected card in a small software buffer
// so every frame, including a reverse scrub, uses exactly the same samples.
(() => {
  const fx=window.guide.fx;
  const {models:m,scenes:draw,rand,noise,clamp,smooth,mix,fract,ease,tau,ivory,mint,amber,aqua,rose,purple}=fx;
  const {min,max,cos,sin,abs,sqrt,floor,round,hypot,atan2,PI}=Math;
  const wave=u=>sin(u*tau),triangle=p=>1-abs(2*fract(p)-1);
  function paint(k,w,h,sample,cx=360,cy=220){
    const W=w/2,H=h/2,[node,ctx,image]=fx.bitmap(k,W,H),p=image.data;
    let j=0;
    for(let i=0;i<H;i++)for(let n=0;n<W;n++,j+=4)
      sample((n+.5)*2-W,(i+.5)*2-H,p,j);
    ctx.putImageData(image,0,0);k.c.drawImage(node,cx-W,cy-H,w,h);
  }
  function dye(p,j,value,alpha){
    p[j]=15+36*value+179*ease(.76,1,value);
    p[j+1]=35+260*ease(.13,.96,value);p[j+2]=82+192*value;
    p[j+3]=255*clamp(alpha);
  }
  function seal(k,gem=true){
    k.arc(360,220,150,0,tau,'#5ce8ef90',2);
    for(let i=0;i<24;i++){
      k.arc(360,220,156,tau*i/24,tau*(i+.73)/24,i%6===0?ivory:'#8bdbd487',i%3===0?4:1.6);
      if(i%6===0)k.star(360+156*cos(tau*i/24),220+156*sin(tau*i/24),7,ivory);
    }
    if(gem){
      k.arc(360,220,31,0,tau,mint,1.5);
      k.gem(360,220,13,aqua);
    }
  }
  function tile(x,y){
    const u=triangle(x),v=triangle(y);
    return .14+.63*ease(.77,1.52,u+v)+.3*ease(.16,.04,abs(u+v-1.42));
  }
  m.scroll=(mode,x,y,repeats,phase)=>{
    const u=x*repeats/300,v=y*repeats/300;
    if(!mode)return tile(u-phase,v);
    if(mode===1)return .55*tile(u-phase,v)+.45*tile(u+phase,v+.5);
    const angle=(atan2(y,x)/tau+.5)*repeats,r=sqrt(x*x+y*y)*repeats/320;
    return mode===2?tile(angle-phase,r):tile(angle,r-phase);
  };
  draw.coords=(k,[mode,repeats,speed],t)=>{
    const phase=t*speed;
    k.glow(360,220,265,aqua,.46);
    paint(k,300,300,(x,y,p,j)=>{
      const r=x*x+y*y;if(r>146**2||r<35**2){p[j+3]=0;return}
      dye(p,j,m.scroll(mode,x,y,repeats,phase),.95);
    });
    seal(k);
    if(mode<2){
      k.arrow(136,194,44,0,mint,3);
      k.arrow(mode?180:136,247,mode?-44:44,0,amber,3);
    }else if(mode===2){
      k.arrow(170,246,0,-52,mint,3);k.arrow(550,194,0,52,mint,3);
    }else{
      k.arrow(182,220,-50,0,mint,3);k.arrow(538,220,50,0,mint,3);
    }
    k.tagged(['Pan','Oppose','Orbit','Outward'][mode],603,294,mint);
    return [repeats+' tiles '+(mode<2?'across the diameter':'around the ring'),phase.toFixed(2)+' tiles traveled'];
  };
  // Two waves of weight offset by half a period always sum to one.
  m.phase=(mode,p)=>{
    const u=fract(p);
    return [u,fract(p+.5),mode?triangle(u):1,mode>1?1-triangle(u):0];
  };
  m.current=(x,y)=>[-y+.31*sin(x*3.1),x+.31*sin(y*3.1)];
  function flowTexture(x,y){
    const d=noise(x*4,y*4)*.68+.32*noise(10*x,10*y);
    return .12+.72*ease(.11,.012,abs(d-.52))+.16*d;
  }
  draw.distort=(k,[mode,reach,period],t)=>{
    const clock=t/period,strength=reach/100;
    const [u,v,a,b]=m.phase(mode,clock);
    const width=196;
    k.glow(360,215,266,aqua,.6);
    paint(k,300,300,(x,y,p,j)=>{
      const X=x/146,Y=y/146;
      if(X*X+Y*Y>1){p[j+3]=0;return}
      const angle=Math.PI*.5*strength,p0=mode===3?fract(clock+.56*noise(1.7*X,1.7*Y)):u,p1=fract(p0+.5);
      const weight=mode?triangle(p0):1;
      const dx=(-Y+.31*sin(X*3.1))*angle,dy=(X+.31*sin(Y*3.1))*angle;
      let z=flowTexture(X-p0*dx,Y-p0*dy)*weight;
      if(mode>1)z+=flowTexture(X-p1*dx,Y-p1*dy)*(1-weight);
      dye(p,j,z,.99);
    });
    seal(k,false);
    if(k.guides){
      for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<6){
        const [dx,dy]=m.current(x*.36,y*.36);
        k.arrow(360+x*52,220+y*52,dx*(14+strength*22),dy*(14+strength*22),ivory,1.5);
      }
      for(const [x,phase,w,col,tag] of [[105,u,a,mint,'A'],[615,v,b,amber,'B']]){
        if(tag==='B'&&mode<2)continue;
        k.box(x-11,120,22,width,'#0c1827',4);
        k.box(x-10,120+width*(1-w),20,width*w,col,3);
        k.line([[x-18,120+width*(1-phase)],[x+18,120+width*(1-phase)]],ivory,3);
        k.tagged(tag+' · '+round(100*w)+'%',x,345,col);
      }
    }
    return [mode===3?'Unshifted weights, then local offsets':'Bars show weight · dashes show phase','Cycle '+period.toFixed(1)+' s',Array.from({length:Math.ceil(6/period)},(_,i)=>i*period)];
  };
  // One bounded feature per grid square. A 5×5 neighborhood is sufficient
  // for both closest sites here, even at a corner of the current square.
  m.sites=(x,y)=>{
    const ix=floor(x),iy=floor(y);let d0=10,d1=10;
    for(let i=ix-2;i<=ix+2;i++)for(let n=iy-2;n<=iy+2;n++){
      const dx=i+.18+.64*rand(i,n)-x,dy=n+.18+.64*rand(n,i+91)-y;
      const r=dx*dx+dy*dy;
      if(r<d0){d1=d0;d0=r}else if(r<d1)d1=r;
    }
    return [sqrt(d0),sqrt(d1)];
  };
  m.detail=(mode,x,y)=>{
    if(!mode)return noise(x,y);
    if(mode>=5){
      const [a,b]=m.sites(x,y);
      return mode===5?clamp(1-a):ease(.29,.012,b-a);
    }
    if(mode===4){
      const x0=x;
      x+=1.38*(noise(x+.4,y+1.3)-.5);y+=1.38*(noise(x0+4.84,y+7.13)-.5);
    }
    let total=0;
    for(let i=0;i<4;i++){
      const n=noise(x,y);
      total+=(mode===2?abs(n*2-1):mode===3?(1-abs(n*2-1))**2:n)/(1<<i);
      x=x*2+8.23;y=y*2+1.86;
    }
    return total/1.875;
  };
  draw.pattern=(k,[mode,scale,speed],t)=>{
    const u=t*speed;
    k.glow(360,220,246,aqua,.46);
    let sum=0,count=0;
    paint(k,300,300,(x,y,p,j)=>{
      if(x*x+y*y>146**2){p[j+3]=0;return}
      const d=m.detail(mode,x*scale/292,y*scale/292+u);
      dye(p,j,ease(.08,.86,d),.96);
      sum+=d;count++;
    });
    seal(k,false);
    k.arrow(160,251,0,-62,mint,3);
    k.tagged(mode>=5?'Cellular':mode===0?'One layer':'Four layers',602,220,mint);
    return ['Average signal '+(sum/count).toFixed(2),'Drift '+u.toFixed(2)+' cells'];
  };
  m.combine=(mode,a,b)=>{
    if(mode===0)return min(a,b);
    if(mode===1)return max(a,b);
    if(mode===2)return max(a,-b);
    if(mode===3)return max(min(a,b),-max(a,b));
    const r=max(0,1-abs(a-b)/72);
    return min(a,b)-18*r*r;
  };
  draw.distance=(k,[mode,span,radius],t)=>{
    const angle=.55*wave(t/6),dx=span/2*cos(angle),dy=span/2*sin(angle);
    const op=['A or B','A and B','A minus B','Only one','Smooth union'][mode];
    let count=0;
    paint(k,362,328,(x,y,p,j)=>{
      const a=sqrt((x+dx)**2+(y+dy)**2)-radius,b=sqrt((x-dx)**2+(y-dy)**2)-radius;
      const d=m.combine(mode,a,b);
      const wave=.5+.5*cos(d*.22+t*PI);
      dye(p,j,.22+.38*wave+.58*ease(13,1,abs(d)),ease(2,-1,d)*.78+.22*ease(18,1,d));
      if(d<0)count+=4;
    });
    k.circle(360-dx,220-dy,radius,'#fcfff3bd');k.circle(360+dx,220+dy,radius,'#ffb56bdd');
    k.tagged('A',360-dx,220-dy,ivory);k.tagged('B',360+dx,220+dy,amber);
    return [op,round(count/100)*100+' px² approx.'];
  };
  m.lens=(mode,x,y,radius,reach,t)=>{
    const u=x/radius,v=y/radius,q=sqrt(u*u+v*v);
    if(q>1||q<1e-8)return [0,0];
    const fade=ease(1,.75,q);
    if(!mode)return [-u*reach*1.65*fade,-v*reach*1.65*fade];
    if(mode===1)return [reach*fade*(noise(x/51,2*t+y/32)-.5),reach*fade*.29*(noise(37+x/35,3*t+y/28)-.5)];
    const phase=fract(t/2),ring=(q-phase)*12;
    const delta=mode===2?ring*Math.exp(-ring*ring)*2.25*fade*reach:wave(3*q-t)*ease(0,.35,q)*fade*reach*.55;
    return [u*delta/q,v*delta/q];
  };
  draw.displace=(k,[mode,radius,reach],t)=>{
    const x=360,y=220,w=336,h=336,N=w/2;
    k.platform(360,331);
    for(let i=-5;i<=5;i++){
      const x=360+42*i;
      k.box(x-3,81,6,249,'#548497',2);
      k.box(x-1,86,2,238,i%2?amber:aqua,1);
      k.star(x,81,5,i%2?amber:ivory);
    }
    for(let j=0;j<3;j++)k.box(114,134+86*j,492,3,'#c7e9d8');
    k.gem(x,y,51,amber,.08*wave(t/3));
    // Keep an untouched source beside the output. This emulates a screen
    // fetch of the current opaque background at an offset location.
    const [node,ctx,img]=fx.bitmap(k,N,N);
    ctx.drawImage(k.c.canvas,(x-w/2)*2,(y-h/2)*2,w*2,h*2,0,0,N,N);
    const src=ctx.getImageData(0,0,N,N).data,out=img.data;
    let peak=0;
    for(let iy=0;iy<N;iy++)for(let ix=0;ix<N;ix++){
      const X=ix*2+1-N,Y=iy*2+1-N,j=(iy*N+ix)*4;
      if(X*X+Y*Y>=radius*radius){out[j+3]=0;continue}
      const [dx,dy]=m.lens(mode,X,Y,radius,reach,t);
      const u=clamp(ix+dx*.5,0,N-1.01),v=clamp(iy+dy*.5,0,N-1.01);
      const i=4*(floor(u)+N*floor(v));
      for(let channel=0;channel<3;channel++){
        const a=i+channel,b=a+N*4;
        out[j+channel]=mix(mix(src[a],src[a+4],fract(u)),mix(src[b],src[b+4],fract(u)),fract(v));
      }
      out[j+3]=255;
      peak=max(peak,dx*dx+dy*dy);
    }
    ctx.putImageData(img,0,0);k.c.drawImage(node,x-w/2,y-h/2,w,h);
    k.circle(x,y,radius,'#84ffe08a',1.5);
    for(const dy of [-1,0,1])for(const dx of [-1,0,1])if(dx||dy){
      const r=radius*(mode===2?fract(t/2)+.045:.56)/hypot(dx,dy),X=r*dx,Y=r*dy;
      const [u,v]=m.lens(mode,X,Y,radius,reach,t);
      k.arrow(x+X,y+Y,u,v,mint,2);
    }
    return ['Largest sample offset '+sqrt(peak).toFixed(1)+' px','Screen color lookup',mode===2?[0,2,4]:[]];
  };
  m.flame=(mode,x,y,t,roughness)=>{
    const d=noise(1.6*x,y*2.7-t*1.08)-.5;
    const fine=noise(5.1*x,6*y-t*2)-.5;
    const side=roughness*(d+.45*fine)*(.3+.94*y);
    const width=.53*sqrt(clamp(1-y))*(.68+.55*ease(0,.24,y));
    const base=width-abs(x+side)+roughness*.22*fine;
    const cap=(.91-y)+roughness*(.27*d+.082*fine);
    const mask=ease(-.02,.04,min(base,cap))*ease(0,.095,y);
    const core=clamp(.24+1.57*base-.37*y+.15*d);
    if(!mode)return [core,mask*ease(-.02,.13,min(base,cap))];
    if(mode===1)return [core>.62?.97:core>.32?.58:.13,mask];
    if(mode===2)return [1-core,mask*ease(.62,.45,core)];
    const vein=noise(5*x+side,3.8*y-2.1*t);
    return [core,mask*ease(.39,.54,vein+.46*core)];
  };
  draw.flame=(k,[mode,bend,speed],t)=>{
    k.platform(360,345);
    const time=t*speed,roughness=bend/100;
    k.glow(360,264,248,'#ff6530',.72);
    for(let i=0;i<20;i++){
      const u=fract(time*.65+rand(i,20));
      k.spark(360+(rand(i,60)-.5)*173+24*sin(9*u+i),334-238*u,1+2*rand(i,51),amber,1-u,0,-4);
    }
    let area=0;
    paint(k,288,288,(x,y,p,j)=>{
      const [heat,a]=m.flame(mode,x/133,(140-y)/262,time,roughness);
      p[j]=255;p[j+1]=52+211*ease(.012,.9,heat);p[j+2]=26+169*ease(.53,1,heat);
      p[j+3]=255*a;area+=4*a;
    },360,202);
    k.oval(360,341,59,6,'#ffbe5aad');
    k.arrow(202,304,0,-180,amber,2);
    k.tagged('Drift',202,100,amber);
    return ['Opacity area ≈ '+round(area/100)*100+' px²','Shared flame mask'];
  };
  // Depth here is linear eye distance in an orthographic demonstration.
  m.visibility=(mode,z,opaque,span)=>{
    if(z>=opaque||z<=.2)return 0;
    const surface=mode%2?clamp((opaque-z)/span):1;
    const camera=mode>=2?clamp((z-.2)/span):1;
    return surface*camera;
  };
  draw.depth=(k,[mode,span,near,size],t)=>{
    const z=mix(near,5.1,.5+.5*cos(t*tau/6)),plane=x=>3.6+x/52;
    const seam=360+52*(z-3.6);
    k.box(187,66,346,308,k.gradient(187,220,533,220,'#2d4d69','#13334b','#0b1c2a'),8);
    for(let i=1;i<=6;i++){
      const x=360+52*(i-3.6);
      k.box(x-1,70,2,300,'#5492a17b');
      k.box(x-1,354,2,7,mint);
      if(k.guides)k.word(i+' m',x,349,14,ivory,600,'center');
    }
    for(let i=0;i<6;i++)k.box(191,85+i*49,338,1,'#73a4cd88');
    k.gem(379,218,40,amber);
    let sum=0,base=0;
    paint(k,318,300,(x,y,p,j)=>{
      const r=hypot(x/size,y/size),visibility=m.visibility(mode,z,plane(x),span);
      const n=noise(x*.034,t*.55+y*.034)+.42*noise(x*.059,t*.79+y*.062);
      const a=ease(1,.49,r+.38*(.57-n));
      dye(p,j,.25+.75*n,a*visibility);
      base+=a;sum+=a*visibility;
    });
    k.dash([[seam,69],[seam,340]],amber,2.1);
    if(k.guides&&mode%2){
      const edge=seam+span*52;
      k.dash([[edge,69],[edge,340]],mint,1.5);
      k.arrow(seam,90,edge-seam,0,mint,2);
    }
    k.tagged('Near wall',97,220,ivory);k.tagged('Far wall',625,220,mint);
    return ['Sprite at '+z.toFixed(2)+' m from camera',round(100*sum/base)+'% opacity retained',[1.5,3,4.5]];
  };
})();
