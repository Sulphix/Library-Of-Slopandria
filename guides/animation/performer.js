// Sola, an original stage performer. All distances are drawing units. The
// solver runs separately from the artwork so paths and diagnostics sample
// the same joint locations that the reader sees.
(() => {
  'use strict';
  const g=window.guide;
  const {min,max,sin,cos,sqrt,abs,hypot,atan2,PI}=Math, rad=PI/180, tau=2*PI;
  const add=([x,y],[a,b])=>[x+a,y+b], sub=([x,y],[a,b])=>[x-a,y-b], times=([x,y],s)=>[x*s,y*s];
  const distance=(a,b)=>hypot(...sub(a,b));
  const mix=(a,b,t)=>a+(b-a)*t, tween=(a,b,t)=>add(a,times(sub(b,a),t));
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const interval=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>smooth((t-a)/(b-a));
  function rot([x,y],d){
    const c=cos(d*rad),s=sin(d*rad);
    return [x*c-y*s,y*c+x*s];
  }
  // Arm directions are measured from straight down towards the right.
  const along=(a,d)=>rot([0,d],-a);
  function chain(start,end,A,B,bend=1){
    const delta=sub(end,start), len=hypot(...delta);
    const v=len?times(delta,1/len):[0,1];
    const d=clamp(len,max(.00001,abs(A-B)),A+B),x=(A*A-B*B+d*d)/(2*d);
    const y=sqrt(max(0,A*A-x*x))*bend;
    return [start,add(start,add(times(v,x),times([-v[1],v[0]],y))),add(start,times(v,d))];
  }
  const floor=330;
  // A roll rotates the ankle around a support point on the sole.
  const foot=(x,y=floor,angle=0,pivot=0)=>({x,y,angle,pivot});
  const ankle=({x,y,angle,pivot})=>add([x+pivot,y],rot([-pivot,-12],angle));
  const sole=(leg,dx=0)=>add(leg[2],rot([dx,12],leg.shoe.angle));
  const face=(angle=0)=>({angle});
  function rig(o={}){
    const {x=220,y=216,tilt=3,yaw=.65,pelvis=0,twist=yaw,shoulderRoll=0,
      height=1,neck=0,head=face(),feet=[foot(x-18),foot(x+19)],arms=[]}=o;
    const hip=[x,y],spine=rot([0,-66*height],tilt);
    const upper=add(hip,spine);
    const crown=add(upper,rot([0,-36],neck));
    const legs=[],hands=[];
    for(const i of [0,1]){
      const side=i*2-1;
      const origin=add(hip,rot([side*(13-10*abs(yaw)),0],pelvis));
      const target=ankle(feet[i]);
      const leg=chain(origin,target,56,54,feet[i].bend??(yaw>.1?-1:-side));
      leg.shoe=feet[i];
      leg.gap=distance(target,leg[2]);
      legs.push(leg);
      const root=add(upper,rot([side*(21-16*abs(twist)),0],tilt+shoulderRoll));
      const a=arms[i]||{}, {upper:up=side*16,lower:lo=side*10+12}=a;
      const A=40*(a.scale??1),B=39*(a.scale??1);
      const elbow=add(root,along(up,A));
      const arm=a.target?chain(root,a.target,A,B,a.bend??1):[root,elbow,add(elbow,along(lo,B))];
      const v=sub(arm[2],arm[1]);
      arm.angle=a.wrist??atan2(v[0],v[1])/rad;
      arm.grip=a.grip||'relax';
      arm.gap=a.target?distance(arm[2],a.target):0;
      hands.push(arm);
    }
    return {hip,upper,crown,tilt,yaw,twist,pelvis,shoulderRoll,height,neck,legs,hands,
      head:{turn:yaw,...head},ribbon:o.ribbon,bun:o.bun,badge:o.badge};
  }
  const P={ink:'#19253a',navy:'#19233a',teal:'#086465',mint:'#88dfc7',jade:'#168988',
    skin:'#c96142',cheek:'#ef8758',lit:'#ffb86e',red:'#b33b27',gold:'#ffd36f',
    ivory:'#fff5d5',shade:'#933727',auburn:'#47273d'};
  function drawPerson(k,m,mode='color'){
    const {c}=k;
    const dark=mode==='silhouette',ghost=mode!=='color'&&!dark;
    const solid=dark?P.navy:ghost?mode:null;
    const fill=color=>solid||color;
    function path(d,color,edge,w=.9){ k.path(d,color&&fill(color),!solid&&edge,w) }
    function oval(x,y,a,b,color,edge,w=.9,r=0){k.oval(x,y,a,b,color&&fill(color),!solid&&edge,w,r)}
    function line(pts,color,w){k.line(pts,fill(color),w)}
    function local(p,a,fn){
      c.save(); c.translate(...p); c.rotate(a*rad);
      fn(); c.restore();
    }
    function bone(a,b,from,to,color,shadow,piping){
      const [x,y]=sub(b,a),l=hypot(x,y);
      local(a,atan2(-x,y)/rad,()=>{
        path('M'+(-from)+' 0 L'+(-to)+' '+l+' A'+to+' '+to+' 0 0 0 '+to+' '+l+' L'+from+' 0 A'+from+' '+from+' 0 0 0 '+(-from)+' 0Z',color);
        if(!solid){
          path('M'+(-from)+' 0 L'+(-to)+' '+l+' L'+(-to*.4)+' '+l+' Q'+(from*.08)+' '+(l*.25)+' '+(-from)+' 0Z',shadow);
          if(piping)line([[from*.72,6],[to*.77,l-5]],piping,1.15);
        }
      });
    }
    function boot(leg,back){
      const ankle=leg[2];
      local(ankle,leg.shoe.angle,()=>{
        if(leg.shoe.flip)c.scale(-1,1);
        path('M-8 -7 L6 -7 Q7 0 13 1 C19 2 22 5 21 9 L-10 9 Q-11 0 -8 -7Z',back?'#462d3a':P.red);
        path('M-10 7 Q4 10 21 7 L21 10 Q16 12 9 12 L-10 12Z',back?'#975138':P.gold);
        if(!solid){
          path('M-9 -6 L6 -6 L7 0 L-10 -1Z',back?'#814738':'#ed7645');
          line([[8,1],[5,4]],P.ivory,1.5);
          line([[12,2],[9,5]],P.ivory,1.5);
          oval(-5,2,2,2,back?P.red:P.gold);
        }
      });
    }
    function leg(i){
      const leg=m.legs[i],[hip,knee,ankle]=leg;
      const color=i?'#293954':'#17263e',shadow=i?P.navy:'#131f35';
      bone(hip,knee,14.4,10.5,color,shadow,i?'#63768a':null);
      bone(knee,tween(knee,ankle,.91),10.5,6.6,color,shadow,i?'#63768a':null);
      bone(tween(knee,ankle,.81),ankle,5.6,5.2,i?P.ivory:'#dcab82',P.red);
      bone(tween(knee,ankle,.73),tween(knee,ankle,.80),8.6,8.4,i?'#3e5b72':'#24394d',shadow);
      boot(leg,!i);
    }
    function hand(a,back){
      local(a[2],-a.angle,()=>{
        const skin=back?P.skin:P.cheek;
        if(a.grip==='closed'){
          path('M-4 -1 Q-9 10 -2 12 C5 14 9 8 6 3 Q6 0 3 0Z',skin);
          oval(4,4,3.8,4,skin);
          if(!solid)line([[2,3],[-1,6]],back?P.shade:P.skin,1.2);
        } else {
          const s=a.grip==='point'?6:0;
          path('M-4 -2 Q-6 7 -3 13 Q-1 16 1 13 L3.2 12 Q6 8 4 -1Z',skin);
          if(!solid)line([[-2,7],[-2,11]],back?P.shade:P.skin,.8);
          if(s)line([[3,5],[3,18]],skin,3.5);
          path('M3 0 Q10 6 7 9 L3 6Z',skin);
        }
      });
    }
    function arm(i){
      const a=m.hands[i], [root,elbow,wrist]=a, color=i?P.jade:'#0c5859', shadow=i?P.teal:'#123e48';
      bone(root,elbow,10.8,8.3,color,shadow);
      bone(elbow,wrist,6.5,4.7,i?P.cheek:P.skin,i?P.skin:P.shade);
      bone(elbow,tween(elbow,wrist,.52),8.8,7.7,color,shadow);
      bone(tween(elbow,wrist,.39),tween(elbow,wrist,.48),8.9,8.6,i?P.mint:'#4e9991',shadow);
      bone(tween(elbow,wrist,.81),tween(elbow,wrist,.86),5.4,5.5,i?P.gold:P.red,P.shade);
      hand(a,!i);
    }
    function ribbon(){
      const start=add(m.upper,[-9,-5]);
      const trail=m.ribbon||[13,20,6];
      let p=start;
      for(let i=0;i<trail.length;i++){
        const next=add(p,rot([-17,0],-trail[i]));
        bone(p,next,5.5,i===trail.length-1?3:5.5,i%2?'#dc4b26':'#eb6034','#af3024');
        if(!solid&&i===trail.length-1)line([tween(p,next,.75),add(tween(p,next,.75),rot([0,5],-trail[i]))],P.gold,2);
        p=next;
      }
    }
    function torso(){
      const {hip,upper,crown}=m;
      local(hip,m.pelvis,()=>oval(0,0,20,12,'#293954'));
      bone(upper,crown,8,7,P.skin,P.shade);
      local(hip,m.tilt,()=>{
        c.scale(1/m.height,m.height);
        path('M-19 -5 C-9 -27 -30 -48 -22 -64 Q-10 -76 12 -69 Q28 -65 26 -41 L19 -8 Q7 -3 -19 -5Z',P.jade);
        path('M-20 -66 Q-3 -47 -10 -32 L5 -8 L-19 -5 C-9 -27 -30 -48 -20 -66Z',P.teal);
        path('M-18 -14 Q0 -10 20 -15 L20 -5 Q-2 0 -19 -5 Z',P.navy);
        if(!solid){
          line([[7,-64],[8,-27],[7,-14]],P.mint,1.2);
          for(let i=0;i<3;i++)oval(11,-49+i*10,1.2,1.2,P.gold);
          path('M1 -13 L13 -14 L13 -6 L1 -5 Z',P.gold);
          path('M5 -12 L11 -12 L11 -8 L5 -8 Z',P.red);
          path('M-18 -25 L-9 -27 L-8 -25 L-18 -22Z',P.mint);
          path('M17 -46 L23 -47 L20 -40Z',P.gold);
        }
      });
      local(upper,m.tilt,()=>{
        path('M-15 -9 Q-6 -4 13 -10 L15 -2 L10 3 Q-7 5 -16 -3Z','#f36b36');
        path('M-12 -6 L5 3 L-9 7Z',P.red);
        if(!solid)line([[-9,-4],[2,-1],[11,-4]],P.gold,1.8);
      });
    }
    function head(){
      const h=m.head;
      local(m.crown,h.angle||0,()=>{
        const turn=clamp(h.turn,-1,1);
        const pony=rot([-16,-21],m.bun||0);
        oval(...pony,13,12,P.navy);
        oval(pony[0]+5,pony[1]+3,12,10,P.navy);
        if(!solid){
          oval(pony[0]-1,pony[1]-5,7,3,'#554260',null,1,.4);
          oval(pony[0]-18,pony[1]+7,3.4,3.4,null,'#34253d',1.8);
          oval(pony[0]-9,pony[1]+5,6,6,P.navy);
          line([[-11,-20],[-5,-14]],P.gold,4);
        }
        oval(0,-2,22,23,P.navy);
        c.save();c.translate(turn*4,2+(h.nod||0));
        path('M-19 -9 Q-21 -23 2 -23 Q22 -22 20 -2 L19 7 C18 17 10 22 3 22 C-10 22 -21 12 -19 -9Z',P.cheek);
        path('M-18 -7 Q-16 13 1 22 Q-16 20 -19 6Z',P.skin);
        oval(-18,1,5*(1+min(0,turn)*.67),6,P.cheek);
        if(!solid){
          oval(-18,1,2.4,3,P.skin);
          oval(-18,6,1.5,2.6,P.gold);
          if(turn<.55)oval(18,1,clamp(1.05-turn*1.9)*3.65,5.7,P.skin);
          // The far side narrows as the features turn. Eyelids and gaze
          // share the shrinking socket, including across a blink.
          c.save();c.translate(turn*8,0);c.scale(1-.24*abs(turn),1);
          const eyelids=h.open??1;
          const eyeX=h.eyeX||0, eyeY=h.eyeY||0;
          for(const j of [-1,1]){
            const a=clamp(1-max(0,j*turn)*.45,.4,1);
            const open=clamp(eyelids+(h.asym||0)*j,0,1.45);
            const brow=(h.brow||0)+j*(h.browSide||0);
            local([j*8.6,-.7],0,()=>{
              c.scale(a,1);
              oval(0,6,5,2,'#de5e49');
              if(open>.06){
                c.save();
                oval(0,0,5.1,4.0*open,P.ivory);
                c.clip();
                oval(2.45*eyeX,2.25*eyeY,3,3.9,P.auburn);
                oval(2.45*eyeX,2.25*eyeY-.25,2.25,2.9,P.navy);
                oval(2.45*eyeX+.8,2.25*eyeY-1.6,.9,.9,P.ivory);
                c.restore();
              }
              const upper=-4*open;
              path('M-5 0 Q0 '+(2*upper)+' 5 0',null,P.navy,1.3);
              local([0,-7.2-brow],(h.browAngle||0)*j,()=>{
                path('M-5 0 Q0 -2 4.8 0',null,P.navy,2.2);
              });
            });
          }
          path('M0 0 Q.5 2 '+(1.6+turn*2.7)+' 4 Q3 6 -.5 5',P.skin);
          const mouth=h.mouth||0, smile=h.smile??.6,w=h.width??6;
          local([1,11],h.lipAngle||0,()=>{
            if(mouth>.09){
              path('M'+(-w)+' '+(-smile)+' Q0 '+(-mouth*.53+smile)+' '+w+' '+(-smile)+' Q0 '+(mouth*1.6+smile)+' '+(-w)+' '+(-smile),P.auburn);
              if(h.teeth)path('M'+(-w+.7)+' '+(-smile)+' Q0 '+(-mouth*.53+smile)+' '+(w-.7)+' '+(-smile)+' Q0 '+min(mouth*.8,3)+' '+(-w+.7)+' '+(-smile),P.ivory);
              if(mouth>5)oval(0,mouth*.43,w*.47,1.35,'#d96356');
            }else path('M'+(-w)+' '+(-smile)+' Q0 '+(smile*2)+' '+w+' '+(-smile),null,P.auburn,1.45);
          });
          c.restore();
        }
        c.restore();
        c.save();c.translate(min(0,turn)*4.4,0);
        path('M-21 2 C-28 -18 -14 -29 1 -26 C17 -26 23 -16 22 -6 Q14 -10 8 -18 Q-5 -9 -12 -10 L-15 0 Z',P.navy);
        if(!solid){
          path('M-18 -11 Q-10 -25 6 -23 Q-5 -20 -18 -11Z','#584160');
          line([[-15,-14],[-9,-8]],P.gold,2.3);
          line([[-12,-16],[-6,-10]],P.gold,1.4);
        }
        c.restore();
      });
    }
    ribbon();leg(0);arm(0);leg(1);torso();head();arm(1);
  }
  g.rig={rad,tau,floor,add,sub,times,distance,mix,tween,clamp,smooth,interval,ease,rot,along,chain,foot,ankle,sole,rig,P,drawPerson};
})();
