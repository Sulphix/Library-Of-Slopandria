/* A synthetic, entirely geometric scene. Measurements are local to the model.
 * Keep composition, surface colors and the seeded details fixed across studies.
 */
function buildCoast(T, scene) {
  const tau = 2 * Math.PI, { sin, cos } = Math;
  let seed = 62013;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand() * a.length)];
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const tone = (c,s=1) => new T.Color(c).multiplyScalar(s);
  scene.background = new T.Color(0xffedcd);
  scene.fog = new T.FogExp2(0xfff5dc, .0115);

  // Batch different shapes with the same surface response into one draw call.
  let xyz=[], normals=[], rgb=[];
  const shapes = new Map();
  function shape(key, make) {
    if (!shapes.has(key)) {
      let g = make();
      if (g.index) g = g.toNonIndexed();
      shapes.set(key,g);
    }
    return shapes.get(key);
  }
  const up = v(0,1,0), point=v(), norm=v();
  function stamp(geo,c,x,y,z,w,h,d,rotation) {
    const {position, normal} = geo.attributes;
    const col = tone(c);
    for(let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).set(point.x*w,point.y*h,point.z*d);
      norm.fromBufferAttribute(normal,i).set(norm.x/w,norm.y/h,norm.z/d).normalize();
      if(rotation) {
        point.applyQuaternion(rotation);
        norm.applyQuaternion(rotation);
      }
      xyz.push(x+point.x,y+point.y,z+point.z);
      normals.push(norm.x,norm.y,norm.z);
      rgb.push(col.r,col.g,col.b);
    }
  }
  const rotation=(yaw=0,pitch=0,roll=0)=>new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  function box(c,x,y,z,w,h,d,yaw=0,pitch=0,roll=0) {
    stamp(shape('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rotation(yaw,pitch,roll));
  }
  function stone(c,x,y,z,w,h,d,a=0,detail=0) {
    stamp(shape('rock'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z,w,h,d,rotation(a,a*.25));
  }
  function drum(c,x,y,z,b,t,h,n=24) {
    const ratio = +(t/b).toFixed(4);
    stamp(shape('d'+n+'-'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,b,h,b);
  }
  function pole(c,a,b,r,n=6) {
    const delta=b.clone().sub(a), m=a.clone().lerp(b,.5);
    stamp(shape('rod'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,m.x,m.y,m.z,r,delta.length(),r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function tri(c,a,b,d) {
    const col=tone(c);
    norm.subVectors(b,a).cross(point.subVectors(d,a)).normalize();
    for(const p of [a,b,d]) {
      xyz.push(p.x,p.y,p.z);
      normals.push(norm.x,norm.y,norm.z);
      rgb.push(col.r,col.g,col.b);
    }
  }
  function quad(c,a,b,d,e) {
    tri(c,a,b,d);
    tri(c,a,d,e);
  }
  function finish(name, settings={}, shadows=true) {
    const g=new T.BufferGeometry();
    for(const [k,arr] of [['position',xyz],['normal',normals],['color',rgb]]) {
      g.setAttribute(k,new T.Float32BufferAttribute(arr,3));
    }
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true, roughness:.84,...settings}));
    mesh.name=name;
    if (shadows || name==='Lantern') mesh.userData.voxel=true;
    mesh.castShadow=shadows;
    mesh.receiveShadow=shadows;
    scene.add(mesh);
    xyz=[]; normals=[]; rgb=[];
    return mesh;
  }

  // Horizon, cumulus banks and receding layers of blue crags.
  const dome=new T.SphereGeometry(135,48,64);
  const skyColors=[];
  for(let i=0;i<dome.attributes.position.count;i++) {
    const y=dome.attributes.position.getY(i)/135;
    const c=tone(0xffedcd).lerp(tone(0x82def3),T.MathUtils.smoothstep(y,-.11,.025))
                          .lerp(tone(0x177ac7),T.MathUtils.smoothstep(y,-.015,.19));
    skyColors.push(c.r,c.g,c.b);
  }
  dome.setAttribute('color',new T.Float32BufferAttribute(skyColors,3));
  const sky=new T.Mesh(dome,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,depthWrite:false}));
  sky.renderOrder=-2;
  sky.name='Sky';
  scene.add(sky);
  function cloud(x,y,z,w) {
    for(let i=0;i<15;i++) {
      const t=i/14 * 2-1;
      const r=(.2+.65*rand())*w*(1.15-Math.abs(t)*.77);
      stone(0xfffaf0,x+w*t,y+r*.24,z+rand(),r*.8,r*.53,r*.68,0,2);
    }
    stone(0xfff7ea,x,y,z,w*1.25,w*.078,w*.36,.02,2);
  }
  cloud(-24,7.5,-40,11);
  cloud(22,5.25,-36,9.5);
  cloud(26,11,-45,7.5);
  cloud(3,8.45,-35,2.4);
  cloud(44,8,-20,9);
  cloud(-38,6,-11,11);
  finish('Clouds',{emissive:0xfff3e5,emissiveIntensity:.42},false);
  for(let i=0;i<32;i++) {
    const a=tau*i/32;
    const dist=46+rand()*12;
    const h=(.6+rand()*5.4)*(Math.abs(sin(a))<.24?.41:1);
    stone(0x5b9bb4,sin(a)*dist,-.2,cos(a)*dist,10+rand()*7,h,10,rand(),1);
  }
  for(const [x,z,r,h] of [[-13,-15,6,2.1],[-19,-12,7,3.8],[17,-14,5,1.7],[20,-13,6,4.4],[6,-17,1.9,.85],[7,-16,1,.65],[-4,-27,4,1.25]]) {
    for(let i=0;i<18;i++) {
      const s=rand()*2-1;
      const y=h*(1-s*s)*(.68+.32*rand());
      stone(0x365574,x+s*r,-.23,z+rand()*1.7,r*.35,.46+y,r*.42,rand()*.65);
      stone(0x39787a,x+s*r,y*.67,z+rand(),r*.27,.2+y*.36,r*.3,rand()*.4);
      if(r>2) for(let j=0;j<4;j++) drum(0x265969,x+s*r+rand()-.5,y+.1,z,.2,0,.4+rand()*.75,5);
    }
  }
  finish('Headlands',{emissive:0x4398ac,emissiveIntensity:.31},false);

  // A shallow turquoise shelf fades to ultramarine in the open water.
  const cx=-2.38, rx=4.62, rz=2.92;
  const seaGeo=new T.PlaneGeometry(190,190,152,152);
  seaGeo.rotateX(-Math.PI/2);
  const seaColors=[];
  for(let i=0;i<seaGeo.attributes.position.count;i++) {
    const p=seaGeo.attributes.position;
    const x=p.getX(i),z=p.getZ(i);
    const dist=Math.hypot((x-cx)*.74,z);
    const c=tone(0x5aefd0).lerp(tone(0x099ba8),T.MathUtils.smoothstep(dist,2.3,6.6))
                          .lerp(tone(0x155796),T.MathUtils.smoothstep(-z+rand()*2,-1,13))
                          .lerp(tone(0x86cce2),T.MathUtils.smoothstep(-z,14,46));
    const s=.85+rand()*.23;
    seaColors.push(c.r*s,c.g*s,c.b*s);
  }
  seaGeo.setAttribute('color',new T.Float32BufferAttribute(seaColors,3));
  const sea=new T.Mesh(seaGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.27}));
  sea.name='Water';
  sea.receiveShadow=true;
  scene.add(sea);
  function glint(c,x,z,w,d,y=.023) {
    quad(c,v(x-w,y,z),v(x,y,z+d),v(x+w,y,z),v(x+.31*w,y,z-d));
  }
  const swells=[];
  for(let j=0;j<3;j++) {
    for(let i=0;i<410;i++) {
      const x=rand()*44-22,z=rand()*29-18;
      const w=.08+.46*rand();
      const c=pick([0x8ddce4,0x68bccf,0x26bcc4,0x197eaa,0xe3fffc]);
      glint(c,x,z,w,.012+rand()*.047,.02+j*.002);
      if(rand()<.25) glint(c,x-w*.45,z+.13,w*.45,.022,.022+j*.002);
    }
    swells.push(finish('Ripples '+j,{},false));
  }
  const island=(a,r,y)=>v(cx+cos(a)*rx*r,y,sin(a)*rz*r);
  const top=1.62;
  function rockShore(x,z,size) {
    const h=size*(.35+rand()*.6);
    stone(pick([0x414754,0x596071,0x655e63]),x,.08,z,size,h,size*.79,rand()*3);
    const p=(a,scale)=>v(x+size*scale*cos(a),.04,z+.83*size*scale*sin(a));
    const start=rand()*tau;
    for(let j=0;j<21;j++) {
      const a=start+tau*j/20,b=a+tau/20;
      const k=.95+rand()*.21;
      if(rand()>.15) quad(0xe4fff6,p(a,.68),p(b,.68),p(b,k),p(a,k));
    }
  }
  for(let i=0;i<75;i++) {
    const p=island(rand()*tau,1+rand()**3*.44,0);
    // Keep the water under the sail clear in the opening view.
    p.x=Math.min(2.42,p.x);
    rockShore(p.x,p.z,.14+.72*rand());
  }
  rockShore(-5,5,.88);
  rockShore(-4.2,5.3,.57);
  rockShore(2,3.3,.39);
  finish('Shore');

  // Columnar cliffs capped with a meadow. Every edge ring shares vertices.
  const rings=[];
  for(let i=0;i<52;i++) {
    const a=i/52*tau, k=.94+rand()*.11;
    rings.push([island(a,1.13*k,-.2),island(a,1.08*k,.48+rand()*.4),
      island(a,k,top-.24+rand()*.09),island(a,k,top+rand()*.065),
      island(a,.78,top),island(a,.31,top)]);
    const p=island(a,k,.38);
    const h=.29+rand()*.82;
    stone(pick([0x4c4a56,0x6a6774,0x817371,0x545669]),p.x,p.y,p.z,.35+rand()*.43,h,.42+rand()*.25,rand()*.9);
  }
  rings.forEach((s,i)=>{
    const t=rings[(i+1)%rings.length];
    const c=pick([0x5b535e,0x987368,0x706062,0xa17860]);
    for(const [j,col] of [tone(c,.61),c,0x627633,0x95ac41,0xa0b34b].entries()) {
      quad(tone(col,.89+.18*rand()),s[j],s[j+1],t[j+1],t[j]);
    }
    tri(0xa0b34b,s[5],v(cx,top,0),t[5]);
  });
  finish('Cliffs');

  // Limewash and scarlet daymark, iron gallery, glazed lantern room.
  const cream=0xffefcc, white=0xfff9e8, red=0xd03222, dark=0x172b39, iron=0x293d49;
  const tx=-1.74, tz=-.2;
  const segment=(col,y,b,t,h,n=36)=>drum(col,tx,y+h/2,tz,b,t,h,n);
  segment(iron,1.58,1.08,1.05,.23);
  segment(cream,1.81,1.02,.97,.15);
  segment(white,1.96,.965,.818,1.49);
  segment(red,3.45,.818,.72,1);
  segment(white,4.45,.72,.621,1.02);
  segment(cream,5.43,.67,.85,.16);
  segment(iron,5.59,.94,.94,.105);
  segment(red,5.69,.55,.55,.18);
  const polar=(a,r,y)=>v(tx+sin(a)*r,y,tz+cos(a)*r);
  for(let i=0;i<20;i++) {
    const a=tau*i/20;
    pole(iron,polar(a,.884,5.68),polar(a,.884,6.03),.019);
    for(const y of [5.82,6.03]) pole(iron,polar(a,.884,y),polar(a+tau/20,.884,y),.018);
  }
  for(const [a,y,r] of [[-.35,2.77,.893],[1.14,2.62,.897],[-1.67,2.71,.89],[.28,4.92,.675],[-1.36,4.92,.675],[1.81,4.92,.675],[3.1,4.92,.675]]) {
    function pane(col,dy,dr,w,h,d){
      const p=polar(a,r+dr,y+dy);
      box(col,p.x,p.y,p.z,w,h,d,a,-.097);
    }
    pane(cream,0,0,.298,.524,.096);
    pane(iron,0,.052,.223,.43,.037);
    pane(0x578398,.09,.075,.15,.135,.015);
    pane(iron,-.252,.049,.336,.06,.147);
  }
  segment(0xefa73f,5.87,.481,.481,.689,12);
  for(let i=0;i<12;i++) {
    const a=tau*i/12;
    pole(iron,polar(a,.49,5.84),polar(a,.49,6.58),.031);
    pole(iron,polar(a,.49,6.31),polar(a+tau/12,.49,6.31),.015);
  }
  segment(iron,5.86,.54,.54,.07);
  segment(iron,6.53,.61,.61,.08);
  segment(red,6.61,.64,.27,.25);
  segment(0x9d2820,6.86,.27,.08,.113);
  segment(iron,6.97,.048,.022,.365);
  stone(0xe2a33e,tx,7.09,tz,.084,.084,.084,0,1);
  finish('Lighthouse');
  segment(0xffe6a3,5.93,.484,.484,.58,12);
  finish('Lantern',{emissive:0xff9f35,emissiveIntensity:.75},false);

  // The keeper's cottage, built in its own frame, with individual courses of tile.
  const ang=-.46, hx=-.02, hz=.5;
  function local(x,y,z) { return v(hx+x*cos(ang)+z*sin(ang),top+y,hz+z*cos(ang)-x*sin(ang)); }
  function wall(col,x,y,z,w,h,d,roll=0) {
    const p=local(x,y,z);
    box(col,p.x,p.y,p.z,w,h,d,ang,0,roll);
  }
  wall(iron,0,.09,0,1.65,.23,1.99);
  wall(cream,0,.69,0,1.55,1.12,1.91);
  for(const s of [-1,1]) {
    tri(white,local(-s*.775,1.245,s*.955),local(s*.775,1.245,s*.955),local(0,1.983,s*.955));
    for(let i=0;i<9;i++) {
      const t=(i+.5)/9;
      wall(i%2?0xd34822:0xea5d29,s*t*.95,2.021-t*.886,0,.171,.098,2.25,-s*.75);
    }
    wall(iron,s*.46,1.519,1.127,1.34,.096,.065,-s*.75);
    wall(iron,s*.935,1.11,0,.093,.1,2.29);
    for(const z of [-.47,.47]) {
      wall(iron,s*.79,.645,z,.065,.54,.41);
      wall(0x7eb0bd,s*.83,.645,z,.02,.44,.319);
      wall(cream,s*.848,.645,z,.024,.44,.039);
      wall(cream,s*.848,.665,z,.024,.039,.334);
      wall(0x9c4630,s*.866,.36,z,.16,.081,.56);
      for(const side of [-1,1]) wall(0x22615b,s*.813,.655,z+.293*side,.052,.504,.14);
    }
  }
  wall(0xa32a1d,0,2.039,0,.15,.11,2.33);
  wall(iron,0,.606,.96,.58,1.1,.087);
  wall(0x20766b,0,.609,1.008,.444,.969,.051);
  wall(0x153646,0,.823,1.04,.297,.29,.03);
  wall(cream,0,.823,1.061,.297,.024,.02);
  wall(cream,0,.823,1.061,.024,.29,.02);
  wall(iron,0,1.424,.965,.22,.21,.03);
  wall(0x976056,.419,1.85,-.54,.291,1.07,.364);
  wall(iron,.419,2.363,-.54,.37,.11,.44);
  wall(0x746056,0,.091,1.155,.68,.197,.327);
  wall(0xa28971,0,.042,1.376,.714,.085,.179);
  finish('Cottage');

  // A sandy path curves to a fence at the edge of the grass.
  const sand=0xecc17a, wood=0x8a5b3e;
  for(let i=0;i<43;i++) {
    const t=i/42;
    const x=-.6-3.68*t, z=1.69+.67*sin(Math.PI*t)+.06*t;
    stone(tone(sand,.89+rand()*.16),x,top+.012,z,.378,.037,.27+rand()*.14,0);
    stone(0xffdb94,x+rand()*.35,top+.033,z+rand()*.79-.38,.107,.026,.076,0);
  }
  for(const [a,b,n] of [[-.56,1.95,18],[2.12,3,7],[3.45,5.44,12]]) {
    for(let i=0;i<=n;i++) {
      const u=a+(b-a)*i/n, p=island(u,.913,top+.218);
      box(wood,p.x,p.y,p.z,.083,.536,.091,-u);
      box(cream,p.x,p.y+.244,p.z,.094,.068,.103,-u);
      if(i) for(const dy of [-.018,.133]) {
        pole(0xc89155,island(u,.913,p.y+dy),island(u-(b-a)/n,.913,p.y+dy),.036,5);
      }
    }
  }
  finish('Path and fence');
  function pine(x,z,h) {
    const lean=(rand()-.34)*.1*h;
    pole(wood,v(x,top-.12,z),v(x+lean,top+h*.88,z),.035*h);
    const c=pick([0x125448,0x1e6750,0x1e5748,0x287054]);
    for(let i=0;i<5;i++) {
      const y=.18+.148*i;
      const r=(.212-.028*i)*h;
      const tip=v(x+lean*(y+.27),top+h*Math.min(1,y+.36),z);
      let prev;
      for(let j=0;j<=12;j++) {
        const a=tau*j/12+i*1.77, w=j%2?r*.62:r;
        const next=v(x+lean*y+cos(a)*w,top+h*(y+(j%2?.054:0)),z+sin(a)*w);
        if(prev) {
          tri(tone(c,.72+i*.126+rand()*.45),next,prev,tip);
          tri(tone(c,.53),prev,next,v(x+lean*y,top+h*y,z));
        }
        prev=next;
      }
    }
  }
  for(const args of [[-5.67,-.08,2.38],[-4.74,-.47,3.41],[-3.72,-1.11,2.71],[-5.15,.84,2.17],
     [-5.98,.61,1.4],[-3.53,.23,1.94],[-3.87,.91,1.42],[-6.34,-.53,1.29],
     [-2.92,-2,2.48],[.48,-1.47,2],[1.21,-.51,1.56],[1.59,.05,1.1]]) pine(...args);
  for(let i=0;i<470;i++) {
    const p=island(rand()*tau,.46+.5*rand(),top+.029);
    if(p.z>1.3 && p.z<2.61 && p.x<-.2 && p.x>-4.5) continue;
    if(p.x>-1.2 && p.x<1 && p.z>-1.23 && p.z<1.6) continue;
    const h=.053+rand()**2*.19;
    if(i%4===0) {
      stone(pick([0x547e31,0x62913a,0x567c37,0x919c44]),p.x,top,p.z,h*1.36,h,h*1.32,rand());
    } else {
      for(let j=-1;j<=1;j++) {
        tri(pick([0xaac53f,0x597c2d,0xdbbe43]),v(p.x-.032,top,p.z),v(p.x+.034,top,p.z),v(p.x+h*j*.67,top+h,p.z-.04));
      }
      if(i%3===0) stone(pick([0xffc42b,0xffeee0,0xf98221]),p.x,p.y+h-.027,p.z,.046,.039,.044);
    }
  }
  finish('Pines and meadow',{side:T.DoubleSide});

  // A clinker hull with tapered ends and two sails curved by the wind.
  function hullPoint(i,side,level) {
    const t=i/10;
    const beam=sin(Math.PI*(.089+t*.911))**.81;
    return v((t-.5)*[1.69,2.01,2.12][level],[-.07,.224,.31][level]+.117*t*t,side*beam*[.18,.37,.402][level]);
  }
  for(let i=0;i<10;i++) {
    for(const s of [-1,1]) for(let j=0;j<2;j++) {
      quad(j===0?0x17394a:0xdf4024,hullPoint(i,s,j),hullPoint(i+1,s,j),
        hullPoint(i+1,s,j+1),hullPoint(i,s,j+1));
    }
    quad(0xffcc8c,hullPoint(i,1,2),hullPoint(i,-1,2),hullPoint(i+1,-1,2),hullPoint(i+1,1,2));
    pole(white,hullPoint(i,1,2),hullPoint(i+1,1,2),.019);
  }
  quad(iron,hullPoint(0,1,0),hullPoint(0,1,2),hullPoint(0,-1,2),hullPoint(0,-1,0));
  box(cream,-.28,.404,0,.628,.248,.42);
  box(wood,-.28,.525,0,.69,.038,.5);
  for(const x of [-.47,-.28,-.09]) box(dark,x,.434,.217,.138,.101,.017);
  pole(wood,v(.095,.28,0),v(.095,3.036,0),.023);
  pole(wood,v(-1.04,.586,.04),v(.094,.633,0),.021);
  pole(dark,v(.095,2.82,0),v(1.075,.405,0),.008);
  tri(red,v(.092,3.03,0),v(-.403,2.917,0),v(.092,2.81,0));
  for(const s of [-1,1]) {
    const panel=(i,j)=>{
      const u=i/9,t=j/11;
      return v(.095+s*(.054+(.041+u*(1-t))*(s<0?1.06:.746)),
        .659+(s<0?2.206:1.877)*t-u*.038,.03+(s<0?.29:.21)*(1-t)*sin(u*Math.PI));
    };
    for(let i=0;i<9;i++) for(let j=0;j<11;j++) {
      const col=s<0?(j===3||j===4?red:white):0xffd385;
      quad(col,panel(i,j),panel(i+1,j),panel(i+1,j+1),panel(i,j+1));
    }
  }
  const boat=finish('Sloop',{side:T.DoubleSide},false);
  boat.castShadow=true;
  boat.receiveShadow=true;
  for(let i=0;i<70;i++) {
    const t=rand();
    const c=pick([0xffdb9f,0xcf673f,0xf6f5da,0x52c4bc,0x138b97]);
    glint(c,(rand()-.5)*(1-t)*1.78+t*.61,.21+t*2.7,.06+rand()*.227,.023+rand()*.026,.036);
  }
  for(const s of [-1,1]) for(let i=0;i<15;i++) {
    glint(0xeefffa,rand()*2.2-1.11,s*(.22+rand()*.248),.17,.029,.041);
  }
  const wake=finish('Sloop reflection',{},false);

  // The wings move about their roots. All motion shares a 12 second period.
  const birds=[];
  for(const [x,y,z,k] of [[2.27,5.75,-.81,.49],[3.58,5.28,-1.34,.34],[1.86,5.1,-.38,.29],
     [-5.62,5.42,-.95,.28],[-6.43,5.78,-1.76,.38]]) {
    stone(0xfff9df,0,0,0,.127,.097,.30,0,1);
    stone(white,0,.044,.21,.097,.091,.11);
    stone(0xf7942d,0,.03,.337,.057,.046,.09);
    const body=finish('Gull',{},false);
    body.scale.setScalar(k);
    body.rotation.y=rand()-.97;
    const wings=[];
    for(const s of [-1,1]) {
      const a=v(0,.01,.15),b=v(.464*s,.27,.15),c=v(.55*s,.222,-.095),d=v(0,.02,-.13);
      quad(white,a,b,c,d);
      tri(iron,b,v(1.01*s,.13,-.066),c);
      const wing=finish('Wing',{side:T.DoubleSide},false);
      body.add(wing);
      wings.push(wing);
    }
    birds.push({x,y,z,body,wings});
  }
  for(const g of shapes.values()) g.dispose();
  function update(seconds) {
    const phase=tau*seconds/12;
    const x=4.47+.23*sin(phase), z=1.69+.081*cos(phase);
    boat.position.set(x,.023*sin(phase*5),z);
    boat.rotation.set(.032*sin(phase*3),-.29+.055*cos(phase),.041*cos(phase*4));
    wake.position.set(x+.053*cos(phase*6),0,z);
    swells.forEach((s,i)=>s.position.set(.131*sin(phase*(i+1)+i),0,.072*cos(phase*(i+2))));
    birds.forEach(({x,y,z,body,wings},i)=>{
      const t=phase+i*.69;
      body.position.set(x+.419*sin(t),y+.147*cos(2*t),z+.23*cos(t));
      body.rotation.z=.174*sin(t);
      const bend=.34*sin(phase*(5+i%2)+i*2);
      wings[0].rotation.z=-bend;
      wings[1].rotation.z=bend;
    });
  }
  update(0);
  return {eye:[0,5.25,15.2], target:[0,2.81,0], fov:36, sun:[-6,9,5], span:9, update};
}
