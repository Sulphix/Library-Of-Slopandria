// On-demand Web Audio. All source clips and impulse responses are synthesized locally.
;(()=>{
 const {PI,sin,cos,min,max,exp,abs,floor}=Math
 const tau=PI*2
 const pct=(k,l,v,h)=>[k,l,0,100,1,v,'%',h]
 const pan=['angle','Source azimuth',-180,180,1,-45,'°','Zero is straight ahead. Positive angles move to the right.']
 const distance=['distance','Distance',1,20,.5,3,'m','Move the sound farther from the listener to lower its level.']
 const barrier=[['cut','Low-pass cutoff',200,12000,50,900,'Hz','Lower the cutoff to remove bright harmonics.'],pct('loss','Level loss',20,'Attenuate the whole signal independently of its tone.'),'Listen to the same short phrase through a wall. Compare a dimmer timbre with a lower volume.']
 const wet=pct('wet','Reflections',45,'Mix more of the reverberant signal into the direct sound.')
 const pitch=['pitch','Fundamental',90,440,5,220,'Hz','Move the melody up or down.']
 const scenes=[
   barrier,
   [pan,distance,'Listen on headphones. Stereo panning represents left and right but cannot resolve front from back.'],
   [pan,['height','Elevation',-65,65,1,0,'°','Move the sound above or below ear level.'],'Use headphones. The browser’s HRTF spatializer filters each ear according to the direction of arrival.'],
   barrier,
   [wet,['space','Room size',1,12,1,5,'','Increase the time between reflections.'],'Listen for closely spaced echoes becoming a larger room. This uses a feedback delay.'],
   [wet,['decay','Decay time',.1,3,.1,1.3,'s','Lengthen the tail of the generated impulse response.'],'A short burst of decaying noise supplies a synthetic room response for convolution.'],
   [['angle','Source direction',-180,180,1,45,'°','Set the sound direction in the world.'],['turn','Head rotation',-180,180,1,0,'°','Turn the listener while the source stays fixed.'],'Rotate the directional field. This stereo preview illustrates relative direction with a first-order horizontal decode.'],
   [pitch,pct('edge','Harmonics',55,'Layer brighter overtones on the generated notes.'),'Listen for the change in timbre as overtones enter. Pitch and harmonic level are independent.'],
   [pct('extra','Action layer',55,'Fade a rhythmic part into the same musical loop.'),['rate','Tempo',60,160,1,100,'BPM','Change the shared pulse of the two parts.'],'The two layers share the same beat. Fade between exploration and action. Tempo changes also alter pitch in this sample player.'],
   [pct('extra','Foreground',70,'Raise the short foreground hits.'),pct('duck','Ducking',65,'Dip the background melody when a hit lands.') ,'Listen for the music dropping under each foreground hit and recovering between hits.'],
   [pct('extra','Gravel mix',65,'Crossfade from dull impacts to a noisy crunch.'),['rate','Cadence',70,180,1,100,'steps/min','Change the spacing of footsteps.'] ,'The repeating steps blend two synthetic surfaces. A game would select them from a contact query.'],
   [['speed','Approach speed',-90,90,1,35,'m/s','Positive is approaching. Negative is moving away.'],pitch,'Hear the received tone shift with source velocity. This uses a stationary listener and a sound speed of 343 m/s.'],
   [pct('extra','Rain',45,'Mix brighter droplets over a low wind bed.'),['cut','Wind cutoff',150,2000,50,500,'Hz','Raise the cutoff to let more of the wind through.'],'Separate noise layers provide wind and droplets. Change their balance while listening.']
 ]
 const az=p=>((p.angle||0)-(p.turn||0))*PI/180
 const freq=p=>(p.pitch||220)*343/(343-(p.speed||0))
 const volume=p=>(1-(p.loss||0)/100)/Math.sqrt(p.distance||1)
 function play(ac,id,params){
   const master=ac.createGain(),dry=ac.createGain(),fx=ac.createGain(),bed=ac.createGain(),accent=ac.createGain()
   const filter=ac.createBiquadFilter(),spatial=id===2?ac.createPanner():ac.createStereoPanner()
   if(id===2)spatial.panningModel='HRTF'
   master.gain.value=0;master.connect(ac.destination)
   filter.type='lowpass';filter.Q.value=-3
   bed.connect(filter);filter.connect(dry);accent.connect(dry);dry.connect(spatial);fx.connect(spatial);spatial.connect(master)
   let seed=19
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
   const sr=ac.sampleRate
   function make(second){
     const n=Math.round(sr*4.8),b=ac.createBuffer(1,n,sr),a=b.getChannelData(0)
     for(let i=0;i<n;i++){
       let t=i/sr,k=floor(t/.3),x=t%0.3,h=t%.6,s=rand()
       let r=tau*[220,330,440,277.18,329.63,246.94,293.66,330][k%8]*x
       const env=min(1,x*120)*exp(-9*x)*min(1,(.3-x)*120)
       let y=second?(sin(440*h+26*(1-exp(-40*h)))+.48*s)*exp(-19*h)*min(1,h*600):
         (.58*sin(r)+.26*sin(2*r)+.17*sin(4*r)+.12*sin(7*r)+.1*sin(12*r))*env
       if(id===7)y=env*(second?(.5*sin(3*r)+.24*sin(6*r)+.16*sin(8*r)):.72*sin(r))
       if(id===10)y=(second?s*(1+.55*sin(352*h)):sin(510*h)+.14*s)*min(1,h*230)*exp(-(second?16:27)*h)
       if(id===11)y=second?0:.44*sin(220*tau*t)
       if(id===12)y=second?s*(.18+.65*(sin(41*t)**18)):.86*s*(1+.4*sin(t*tau/4.8))
       a[i]=y
     }
     const node=ac.createBufferSource();node.buffer=b;node.loop=true
     node.connect(second?accent:bed)
     return node
   }
   const first=make(false),second=make(true),start=ac.currentTime+.015
   const echo=ac.createDelay(1),tail=ac.createGain()
   let convolver,decay=0
   if(id===4){filter.connect(echo);echo.connect(tail);tail.connect(echo);tail.gain.value=.46;echo.connect(fx)}
   function smooth(param,v){param.setTargetAtTime(v,ac.currentTime,.018)}
   function update(p){
     const a=az(p),b=(p.height||0)*PI/180
     if(id===2){
       smooth(spatial.positionX,sin(a)*cos(b));smooth(spatial.positionY,sin(b));smooth(spatial.positionZ,-cos(a)*cos(b))
     }else smooth(spatial.pan,sin(a))
     smooth(master.gain,.105*volume(p))
     smooth(filter.frequency,p.cut||16000)
     smooth(accent.gain,id===7?p.edge/100:(p.extra||0)/100)
     const mix=(p.wet||0)/100
     smooth(fx.gain,mix);smooth(dry.gain,1-.75*mix)
     if(id===4)smooth(echo.delayTime,.012+p.space*.014)
     if(id===5&&decay!==p.decay){
       decay=p.decay
       const impulse=ac.createBuffer(2,Math.round(sr*decay),sr);seed=65
       for(let channel=0;channel<2;channel++){
         const a=impulse.getChannelData(channel)
         for(let i=0;i<a.length;i++)a[i]=rand()*exp(-6.9*i/a.length)
       }
       if(convolver){filter.disconnect(convolver);convolver.disconnect()}
       convolver=ac.createConvolver();convolver.buffer=impulse;filter.connect(convolver);convolver.connect(fx)
     }
     const rate=p.rate?p.rate/100:freq(p)/220
     smooth(first.playbackRate,rate);smooth(second.playbackRate,rate)
     const base=id===10?1-p.extra/100:1
     if(id===9){
       const phase=max(0,ac.currentTime-start)%.6
       const dip=p.duck*p.extra*.0001
       smooth(bed.gain,1-dip*exp(-phase*7))
     }else smooth(bed.gain,base)
   }
   first.start(start);second.start(start)
   update(params)
   const repeat=id===9?setInterval(()=>update(params),25):null
   return {update,stop(){
     if(repeat)clearInterval(repeat)
     const at=ac.currentTime+.13
     smooth(master.gain,0);first.stop(at);second.stop(at)
     second.onended=()=>{tail.disconnect();master.disconnect()}
   }}
 }
 scenes.forEach(([a,b,cue],id)=>lab(15,[id],{fields:[a,b],cue:cue+' The display is an illustration of the settings.',sound:(ac,p)=>play(ac,id,p),draw(c,p){
   const g=c.createLinearGradient(0,0,0,540);g.addColorStop(0,'#112937');g.addColorStop(1,'#153f44')
   c.fillStyle=g;c.fillRect(0,0,800,540)
   const text=(x,y,s,color='#f4e3bc')=>{c.font='600 23px Segoe UI, sans-serif';c.fillStyle=color;c.fillText(s,x,y)}
   const line=(x,y,X,Y,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
   const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   if(p.angle!=null){
     const a=az(p),d=80+5*(p.distance||11),b=(p.height||0)*PI/180
     for(let i=1;i<=5;i++){c.beginPath();c.arc(400,248,i*39,0,tau);c.strokeStyle='#50807d';c.stroke()}
     const x=400+sin(a)*d*cos(b),y=248-cos(a)*d*cos(b)
     line(400,248,x,y,'#ecc480',3);disc(400,248,20,'#78dec8');disc(x,y,15,'#ff994a')
     text(366,37,'Front');text(62,247,'Left');text(675,247,'Right')
     if(id===2)text(575,80,p.height+'° elevation')
     for(let i=0;i<2;i++)line(130+305*i,483,130+305*i+235*Math.sqrt((1+(i?1:-1)*sin(a))/2)*volume(p),483,'#80e4c9',16)
   }else{
     for(let i=0;i<16;i++)line(52+i*46,90,52+i*46,448,'#2c5359',1)
     const v=(p.extra??p.edge??p.wet??0)/100
     text(48,57,id===11?'Received pitch  '+freq(p).toFixed(1)+' Hz':id===4||id===5?'Reflection tail':p.cut?'Frequency response':'Signal layers')
     if(p.cut&&id!==12){
       for(let i=0;i<48;i++){
         const f=80*Math.pow(200,i/47),gain=volume(p)/Math.sqrt(1+(f/p.cut)**4)
         line(52+i*14.75,444,52+i*14.75,444-306*gain,i%2?'#80dac1':'#57acaa',10)
       }
       text(48,493,'80 Hz');text(335,493,'1 kHz');text(662,493,'16 kHz')
     }else{
       for(let j=0;j<2;j++){
         c.beginPath()
         for(let i=0;i<=704;i++){
           const t=i/704,x=t*(p.rate||100)/100
           let z=sin(x*freq(p)*.4)*(j?v:1)
           if(id===11)z=sin(t*(j?freq(p):p.pitch)*.4)
           if(id===4||id===5)z=sin(435*t)*(j?v:1)*exp(-5*t/(j?p.decay||p.space*.18:.3))*(id===4?cos(87*t/(p.space*.14))**4:1)
           if(id===12)z=sin(i*18+sin(i*5)*16)*(j?v:p.cut/2000)
           if(id===9||id===10||id===8)z*=j?exp(-6*(x*6%1)):id===9?1-p.duck*.01*v*exp(-5*(x*6%1)):id===10?1-v:1
           c.lineTo(48+i,185+j*177-z*74)
         }
         c.strokeStyle=j?'#ffa261':'#76d9cb';c.lineWidth=3;c.stroke()
       }
       text(48,493,id===11?'Source  /  received':id===4||id===5?'Dry  /  reflected':'Base  /  second layer')
     }
   }
 }}))
})()
