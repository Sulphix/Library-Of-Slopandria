// Deterministic one-dimensional dynamics and a planar pendulum. The WebGL and
// fallback renderers sample this same state at the timeline cursor.
const physicsPairs=[]
const physicsLab=(()=>{
 const {floor,round,exp,cos,sin,sqrt,PI,min,max,abs}=Math
 const f=(key,label,min,max,step,d,unit,hint)=>[key,label,min,max,step,d,unit,hint]
 const speed=f('speed','Initial speed',1,5,.25,3.5,'m/s','Keep this fixed when comparing deceleration.')
 const fast=f('speed','Box speed',4,13,.5,8,'m/s','Distance traveled per tick is speed divided by frequency.')
 const hz=f('hz','Physics ticks',3,20,1,3,'Hz','Samples per second before any substeps.')
 const gravity=f('g','Gravity',6,16,.5,10,'m/s²','Acceleration toward the floor.')
 const first=-4.25,last=4.25,r=.32
 const fixed=x=>Number(x).toFixed(2)
 function add(pos,duration,fields,cue,key,a,b,time,labels){
   lab(18,[pos],{duration,fields,cue,draw(ctx,p,t){fallback(ctx,read(pos,p,t),t)}})
   physicsPairs.push({key,a,b,time,labels})
 }
 add(0,2.4,[fast,hz,f('sweep','Path test',0,1,1,1,'','0 checks only tick endpoints. 1 tests the entire step.')],
   'Watch the orange box at the thin gate. Small marks show scheduled tests. Compare the path test at the same speed and rate.',
   'sweep',0,1,1,['Endpoints only','Swept contact'])
 add(1,2.3,[f('hz','Physics ticks',3,60,1,8,'Hz','Fewer, larger steps exaggerate integration error.'),f('launch','Upward speed',3,7,.25,6,'m/s','Change the vertical part of the launch.'),gravity],
   'The dotted path is the continuous throw. Watch how far the ball falls below it at low tick rates. The display linearly joins the computed positions.',
   'hz',3,50,.72,['3 ticks per second','50 ticks per second'])
 add(2,2.4,[fast,hz,f('substeps','Checks per tick',1,10,1,4,'','Divide the tick into equal discrete collision checks.')],
   'Compare the spacing of the floor marks with the width of the box and gate. More samples can catch a crossing missed by a coarse step.',
   'substeps',1,4,1,['One check','Four checks'])
 add(3,3.6,[f('bounce','Restitution',0,1,.05,.75,'','Ratio of separating speed to impact speed.'),f('height','Drop height',1,3.5,.1,3,'m','Initial clearance between ball and floor.'),gravity],
   'Watch the first rebound against the small gold mark for the starting height. Compare the calculated peak after the first impact.',
   'bounce',.25,.85,1.35,['Restitution 0.25','Restitution 0.85'])
 add(4,3.6,[speed,f('mu','Sliding coefficient',0,.9,.025,.25,'','Set the dry sliding resistance of the surface.'),gravity],
   'Follow the box across the measured floor. Compare its stop with the displayed speed. The lane ends after 8.5 m.',
   'mu',.05,.45,1.85,['Low friction','High friction'])
 add(5,3.6,[speed,f('damping','Decay rate',0,3,.1,.7,'/s','A larger coefficient sheds speed more quickly.'),f('wait','Coast before damping',0,1.5,.1,.4,'s','Delay the onset of resistance.')],
   'The block coasts before damping starts. Afterward the speed readout shrinks by the same fraction per second. The lane ends at 8.5 m.',
   'damping',.15,1.4,1.85,['Gentle decay','Strong decay'])
 add(6,3,[f('impulse','Total impulse',1,8,.25,5,'N·s','Total change in momentum, whether instant or spread out.'),f('mass','Mass',1,6,.25,2,'kg','More mass reduces the speed change.'),f('push','Push duration',0,2,.1,1.2,'s','Zero gives a single impulse. Otherwise keep total impulse fixed.')],
   'Try zero seconds and a longer push. Compare speed and position just after the longer push ends. The readout follows free motion until the track edge.',
   'push',0,1.5,1.5,['Instant impulse','Push over 1.5 seconds'])
 add(7,4.2,[f('ratio','Damping ratio',0,2,.05,.2,'','Below 1 oscillates. At 1 the approach is critically damped.'),f('frequency','Natural frequency',.3,1.8,.05,.75,'Hz','Frequency of the spring without damping.'),f('stretch','Release displacement',1,3.5,.1,3,'m','Start at rest to the right of center.')],
   'Watch the carriage cross the gold center mark. Compare the first overshoot with the approach at a damping ratio of one.',
   'ratio',.1,1,.72,['Lightly damped','Critically damped'])
 add(8,3.5,[f('lever','Lever arm',0,1.65,.05,1.4,'m','Distance from the pivot to a tangential force.'),f('force','Tangential force',.5,5,.25,2,'N','The direction turns with the lever.'),f('inertia','Moment of inertia',.5,4,.25,2,'kg·m²','Resistance to angular acceleration about this axis.')],
   'The orange handle turns about a fixed axle. Compare how far the disk rotates in the first second, starting from rest.',
   'lever',.35,1.5,1.45,['Short arm','Long arm'])
 add(9,6,[f('order','Update order',0,1,1,1,'','0 updates angle first. 1 uses the new angular velocity for the angle.'),f('hz','Physics ticks',5,60,1,10,'Hz','Compare energy drift as steps get smaller.'),f('angle','Release angle',15,75,5,50,'°','Angle away from a downward vertical.')],
   'Watch the pendulum swing past its starting angle. Compare energy after several swings. One hundred percent means the initial energy.',
   'order',0,1,3.8,['Explicit Euler','Semi-implicit Euler'])
 add(10,3.5,[speed,f('width','Zone width',.4,4,.1,2,'m','Distance between the two detection planes.'),f('sensor','Response',0,1,1,1,'','0 blocks like a wall. 1 detects entries and exits without stopping motion.')],
   'The zone lights up during overlap. Follow the event count as the box leaves, then switch to a solid barrier.',
   'sensor',0,1,1.88,['Solid obstacle','Sensor only'])
 add(11,3.5,[speed,f('acceptGate','Crate accepts gate',0,1,1,1,'','The moving crate includes the gate category in its mask.'),f('acceptCrate','Gate accepts crate',0,1,1,1,'','The gate includes the crate category in its mask.')],
   'Toggle either permission and compare the same crossing. The gate blocks only when both masks accept the other category.',
   'acceptCrate',0,1,1.88,['Gate ignores crate','Both masks accept'])
 add(12,4,[f('hz','Physics ticks',2,24,1,4,'Hz','Lower rates leave larger gaps between snapshots.'),f('blend','Interpolate',0,1,1,1,'','0 holds the newest tick. 1 blends the past two snapshots.'),f('amplitude','Travel each side',1,4,.25,3.5,'m','Keep this fixed while changing only the clock.')],
   'Two small markers show stored poses. The orange block either jumps to the latest marker or moves between them one tick behind the continuous motion.',
   'blend',0,1,1.14,['Hold current pose','Blend two poses'])

 function read(id,p,t){
   let x=0,y=r,shape='box',rot=0,wall=0,status='',detail='',markers=[],active=false,origin=0,lever=0
   function move(d,s){
     x=min(last,first+d)
     return d>=last-first?'End of lane':fixed(s)+' m/s'
   }
   if(id===0||id===2){
     const n=p.hz*(p.substeps??1),delta=p.speed/n,frame=floor(t*n+1e-8)
     wall=.18
     const edge=r+wall/2,hit=Math.ceil((-edge-first)/delta-1e-9)
     const catches=p.sweep||first+hit*delta<=edge+1e-8
     active=!!catches&&frame>=hit
     x=active?(p.sweep?-edge:first+hit*delta):min(last,first+frame*delta)
     for(let i=0;i<=(last-first)/delta;i++)markers.push([first+i*delta,.05])
     status=active?'Contact':x>edge?'Missed wall':'Approaching'
     detail=(p.sweep?'Swept':'Discrete')+'   /   '+fixed(delta)+' m per check'
   }else if(id===1){
     shape='ball'
     const u=t*p.hz,a=floor(u),f=u-a
     const height=n=>p.launch*n/p.hz-.5*p.g*n*(n+1)/(p.hz*p.hz)
     const ground=max(0,p.launch*2/p.g-1/p.hz)
     const at=min(t,ground,2.125)
     x=first+4*at
     y+=max(0,height(a)*(1-f)+height(a+1)*f)
     for(let i=0;i<=42;i++){
       const q=i*.05,b=q*(p.launch-.5*p.g*q)
       if(b>=0)markers.push([first+4*q,r+b])
     }
     status=p.hz+' Hz   /   '+fixed(y-r)+' m high'
     detail='Continuous height   '+fixed(max(0,t*(p.launch-.5*p.g*t)))+' m'
   }else if(id===3){
     shape='ball'
     let remain=t,drop=p.height,fall=sqrt(2*drop/p.g),bounces=0
     if(remain<fall)y+=drop-.5*p.g*remain*remain
     else{
       remain-=fall;let v=p.g*fall*p.bounce
       bounces=1
       while(v>.005&&remain>2*v/p.g){remain-=2*v/p.g;v*=p.bounce;bounces++}
       if(v>.005)y+=max(0,v*remain-.5*p.g*remain*remain)
     }
     markers=[[-.75,r+drop],[.75,r+drop]]
     status=fixed(y-r)+' m high   /   '+bounces+' contacts'
     detail='First rebound peak   '+fixed(drop*p.bounce**2)+' m'
   }else if(id===4){
     const dec=p.mu*p.g,dt=dec?min(t,p.speed/dec):t
     status=move(p.speed*dt-.5*dec*dt*dt,p.speed-dec*dt)
     detail='Stop distance   '+(dec?fixed(p.speed*p.speed/(2*dec))+' m':'no friction')
   }else if(id===5){
     const dt=max(0,t-p.wait),v=p.speed*exp(-p.damping*dt)
     status=move(p.speed*min(t,p.wait)+(p.damping?(p.speed-v)/p.damping:p.speed*dt),v)
     detail=dt?'Damping active':'Free coast'
   }else if(id===6){
     const v=p.impulse/p.mass,u=p.push?min(t/p.push,1):1
     status=move(v*(.5*p.push*u*u+max(0,t-p.push)),u*v)
     detail=!p.push?'Single impulse':t<p.push?'Force   '+fixed(p.impulse/p.push)+' N':'Coasting'
   }else if(id===7){
     shape='spring'
     const z=p.ratio,a=t*2*PI*p.frequency,root=sqrt(abs(1-z*z)),u=root*a
     x=p.stretch*exp(-z*a)*(z===1?1+a:z<1?cos(u)+z*sin(u)/root:Math.cosh(u)+z*Math.sinh(u)/root)
     status=fixed(x)+' m from rest'
     detail=z<1?'Underdamped':z===1?'Critical damping':'Overdamped'
   }else if(id===8){
     shape='disk';lever=p.lever;origin=2.15
     const torque=lever*p.force,alpha=torque/p.inertia
     rot=.5*alpha*t*t;x=lever*cos(rot);y=origin+lever*sin(rot)
     status='Torque   '+fixed(torque)+' N·m'
     detail='Angular acceleration   '+fixed(alpha)+' rad/s²'
   }else if(id===9){
     shape='pendulum';origin=3.12
     const length=1.98,initial=p.angle*PI/180
     let a=initial,w=0
     for(let i=0;i<floor(t*p.hz+1e-8);i++){
       const next=w-9.81*sin(a)/(length*p.hz)
       a+=(p.order?next:w)/p.hz;w=next
     }
     x=length*sin(a);y=origin-length*cos(a);rot=a
     markers=[[length*sin(initial),origin-length*cos(initial)],[-length*sin(initial),origin-length*cos(initial)]]
     const drift=(.5*(length*w)**2+9.81*length*(1-cos(a)))/(9.81*length*(1-cos(initial)))
     status='Energy   '+round(100*drift)+'%'
     detail=(p.order?'Semi-implicit':'Explicit')+' Euler   /   '+p.hz+' Hz'
   }else if(id===10||id===11){
     wall=id===10?p.width:.24
     const gate=id===10?!p.sensor:!!(p.acceptGate&&p.acceptCrate),edge=r+wall/2
     x=min(gate?-edge:last,first+t*p.speed)
     const crossed=x>=-edge-1e-8,left=x>edge
     active=crossed&&!left
     status=gate?(active?'Blocked':'Solid gate'):id===11?'Pass through':active?'Inside sensor':left?'Exited':'No overlap'
     detail=id===11?'Crate → gate   '+(p.acceptGate?'yes':'no')+'    /    gate → crate   '+(p.acceptCrate?'yes':'no'):
       gate?'Solid contact test':'Enter   '+Number(crossed)+'   /   Exit   '+Number(left)
   }else if(id===12){
     const tick=t*p.hz,i=floor(tick),f=tick-i
     const at=j=>-p.amplitude*cos(max(0,j)*PI/(2*p.hz))
     const prev=at(i-1),now=at(i)
     x=p.blend?prev+(now-prev)*f:now
     markers=[[prev,.12],[now,.12]]
     status=p.blend?'Interpolating':'Holding latest'
     detail='Tick '+i+'   /   phase '+fixed(f)+'   /   '+fixed(x)+' m'
   }
   return {id,x,y,shape,rot,wall,status,detail,markers,active,origin,lever}
 }
 function hud(c,s,t){
   c.save()
   c.fillStyle='#132e3a';c.fillRect(0,0,800,55);c.fillRect(0,486,800,54)
   c.font='600 25px Segoe UI, sans-serif';c.textAlign='left';c.textBaseline='middle'
   c.fillStyle='#fff3ce';c.fillText(s.status,24,27)
   c.fillStyle='#8fe4cc';c.textAlign='right';c.fillText(fixed(t)+' s',774,27)
   c.textAlign='left';c.fillStyle='#eff8f8';c.font='500 23px Segoe UI, sans-serif'
   c.fillText(s.detail,24,512)
   c.restore()
 }
 function fallback(c,s,t){
   c.save()
   const X=x=>400+74*x,Y=y=>444-71*y
   function line(a,b,x,y,width,color){c.beginPath();c.moveTo(X(a),Y(b));c.lineTo(X(x),Y(y));c.lineWidth=width;c.strokeStyle=color;c.stroke()}
   function dot(x,y,r,color){c.beginPath();c.arc(X(x),Y(y),r,0,2*PI);c.fillStyle=color;c.fill()}
   const gold='#ffd776',orange='#eb6c3e',dark='#153340'
   c.fillStyle='#315664';c.fillRect(0,0,800,540)
   c.fillStyle=dark;c.fillRect(0,Y(0),800,90)
   for(let i=-9;i<=9;i++)line(i/2,0,i/2,-.12,3,i?gold:orange)
   if(s.wall){c.fillStyle=s.active?'#aaf4b4aa':'#8de6ed88';c.fillRect(X(-s.wall/2),Y(2.5),s.wall*74,178)}
   if(s.shape==='spring'){
     const x=-4.5;
     for(let i=0;i<24;i++)line(x+(s.x-x)*i/24,.33+.17*(i%2),x+(s.x-x)*(i+1)/24,.33+.17*((i+1)%2),4,gold)
   }
   if(s.shape==='disk')dot(0,s.origin,128,dark)
   if(s.origin){line(0,s.origin,s.x,s.y,12,gold);dot(0,s.origin,12,'white')}
   for(const [x,y] of s.markers)dot(x,y,5,gold)
   if(s.shape==='box'||s.shape==='spring'){c.fillStyle=orange;c.fillRect(X(s.x)-24,Y(s.y)-23,48,46)}
   else dot(s.x,s.y,s.shape==='disk'?13:23,orange)
   c.restore();hud(c,s,t)
 }
 return {read,hud}
})()
