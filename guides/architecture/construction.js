// Orbitable building fragments. X runs across the front, +Z faces the viewer.
// Each study is batched into the same flat-shaded mesh as the garden model.
(() => {
  'use strict';
  const pi=Math.PI,tau=2*pi,sides=[-1,1],{sin,cos,sqrt,abs,min,max}=Math;
  const towerRatio=id=>id==='slab-tower'?3.16:1;
  const routeRadii=(id,w)=>{const inner=id==='spiral-stair'?.281:1.713;return [inner,inner+w]};
  const lotArea=80;
  const plateArea=p=>p.study==='plot-coverage'?p.total/p.floors:p.area;
  const ledges=p=>Array.from({length:p.floors},(_,i)=>{
    if(p.study==='building-setback')return p.inset;
    if(p.study==='floor-stepback')return i>=Math.floor(p.floors/2)?p.inset:0;
    return i*p.inset/(p.floors-1);
  });
  // Derived measurements use the same normalized model dimensions as the mesh.
  // They describe geometry only. Overhanging trim is omitted from plate areas.
  window.guide.measureStudy=p=>{
    const f=x=>+x.toFixed(2),angle=t=>f(Math.atan(t)*180/pi)+'°';
    const id=p.study,any=(...types)=>types.includes(id);
    if(any('floor-area-ratio','plot-coverage')){
      const A=plateArea(p),G=A*p.floors;
      return 'Ground '+f(A)+' of '+lotArea+' squares ('+f(A*100/lotArea)+'%). All floors '+f(G)+' squares. FAR '+f(G/lotArea)+'.';
    }
    if(any('point-tower','slab-tower')){
      const w=sqrt(p.area*towerRatio(id));
      return 'Upper floor '+f(w)+' × '+f(p.area/w)+' ≈ '+p.area+' square units. All tower floors above the base '+p.area*p.floors+'.';
    }
    if(any('building-setback','floor-stepback','terraced-front')){
      const ledge=ledges(p);
      return 'Front recess from street line, bottom to top · '+ledge.map(f).join(' → ')+' units.';
    }
    if(any('barrel-vault','rib-vault','groin-vault','cloister-vault')){
      return 'Span '+f(p.radius*2)+' units. Arch crown '+f(p.spring+p.rise)+' units above the table.';
    }
    if(any('doric','ionic','corinthian','tuscan','composite')){
      return 'Height in lower shaft diameters · '+f(p.height/(p.radius*2))+'. Column centers '+f(8.4/(p.count-1))+' units apart.';
    }
    if(any('straight-stair','quarter-stair','winder-stair','dogleg-stair','well-stair','double-return','bifurcated-stair','two-quarter-stair')){
      const k=p.steps/2-2,m=Math.round(p.steps/6);
      const steps=id==='straight-stair'?[p.steps]:id==='winder-stair'?[k,4,k]:id==='two-quarter-stair'?[p.steps/2-m,2*m,p.steps/2-m]:[p.steps/2,p.steps/2];
      return 'Steps along one route · '+steps.join(' + ')+'. Each rise '+f(p.rise/p.steps)+' units.';
    }
    if(any('spiral-stair','helical-stair','rotunda-ramp')){
      const [r,R]=routeRadii(id,p.width),a=p.angle*pi/180;
      return 'Plan lengths along inner and outer arcs · '+f(r*a)+' and '+f(R*a)+' units. '+(id==='rotunda-ramp'?'Rise '+p.rise+' units.':'Rise per step '+f(p.rise/p.steps)+' units.');
    }
    if(any('tie-beam','collar-beam','king-post','queen-post','hammerbeam','gassho')){
      return 'Slope angle to horizontal · '+angle(p.rise/(p.width/2+(id==='gassho'?.497:0)))+'.';
    }
    if(any('sawtooth','roof-monitor','strip-skylight')){
      return 'Bay width '+f(p.width/p.count)+' units. '+(id==='sawtooth'?'Roof slope '+angle(p.height/(p.width/p.count-.075))+'.':'Raised opening '+f(p.width/p.count*.42)+' units wide.');
    }
    if(id==='stepwell')return 'Full descent · '+p.levels*p.steps+' risers across '+p.levels+' flights, '+f(1.241*p.levels)+' units down.';
    if(any('shikhara','vimana','gopura'))return 'Rise per division '+f(p.rise/p.levels)+' units. Tower rise ÷ base width = '+f(p.rise/p.width)+'.';
    if(any('curtain-wall','window-wall','spandrel-glass','double-skin'))return 'Distance across '+p.floors+' floor intervals · '+f(p.height*p.floors)+' units.';
    if(any('post-lintel','arcade','blind-arcade','double-arcade'))return p.count+' bays × '+p.spacing+' units = '+f(p.count*p.spacing)+' units between end support centers.';
    return '';
  };
  window.guide.drawStudy=(p,tools)=>{
    const {frame,V,box,drum,beam,tri,quad,panel,color,stamp,primitive}=tools;
    const id=p.study,any=(...types)=>types.includes(id);
    const plaster=0xfff0cc,stone=0xecc899,lime=0xd1bb93,white=0xfffaf0,shade=0x9e865e,
      clay=0xb95432,earth=0xb37145,teal=0x157377,copper=0x469884,slate=0x314555,
      iron=0x203047,glass=0x71bbcd,blue=0x437597,gold=0xf9af3d,wood=0x7d4428,
      cedar=0xb16a37,oak=0xd79655,grove=0x50854c,crete=0xc6c7bb;
    const at=(n,lo,hi,fn)=>{for(let i=0;i<n;i++)fn(n===1?(lo+hi)/2:lo+(hi-lo)*i/(n-1),i)};
    const row=(n,span,fn)=>at(n,-span/2,span/2,fn);
    const loop=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i)};
    const corner=(x,z,fn)=>{for(const s of sides)for(const t of sides)fn(s*x,t*z)};
    const post=(c,x,z,b,t,w,d=w)=>box(c,x,(b+t)/2,z,w,t-b,d);
    const line=(c,x,y,z,X,Y,Z,w,d=w)=>beam(c,V(x,y,z),V(X,Y,Z),w,d);
    const trace=(n,fn,draw)=>{let a=fn(0);for(let i=1;i<=n;i++){const b=fn(i/n);draw(a,b,i-1);a=b}};
    const path=(c,n,fn,d,w=d)=>trace(n,fn,(a,b)=>beam(c,a,b,d,w));
    function surface(c,m,n,fn){
      // A regular grid with both orientations of diagonal near a groin.
      for(let j=0;j<n;j++)for(let i=0;i<m;i++){
        const a=fn(i/m,j/n),b=fn((i+1)/m,j/n),d=fn(i/m,(j+1)/n),e=fn((i+1)/m,(j+1)/n);
        const tone=typeof c==='function'?c(i,j):c;
        if((i<m/2)===(j<n/2))quad(tone,a,b,e,d);
        else quad(tone,b,e,d,a);
      }
    }
    function ring(c,x,y,z,r,h,w,n=32,start=0,end=tau) {
      trace(n,t=>start+(end-start)*t,(a,b)=>{
        const h0=y-h/2,h1=y+h/2;
        const P=(u,v,Y)=>V(x+v*sin(u),Y,z+v*cos(u));
        quad(c,P(a,r,h0),P(b,r,h0),P(b,r,h1),P(a,r,h1));
        quad(c,P(b,r-w,h0),P(a,r-w,h0),P(a,r-w,h1),P(b,r-w,h1));
        for(const Y of [h0,h1])quad(c,P(a,r,Y),P(b,r,Y),P(b,r-w,Y),P(a,r-w,Y));
      });
    }
    function arch(x,y,z,r,h,w,d,c=stone,n=18,profile=t=>sin(t*pi),stagger=false){
      // A closed band with front, back, soffit and top faces.
      const pt=(t,s,u)=>V(x-(r+s*w)*cos(t*pi),y+(h+s*w)*profile(t),z+u*d/2);
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n,tone=stagger?color(c,j%2?.84:1.04):c;
        for(const u of sides)quad(tone,pt(a,0,u),pt(b,0,u),pt(b,1,u),pt(a,1,u));
        for(const s of [0,1])quad(tone,pt(a,s,-1),pt(b,s,-1),pt(b,s,1),pt(a,s,1));
      }
    }
    function gable(x,z,y,w,d,h,tone=slate,wall=plaster,open=false){
      const X=w/2,Z=d/2;
      for(const s of sides){
        const edge=x+s*X;
        quad(tone,V(edge,y,z-Z),V(edge,y,z+Z),V(x,y+h,z+Z),V(x,y+h,z-Z));
        box(color(tone,.76),edge,y-.04,z,.13,.14,d+.08);
        if(!open)tri(wall,V(x-X,y,z+s*Z),V(x+X,y,z+s*Z),V(x,y+h,z+s*Z));
        for(const t of sides)line(color(tone,1.3),edge,y,z+t*Z,x,y+h,z+t*Z,.13,.115);
      }
      box(tone,x,y+h,z,.15,.13,d+.1);
    }
    function hip(x,z,y,w,d,h,tone=slate,ridge=max(0,(w-d)/2)){
      for(const s of sides){
        const L=x+s*w/2,F=z+s*d/2;
        quad(tone,V(x-w/2,y,F),V(x+w/2,y,F),V(x+ridge,y+h,z),V(x-ridge,y+h,z));
        tri(color(tone,.82),V(L,y,z-d/2),V(L,y,z+d/2),V(x+s*ridge,y+h,z));
        box(tone,x,y-.045,F,w+.08,.11,.09);
        box(tone,L,y-.045,z,.09,.11,d);
        for(const t of sides)line(color(tone,1.35),L,y,z+t*d/2,x+s*ridge,y+h,z,.085);
      }
      if(ridge)box(tone,x,y+h,z,ridge*2+.18,.115,.145);
    }
    function pane(x,y,z,w,h,frameColor=slate,paneColor=glass,m=1,n=1){
      box(frameColor,x,y,z,w,h,.082);
      panel(paneColor,x,y,z+.043,w-.11,h-.11);
      for(let i=1;i<m;i++)box(frameColor,x-w/2+w*i/m,y,z+.065,.04,h,.04);
      for(let i=1;i<n;i++)box(frameColor,x,y-h/2+h*i/n,z+.065,w,.04,.04);
    }
    function tree(x,z,h=1.6){
      drum(wood,x,.27*h,z,.08,h*.54,.76);
      const leaf=primitive('autumn',()=>new THREE.IcosahedronGeometry(1,1));
      stamp(leaf,grove,x,.68*h,z,.31*h,.39*h,.32*h);
      stamp(leaf,0x82a14e,x-.1*h,.79*h,z+.03*h,.23*h,.28*h,.25*h);
    }
    // A common comparison table. Mild contrast reveals shadows inside the cutaways.
    box(0xe4ddca,0,-.36,0,180,.2,180);
    box(0x9b9387,0,-.18,0,14.95,.16,11.65);
    box(0xf3e6cf,0,-.075,0,15,.1,11.7);
    box(0xe1d5bc,0,-.03,0,14.72,.06,11.42);
    for(const s of sides){
      box(0xb5aa94,s*7.24,.004,0,.03,.008,11.2);
      box(0xb5aa94,0,.004,s*5.56,14.48,.008,.03);
    }

    // Different orders retain the same spacing and total supported height.
    if(any('doric','ionic','corinthian','tuscan','composite')){
      const {count:n,height:h,radius:r}=p,L=8.4,b=.56,H=b+h;
      const leaves=any('corinthian','composite'),scrolls=any('ionic','composite');
      const crown=id==='composite'?1.04:leaves?.95:scrolls?.63:.45;
      for(let i=0;i<3;i++)box(i===2?stone:lime,0,.1+i*.181,.1,11.5-.5*i,.19,4.7-.58*i);
      function column(x,z) {
        const y0=b+(id==='doric'?0:.28),y1=H-crown;
        if(id!=='doric'){
          box(lime,x,b+.068,z,r*2.7,.136,r*2.7);
          drum(plaster,x,b+.165,z,r*1.27,.1,1,24);
          drum(stone,x,b+.25,z,r*1.16,.11,.93,24);
        }
        // Recesses cut into the cylindrical silhouette, including the highlights at the ridges.
        const m=id==='doric'?20:24;
        if(id==='tuscan')drum(plaster,x,(y1+y0)/2,z,r,y1-y0,.88,40);
        else loop(m,a=>{
          const pt=(j,y)=>{
            const theta=a+tau*j/(m*4),R=(1-y*.12)*r*(1-.09*sin(pi*j/4));
            return V(x+sin(theta)*R,y0+(y1-y0)*y,z+cos(theta)*R);
          };
          for(let j=0;j<4;j++)quad(plaster,pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1));
        });
        drum(stone,x,y1,z,r*.98,.095,1,24);
        drum(plaster,x,(y1+H-.135)/2,z,r*.91,crown-.115,1.43,24);
        if(leaves){
          for(let layer=0;layer<2;layer++)loop(10,t=>{
            const theta=t+layer*pi/10,y=y1+.04+layer*.25;
            const pt=(j,l,R)=>V(x+sin(theta+j)*r*R,y+l,z+cos(theta+j)*r*R);
            const c=layer?lime:stone,tip=pt(0,.37,1.63),base=pt(0,0,.92),rib=pt(0,.22,1.49);
            for(const s of sides){
              const e=pt(s*.28,.23,1.26);
              tri(c,base,e,rib);tri(plaster,tip,e,rib);
            }
          });
        }
        if(scrolls){
          const y=H-.305;
          for(const s of sides)for(const t of sides){
            const x1=x+s*r*1.13,z1=z+t*r*1.12;
            const q=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),pi/2);
            drum(stone,x1,y,z1,.195,.13,1,18,q);
            path(shade,22,u=>V(x1+s*.167*(1-u)*cos(tau*1.65*u),y+.167*(1-u)*sin(tau*1.65*u),z1+t*.075),.026);
          }
        }
        box(plaster,x,H-.06,z,r*3.1,.145,r*2.75);
      }
      row(n,L,x=>column(x,1));
      // Leave the rear unfaced so the beam and base remain visible in profile.
      box(white,0,H+.14,1,L+1.6,.29,1.13);
      box(lime,0,H+.445,1,L+1.6,.33,1.15);
      if(id==='doric')row(2*n-1,L,x=>{
        box(teal,x,H+.451,1.61,.39,.353,.11);
        for(const s of [-1,0,1])box(slate,x+s*.125,H+.451,1.674,.034,.326,.027);
      });
      else if(id!=='tuscan'){
        for(let i=0;i<3;i++)box(color(stone,1+i*.13),0,H+.042+i*.097,1.58+i*.025,L+1.63,.085,.064);
        row(43,L+1.46,x=>box(plaster,x,H+.57,1.647,.11,.13,.14));
      }
      box(stone,0,H+.696,1,L+1.96,.171,1.37);
      box(plaster,0,H+.799,1,L+2.15,.087,1.53);
      return;
    }
    if(any('prostyle','amphiprostyle','peripteral','in-antis')){
      const {height:h,count:n,aisle:a,reveal}=p,b=.53,W=5.8,D=8.55,X=W/2,Z=D/2,H=h+b;
      const sidesOn=id==='peripteral',rear=sidesOn||id==='amphiprostyle',anta=id==='in-antis';
      const x0=sidesOn?X-a:X,z0=rear?-Z+a:-Z,z1=Z-a;
      for(let i=0;i<3;i++)box(i===2?plaster:lime,0,.09+i*.176,0,W+2.2-.48*i,.18,D+2.2-.48*i);
      function support(x,z){
        drum(plaster,x,b+h/2-.117,z,.2,h-.23,.84,18);
        drum(lime,x,H-.19,z,.183,.16,1.4,18);
        box(stone,x,H-.07,z,.53,.144,.53);
      }
      row(n,W,(x,i)=>{
        if(!anta||i&&i!==n-1)support(x,Z);
        if(rear)support(x,-Z);
      });
      if(sidesOn)at(n+2,-Z,Z,(z,i)=>{
        if(i&&i!==n+1)for(const s of sides)support(s*X,z);
      });
      for(const s of sides){
        const edge=anta?Z:z1;
        post(stone,s*x0,(z0+edge)/2,b,H,.28,edge-z0+.22);
        post(stone,s*(x0+.38)/2,z1,b,H,x0-.62,.26);
        if(anta)post(plaster,s*x0,Z,b,H,.48,.52);
      }
      post(stone,0,z0,b,H,x0*2,.27);
      post(lime,0,z1,H-.65,H,1.1,.29);
      box(0xdda779,0,b+.014,(z0+z1)/2,2*x0-.3,.026,z1-z0-.3);
      if(!reveal){
        for(const s of sides){
          box(plaster,0,H+.2,s*Z,W+.66,.41,.58);
          box(plaster,s*X,H+.2,0,.58,.41,D+.51);
        }
        gable(0,0,H+.43,W+.88,D+.97,1.15,clay,plaster);
      }
      return;
    }

    if(any('voussoirs','corbel-arch','horseshoe','trilobe')){
      const {radius:r,spring:h,depth:d,count}=p,w=.49;
      box(lime,0,.115,0,9.3,.23,d+1.9);
      const angle=id==='horseshoe'?.46:0;
      const foot=r*cos(angle);
      for(const s of sides){
        const x=s*(foot+.64);
        post(stone,x,0,.23,h,1.28,d);
        box(lime,x,.376,0,1.46,.292,d+.16);
        box(plaster,x,h-.115,0,1.43,.234,d+.18);
        for(let i=1;i<6;i++)box(shade,x,.5+(h-.78)*i/6,0,1.29,.017,d+.012);
      }
      if(id==='corbel-arch'){
        // Opposed horizontal courses reduce the opening width.
        const n=(count-1)/2;
        for(let i=1;i<=n;i++)for(const s of sides){
          const inset=i*(r-.3)/n,span=1.279+inset;
          box(i%2?stone:lime,s*(r+1.28-span/2),h+(i-.5)*r/n,0,span,r/n-.019,d);
        }
        box(clay,0,h+r+.18,0,2*r+2.55,.36,d);
      }else{
        const scallop=id==='trilobe',m=scallop?3:1;
        for(let j=0;j<m;j++){
          const a0=(j+.5)*pi/m;
          const center=scallop?r*cos(pi/6):0,R=scallop?r*.5:r;
          const cx=-center*cos(a0),cy=h+center*sin(a0)+r*sin(angle);
          const n=scallop?max(3,Math.round(count/3)):count;
          // Each wedge sits between two radii from its own center.
          for(let i=0;i<n;i++){
            const mid=!scallop&&2*i+1===n;
            const pt=(t,s,z)=>{
              const a=a0+(t-.5)*(pi+angle*2),rad=R+s*w*(mid?1.26:1);
              return V(cx-rad*cos(a),cy+rad*sin(a),z*(d/2+(mid?.073:0)));
            };
            const c=mid?teal:(i+j)%2?clay:plaster;
            const a=(i+.018)/n,b=(i+.982)/n;
            for(const z of sides)quad(c,pt(a,0,z),pt(b,0,z),pt(b,1,z),pt(a,1,z));
            for(const s of [0,1])quad(c,pt(a,s,-1),pt(b,s,-1),pt(b,s,1),pt(a,s,1));
            for(const t of [a,b])quad(c,pt(t,0,-1),pt(t,1,-1),pt(t,1,1),pt(t,0,1));
          }
        }
      }
      return;
    }
    if(any('arcade','blind-arcade','double-arcade','post-lintel')){
      const {count:n,height:h,depth:d,spacing:k}=p;
      const W=n*k,r=(k-.41)/2,a=any('post-lintel')?0:r+.213,H=h+a;
      box(lime,0,.15,0,W+1.7,.3,d+2.4);
      if(id==='blind-arcade')post(stone,0,-d*.42,.3,H+.03,W+.76,d*.45);
      row(n+1,W,(x,i)=>{
        post(plaster,x,0,.3,h,.4,d);
        box(lime,x,.417,0,.57,.23,d+.15);
        box(lime,x,h-.123,0,.62,.245,d+.19);
        if(i!==n&&a)arch(x+k/2,h,0,r,r,.21,d,clay,13,undefined,true);
        if(id==='double-arcade'){
          post(plaster,x,0,h,H+.29,.37,d-.1);
          box(stone,x,H+.22,0,.52,.148,d+.08);
          if(i!==n)arch(x+k/2,H+.29,0,r,r,.211,d,clay,13,undefined,true);
        }
      });
      const top=id==='double-arcade'?H+a+.29:H;
      box(wood,0,top+.138,0,W+.82,.276,d+.23);
      box(stone,0,top+.341,0,W+1,.13,d+.36);
      return;
    }
    if(any('barrel-vault','groin-vault','rib-vault','cloister-vault')){
      const {radius:r,spring:h,rise,cut}=p,w=.22,n=32;
      const cloister=id==='cloister-vault',barrel=id==='barrel-vault';
      const face=(a,b)=>rise*sqrt(max(0,1-(barrel?a*a:cloister?max(a*a,b*b):min(a*a,b*b))));
      const zEnd=cut?0:1;
      box(lime,0,.12,0,2*r+1.96,.24,2*r+1.96);
      row(7,1.75*r,x=>row(7,1.75*r,z=>box(plaster,x,.248,z,.29*r,.016,.29*r)));
      if(barrel||cloister){
        for(const s of sides)post(stone,s*(r+.18),(zEnd-1)*r/2,.24,h,.38,(zEnd+1)*r+.48);
        if(cloister)for(const t of cut?[-1]:sides)post(stone,0,t*(r+.14),.24,h,r*2,.34);
      }else{
        for(const s of sides)for(const t of cut?[-1]:sides){
          post(stone,s*r,t*r,.24,h,.53);
          box(lime,s*r,h-.115,t*r,.69,.23,.69);
        }
      }
      // A section along z=0 cuts the deck, roof and longitudinal walls together.
      for(const off of [0,w]){
        surface(off?stone:plaster,n,cut?n/2:n,(u,v)=>{
          const a=2*u-1,b=(zEnd+1)*v-1;
          return V(r*a,h+face(a,b)+off,r*b);
        });
      }
      function close(x1,z1,x2,z2,c){
        const pt=(t,Y)=>{
          const a=x1+t*(x2-x1),b=z1+t*(z2-z1);
          return V(a*r,h+face(a,b)+Y,b*r);
        };
        trace(n,t=>t,(a,b)=>quad(c,pt(a,0),pt(b,0),pt(b,w),pt(a,w)));
      }
      close(-1,zEnd,1,zEnd,cut?clay:lime);close(-1,-1,1,-1,lime);
      for(const s of sides)close(s,-1,s,zEnd,lime);
      if(id==='rib-vault'){
        for(const s of sides){
          path(clay,n,t=>{
            const a=t*pi*(cut?.5:1);
            return V(s*r*cos(a),h+rise*sin(a)+.045,-r*cos(a));
          },.391);
          path(clay,n,t=>{
            const a=t*pi*(cut?.5:1);
            return V(s*r,h+rise*sin(a)+.045,-r*cos(a));
          },.327);
        }
        for(const z of cut?[-r]:[-r,r])arch(0,h,z,r-.115,rise-.12,.418,.32,clay,32);
        drum(teal,0,h+rise+.092,0,.315,.51,1.05,16);
      }
      return;
    }

    if(any('pendentive','squinch','dome-drum','oculus')){
      const {radius:r,spring:h,cut}=p;
      const half=cut?pi:tau,R=r*1.024,H=h+r,b=H+.18,neck=id==='dome-drum'?p.drum:.22;
      const Y=b+neck,a0=cut?pi/2:0,a1=a0+half,N=cut?32:64;
      box(lime,0,.105,0,2*r+2,.21,2*r+2);
      if(any('pendentive','squinch')){
        for(const s of sides)for(const t of cut?[-1]:sides)
          post(stone,s*r,t*r,.21,h+.03,.53);
        if(id==='pendentive'){
          // Four triangular patches on the sphere through all four pier tops.
          for(const s of sides)for(const t of cut?[-1]:sides){
            const pt=(u,v)=>{
              const a=u*pi/2,L=r/max(sin(a),cos(a)),D=r+v*(L-r);
              return V(s*D*cos(a),h+sqrt(max(0,2*r*r-D*D)),t*D*sin(a));
            };
            surface(copper,32,12,pt);
            path(teal,32,q=>pt(q,1),.115);
          }
          arch(0,h,-r,r-.075,r-.075,.235,.3,plaster,32);
          if(!cut)arch(0,h,r,r-.075,r-.075,.235,.3,plaster,32);
          for(const s of sides){
            if(!cut){
              frame(s*r,0,pi/2);
              arch(0,h,0,r-.075,r-.075,.235,.3,plaster,32);
              frame();
            }else path(plaster,20,t=>V(s*r,h+r*sin(t*pi/2),-r*cos(t*pi/2)),.215);
          }
        }else{
          const L=r*(sqrt(2)-1);
          // Square lower walls and four corner arches step to an octagonal ring.
          for(const s of sides){
            post(stone,s*r,cut?-r/2:0,h,H,.266,cut?r:2*r);
            post(stone,s*r,cut?-r/2:0,.21,h,.23,cut?r:2*r);
            if(!cut||s<0)post(stone,0,s*r,.21,H,2*r,.25);
          }
          for(const s of sides)for(const t of cut?[-1]:sides){
            const a=Math.atan2(s,t),k=(r+L)/2;
            frame(s*k,t*k,a);
            const radius=L-.1;
            arch(0,H-L-.1,0,radius,radius,.21,.24,clay,17,undefined,true);
            for(const q of sides)post(teal,q*(L-.02),0,h,H-L-.09,.16,.205);
            const pt=(w,y)=>V(w,y,-.014);
            trace(24,t=>pi*t,(a,b)=>quad(lime,pt(radius*cos(a),H-L-.1+radius*sin(a)),
              pt(radius*cos(b),H-L-.1+radius*sin(b)),pt(radius*cos(b),H),pt(radius*cos(a),H)));
            frame();
          }
          if(!cut)ring(teal,0,H+.05,0,r/cos(pi/8),.11,.22,8,pi/8,pi/8+tau);
          else{
            for(const s of sides){
              line(teal,s*r,H+.05,0,s*r,H+.05,-L,.16);
              line(teal,s*r,H+.05,-L,s*L,H+.05,-r,.16);
            }
            line(teal,-L,H+.05,-r,L,H+.05,-r,.16);
          }
        }
      }else{
        ring(stone,0,(H+.21)/2,0,r+.11,H-.21,.29,N,a0,a1);
        ring(lime,0,.36,0,r+.23,.3,.42,N,a0,a1);
      }
      ring(plaster,0,H+.09,0,R+.14,.18,.39,N,a0,a1);
      if(id==='dome-drum'){
        for(let i=0;i<N/4;i++){
          const a=a0+half*(i+.5)/(N/4),x=r*sin(a),z=r*cos(a);
          frame(x,z,a);
          post(stone,0,0,b,Y,.218,.268);
          frame();
        }
      }else ring(lime,0,(Y+b)/2,0,R,neck,.28,N,a0,a1);
      ring(white,0,Y,0,R+.09,.145,.32,N,a0,a1);
      const stop=id==='oculus'?Math.acos(p.eye/100):pi/2;
      const Q=(u,v,q)=>V(q*cos(stop*v)*sin(u),Y+q*sin(stop*v),q*cos(stop*v)*cos(u));
      for(const q of [r,r-.155])surface(q===r?copper:plaster,N,19,(u,v)=>Q(a0+u*half,v,q));
      if(cut)for(const a of [a0,a1])surface(clay,1,18,(u,v)=>Q(a,v,r-.155*u));
      if(id==='oculus')surface(gold,N,1,(u,v)=>Q(a0+u*half,1,r-.155*v));
      else if(cut)box(gold,0,Y+r,0,.132,.132,.132);
      return;
    }
    if(any('basilica','clerestory','triforium','flying-buttress')){
      const {radius:r,count:n,aisle:a,reveal}=p,L=7.8,top=6.07;
      const B=2.64,w=L/n;
      box(lime,0,.121,0,(r+a)*2+1.47,.24,L+.86);
      box(0xe4c393,0,.256,0,2*r-.32,.032,L+.18);
      row(n*2-1,L-w,x=>box(plaster,0,.28,x,2*r-.35,.02,.055));
      for(const s of sides){
        // The local X axis follows the nave. The front is a transverse section.
        frame(s*r,0,s*pi/2);
        row(n+1,L,(x,i)=>{
          post(lime,x,0,.24,B,.39);
          box(white,x,B-.098,0,.5,.195,.51);
          if(i<n)arch(x+w/2,B,0,(w-.39)/2,.76,.197,.38,stone,18);
        });
        box(stone,0,3.717,0,L+.37,.248,.42);
        if(id==='triforium'){
          row(n*3+1,L,(x,i)=>{
            post(earth,x,0,3.84,4.30,.106,.23);
            if(i<3*n)arch(x+w/6,4.3,0,(w/3-.13)/2,.166,.067,.23,clay,10);
          });
          box(wood,0,4.18,.244,L,.69,.05);
        }else box(stone,0,4.18,0,L+.37,.72,.32);
        if(id!=='basilica')row(n,L-w,x=>post(plaster,x,0,4.54,top,.18,.281));
        if(id!=='basilica'){
          row(n+1,L,(x,i)=>{
            post(plaster,x,0,4.54,top,.285,.38);
            if(i<n)for(const q of sides){
              box(glass,x+w/2+q*w/4,5.301,0,w/2-.224,1.49,.083);
            }
          });
        }else box(white,0,5.28,0,L+.37,1.5,.31);
        box(lime,0,4.553,0,L+.45,.137,.48);
        box(stone,0,top,0,L+.47,.212,.53);
        box(stone,0,1.547,a,L+.41,2.61,.3);
        row(n,L-w,x=>pane(x,1.56,a+.16,.648,1.65,clay,glass,2,2));
        if(!reveal){
          const p=L/2+.24;
          quad(slate,V(-p,3.81,0),V(p,3.81,0),V(p,2.884,a+.27),V(-p,2.884,a+.27));
          line(wood,-p,3.81,0,-p,2.884,a+.27,.151);line(wood,p,3.81,0,p,2.884,a+.27,.151);
        }
        if(id==='flying-buttress')row(n+1,L,x=>{
          const d=a+.39;
          post(lime,x,d,.24,4.162,.45,.61);
          box(plaster,x,3.998,d,.57,.181,.726);
          drum(earth,x,4.48,d,.31,.76,.04,4);
          path(clay,16,t=>V(x,3.91+1.71*sin(t*pi/2),d*cos(t*pi/2)),.342,.282);
          line(earth,x,4.22,d,x,5.95,0,.196);
        });
        frame();
      }
      if(!reveal)gable(0,0,top+.121,2*r+.52,L+.54,1.01,slate,plaster);
      return;
    }

    if(any('tie-beam','collar-beam','king-post','queen-post','hammerbeam','cruck')){
      const {width:w,rise:r,count:n,joist:d}=p,h=3.28,D=6.9,X=w/2;
      box(lime,0,.165,0,w+1.12,.33,D+1.1);
      row(21,D+.42,z=>box(stone,0,.354,z,w+.47,.049,.334));
      row(n,D,z=>{
        function segment(x,y,u,v,c=wood,t=d){line(c,x,y,z,u,v,z,t,d)}
        function bar(y,halfW,c=cedar){segment(-halfW,y,halfW,y,c)}
        const H=h+r;
        if(id==='cruck'){
          for(const s of sides){
            // A curved blade continues below the eaves to the foot of the frame.
            const knee=X*.79;
            path(wood,18,t=>{
              const a=1-t;
              return V(s*(a*a*X+2*t*a*knee),.38*a*a+2*t*a*(h+.84)+t*t*H,z);
            },d,d);
          }
          // Collar ends lie on the two curved blades.
          const t=.55,a=1-t;
          bar(.38*a*a+2*t*a*(h+.84)+t*t*H,a*a*X+2*t*a*X*.79);
          for(const s of sides){
            const F=1-.39;
            const y=.38*F*F+2*.39*F*(h+.84)+.39*.39*H;
            line(cedar,s*(F*F*X+2*.39*F*X*.79),y,z,s*X*1.03,h,z,d);
          }
          return;
        }
        for(const s of sides){
          segment(s*X,.35,s*X,h);
          segment(s*(X+.22),h-r*.22/X,0,H);
          if(id==='hammerbeam'){
            const q=.605;
            segment(s*X,h,s*q*X,h,cedar);
            segment(s*q*X,h,s*q*X,H-q*r,earth);
            path(wood,12,t=>V(s*(X-.395*X*(1-cos(t*pi/2))),h-1.42+1.42*sin(t*pi/2),z),d*.77,d);
            path(cedar,12,t=>V(s*q*X*cos(t*pi/2),h+.53*r*sin(t*pi/2),z),d*.68,d);
          }
        }
        if(id!=='collar-beam'&&id!=='hammerbeam')bar(h,X+.085);
        if(id==='collar-beam')bar(h+.56*r,X*.44);
        if(id==='hammerbeam')bar(h+.53*r,X*.47);
        if(id==='king-post'){
          segment(0,h,0,H,clay);
          for(const s of sides)segment(0,h+.075,s*.52*X,h+.48*r,oak,d*.67);
        }
        if(id==='queen-post'){
          for(const s of sides)segment(s*X*.41,h,s*X*.41,h+.59*r,clay);
          bar(h+.59*r,X*.41,oak);
        }
      });
      box(oak,0,h+r+.043,0,d,d,D+.8);
      for(const s of sides){
        box(wood,s*X,h,0,d,d,D+.8);
        if(id!=='cruck')box(cedar,s*X*.41,h+.59*r+.04,0,d*.8,d*.86,D+.8);
      }
      return;
    }
    if(any('warren','pratt','howe','vierendeel')){
      const {width:w,count:n,rise:r,joist:d}=p,L=4.8,X=w/2,y=3.47,H=y+r;
      box(lime,0,.102,0,w+1.73,.204,L+1.7);
      corner(X,L/2,(x,z)=>{
        box(stone,x,.37,z,.71,.32,.71);
        post(iron,x,z,.5,y,.28);
      });
      for(const s of sides){
        const z=s*L/2,t=id==='warren';
        box(slate,0,y,z,w+d,d,d+.03);
        box(slate,0,H,z,w+d-(t?w/n:0),d,d+.03);
        row(n+1,w,(x,i)=>{
          if(!t){
            post(id==='vierendeel'?teal:blue,x,z,y,H,d);
            if(id==='vierendeel')for(const Y of [y,H])box(iron,x,Y,z,d*1.54,d*1.54,d*1.19);
          }
          if(i<n){
            const l=w/n;
            if(t){
              line(clay,x,y,z,x+l/2,H,z,d);
              line(clay,x+l/2,H,z,x+l,y,z,d);
            }else if(id!=='vierendeel'){
              const down=(i<n/2)===(id==='pratt');
              line(clay,x,down?H:y,z,x+l,down?y:H,z,d*.84);
            }
          }
        });
      }
      row(id==='warren'?n:n+1,id==='warren'?w-w/n:w,x=>box(teal,x,H+.035,0,d,d*.73,L+.29));
      return;
    }
    if(any('single-brace','cross-brace','inverted-v','v-brace','two-story-x')){
      const {width:w,height:h,bays:n,joist:d}=p,W=w*n,b=.28,Z=1.89;
      box(lime,0,b/2,0,W+1.34,b,2*Z+1.49);
      const far=id==='two-story-x';
      for(const s of sides){
        const z=Z*s;
        row(n+1,W,(x,i)=>{
          post(iron,x,z,b,b+h*2+.17,.257);
          if(s===1)for(let f=1;f<=2;f++)box(slate,x,b+f*h,0,.182,.24,Z*2);
          box(crete,x,b+.127,z,.44,.255,.5);
          if(i===n) return;
          for(let f=0;f<2;f++){
            const l=b+h*f,u=l+h;
            const pair=any('inverted-v','v-brace','two-story-x'),inverted=id==='inverted-v'||far&&!f;
            if(pair){
              for(const X of [x,x+w])line(clay,X,inverted?l:u,z,x+w/2,inverted?u:l,z,d);
              box(gold,x+w/2,inverted?u:l,z,d*2.15,d*1.8,d*1.69);
            }else{
              line(clay,x,l,z,x+w,u,z+d*.52,d);
              if(id==='cross-brace')line(cedar,x,u,z-d*.56,x+w,l,z-d*.56,d);
            }
          }
        });
        for(let f=0;f<3;f++)box(slate,0,b+h*f,z,W+.36,.28,.237);
      }
      return;
    }
    if(any('flat-plate','drop-panel','one-way-ribs','waffle-slab','beam-slab')){
      const {count:n,height:h,length:w,reveal}=p,d=6.28,D=d/2;
      const ribs=any('one-way-ribs','waffle-slab'),grid=id==='waffle-slab';
      box(lime,0,.121,0,w+1.9,.242,d+1.9);
      row(n+1,w,x=>{
        for(const s of sides){
          post(crete,x,s*D,.24,h,.362);
          if(id==='drop-panel'||grid)box(blue,x,h-.213,s*D,1.31,.426,1.26);
        }
        if(any('beam-slab','one-way-ribs'))box(teal,x,h-.298,0,.272,.596,d+.44);
      });
      if(any('beam-slab','one-way-ribs'))for(const s of sides)box(teal,0,h-.299,s*D,w+.4,.598,.272);
      if(ribs)row(11,d,z=>box(cedar,0,h-.22,z,w+.64,.44,.144));
      if(grid)row(n*4+1,w,x=>box(clay,x,h-.227,0,.15,.446,d+.69));
      const cutZ=reveal?0:D+.45;
      box(plaster,0,h+.127,(cutZ-D-.45)/2,w+.9,.254,D+.45+cutZ);
      if(reveal)box(earth,0,h+.127,0,w+.9,.254,.03);
      return;
    }

    if(any('sawtooth','roof-monitor','strip-skylight')){
      const {count:n,height:h,width:w,depth:d}=p,W=w/2,D=d/2,H=3.51;
      const pitch=w/n,g=pitch*.42;
      box(crete,0,.135,0,w+.79,.27,d+.77);
      for(const s of sides){
        // The near end stays open so the roof section reads against the sky.
        post(stone,s*W,0,.27,H,.23,d);
        box(slate,0,H,s*D,w+.32,.195,.214);
      }
      post(lime,0,-D,.27,H,w+.06,.243);
      row(n+1,w,(x,i)=>{
        post(slate,x,D,.27,H,.16);
        box(slate,x,H,0,.135,.182,d+.183);
        if(i===n)return;
        if(id==='sawtooth'){
          const A=x+pitch-.075,B=x;
          quad(teal,V(A,H+h,-D),V(A,H+h,D),V(B,H,D),V(B,H,-D));
          for(const s of sides)line(slate,A,H+h,s*D,B,H,s*D,.146);
          box(glass,A,H+h/2,0,.073,h,d);
          row(6,d,z=>post(iron,A,z,H,H+h,.115));
          box(slate,A,H+h,0,.167,.121,d+.16);
        }else{
          const x0=x+pitch/2;
          const lid=id==='roof-monitor';
          for(const s of sides){
            box(teal,x0+s*(pitch+g)/4,H+.062,0,(pitch-g)/2,.112,d);
            const c=x0+s*g/2;
            if(lid){
              box(glass,c,H+h/2,0,.07,h,d);
              row(6,d,z=>post(iron,c,z,H,H+h,.108));
            }else{
              box(slate,c,H+.5*h,0,.11,h,d);
            }
          }
          if(!lid){
            box(glass,x0,H+h,0,g,.072,d);
            row(6,d,z=>box(iron,x0,H+h+.044,z,g+.113,.056,.095));
          }else box(slate,x0,H+h,0,g+.32,.155,d+.25);
        }
      });
      return;
    }
    if(any('hypar','folded-plate','barrel-shell')){
      const {width:w,depth:d,rise:r,grid:n}=p,X=w/2,Z=d/2;
      const q=any('hypar'),H=q?4.65:3.37;
      box(lime,0,.115,0,w+.69,.23,d+.69);
      const h=(x,z)=>H+r*(q?x*z:id==='folded-plate'?1-abs(((x+1)*n/2%1)*2-1):sqrt(max(0,1-x*x)));
      const pt=(u,v)=>V(X*u,h(u,v),Z*v);
      const stations=q?n:id==='folded-plate'?n*2:32;
      surface((i,j)=>q&&((i+j)%2)?color(copper,.861):copper,stations,q?n:1,(u,v)=>pt(2*u-1,2*v-1));
      for(const s of sides){
        for(const t of sides)post(slate,s*X,t*Z,.23,h(s,t),.222);
        line(iron,s*X,h(s,-1),-Z,s*X,h(s,1),Z,.15);
        path(iron,stations,t=>pt(2*t-1,s),.152);
      }
      if(q){
        at(n+1,-1,1,u=>{
          beam(plaster,pt(u,-1),pt(u,1),.065);
          beam(plaster,pt(-1,u),pt(1,u),.065);
        });
      }else if(id==='folded-plate'){
        at(stations+1,-1,1,(u,i)=>beam(i%2?plaster:slate,pt(u,-1),pt(u,1),.083));
      }else at(n+1,-1,1,v=>path(plaster,32,u=>pt(2*u-1,v),.094));
      return;
    }
    if(any('space-frame','lattice-vault')){
      const {width:w,count:n,depth:d,rise:r}=p,X=w/2,Z=d/2,m=n-1,H=3.78;
      box(lime,0,.115,0,w+1,.23,d+1);
      const cap=(u,v,t)=>V(X*(2*u-1),H+(id==='space-frame'?(t?0:r):r*sqrt(max(0,1-(2*u-1)**2))),Z*(2*v-1));
      const node=primitive('joint',()=>new THREE.IcosahedronGeometry(1,0));
      for(const s of sides)for(const t of sides)post(slate,s*X,t*Z,.24,H+(id==='space-frame'?r:0),.241);
      for(const k of (id==='space-frame'?[0,1]:[0])){
        const tone=k?slate:teal;
        for(let i=0;i<=n-k;i++)for(let j=0;j<=m-k;j++){
          const get=(di,dj)=>cap((i+di+.5*k)/n,(j+dj+.5*k)/m,k),a=get(0,0);
          if(i<n-k)beam(tone,a,get(1,0),.094);
          if(j<m-k)beam(tone,a,get(0,1),.094);
          if(k)for(const dx of [0,1])for(const dz of [0,1])beam(cedar,a,cap((i+dx)/n,(j+dz)/m,0),.077);
          else if(id==='lattice-vault'&&i<n&&j<m){
            if((i+j)%2)beam(wood,a,get(1,1),.074);
            else beam(wood,get(1,0),get(0,1),.074);
          }
          stamp(node,gold,a.x,a.y,a.z,.118,.118,.118);
        }
      }
      return;
    }
    if(id==='geodesic-dome'){
      const {radius:r,count:n,skin,joist:d}=p;
      drum(lime,0,.139,0,r+.39,.278,1,64);
      const P=(i,j,s,t)=>V(s*i,n-i-j,t*j).normalize().multiplyScalar(r).add(V(0,.29,0));
      const edges=new Set(),key=a=>a.toArray().map(x=>Math.round(x*1e4)).join('/');
      function facet(a,b,c){
        if(skin)tri(copper,a,b,c);
        for(const [u,v] of [[a,b],[b,c],[c,a]]){
          const k=[key(u),key(v)].sort().join(':');if(edges.has(k))continue;
          edges.add(k);beam(slate,u,v,d);
        }
      }
      // Subdivide each upper octahedron face and send its nodes out to a sphere.
      for(const s of sides)for(const t of sides)
        for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
          const a=P(i,j,s,t),b=P(i+1,j,s,t),c=P(i,j+1,s,t);
          facet(a,b,c);
          if(i+j+1<n)facet(b,c,P(i+1,j+1,s,t));
        }
      return;
    }

    if(any('curtain-wall','window-wall','spandrel-glass','double-skin')){
      const {count:n,height:h,floors:m,peel}=p,W=9.6,D=4.25,X=W/2,Z=D/2,b=.265,w=W/n;
      const windowWall=id==='window-wall',dual=id==='double-skin',band=id==='spandrel-glass';
      const face=windowWall?Z-.176:Z+.237;
      // Blue faces stand for glass. The open end reveals the relation to the floor edge.
      for(let j=0;j<=m;j++){
        const Y=b+j*h;
        box(crete,0,Y,0,W,.28,D);
        box(earth,0,Y,Z-.012,W+.01,.28,.05);
        if(j===m)break;
        for(const s of [-1,0,1])for(const t of sides)post(slate,(X-.34)*s,t*(Z-.53),Y,Y+h,.224);
        for(let i=0;i<n-peel;i++){
          const x=-X+(i+.5)*w,H=windowWall?h-.28:h;
          box(glass,x,Y+h/2,face,w-.08,H-.08,.071);
          const height=band?.824:.367;
          if(!windowWall)box(band?teal:blue,x,Y+.5*height,face+.047,w-.065,height,.061);
          box(iron,x,Y+(windowWall?.179:.053),face,w,.111,.169);
          box(iron,x,Y+h-(windowWall?.178:.053),face,w,.111,.169);
          if(band)box(iron,x,Y+height,face,w,.108,.179);
          if(dual){
            // Omit an additional outer panel so the cavity is readable from the corner.
            const outer=face+.828;
            if(i<n-peel-1){
              box(0xc6e8df,x,Y+h/2,outer,w-.078,h-.1,.052);
              box(teal,x,Y+.064,outer,w,.114,.117);
              for(const s of sides)box(teal,x+s*w/2,Y+h/2,outer,.079,h,.117);
            }
            box(cedar,x,Y+.115,face+.434,w,.115,.83);
            row(5,h-.884,y=>box(wood,x,Y+h/2+y,face+.424,w-.126,.056,.38));
          }
        }
        at(n-peel+1,-X,X-peel*w,x=>{
          const edge=windowWall?.14:0;
          post(iron,x,face,Y+edge,Y+h-edge,.118,.218);
        });
      }
      return;
    }
    if(any('stud-insulation','continuous-insulation','rainscreen','brick-veneer')){
      const {count:n,gap:k,spread:e,height:H}=p,W=9.3,x0=-W/2,h=H-.242,w=W/n;
      const filled=id==='stud-insulation',cavity=any('rainscreen','brick-veneer');
      // Offset the layers as though sliding sample boards along a workbench.
      const z=-(1.14+e*1.57),t=filled?k:.56;
      box(crete,0,.115,0,W+1.31,.23,7.61);
      box(white,0,.24+h/2,z-.082,W,h,.164);
      at(n+1,x0+.073,-x0-.073,(x,i)=>{
        post(wood,x,z+t/2,.24,H,.15,t);
        if(filled&&i<n)post(gold,x0+(i+.5)*w,z+t/2,.28,H-.079,w-.173,t*.945);
      });
      if(!filled){
        const d=cavity?.45:k;
        const reveal=cavity?0:1.55;
        box(0xe4b67f,-reveal/2,.24+h/2,z+t+.028,W-reveal,h,.057);
        box(teal,-reveal/2,.24+h/2,z+t+.098,W-reveal,h,.089);
        const outer=z+t+.148+e;
        // The insulation layer covers the studs. Cut back its last edge for comparison.
        box(gold,-.522-reveal/2,.24+h/2,outer+d/2,W-1.044-reveal,h,d);
        if(!cavity)return;
        const face=outer+d+k+e;
        if(id==='rainscreen'){
          at(n,-W/2+.18,W/2-1.19,x=>post(slate,x,outer+d+k/2,.3,H-.05,.154,k));
          row(4,W-3.801,x=>at(4,.25+h/8,H-h/8,y=>box(copper,x-1.023,y,face+.079,(W-2.046)/4-.056,h/4-.066,.155)));
        }else{
          const L=W-2.046,H0=h/16;
          for(let j=0;j<16;j++)for(let i=0;i<=10;i++){
            const l=max(0,(i-(j%2)*.5)*L/10),r=min(L,(i+1-(j%2)*.5)*L/10);
            if(r-l>.02)box((i+j)%3?clay:earth,x0+(l+r)/2,.24+(j+.5)*H0,face+.154,r-l-.028,H0-.023,.308);
          }
          at(4,x0+.55,x0+L-.5,x=>at(3,.24+h*.25,.24+h*.75,y=>box(slate,x,y,outer+d+k/2,.067,.041,k)));
        }
        box(teal,-1.023,.266,outer+d+(k+e)/2,W-2.046,.073,k+e+.52);
      }else{
        box(teal,-W*.21,.24+h/2,z+t+.062+e*1.8,W*.58,h,.12);
      }
      return;
    }
    if(any('board-batten','shiplap','bevel-joint','shake')){
      const {count:n,lap:l,spread:e,t}=p,W=8.36,H=5.81,D=W/n,R=H/n,z0=-1.05;
      box(crete,0,.129,0,W+1.35,.258,4.59);
      row(6,W-.3,x=>post(wood,x,z0,.256,H+.32,.199,.356));
      box(slate,0,.264+H/2,z0+.226,W,H,.102);
      const z=z0+.304+e;
      if(id==='board-batten'){
        row(n,W-D,(x,i)=>{
          box(i%2?oak:cedar,x,.264+H/2,z+t/2,D-.042,H,t);
          if(i<n-1)box(earth,x+D/2,.264+H/2,z+t*1.5,.112+l*D,H,t);
        });
      }else for(let i=0;i<n;i++){
        const y=.264+i*R,c=i%2?cedar:oak;
        if(id==='shiplap'){
          const o=l*R;
          box(c,0,y+(R-o)/2,z+.25*t,W,R-.026,.5*t);
          box(c,0,y+(R+o)/2,z+.75*t,W,R-.026,.5*t);
        }else{
          const m=id==='shake'?10:1;
          for(let j=0;j<=m;j++){
            const dx=W/m,shift=m===1?0:(i%2)*.5;
            const x1=max(-W/2,-W/2+(j-shift)*dx)+.017,x2=min(W/2,-W/2+(j+1-shift)*dx)-.017;
            if(x2<=x1)continue;
            const tone=m===1?c:color(c,.738+(j*19+i*7)%11*.032),Y=y+R*(1+l),q=t*(1+l);
            const left=V(x1,y,z+q),right=V(x2,y,z+q),L=V(x1,Y,z),U=V(x2,Y,z);
            quad(tone,left,right,U,L);
            for(const x of [x1,x2])tri(tone,V(x,y,z),V(x,y,z+q),V(x,Y,z));
            quad(wood,V(x1,y,z),V(x2,y,z),right,left);
            quad(wood,V(x2,y,z),V(x1,y,z),L,U);
          }
        }
      }
      return;
    }
    if(any('canted-bay','bow-window','oriel','box-bay')){
      const {width:w,project:P,gap:l,panes:n}=p,X=w/2;
      const oriel=id==='oriel',a=id==='box-bay'?1:.58,b=.32,h=3.128,Y=oriel?b+h:b;
      box(lime,0,b/2,-.25,10.48,b,6.1);
      post(stone,0,-1.58,b,b+2*h,9.6,3.16);
      box(plaster,0,b+2*h,-1.58,9.96,.237,3.48);
      for(const s of sides)for(const y of [b,b+h])pane(3.66*s,y+h*.54,.049,1.31,1.98,wood,glass,2,3);
      if(oriel)for(const s of sides){
        pane(X*s*.445,b+h*.46,.055,X*.64,2,wood,glass,2,2);
        line(wood,X*.62*s,Y-.826,.085,X*.62*s,Y,P*.84,.176);
      }
      const points=[];
      if(id==='bow-window')at(9,-1,1,u=>points.push([X*sin(u*pi/2),P*cos(u*pi/2)]));
      else points.push([-X,0],[-a*X,P],[a*X,P],[X,0]);
      const yt=b+h*2;
      for(let i=0;i<points.length-1;i++){
        const [u,v]=points[i],[x,z]=points[i+1],A=Math.hypot(x-u,z-v);
        frame((u+x)/2,(v+z)/2,-Math.atan2(z-v,x-u));
        post(plaster,0,0,Y,yt,A+.023,.151);
        for(let j=oriel?1:0;j<2;j++){
          const base=b+j*h;
          pane(0,base+h*.526,.124,A-.096,l,teal,glass,n,2);
          box(wood,0,base+.035,.085,A+.06,.199,.238);
          box(wood,0,base+h*.526-l/2,.135,A+.053,.084,.257);
        }
        box(teal,0,yt,0,A+.07,.225,.309);
        frame();
        for(const y of [Y,yt+.095])tri(y===Y?wood:teal,V(0,y,-.02),V(u,y,v),V(x,y,z));
      }
      return;
    }

    // Courtyards use a common site but very different circulation patterns.
    if(any('round-tulou','square-tulou')){
      const {floors:m,count:n,depth:d,cut}=p,R=4.83,inner=R-d,h=1.38,b=.23,H=b+m*h,N=4*n;
      const round=id==='round-tulou';
      const Q=(v,r,y)=>{
        const side=Math.floor(v/n)%4,u=v/n-Math.floor(v/n),A=side*pi/2;
        if(round)return V(r*sin(tau*(v-(n*.5))/N),y,r*cos(tau*(v-n*.5)/N));
        const x=2*u-1;
        return V(r*(sin(A)+x*cos(A)),y,r*(cos(A)-x*sin(A)));
      };
      box(0xe6d6a5,0,.1,0,10.6,.2,10.6);
      if(round)drum(0xcab896,0,.214,0,inner,.029,1,48);
      else box(0xcab896,0,.214,0,inner*2,.03,inner*2);
      for(let j=0;j<N;j++){
        const cell=j%n,gate=j<n&&cell===(n-1)/2;
        const A=Q(j,R,0),B=Q(j+1,R,0),C=Q(j,inner,0),D=Q(j+1,inner,0);
        if(cut&&(A.z+B.z)>1e-6)continue;
        const spread=(r,y)=>[Q(j,r,y),Q(j+1,r,y)];
        const band=(c,r1,r2,y1,y2)=>quad(c,...spread(r1,y1),...spread(r2,y2).reverse());
        const face=(c,r,y1,y2)=>band(c,r,r,y1,y2);
        for(const v of [j,j+1]){
          if(cut&&abs(A.z+B.z)<1e-5&&Q(v,R,0).z>0)quad(clay,Q(v,R,b),Q(v,R,H),Q(v,inner,H),Q(v,inner,b));
        }
        const start=b+(gate?h:0);
        face((j%3===0?0xc48749:0xd5944e),R,start,H);
        face(0xeac288,inner,start,H);
        band(wood,inner,R,start,start);
        band(slate,inner-.43,R+.291,H,H);
        band(slate,inner-.43,R-d*.41,H,H+.57);
        band(slate,R-d*.41,R+.291,H+.57,H);
        beam(wood,...spread(inner-.43,H),.087);
        beam(lime,...spread(R-d*.41,H+.57),.086);
        if(gate){
          for(const v of [j,j+1])quad(wood,Q(v,inner,b),Q(v,R,b),Q(v,R,b+h),Q(v,inner,b+h));
          beam(clay,...spread(R,b+h),.167);
          for(const P of [A,B])post(clay,P.x,P.z,b,b+h,.148);
        }
        const yaw=-Math.atan2(B.z-A.z,B.x-A.x);
        frame((A.x+B.x)/2,(A.z+B.z)/2,yaw);
        for(let i=1;i<m;i++)pane(0,b+h*(i+.58),.052,min(.6,A.distanceTo(B)*.43),.449,wood,iron);
        frame((C.x+D.x)/2,(C.z+D.z)/2,yaw+pi);
        for(let i=gate?1:0;i<m;i++){
          const w=C.distanceTo(D);
          pane(0,b+h*i+.535,.052,min(w*.48,.583),1.056,cedar,wood);
        }
        frame();
        for(let i=1;i<m;i++){
          const y=b+h*i;
          band(wood,inner,inner-.409,y,y);
          beam(clay,...spread(inner-.387,y+.347),.077);
          beam(wood,...spread(inner-.387,y),.116);
        }
        const P=Q(j,inner-.387,b);
        post(wood,P.x,P.z,b,H,.108);
      }
      return;
    }
    function courtHouse(x,z,a,w,d,h,n,roof=true){
      frame(x,z,a);
      post(0xebd2a7,0,0,.226,h,w,d);
      box(lime,0,.34,0,w+.142,.272,d+.142);
      row(n,w-w/n,u=>{
        pane(u,h*.523,d/2+.055,w/n*.72,h*.695,clay,wood,2,2);
        for(const s of sides)post(clay,u+s*w/(2*n),d/2+.22,.31,h,.107);
      });
      box(clay,0,h-.172,d/2+.172,w+.34,.174,.144);
      if(roof)hip(0,0,h,w+.6,d+.768,min(.934,d*.361),slate);
      frame();
    }
    if(id==='siheyuan'){
      const {count:n,gap:k,rise:h,reveal}=p;
      box(0xddd2b1,0,.116,0,11.73,.232,10.41);
      courtHouse(0,-3.56,0,8.35,2.1,h,n,!reveal);
      for(const s of sides){
        courtHouse(s*k,0,-s*pi/2,4.35,1.71,2.01,3,!reveal);
        post(0xb4ac95,5.69*s,0,.2,1.74,.19,9.81);
      }
      courtHouse(-.98,3.8,pi,7.2,1.724,1.98,4,!reveal);
      for(const s of sides)post(0xb4ac95,0,s*4.82,.2,1.528,11.5,.18);
      // One off-axis gate on the near side.
      post(earth,4.01,4.82,.23,1.67,1.228,.24);
      pane(4.01,.92,4.99,1.07,1.38,clay,wood,2);
      hip(4.01,4.82,1.692,1.96,1.021,.535,slate);
      for(const s of sides){
        box(0xb9a68b,s*.51,.247,0,.976,.028,5.76);
        tree(s*1.72,.21,1.859);
      }
      return;
    }
    if(id==='machiya'){
      const {width:w,depth:d,count:n,reveal}=p;
      const A=4.65,L=(2*A-d)/2;
      box(lime,0,.135,0,w+.51,.27,2*A+.51);
      for(const s of sides){
        const z=s*(L+d)/2;
        post(plaster,0,z,.27,3.929,w,L);
        for(const t of sides)post(wood,t*(w/2-.121),z,.28,3.94,.18,L+.08);
        for(const y of [2.4,3.87])box(wood,0,y,z,w+.128,.145,L+.13);
        pane(0,1.324,s*d/2,.67*w,1.84,wood,teal,4);
        if(!reveal){
          frame(0,z,pi/2);
          gable(0,0,3.927,L+.58,w+.298,.847,slate);
          frame();
        }
      }
      post(wood,0,A+.056,.273,2.31,w,.132);
      row(n,w-.298,x=>post(cedar,x,A+.173,.34,2.206,.074,.114));
      pane(-w*.27,1.289,A+.221,w*.28,1.92,wood,iron,4,2);
      pane(0,3.116,A+.072,w-.566,.923,wood,0xad8753,9);
      box(slate,0,2.412,A+.301,w+.269,.129,.791);
      box(grove,0,.27,0,w-.342,.078,d);
      tree(.32,0,2.36);
      box(wood,-w/2+.362,.356,0,.726,.168,d);
      for(const s of sides)post(0xbfaa8d,s*w/2,0,.235,1.757,.119,d);
      return;
    }
    if(id==='gassho'){
      const {width:w,rise:r,depth:d,cut}=p,X=w/2,H=2.21,Z=d/2;
      box(lime,0,.11,0,w+.742,.22,d+.68);
      post(0x98603f,0,0,.22,H,w,d);
      for(const s of sides){
        const dx=s*(X+.497);
        quad(0xb68b53,V(dx,H,-Z-.405),V(dx,H,Z+.4),V(0,H+r,Z+.4),V(0,H+r,-Z-.405));
        row(43,d+.765,(z,i)=>line(i%2?0xa47647:0xcfaa72,dx,H,z,0,H+r,z,.121,.133));
        line(wood,dx,H,-Z-.43,dx,H,Z+.43,.248);
        frame(s*X,0,s*pi/2);
        row(5,d-.962,x=>pane(x,H*.523,.052,.864,1.254,wood,lime,3,2));
        frame();
        if(s<0||!cut){
          tri(wood,V(-X-.426,H,s*Z),V(X+.426,H,s*Z),V(0,H+r,s*Z));
          frame(0,s*Z,s<0?pi:0);
          row(3,w-.988,x=>pane(x,1.179,.083,w/3*.797,1.494,wood,stone,3,3));
          for(let j=1;j<=2;j++)row(j===1?3:2,(X+.416)*(j===1?.96:.61),x=>pane(x,H+r*(j-.483)/2.8,.062,.61,.725,oak,iron,2));
          frame();
        }
        for(const t of sides)line(0x805827,dx,H,t*(Z+.402),0,H+r,t*(Z+.402),.272);
      }
      box(cedar,0,H+r,0,.31,.271,d+.89);
      for(let j=0;j<3;j++){
        const y=H+j*r/3,Xj=(X+.47)*(1-j/3);
        box(cedar,0,y,0,2*Xj,.143,d);
        box(wood,0,y,Z,2*Xj,.182,.169);
      }
      row(5,d,z=>{for(const t of sides)line(wood,t*(X+.285),H,z,0,H+r-.196,z,.121)});
      if(cut)row(3,w-.988,x=>pane(x,1.179,Z+.083,w/3*.797,1.494,wood,stone,3,3));
      return;
    }
    if(id==='dougong'){
      const {count:n,tiers:m,depth:d,reveal}=p,h=3.51,H=h+.59*m,reach=d*m;
      box(lime,0,.184,0,10.74,.368,6.531);
      for(const s of sides){
        row(n,8,(x,i)=>{
          const z=s*1.42;
          drum(stone,x,.493,z,.347,.25,1.09);
          drum(clay,x,(.614+h)/2,z,.24,h-.614,.888,16);
          for(let j=0;j<m;j++){
            const Y=h+j*.59,Z=z+s*j*d,left=max(.484,.428*(j+1));
            box(cedar,x,Y+.137,Z,.394,.274,.388);
            box(teal,x,Y+.385,Z+s*d/2,.219,.228,2*d+.389);
            box(wood,x,Y+.48,Z+s*d,left*2,.194,.251);
            for(const q of sides)box(gold,x+q*(left-.149),Y+.477,Z+s*d,.13,.247,.296);
          }
          box(wood,x,h-.074,0,.295,.324,3.391);
        });
        box(clay,0,H+.071,s*(1.42+reach),9.301,.21,.391);
      }
      if(!reveal)hip(0,0,H+.244,10.62,3.62+reach*2,1.228,slate);
      return;
    }
    if(id==='tongkonan'){
      const {rise:r,depth:d,stilts:h,wing:w}=p,Y=h+1.876,X=2.14,Z=d/2;
      box(lime,0,.128,0,5.6,.256,d+1.73);
      row(4,3.211,x=>row(5,d-.32,z=>post(wood,x,z,.252,h,.213)));
      for(const s of sides){
        box(oak,0,h*.52,s*(Z-.25),3.782,.135,.145);
        post(cedar,0,s*(Z+w*.836),.25,Y+r*.695,.263);
      }
      post(earth,0,0,h,Y,3.731,d);
      for(const s of sides){
        frame(0,s*Z,s<0?pi:0);
        post(wood,0,0,Y,Y+r*(Z/(Z+w))**2,3.732,.16);
        const roofY=Y+r*(Z/(Z+w))**2;
        tri(wood,V(-1.866,roofY,0),V(1.866,roofY,0),V(0,roofY+.887,0));
        row(5,3.507,x=>post(wood,x,.099,h,Y,.087));
        row(4,3.24,x=>pane(x,h+.944,.126,.732,1.35,wood,clay,2,3));
        for(const y of [h,h+.202,Y,Y+r*.46])box(gold,0,y,.126,3.782,.094,.146);
        frame();
      }
      const top=(x,z)=>Y+r*z*z+.89*(1-abs(x))-.031;
      for(const s of sides){
        const pt=(u,v)=>V(X*s*u,top(u,2*v-1),(Z+w)*(2*v-1));
        surface(cedar,16,1,(u,v)=>V(s*1.86,Y+v*(.094+r*((2*u-1)*Z/(Z+w))**2),(2*u-1)*Z));
        surface((i,j)=>j%2?wood:0x9d6943,1,28,pt);
        path(wood,28,t=>pt(1,t),.225);
        for(const t of [0,1])beam(clay,pt(1,t),pt(0,t),.213);
      }
      path(cedar,28,t=>V(0,top(0,2*t-1),(Z+w)*(2*t-1)),.298);
      return;
    }

    if(id==='hypostyle'){
      const {count:n,rows:m,height:h,reveal}=p,W=10.4,D=7.6,X=W/2,Z=D/2;
      box(lime,0,.137,0,W+.82,.274,D+.79);
      row(m,D,z=>{
        row(n,W,x=>{
          drum(stone,x,.393,z,.313,.239,1.08);
          drum(plaster,x,(h+.46)/2,z,.17,h-.46,.91,18);
          drum(lime,x,h-.18,z,.194,.245,1.57,16);
          box(earth,x,h,z,.56,.165,.55);
        });
        box(cedar,0,h+.338,z,W+.479,.23,.255);
      });
      row(n,W,x=>box(wood,x,h+.129,0,.165,.19,D+.456));
      if(!reveal)box(0xb66b49,0,h+.548,0,W+.811,.261,D+.76);
      return;
    }
    function vaultHall(x,z,a,r,h,d,w=.162){
      frame(x,z,a);
      // The portal is open toward local +Z, back wall toward local −Z.
      const rise=r*1.08,top=h+rise+.439;
      post(earth,0,-d/2,.27,top,2*r+.64,.205);
      for(const s of sides){
        post(stone,s*(r+.18),0,.28,h,.36,d);
        post(earth,s*(r+.25),d/2,.28,top,.49,.263);
        post(teal,s*(r+.075),d/2+.133,.28,h,.143,.093);
      }
      arch(0,h,0,r,rise,w,d,plaster,28);
      arch(0,h,d/2+.096,r,rise,.19,.228,teal,28);
      const q=t=>V(-r*cos(t*pi),h+rise*sin(t*pi),d/2);
      trace(28,q,(a,b)=>quad(earth,a,b,V(b.x,top,d/2),V(a.x,top,d/2)));
      box(copper,0,top,d/2,2*r+1,.184,.314);
      frame();
    }
    if(id==='iwan'){
      const {width:w,depth:d,height:h}=p;
      box(lime,0,.14,0,w+3,.28,d+1.6);
      vaultHall(0,0,0,w/2,h,d,.29);
      return;
    }
    if(id==='four-iwan'){
      const {width:w,depth:d,height:h,cut}=p,R=w/2;
      box(lime,0,.139,0,11.44,.278,11.37);
      for(let j=0;j<4;j++){
        if(cut&&j===0)continue;
        const a=j*pi/2,L=R+d/2;
        vaultHall(L*sin(a),L*cos(a),a+pi,1.04,h+(j===2?.807:0),d);
        frame(R*sin(a),R*cos(a),a+pi);
        for(const s of sides){
          const l=R-1.42,x=s*(R+1.42)/2;
          post(stone,x,-d/2,.27,2.067,l,d);
          box(earth,x,2.114,-d/2,l+.16,.088,d+.112);
          pane(x,1.128,.074,l*.685,1.467,wood,teal,2);
        }
        frame();
      }
      box(teal,0,.301,0,1.352,.068,1.352);
      return;
    }
    if(id==='stupa'){
      const {radius:r,walk:w,finial:m,gates}=p,R=r+w,H=1.077;
      drum(lime,0,.135,0,R+.42,.27,1,64);
      drum(0xb7a987,0,.287,0,R,.04,1,64);
      drum(earth,0,.618,0,r+.265,.701,1,64);
      drum(stone,0,.994,0,r+.426,.137,1,64);
      surface(stone,48,20,(u,v)=>V(r*cos(v*pi/2)*cos(u*tau),H+r*sin(v*pi/2),r*cos(v*pi/2)*sin(u*tau)));
      for(let i=0;i<4;i++){
        const a=i*pi/2;
        for(const y of [.611,.943])ring(earth,0,y,0,R,.109,.115,14,a+.166,a+pi/2-.166);
        at(10,a+.168,a+pi/2-.168,t=>post(earth,R*sin(t),R*cos(t),.27,1.133,.118));
        if(gates){
          frame(R*sin(a),R*cos(a),a);
          for(const s of sides)post(earth,s*.663,0,.25,2.984,.213);
          for(let j=0;j<3;j++)box(stone,0,2.055+j*.427,0,2.183,.212,.242);
          frame();
        }
      }
      const y=H+r-.046;
      for(const s of sides){
        box(earth,s*.575,y+.223,0,.111,.522,1.22);
        box(earth,0,y+.223,s*.575,1.227,.522,.113);
      }
      drum(wood,0,y+.725,0,.056,1.59,1,16);
      for(let j=0;j<m;j++)drum(clay,0,y+.785+j*.321,0,.536-j*.077,.147,.48,18);
      return;
    }
    if(any('vimana','shikhara','gopura')){
      const {levels:n,width:w,rise:r,band:d}=p,h=2.31,G=id==='gopura',N=id==='shikhara';
      const depth=w*(G?.488:1),b=.53;
      box(lime,0,.144,0,w+1.6,.288,depth+1.87);
      box(earth,0,.405,0,w+.983,.231,depth+1.19);
      if(G){
        for(const s of sides){
          post(stone,s*(w+1.284)/4,0,b,h,(w-1.284)/2,depth);
          post(lime,s*(w/2+.961),0,.129,1.802,1.921,.365);
        }
      }else{
        post(stone,0,0,b,h,w,depth);
        pane(0,1.374,depth/2+.066,1.342,1.828,earth,iron,2);
      }
      const factor=u=>N?1-.746*u**2:1-.7*u;
      for(let i=0;i<n;i++){
        const v=i/n,F=factor(v),x=w*F,z=depth*F,Y=h+v*r,l=r/n;
        if(N){
          // Course lines cross the curving face. The silhouette stays smooth between them.
          for(const s of sides){
            surface(0xe4b374,1,5,(u,t)=>V((u-.5)*w*factor(v+t/n),Y+t*l,s*w*.5*factor(v+t/n)));
            surface(0xe4b374,1,5,(u,t)=>V(s*w*.5*factor(v+t/n),Y+t*l,(u-.5)*w*factor(v+t/n)));
          }
          box(earth,0,Y,0,x+d*1.36,.06,z+d*1.36);
          continue;
        }
        box(0xe4b374,0,Y+l/2,0,x,l+.015,z);
        box(earth,0,Y,0,x+d*2,.104,z+d*2);
        for(const s of sides){
          row(5,x*.848,t=>box(stone,t,Y+l*.53,s*(z/2+.066),x*.121,l*.761,.189));
          row(G?3:5,z*.848,t=>box(stone,s*(x/2+.066),Y+l*.53,t,.189,l*.761,z*(G?.187:.121)));
        }
      }
      const y=h+r;
      if(N){
        box(earth,0,y-.012,0,w*factor(1),.048,w*factor(1));
        // Convex ribs join the projecting centers of successive tiers.
        for(const s of sides){
          path(lime,21,u=>V(0,h+r*u,s*(w*factor(u)/2+d)),.324);
          path(lime,21,u=>V(s*(w*factor(u)/2+d),h+r*u,0),.324);
        }
        drum(earth,0,y+.149,0,.91,.39,.812,24);
        loop(16,a=>drum(stone,.801*sin(a),y+.149,.801*cos(a),.145,.427,.72,8));
      }else if(G){
        const q=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),pi/2);
        drum(earth,0,y+.188,0,.366,w*.446,1,16,q);
      }else{
        drum(earth,0,y+.15,0,.911,.3,.959,8);
        drum(stone,0,y+.406,0,.863,.227,.469,8);
      }
      drum(gold,0,y+.576,0,.196,.397,.106,12);
      return;
    }
    if(id==='stepwell'){
      const {levels:n,width:w,steps:k,reveal}=p,D=9.6,d=D/n,h=1.241*n,X=w/2;
      const Z=4.743;
      box(0xc9ae7a,0,.105,0,w+2.486,.21,D+.577);
      // Remove the nearer retaining wall to follow the descent in profile.
      for(const s of sides)if(!reveal||s<0){
        post(lime,s*(X+.57),0,.21,h+.386,1.138,D);
        at(n+1,-D/2,D/2,z=>post(earth,s*(X+.09),z,.21,h+.39,.244));
      }
      for(let i=0;i<n;i++){
        const y=.256+(n-i)*1.241,z=-Z+d*i;
        const tread=d*.69/k;
        for(let j=0;j<k;j++){
          const Y=y-j*1.241/k;
          post(j%2?stone:0xddb984,0,z+(j+.5)*tread,.21,Y,w,tread);
        }
        const deck=y-1.241,c=z+d*.845;
        post(earth,0,c,.21,deck,w,d*.313);
        if(i!==n-1){
          for(let j=0;j<=i;j++){
            const Y=deck+1.241*j;
            for(const s of sides)post(lime,s*(X-.278),c,Y,Y+1.162,.287);
            box(earth,0,Y+1.186,c,w+.158,.119,d*.323);
          }
        }
      }
      box(teal,0,.279,D-Z-d*.138,w-.189,.073,d*.248);
      return;
    }

    // Earthen and masonry precedents. The section controls expose differences
    // between an individual building and a settlement silhouette.
    function taper(c,x,z,b,y,w,d,k){
      for(const s of sides){
        const A=V(x-s*w/2,b,z+d/2),B=V(x+s*w/2,b,z-d/2);
        quad(c,A,V(x-s*w/2,b,z-d/2),V(x-s*w*k/2,y,z-d*k/2),V(x-s*w*k/2,y,z+d*k/2));
        quad(c,V(x-w/2,b,z+s*d/2),V(x+w/2,b,z+s*d/2),V(x+w*k/2,y,z+s*d*k/2),V(x-w*k/2,y,z+s*d*k/2));
      }
      box(c,x,y,z,w*k,.035,d*k);
    }
    if(id==='ksar'){
      const {height:h,count:n,gap:k,cut}=p,W=10.4,D=8.61;
      box(0xe4b581,0,.171,0,W+1.79,.341,D+1.63);
      const H=1.98;
      for(const s of sides){
        post(earth,s*W/2,0,.34,H,.357,D);
        post(earth,s*W/2,0,H,H+.154,.474,D);
      }
      post(earth,0,-D/2,.34,H,W,.338);
      if(!cut){
        for(const s of sides)post(earth,s*(W+1)/4,D/2,.34,H,(W-1)/2,.338);
        box(0xc1894e,0,H-.091,D/2,W,.364,.416);
        arch(0,1.22,D/2+.011,.5,.5,.148,.465,stone);
      }
      corner(W/2,D/2,(x,z)=>{
        if(cut&&z>0)return;
        taper(0xb7663b,x,z,.336,h,1.37,1.42,.84);
        box(earth,x,h,z,1.33,.16,1.37);
        corner(.534,.535,(u,v)=>post(0xc17746,x+u,z+v,h,h+.376,.186));
        for(const s of sides)box(iron,x+s*.235,h-.558,z+.636,.123,.331,.074);
      });
      const step=7.858/n;
      for(const s of sides)row(n,7.858-step,(x,i)=>{
        const h=2.41+.528*((i*3+s+3)%4),z=s*(1.402+k/2);
        post(i%2?0xca8255:0xb76e47,x,z,.344,h,step-.139,2.788);
        box(stone,x,h,z,step-.077,.093,2.84);
        for(let j=0;j<2;j++)pane(x+(j-.5)*step*.46,h-.492,z+1.409,.34,.411,wood,iron);
      });
      return;
    }
    if(id==='shibam'){
      const {height:h,count:n,gap:k,depth:d}=p,w=9.8/n;
      box(0xe7be87,0,.109,0,11.31,.217,9.21);
      for(const s of sides)row(n,9.8-w,(x,i)=>{
        const N=h-((i*2+s+3)%3),Z=s*(d+k)/2;
        const H=.25+N*.994;
        taper((i%2===0)===(s>0)?0xbf8857:0xad7649,x,Z,.222,H,w-.142,d,.877);
        for(let j=0;j<N;j++){
          const y=.802+j*.994,fac=1-.123*(y-.22)/(H-.22);
          const z=Z+d/2*fac+.038;
          if(!j)pane(x,.724,z,.442,.874,wood,iron);
          else row(3,(w-.142)*fac*.661,X=>pane(x+X,y,z,.292,.453,j>N-3?plaster:wood,iron));
          for(const t of sides)box(0x653920,x+t*((w-.142)*fac/2+.011),y,Z,.041,.45,.282);
        }
        box(plaster,x,H,Z,(w-.142)*.913,.217,d*.912);
        for(const t of sides)post(stone,x+t*(w-.142)*.401,Z,H,H+.27,.14,d*.867);
      });
      return;
    }
    if(id==='toron'){
      const {height:h,count:n,project:l,tiers:m}=p;
      box(0xd7b184,0,.169,0,11.8,.338,4.243);
      post(0xc0885c,0,-.24,.337,h,10.3,1.43);
      row(n,9.72,(x,i)=>{
        const central=(i===0||i===n-1||2*i===n-1);
        const H=h+(central?(2*i===n-1?1.86:1.26):.178);
        const w=central?.928:.54;
        taper(central?0xb87a4b:0xc08656,x,.526,.338,H,w+.271,.981,.693);
        drum(0xb17b51,x,H+.255,.526,w*.35,.513,.08,9);
        if(central)drum(plaster,x,H+.544,.526,.092,.127,.724,9);
        at(central?m+2:m,1.13,H-.257,(y,i)=>{
          const gap=central?.158:.104;
          for(const s of sides)box(wood,x+s*gap,y,1.004+l/2,.102,.107,l+.511);
          box(0x59311f,x,y+.095,1.033+l/2,.11,.109,l+.57);
        });
        if(i<n-1){
          const xx=x+9.72/(n-1)*.5;
          pane(xx,h-.491,.519,.243,.626,wood,iron);
          post(earth,xx,.042,h,h+.309,.173,.147);
        }
      });
      return;
    }
    if(id==='badgir'){
      const {height:h,count:n,width:w,cut}=p,X=w/2,H=3.092+h,b=.335,Y=H-1.48;
      const roof=2.992;
      box(lime,0,b/2,0,8.874,b,5.639);
      post(earth,0,-X-.154,b,roof,7.612,.344);
      for(const s of sides){
        post(0xd5a769,s*3.658,.28,b,roof,.291,w+.987);
        box(stone,s*(3.816+X)/2,roof,.25,3.892-X,.241,w+1.166);
        post(0xc8975f,s*X,0,roof,Y,.201,w);
      }
      if(!cut){
        post(stone,0,X,b,roof,7.67,.229);
        post(earth,0,X,roof,Y,w,.21);
        row(3,5.018,x=>pane(x,1.613,X+.139,1.336,2.086,wood,teal,2,2));
      }
      post(stone,0,-X,roof,Y,w,.223);
      box(0xe3b678,0,H,0,w+.387,.219,w+.387);
      for(let j=0;j<4;j++){
        if(cut&&j===0)continue;
        frame(0,0,j*pi/2);
        box(earth,0,Y,X,w+.21,.133,.28);
        row(n+1,w,x=>post(lime,x,X,Y,H,.126,.184));
      }
      frame();
      post(copper,0,0,roof,H,.112,w-.13);
      post(copper,0,0,roof,H,w-.13,.111);
      return;
    }
    if(id==='pueblo-terrace'){
      const {levels:n,width:w,gap:d,bays:m}=p,H=1.71;
      const depth=n*d+1.822,Z=depth/2;
      box(0xd4a374,0,.115,0,w+1.58,.23,depth+.969);
      for(let i=0;i<n;i++){
        const y=.23+i*H,z=Z-d*i;
        const x=(i%2===0?-.854:1.123);
        box(i%2?0xc58553:0xcf9467,0,y+H/2,z-(depth-d*i)/2,w,H,depth-d*i);
        box(0xd9a97b,0,y+H,z-(depth-d*i)/2,w+.072,.093,depth-d*i+.067);
        row(m,w-.632,t=>box(wood,t,y+H-.221,z+.057,.089,.092,.333));
        if(i){
          for(const s of sides)pane(w*.334*s,y+.821,z+.041,.477,.499,wood,iron);
        }
        box(wood,x,y+H+.065,z-.386,.641,.037,.539);
        for(const s of sides)line(wood,x+s*.223,y,z+.594,x+s*.223,y+H+.51,z-.105,.085);
        for(let j=1;j<=6;j++){
          const a=j/7;
          box(cedar,x,y+H*a,z+.594-.699*H*a/(H+.51),.593,.064,.076);
        }
      }
      return;
    }
    if(id==='inka-door'){
      const {width:w,spread:k,height:h,count:n}=p,X=w/2,L=4.79,b=.248;
      box(0x978c75,0,.113,0,10.657,.226,3.351);
      const P=(u,y,v)=>V(u,b+y*h,v);
      for(const s of sides)for(let j=0;j<n;j++){
        const a=j/n,c=(j+1)/n,x=s*X*(1-a*k),z=s*X*(1-c*k),C=color(0x9b9180,1-(j%3)*.116);
        for(const t of sides){
          const D=t*.518;
          quad(C,P(x,a,D),P(s*L,a,D),P(s*L,c,D),P(z,c,D));
          if(t>0)for(let i=1;i<=2;i++){
            const l=s*(w/2+.41+i*(L-w/2-.498)/3+(j%2?.13:-.188));
            line(0x6a5e4d,l,b+a*h,D,l,b+c*h,D,.018);
          }
          line(0x604e3a,x,b+a*h,D,s*L,b+a*h,D,.026);
        }
        quad(C,P(x,a,.518),P(x,a,-.518),P(z,c,-.518),P(z,c,.518));
        quad(C,P(s*L,a,.518),P(s*L,a,-.518),P(s*L,c,-.518),P(s*L,c,.518));
      }
      const top=b+h;
      box(0xb0a38b,0,top+.248,0,2*L,.496,1.051);
      for(const s of sides)box(0x605749,s*(X*(1-k)+.53),top+.248,0,.026,.495,1.072);
      return;
    }
    if(id==='talud-tablero'){
      const {levels:n,step:k,slope:f,width:w}=p;
      const H=1.043;
      box(lime,0,.115,0,w+1.31,.23,w+1.31);
      for(let i=0;i<n;i++){
        const D=w-2*k*i,y=.237+i*H,Z=D-2*k*.64;
        taper(0xcb8359,0,0,y,y+H*f,D,D,Z/D);
        box(0xe0b68a,0,y+H*(1+f)/2,0,Z+.218,H*(1-f),Z+.218);
        for(const s of sides){
          box(clay,0,y+H*(1+f)/2,s*(Z/2+.122),Z-.448,H*(1-f)*.602,.047);
          box(clay,s*(Z/2+.122),y+H*(1+f)/2,0,.047,H*(1-f)*.602,Z-.448);
        }
        box(stone,0,y+H,0,Z+.349,.081,Z+.349);
      }
      return;
    }
    if(id==='roof-comb'){
      const {height:h,depth:d,count:n}=p,W=7.86,z=-d*.19;
      for(let j=0;j<3;j++)box(lime,0,.212+j*.401,0,10.1-.52*j,.413,d+1.9-.513*j);
      post(stone,0,0,1.213,3.669,W,d);
      row(3,4.912,x=>pane(x,2.211,d/2+.052,1.561,2.043,earth,iron));
      box(earth,0,3.69,0,W+.627,.321,d+.657);
      taper(stone,0,0,3.863,4.734,W+.492,d+.551,.73);
      const l=W*.687;
      row(n+1,l,x=>post(0xbf764c,x,z,4.724,4.724+h,.239,.377));
      for(let i=0;i<=2;i++)box(earth,0,4.739+h*i/2,z,l+.361,.172,.434);
      box(lime,0,4.745+h,z,l+.527,.192,.514);
      return;
    }

    if(id==='trullo'){
      const {count:n,height:h,rise:r,steps:m}=p,w=3.294;
      box(lime,0,.151,0,n*w+.675,.302,4.632);
      row(n,w*(n-1),x=>{
        post(white,x,0,.295,h,w-.023,w);
        box(plaster,x,h,0,w,.17,w+.146);
        pane(x,1.207,w/2+.065,.904,1.84,stone,wood);
        for(const s of sides)pane(x+s*.994,1.543,w/2+.072,.508,.81,lime,iron);
        for(let i=0;i<m;i++){
          const a=w*.51*(1-i*.881/m);
          drum(i%2?0x526372:0x687a80,x,h+.078+r*(i+.5)/m,0,a,r/m+.029,1-.282/m,32);
        }
        drum(white,x,h+r+.252,0,.148,.371,.36);
        drum(plaster,x,h+r+.485,0,.136,.178,1.01,12);
      });
      return;
    }
    if(id==='jetty'){
      const {floors:n,project:l,width:w,count:m}=p,h=1.992;
      box(lime,0,.13,0,w+1,.26,7.994);
      const D=4.847;
      for(let j=0;j<n;j++){
        const d=D+j*l,z=(d-D)/2,H=h*j+.266,Z=d-D/2;
        post(plaster,0,z,H,H+h,w,d);
        for(const a of [H+.055,H+h-.088])box(wood,0,a,z,w+.153,.15,d+.154);
        row(m,w-.148,(x,i)=>{
          post(wood,x,Z+.049,H,H+h,.111);
          if(j)box(cedar,x,H,Z-.544,.144,.158,1.481);
          if(i<m-1){
            const u=x+(w-.148)/((m-1)*2);
            if(!j&&i===0)pane(u,H+.944,Z+.102,.784,1.761,wood,teal);
            else pane(u,H+h*.53,Z+.084,(w-.148)/(m-1)*.674,1.135,wood,glass,2,2);
          }
        });
        for(const s of sides)row(4,d-.095,x=>post(wood,s*(w/2+.043),z+x,H,H+h,.128));
      }
      frame(0,(n-1)*l/2,pi/2);
      gable(0,0,n*h+.312,D+(n-1)*l+.539,w+.366,1.33,clay,plaster);
      frame();
      return;
    }
    if(id==='stave'){
      const {count:n,width:w,rise:r,reveal}=p,X=w/2,a=X*.556,H=3.132+r,L=7.7;
      box(lime,0,.144,0,w+.83,.286,L+.714);
      for(const s of sides){
        box(wood,s*a,.471,0,.306,.339,L+.353);
        box(wood,0,.471,s*L/2,w+.225,.339,.329);
        row(n,L,(z,i)=>{
          drum(cedar,s*a,(H+.596)/2,z,.165,H-.596,.943,16);
          if(i<n-1){
            const b=z+L/(n-1);
            line(wood,s*a,H-1.621,z,s*a,H-.223,b,.105);
            line(wood,s*a,H-.223,z,s*a,H-1.621,b,.105);
          }
        });
        if(!reveal){
          post(wood,s*X,0,.34,2.4,.202,L);
          post(earth,s*a,0,3.586,H,.145,L);
          for(let j=0;j<20;j++)post(0x50322a,s*(X+.122),L*(j/20-.48),.43,2.4,.071);
          quad(slate,V(s*(X+.184),2.403,-L/2-.224),V(s*(X+.184),2.403,L/2+.224),
            V(s*a,3.616,L/2+.224),V(s*a,3.616,-L/2-.224));
        }
        box(wood,s*a,H,0,.299,.274,L+.277);
        row(n,L,z=>line(wood,s*a,H,z,0,H+1.489,z,.14));
      }
      if(!reveal)gable(0,0,H+.193,2*a+.591,L+.474,1.539,slate,wood);
      return;
    }
    if(id==='bryggen'){
      const {count:n,depth:d,gap:k,rise:r}=p,w=10.63/n-k;
      box(lime,0,.146,-.414,11.43,.292,d+1.23);
      box(0x388391,0,.106,d/2+.647,11.43,.214,1.261);
      row(n,(w+k)*(n-1),(x,i)=>{
        const h=3.619+(i%3)*.286,C=[0xa73023,0xba7a31,0xcb5540,0xf6d8a1,0x89654f][i%5];
        post(C,x,-.469,.292,h,w,d);
        gable(x,-.469,h,w+.09,d+.113,r,slate,C);
        for(let level=0;level<3;level++){
          const y=.753+level*.984;
          row(3,w*.665,(u,j)=>pane(x+u,y,d/2-.391,w*.21,.641,plaster,level||j!==1?iron:teal,2,2));
        }
        pane(x,h+.37,d/2-.366,.447,.487,plaster,iron,2,2);
        for(const s of sides)post(wood,x+s*w*.475,d/2-.437,.26,h,.087);
      });
      return;
    }
    if(any('crow-step','bell-gable','neck-gable','cornice-front')){
      const {width:w,depth:d,bays:n,floors:m}=p,h=1.632,H=.256+h*m,Z=d/2;
      box(lime,0,.116,0,w+.96,.231,d+.92);
      post(0x964e38,0,0,.231,H,w,d);
      for(let j=0;j<m;j++)row(n,w-w/n,(x,i)=>{
        const W=w/n*.689,Y=.27+j*h;
        if(!i&&!j)pane(x,Y+.717,Z+.061,W,1.451,plaster,teal,1,2);
        else pane(x,Y+.891,Z+.069,W,1.155,plaster,slate,2,3);
      });
      const R=id==='cornice-front'?.571:1.923;
      gable(0,-.345,H,w-.208,d-.763,R,slate,0x8c4c32);
      box(plaster,0,H,Z,w+.292,.157,.314);
      if(id==='cornice-front'){
        row(13,w-.165,x=>box(plaster,x,H-.151,Z+.231,.113,.247,.362));
        box(stone,0,H+.181,Z,w+.472,.217,.811);
      }else{
        const rise=2.374;
        const wall=0x9b5039;
        if(id==='crow-step'){
          for(let i=0;i<5;i++){
            const l=w*(1-.185*i),y=H+i*rise/5;
            box(wall,0,y+rise/10,Z,l,rise/5,.242);
            box(plaster,0,y+rise/5-.037,Z,l+.123,.096,.343);
          }
        }else{
          const B=w*.202;
          const x=t=>w/2-(w/2-B)*(t*t*(3-2*t));
          if(id==='neck-gable'){
            box(wall,0,H+rise*.203,Z,w,rise*.406,.236);
            box(plaster,0,H+rise*.406,Z,w+.134,.083,.32);
            box(wall,0,H+rise*.703,Z,B*2,rise*.594,.236);
            for(const s of sides){
              box(plaster,s*B,H+rise*.703,Z,.116,rise*.594,.3);
              path(stone,18,t=>V(s*(B+(w/2-B)*t),H+rise*(.406+.359*(1-t)*(1-t)),Z+.063),.166);
            }
          }else for(const s of sides){
            trace(24,t=>t,(f,g)=>{
              const a=H+f*rise,b=H+g*rise;
              const u=x(f)*s,v=x(g)*s;
              for(const m of sides)quad(wall,V(0,a,Z+m*.11),V(u,a,Z+m*.11),V(v,b,Z+m*.11),V(0,b,Z+m*.11));
              line(plaster,u,a,Z,v,b,Z,.126,.31);
            });
          }
          box(plaster,0,H+rise,Z,2*B+.41,.187,.432);
          if(id==='neck-gable')gable(0,Z,H+rise+.12,2*B+.429,.374,.387,plaster,wall);
        }
        pane(0,H+.765,Z+.184,1.01,.966,plaster,iron,2,2);
      }
      return;
    }

    // Stair silhouettes use the same end levels. The small teal plate marks the start.
    if(any('straight-stair','quarter-stair','winder-stair','dogleg-stair','well-stair','double-return','bifurcated-stair','two-quarter-stair')){
      const {steps:n,rise:H,width:w,rails}=p,r=H/n,b=.168;
      const plate=(x,y,z,W,d,c=gold)=>box(c,x,y-.083,z,W,.166,d);
      function rail(x,y,z,X,Y,Z){
        if(!rails)return;
        line(teal,x,y+.82,z,X,Y+.82,Z,.079);
        const m=Math.ceil(Math.hypot(X-x,Z-z)/.9);
        at(1+m,0,1,u=>post(slate,x+u*(X-x),z+u*(Z-z),y+(Y-y)*u-.077,y+(Y-y)*u+.82,.057));
      }
      // Each local flight goes from its first riser at z=0 towards -z.
      function flight(x,z,a,y,k,L,W=w,start=false,end=false){
        frame(x,z,a);
        const d=L/k;
        if(start)plate(0,y,.417,W,.834,teal);
        if(end)plate(0,y+r*k,-L-.417,W,.834);
        for(let i=0;i<k;i++){
          const Y=y+i*r;
          box(i%2?stone:plaster,0,Y+r/2-.056,-(i+.5)*d,W,r+.112,d);
          box(earth,0,Y+r-.032,-i*d-.007,W+.006,.057,.063);
        }
        for(const s of sides){
          const X=s*(W/2-.077);
          line(wood,X,y-.058,0,X,y+k*r-.058,-L,.167,.165);
          rail(X,y+r*.5,0,X,y+k*r,-L);
        }
        frame();
      }
      if(id==='straight-stair')flight(-5.4,0,-pi/2,b,n,10.8,w,true,true);
      if(any('quarter-stair','winder-stair')){
        const wind=id==='winder-stair',L=5.28,x=-L/2,z=-(L-w)/2,C=x+w/2;
        const k=wind?n/2-2:n/2,Y=b+k*r;
        flight(x,z+L,0,b,k,L,w,true);
        flight(C,z-w/2,-pi/2,Y+(wind?4*r:0),k,L,w,false,true);
        if(!wind){
          plate(x,Y,z-w/2,w,w);
          rail(x-w/2,Y,z,x-w/2,Y,z-w);
          rail(x-w/2,Y,z-w,C,Y,z-w);
        }else{
          // Four treads fan across a square, meeting at the inside corner.
          const pt=(u,y)=>V(C-w*min(1,Math.tan(pi*(1-u)/2)),y,z-w*min(1,Math.tan(pi*u/2)));
          for(let j=0;j<4;j++){
            const t=j/4,T=t+.25,y=Y+j*r,h=y+r,o=V(C,h,z);
            const a=pt(t,h),d=pt(T,h);
            tri(j%2?gold:oak,a,d,o);
            quad(earth,a,d,pt(T,y-.112),pt(t,y-.112));
            quad(clay,a,o,V(C,y-.112,z),pt(t,y-.112));
            quad(wood,d,o,V(C,y-.112,z),pt(T,y-.112));
            tri(shade,pt(t,y-.112),pt(T,y-.112),V(C,y-.112,z));
            rail(a.x,y,a.z,d.x,h,d.z);
          }
          post(slate,C,z,Y-.132,Y+4*r+(rails?.855:.02),.109);
        }
      }
      if(any('dogleg-stair','well-stair','two-quarter-stair')){
        const mid=id==='two-quarter-stair',gap=id==='dogleg-stair'?0:mid?3.84:1.961;
        const L=5.43,x=(w+gap)/2,z=-(L-w)/2,M=mid?2*Math.round(n/6):0,k=(n-M)/2,Y=b+r*k;
        flight(-x,z+L,0,b,k,L,w,true);
        flight(x,z,pi,Y+M*r,k,L,w,false,true);
        const edge=x+w/2;
        for(const s of sides)rail(s*edge,Y+(s>0?M*r:0),z,s*edge,Y+(s>0?M*r:0),z-w);
        if(mid){
          plate(-x,Y,z-w/2,w,w);
          plate(x,Y+M*r,z-w/2,w,w);
          flight(-gap/2,z-w/2,-pi/2,Y,M,gap);
          rail(-edge,Y,z-w,-gap/2,Y,z-w);
          rail(gap/2,Y+M*r,z-w,edge,Y+M*r,z-w);
        }else{
          plate(0,Y,z-w/2,2*w+gap,w);
          rail(-edge,Y,z-w,edge,Y,z-w);
          if(gap)rail(-gap/2,Y,z,gap/2,Y,z);
        }
      }
      if(any('double-return','bifurcated-stair')){
        const forward=id==='bifurcated-stair',L=5.51,z=-(L-w)/2,k=n/2,Y=b+r*k;
        const x=w*.78,edge=forward?x+w+.54:x;
        flight(0,z+L,0,b,k,L,2*x,true);
        plate(0,Y,z-w/2,2*edge,w);
        rail(-edge,Y,z-w,edge,Y,z-w);
        for(const s of sides){
          if(forward){
            flight(s*(edge-w/2),z,pi,Y,k,L,w,false,true);
            rail(s*edge,Y,z,s*edge,Y,z-w);
            rail(s*x,Y,z,s*(edge-w),Y,z);
          }else flight(s*x,z-w/2,-s*pi/2,Y,k,4.264,w,false,true);
        }
      }
      return;
    }
    if(any('spiral-stair','helical-stair','rotunda-ramp')){
      const {steps:n,rise:H,angle:A,width:w}=p,ramp=id==='rotunda-ramp',solid=id==='spiral-stair';
      const [r,R]=routeRadii(id,w),b=.198;
      const pt=(u,k,y)=>V(k*sin(u*A*pi/180-.41),y,k*cos(u*A*pi/180-.41));
      if(solid)drum(earth,0,(b+H+.856)/2,0,r+.008,b+H+.856,1,32);
      for(let j=0;j<n;j++){
        const Y=b+H*j/n,T=b+H*(j+1)/n,u=j/n,v=(j+1)/n;
        const c=j===0?teal:j===n-1?gold:j%2?plaster:stone;
        trace(5,t=>u+(v-u)*t,(a,d)=>{
          const y=ramp?b+a*H:T,h=ramp?b+d*H:T;
          quad(c,pt(a,r,y),pt(a,R,y),pt(d,R,h),pt(d,r,h));
          quad(shade,pt(a,r,y-.187),pt(a,R,y-.187),pt(d,R,h-.187),pt(d,r,h-.187));
          for(const k of [r,R])quad(wood,pt(a,k,y),pt(d,k,h),pt(d,k,h-.187),pt(a,k,y-.187));
        });
        if(!ramp||j===0)quad(earth,pt(u,r,Y-.187),pt(u,r,ramp?Y:T),pt(u,R,ramp?Y:T),pt(u,R,Y-.187));
        if(!ramp||j===n-1)quad(earth,pt(v,r,T-.187),pt(v,r,T),pt(v,R,T),pt(v,R,T-.187));
      }
      for(const k of solid?[R-.054]:[r+.054,R-.054]){
        path(teal,n*4,u=>pt(u,k,b+.911+u*H),.092);
        at(n+1,0,1,u=>beam(iron,pt(u,k,b+H*u-.011),pt(u,k,b+H*u+.909),.061));
        path(slate,n*4,u=>pt(u,k,b-.101+u*H),.114);
      }
      return;
    }

    // Common plot and street. Colored lawn is a ten-by-eight rectangle.
    if(any('detached-row','semidetached-row','housing-terrace','linear-block','perimeter-block','u-court','open-corner','mews-block',
      'floor-area-ratio','plot-coverage','building-setback','floor-stepback','terraced-front','point-tower','slab-tower')){
      const A=0x9dab67,b=.143;
      box(0x697176,0,.012,0,14.431,.022,11.02);
      box(0xe4daca,0,.084,0,11.46,.103,8.94);
      box(A,0,b-.006,0,10,.013,8);
      for(const s of sides){
        row(9,11.862,x=>box(white,x,.028,5.04*s,.628,.006,.051));
        row(6,7.36,z=>box(white,6.51*s,.028,z,.053,.006,.693));
      }
      function mass(x,z,w,d,y,n,h,c,entries=false,faces=[0,1,2,3],trim=plaster,bays=0){
        const H=y+n*h;
        box(c,x,(y+H)/2,z,w,H-y,d);
        box(slate,x,H+.011,z,w+.035,.065,d+.035);
        for(let i=1;i<=n;i++)box(trim,x,y+i*h-.045,z,w+.062,.073,d+.062);
        for(const j of faces){
          frame(x,z,j*pi/2);
          const L=j%2?d:w,F=(j%2?w:d)/2;
          const m=!(j%2)&&bays?bays:max(1,Math.round(L/.76)),k=L/m;
          row(m,L-k,(X,index)=>{
            for(let i=0;i<n;i++){
              const door=entries&&!i&&j===0&&index===Math.floor(m/2);
              const W=min(k*.677,.58),l=door?.793:.548;
              panel(door?teal:i%3===1?blue:slate,X,y+h*(i+(door?l/2:.496)),F+.011,W,l*h);
              if(door)box(gold,X,y+h*l,F+.148,k*.86,.062,.334);
            }
          });
          frame();
        }
      }
      if(any('detached-row','semidetached-row','housing-terrace','linear-block')){
        const {count:n,height:m,depth:d,setback:g}=p,l=10/n,w=l-.295,F=4-g,z=F-d/2,H=b+m*.801;
        const terrace=id==='housing-terrace',semi=id==='semidetached-row';
        if(id==='linear-block'){
          mass(0,z,9.96,d,b,m,.801,stone,true,undefined,plaster,n*2);
          box(teal,0,H+.201,z,1.335,.387,d*.57);
          box(lime,.346,b+.018,F+g/2,1.13,.027,g+.038);
        }else{
          row(n,10-l,(X,i)=>{
            const W=terrace?l:semi?l-.188:w,x=X+(semi?(i%2?-1:1)*.094:0);
            box(i%2?plaster:stone,x,(b+H)/2,z,W,H-b,d);
            const door=x-W*.218;
            box(lime,door,b+.021,F+g/2,.33,.041,g+.015);
            post(teal,door,F+.061,b,b+.612,.247,.111);
            for(let j=0;j<m;j++)for(const s of sides){
              if(j||s>0)panel(slate,x+s*W*.217,b+(j+.53)*.801,F+.012,W*.275,.389);
              panel(blue,x+s*W*.217,b+(j+.53)*.801,F-d-.012,W*.275,.389);
            }
            box(0x688454,x+l/2-.038,b+.126,-d/2-g/2,.067,.236,7.733-d-g);
            if(semi&&i%2===0)hip(x+W/2,z,H,2*W+.12,d+.189,.581,clay,max(.215,W*.551));
            if(!semi&&!terrace)gable(x,z,H,W+.137,d+.154,.529,clay);
            post(earth,x+W*.329,z+.246,H-.137,H+.781,.211);
          });
          if(terrace)hip(0,z,H,10.155,d+.151,.692,clay,4.657);
        }
        row(4,8.661,x=>tree(x,-3.436,1.266));
        return;
      }
      if(id==='mews-block'){
        const {count:n,height:m,annex,street:k}=p;
        box(0xcbba9a,0,b+.021,0,10.7,.031,k);
        for(const s of sides){
          frame(0,0,s===1?0:pi);
          const W=10/n,D=1.575,F=3.928,Y=b+.735*m,R=.968;
          row(n,10-W,(x,i)=>{
            post(i%2?stone:plaster,x,F-D/2,b,Y,W,D);
            for(let j=0;j<m;j++)for(const q of sides){
              panel(j===0&&q<0?teal:slate,x+q*.219*W,b+(j+.477)*.735,F+.017,W*.283,j?.373:.536);
            }
            const H=b+annex*.656;
            post(0xc87c50,x,k/2+R/2,b,H,W,R);
            panel(slate,x,b+.255,k/2-.019,W*.626,.504);
            for(let j=1;j<annex;j++)panel(blue,x,b+.656*(j+.5),k/2-.019,W*.49,.332);
            box(0x70834b,x+W/2-.041,b+.132,(k/2+R+F-D)/2,.077,.251,F-D-k/2-R);
          });
          hip(0,F-D/2,Y,10.167,D+.125,.515,slate);
          hip(0,k/2+R/2,b+annex*.656,10.119,R+.12,.295,clay);
          frame();
        }
        return;
      }
      if(any('perimeter-block','u-court','open-corner')){
        const {floors:n,width:w,depth:t,cut}=p,Z=3.84,X=w/2,d=2*Z;
        const gap=id==='open-corner'?.866:0;
        const back=z=>mass(0,z,w-2*(t+gap),t,b,n,.827,stone,true,[0,2]);
        back(-Z+t/2);
        if(!cut&&id!=='u-court')back(Z-t/2);
        for(const s of sides){
          const W=X-t/2;
          mass(s*W,cut?-d/4:0,t,cut?d/2:d,b,n,.827,0xd78f66,false,[0,1,2,3]);
        }
        const lawn=w-2*t;
        box(0x779755,0,b+.019,0,lawn,.036,d-t*2);
        box(0xc59461,0,b+.041,t/2,.485,.033,d-t);
        for(const s of sides){
          tree(s*lawn*.301,-.79,1.54);
          if(!cut)tree(s*lawn*.302,.721,1.331);
        }
        if(id==='u-court'){
          if(!cut){
            // Pair of low garden walls frame a direct opening to the street.
            for(const s of sides)post(stone,s*(lawn+.936)/4,Z-.068,b,b+.36,(lawn-.936)/2,.134);
          }
        }
        return;
      }
      if(any('plot-coverage','floor-area-ratio')){
        const A=plateArea(p),w=sqrt(A*p.aspect),d=A/w;
        // A unit grid on the same plot makes changing coverage legible from Plan.
        row(11,10,x=>box(0xd3cd90,x,b+.014,0,.026,.008,8));
        row(9,8,z=>box(0xd3cd90,0,b+.014,z,10,.008,.026));
        mass(0,0,w,d,b,p.floors,.756,id==='plot-coverage'?0xe09268:0x79a6a6,true);
        return;
      }
      if(any('building-setback','floor-stepback','terraced-front')){
        const {floors:n,depth:d}=p,h=.751,X=4.529;
        box(clay,0,b+.034,4,10.215,.065,.044);
        ledges(p).forEach((k,i)=>{
          const D=d-k;
          mass(0,4-d+D/2,2*X,D,b+i*h,1,h,i<Math.floor(n/2)?stone:0x98bdb1,i===0);
        });
        row(4,8.67,x=>tree(x,-3.347,1.243));
        return;
      }
      if(any('point-tower','slab-tower')){
        const {floors:n,base,area:a,setback:g}=p,h=.521,W=sqrt(a*towerRatio(id)),d=a/W;
        mass(0,0,9.68,7.663,b,base,h,0xc57850,true);
        mass(0,3.83-g-d/2,W,d,b+base*h+.042,n,h,0x77aba7,false,undefined,white);
        box(teal,0,b+(base+n)*h+.218,3.83-g-d/2,W*.5,.312,d*.48);
        return;
      }
    }
    throw Error('Missing building study '+id);
  };
})();
