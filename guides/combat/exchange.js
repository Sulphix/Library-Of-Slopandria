'use strict';
// A coach records the whole four-second exchange once per settings change.
// Both the 3D view and the timing tracks read those snapshots. Seeking backwards
// therefore never spends meter a second time or changes the outcome.
(() => {
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const round=Math.round;
 const arc=(age,duration,height)=>age<0||age>=duration?0:4*height*(age/duration)*(1-age/duration);
 const names=['Jade','Ember'];
 const END=240;
 const swatch={ready:'#344f59',tell:'#edbc5c',strike:'#fc7655',lock:'#b08bd4',safe:'#72c6e4',guard:'#57cead'};
 const tone=p=>p.live?'strike':p.safe?'safe':p.act==='guard'?'guard':p.act==='stun'||p.act==='down'?'lock':p.act==='attack'?'tell':'ready';
 function track(frames,index){
   const stops=[];
   for(let from=0,to;from<END;from=to){
     const key=tone(frames[from].actors[index]);
     for(to=from+1;to<END&&tone(frames[to].actors[index])===key;to++);
     stops.push(swatch[key]+' '+(100*from/END)+'% '+(100*to/END)+'%');
   }
   return 'linear-gradient(90deg,'+stops.join(',')+')';
 }
 window.makeExchange=(item,values)=>{
  const k={health:100,width:.39,gap:2.12,reach:2.25,damage:18,wait:4,inner:.38,
    spark:12,shake:0,wind:52,start:18,active:3,end:14,wall:4.15,...item.preset};
  item.keys.forEach((key,i)=>k[key]=values[i]);
  const id=item.id,frames=[],marks=[],events=[];
  const fighter=i=>({x:(i?.5:-.5)*k.gap,hp:k.health,dir:i?-1:1,energy:100,
    reach:k.reach,act:'idle',age:0,lockedUntil:-1});
  const A=[fighter(0),fighter(1)],[a,b]=A;
  const state={actors:A,events,freeze:0,note:'Ready',impact:-50,contact:0,impactY:1.32};
  let t=0,focus=null,practice,spoken='';
  function note(text){state.note=text;events.push([t,text])}
  function mark(name,at=t){
    if(at>=0&&at<END&&!marks.some(m=>m[1]===at))marks.push([name,at]);
  }
  function tap(key,origin,action){
    const i=item.keys.indexOf(key);
    if(i===-1)return;
    const field=item.fields[i];
    practice={i,origin,action,min:origin+field[1],max:origin+field[2]};
  }
  function contact(x,y=1.32){
    state.contact=x;state.impact=t;state.impactY=y;
    if(focus===null)focus=t;
  }
  function pose(p,act,label=act){
    p.act=act;p.label=label;
  }
  function hold(p,until,act,label){
    p.lockedUntil=until;p.lockAct=act;p.lockLabel=label;
    pose(p,act,label);
  }
  function tick(p){
    p.live=false;p.safe=false;p.y=0;p.walk=false;p.crouch=false;p.grab=false;p.status='';
    p.h=1.32;p.thick=.48;p.target=2.3;p.width=k.width;p.reach=k.reach;
    p.guardGlow=false;p.tilt=0;p.age=0;
    if(t<p.lockedUntil)pose(p,p.lockAct,p.lockLabel);
    else pose(p,'idle','ready');
  }
  function guard(p,low=false,label){
    p.crouch=low;
    pose(p,'guard',label||(low?'low guard':'standing'));
  }
  // h is the attack center above the attacker's feet. Cyan volumes start at
  // each fighter's feet. A touching edge qualifies in both dimensions.
  function strike(p,f,h=1.32,reach=k.reach,wind=14,active=1,recovery=12,tag='strike'){
    const age=t-f;
    if(age< -wind||age>=active+recovery||t<p.lockedUntil)return false;
    pose(p,'attack',age<0?'wind-up':age<active?tag:'recovery');
    p.age=age+wind;p.start=wind;p.active=active;p.end=recovery;p.reach=reach;
    p.live=age>=0&&age<active;p.h=h;
    return p.live;
  }
  function overlaps(p,q){
    const dx=(q.x-p.x)*p.dir,dy=p.y+p.h-q.y;
    return p.live&&!q.safe&&dx>=k.inner-q.width&&dx<=p.reach+q.width+1e-8&&
      dy+p.thick/2>=0&&dy-p.thick/2<=q.target;
  }
  function hp(p,n){
    const lost=Math.min(p.hp,Math.max(0,round(n)));p.hp-=lost;return lost;
  }
  function land(i,damage,tag,stun=12,h){
    const attacker=A[i],q=A[1-i];
    contact(q.x-attacker.dir*q.width,h??attacker.y+attacker.h);
    const lost=hp(q,damage);
    if(stun>0)hold(q,t+stun,'stun','stagger');
    note(names[1-i]+' '+tag+(lost?' −'+lost+' HP':''));
    return lost;
  }
  function shield(chip=0,reason='blocks',lock=10){
    const lost=hp(b,chip);contact(b.x-a.dir*.48,a.h+a.y);hold(b,t+lock,'guard','block stun');
    note('Ember '+reason+(lost?' −'+lost+' HP':''));
  }
  function meter(p,value,max,title){
    p.energy=clamp(100*value/max,0,100);
    p.gauge=title+' '+(Math.round(value*10)/10)+' / '+max;
  }
  // Each plan returns one synchronous tick. Values below model this arena,
  // not frame data from the published games discussed alongside each drill.
  function height(){
    const fuzzy=id==='guard-switch',duck=id==='duck-high';
    const f=fuzzy?(k.attack===1?52:52+k.spread):36+k.windup;
    const at=fuzzy?52+k.swap:36+k.input,low=id==='low-strike'||fuzzy&&k.attack===1;
    const h=low?.44:duck?1.98:id==='mid-strike'?1.18:1.87;
    const name=low?'low':duck?'high':id==='mid-strike'?'mid':'overhead';
    const stance=fuzzy?0:k.stance;
    mark('Read',36);mark('Input',at);mark('Contact',f);focus=f;
    tap(fuzzy?'swap':'input',fuzzy?52:36,fuzzy?'Stand':duck?'Duck':'Guard');
    return ()=>{
      const hit=strike(a,f,h,k.reach,f-36,1,16,name);
      if(t>=at&&t<=f+8&&t>=b.lockedUntil&&!duck)guard(b,stance===1);
      if(fuzzy&&t<at&&t>=36)guard(b,true);
      if(duck&&t>=at&&t<at+k.duck){
        pose(b,'idle','ducking');b.crouch=true;b.target=1.36;
      }
      if(hit){
        if(!overlaps(a,b)){note('High strike clears Ember');return}
        const correct=b.act==='guard'&&(name==='mid'||low===b.crouch);
        if(correct)shield(0,low?'blocks low':name==='mid'?'blocks mid':'blocks high');
        else land(0,k.damage,name==='high'?'caught standing':'hit by '+name);
      }
      spoken=name+' at F'+f+' · '+(duck?'Crouch F'+at+'–'+(at+k.duck-1):
        fuzzy?'Stand on F'+at:'Guard on F'+at);
    };
  }
  function grabs(){
    const tickThrow=id==='tick-throw',roll=id==='throw-roll',jump=id==='throw-jump';
    const command=id==='command-throw',bait=id==='shimmy';
    const f=tickThrow?54+k.follow:54;
    const at=f+(k.escape??12),wind=f-10;
    const reach=k.grabRange??1.52;
    const i=bait?1:0,p=A[i],q=A[1-i];
    const tech=id==='throw-tech'||command,protect=54+(k.block??0)+(k.protect??0);
    const release=f+(tech?k.window:6);
    let result='',bound=false,firstGap;
    mark('Start',tickThrow?54:wind);mark('Grab',f);mark('Resolve',bait?f+k.returnAt:release);
    if(tech)tap('escape',f,'Tech');
    if(roll||jump)tap('evadeAt',f,jump?'Jump':'Roll');
    if(tickThrow)tap('follow',54,'Grab');
    focus=tech?Math.min(release,Math.max(f,at)):f;
    if(bait)focus=f+k.returnAt;
    return ()=>{
      if(tickThrow){
        if(strike(a,54,1.15,2.2,18,1,3))shield(0,'blocks jab',k.block);
        if(t>=54+k.block&&t<=f)guard(b);
        if(t>=54&&t<protect)b.status='ward';
      }else if(!bait&&t>=36&&t<=f&&t>=b.lockedUntil)guard(b);
      if(jump&&!bound&&t>=q.lockedUntil&&t>=f+k.evadeAt&&t<f+k.evadeAt+k.air){
        pose(b,'idle','jump');b.y=arc(t-f-k.evadeAt,k.air,k.apex);
      }
      if(roll&&!bound&&t>=q.lockedUntil&&t>=f+k.evadeAt&&t<f+k.evadeAt+22){
        pose(b,'dodge','strike safe');b.safe=true;
        b.x=k.gap/2+(t-f-k.evadeAt)*k.travel/22;
      }
      if(bait&&t>=36&&t<f){
        a.walk=true;a.x=-k.gap/2-k.retreat*(t-35)/18;
      }
      const grabbing=strike(p,f,1.15,reach,10,1,bait?k.miss:18,'grab');
      if(p.act==='attack'&&(!tickThrow||t>=wind))p.grab=true;
      if(grabbing){
        firstGap=b.x-a.x;
        const blocked=tickThrow&&t<protect,airborne=jump&&q.y>.01;
        if(firstGap>reach+1e-8)result='Out of reach';
        else if(blocked)result=t<54+k.block?'Still in block stun':'Throw protection';
        else if(airborne)result='Airborne escape';
        else{
          bound=true;result=command?'Command hold':'Caught';
          contact((p.x+q.x)/2,1.24);
        }
        note(result);
      }
      if(tech&&!command&&t===at&&(t<f||t>=release))note(t<f?'Early break':'Late break');
      if(bound){
        if(tech&&t===at&&t<release&&!command){
          result='Throw broken';note(result);
          a.x-=.4;b.x+=.4;bound=false;
          hold(a,t+9,'idle','separate');hold(b,t+9,'idle','separate');
        }else if(t===release){
          result=command?'No break allowed':'Throw lands';
          q.safe=false;
          land(i,k.damage,'thrown',25,1.1);q.x+=p.dir*.95;bound=false;
        }else{
          if(tech&&t===at&&command)note('Break rejected');
          pose(q,'stun','held');q.safe=false;q.y=.35*Math.sin(Math.PI*(t-f)/(release-f));
          pose(p,'attack','holding');p.grab=true;p.age=11;
        }
      }
      if(bait&&result==='Out of reach'){
        const counter=f+k.returnAt;
        if(t>=f+k.miss+1)guard(b);
        if(strike(a,counter,1.31,2.5,Math.min(8,k.returnAt),1,12)){
          if(!overlaps(a,b))note('Counter falls short');
          else if(b.act==='guard')shield(0,'recovers and guards');
          else land(0,21,'punished');
        }
      }
      spoken=(firstGap?'Gap '+firstGap.toFixed(2):'Grab F'+f)+' · Reach '+reach.toFixed(2)+' u · '+
        (tickThrow?'Catch from F'+protect:tech?(command?'Break disabled':'Break F'+f+'–'+(release-1)):result||'Only center distance counts');
    };
  }
  // Frames count wind-up BEFORE the first usable tick. A jab starting
  // on the first free frame therefore needs a strictly earlier hit to win.
  function pressure(){
    const f=54,free=f+k.block,next=f+k.follow,reply=free+k.jab;
    const punish=id==='block-punish';
    const firstReady=f+1+(k.rest??8);
    let sealed=false,winner='',decision=punish?reply:Math.min(next,reply);
    const gap=next-free;
    mark('Block',f);mark('Free',free);mark('Answer',decision);
    focus=decision;
    if(!punish)tap('follow',f,'Follow up');
    return ()=>{
      if(t>=38&&t<f)guard(b);
      if(strike(a,f,1.3,2.4,18,1,punish?k.rest:5)){
        shield(0,'blocks',k.block);
        b.x+=k.recoil??0;
      }
      if(punish){
        if(t>=firstReady&&t<=reply&&t>=a.lockedUntil)guard(a);
        if(strike(b,reply,1.18,2.24,k.jab,1,9)&&!winner){
          if(!overlaps(b,a)){winner='Too far';note(winner)}
          else if(a.act==='guard'){winner='Jade guards';note(winner);contact(a.x+.42)}
          else {winner='Punish';land(1,16,'punished')}
        }
        spoken='Jade ready F'+firstReady+' · Ember free F'+free+' · Jab F'+reply;
        return;
      }
      if(t===free&&!sealed&&!winner)note('Ember starts jab');
      const jab=!sealed&&winner!=='Jade'&&strike(b,reply,1.2,2.24,k.jab,1,8,'jab');
      const hit=winner!=='Ember'&&strike(a,next,1.28,2.24,Math.min(10,k.follow-7),1,10);
      if(!winner){
        if(hit&&!overlaps(a,b)){winner='Space';note('Pressure falls short')}
        else if(hit&&next<free){
          sealed=true;winner='Guard';shield(0,'stays locked',k.block);
        }else if(hit&&jab){
          winner='Trade';land(0,18,'trades');land(1,10,'trades');
        }else if(hit){
          winner='Jade';land(0,18,'interrupted');
        }else if(jab){
          winner='Ember';land(1,10,'interrupted');
        }
      }
      spoken='Free F'+free+' · Next hit F'+next+' · '+(gap<0?(-gap)+' f still locked':gap+' f before contact')+' · Jab F'+reply;
    };
  }
  function defenses(){
    const at=54+k.respond,follow=54+k.interval;
    const perfect=id==='just-defend',guardCancel=id==='guard-cancel',push=id==='pushblock';
    const chip=id==='chip-finish',risk=id==='guard-risk';
    let spent=false,accepted=false,buildup=0;
    if(chip)b.hp=k.remaining;
    if(perfect)b.hp=70;
    mark('Block',54);mark('Reply',at);
    if(push||guardCancel)mark('Follow',follow);
    if(risk)mark('Open',54+2*k.interval);
    focus=risk?54+2*k.interval:push?follow:guardCancel?at+5:54;
    if(perfect||push||guardCancel)tap('respond',54,guardCancel?'Counter':push?'Push':'Block');
    return ()=>{
      if(perfect){
        if(t>=at&&t>=b.lockedUntil&&t<=67)guard(b);
        if(strike(a,54)){
          if(t<at)land(0,k.damage,'late guard');
          else if(54-at<k.just){
            shield(0,'precise block',5);b.hp+=k.gain;note('Ember restores '+k.gain+' HP');
          }else shield(4,'guards early',15);
        }
        spoken='Input F'+at+' · Precise F'+(55-k.just)+'–54 · Otherwise 4 chip';
        return;
      }
      if(chip){
        if(t>=38&&t<54)guard(b);
        if(strike(a,54)){
          const loss=round(k.damage*k.chip/100);
          shield(k.lethal?loss:Math.min(loss,k.remaining-1));
          if(!b.hp)note('Chip knockout');
          else if(loss>=k.remaining)note('Ember survives at 1 HP');
        }
        spoken='Blocked hit · '+round(k.damage*k.chip/100)+' chip · Floor '+(k.lethal?0:1)+' HP';
        return;
      }
      if(risk){
        const hits=[54,follow,54+2*k.interval];
        if(t>=36&&t<follow)guard(b,false,t>=b.lockedUntil?'standing':'block stun');
        for(const [n,frame] of hits.entries()){
          if(strike(a,frame,1.32,2.25,12,1,9)){
            if(n<2){shield(0);buildup=Math.min(100,buildup+k.risk)}
            else{
              const boost=round(k.damage*buildup/100);land(0,k.damage+boost,'opened');
              note('Risk adds '+boost+' HP damage');buildup=0;
            }
          }
        }
        meter(b,buildup,100,'Risk');
        spoken='Two blocks then a hit · '+b.gauge+' · Strike F'+hits[2];
        return;
      }
      if(t>=36&&t<54)guard(b);
      if(strike(a,54))shield(0,'blocks',k.block);
      if(t===at){
        accepted=at>=54&&at<54+k.block&&k.reserve>=k.price;
        if(!accepted)note(at>=54+k.block?'Guard lock ended':'Need more meter');
        else{
          b.lockedUntil=at;spent=true;
          note('Ember spends '+k.price);
          if(push)a.x-=k.shove;
        }
      }
      if(accepted){
        if(push&&t<at+10){guard(b,false,'push guard');b.guardGlow=true}
        if(guardCancel){
          b.safe=t<at+6;
          if(strike(b,at+5,1.27,2.45,5,1,15,'counter')){
            land(1,12,'repelled',25);a.x-=.84;
          }
        }
      }
      if(strike(a,follow,1.28,k.reach,11,1,14)&&!b.safe){
        if(!overlaps(a,b))note('Follow-up out of range');
        else if(t<b.lockedUntil)shield(0,'holds guard');
        else land(0,18,'hit by follow-up');
      }
      meter(b,k.reserve-(spent?k.price:0),100,'Meter');
      spoken=b.gauge+' · Cost '+k.price+' · Cancel F54–'+(53+k.block);
    };
  }
  function rising(){
    const safeJump=id==='safe-jump',reversal=id==='reversal',roll=id==='wake-roll';
    const up=54+k.rise,hit=54+k.cover,landAt=hit+k.hang;
    const defend=landAt+k.lag,response=up+k.reply;
    let connected=false,countered=false;
    mark('Attack',hit);mark('Rise',up);
    if(safeJump)mark('Guard',defend);
    if(reversal||safeJump)mark('Return',response);
    focus=safeJump?response:Math.max(up,hit);
    tap('cover',54,safeJump?'Strike':'Cover');
    return ()=>{
      if(t<up){
        pose(b,'down','down');b.safe=true;
        if(roll)b.x=k.gap/2+k.shift*clamp((t-up+18)/18,0,1);
      }
      if(safeJump){
        const inAir=t>=landAt-42&&t<landAt;
        if(inAir){a.y=arc(t-landAt+42,42,1.30);pose(a,'idle','jump')}
        if(t>=landAt&&t<defend)hold(a,defend,'idle','landing');
        if(t>=defend&&t<=response&&t>=a.lockedUntil)guard(a);
      }
      if((reversal||safeJump)&&t>=up&&!connected){
        b.safe=t<up+k.immunity;
        if(strike(b,response,1.35,2.45,k.reply,1,11,'reversal')&&!countered){
          countered=true;
          if(a.act==='guard'){contact(a.x+.38);note('Jade lands and blocks')}
          else if(overlaps(b,a))land(1,19,'hit by reversal');
          else note('Reversal misses');
        }
      }
      if(!countered&&(!safeJump||t<landAt)){
        const live=strike(a,hit,safeJump?.58:1.26,k.reach,16,safeJump?k.hang:k.active,safeJump?0:13);
        if(live&&!connected&&overlaps(a,b)){
          connected=true;land(0,k.damage,t===up?'caught rising':'caught awake');
          focus=t;
        }
        if(!connected&&t===hit+k.active&&!safeJump&&!reversal)note(roll&&b.x-a.x>k.reach+k.width?'Roll clears strike':'Blade no longer active');
      }
      spoken='Rise F'+up+' · Strike F'+hit+'–'+((safeJump?landAt:hit+k.active)-1)+
        (safeJump?' · Guard F'+defend:reversal?' · Safe to F'+(up+k.immunity-1):'');
    };
  }
  function antiAir(){
    const jump=36,end=jump+k.air,check=jump+k.test,late=id==='landing-lag';
    const height=late?1.18:k.intercept,thick=late?.44:.64;
    let touched=false;
    mark('Leap',jump);mark('Intercept',check);mark('Land',end);
    focus=check;tap('test',jump,'Intercept');
    return ()=>{
      if(t>=jump&&t<end){
        b.y=arc(t-jump,k.air,k.apex);b.tilt=.16;
        b.x=k.gap/2-k.approach*(t-jump)/k.air;
        if(!touched)pose(b,'idle','jump');
        if(late)strike(b,end-9,.74,1.08,9,2,7,'air jab');
      }else if(t>=end&&t>=b.lockedUntil){
        b.x=k.gap/2-k.approach;
        if(t<end+k.lag)pose(b,'idle','landing');
        else if(t<=check+3)guard(b);
      }
      if(strike(a,check,height,k.reach,15,1,12,'intercept')){
        a.thick=thick;
        if(!overlaps(a,b))note(b.y>height+thick/2?'Jump clears blade':'Out of reach');
        else if(b.act==='guard')shield(0,'lands and guards');
        else {touched=true;land(0,16,t>=end?'caught landing':'hit in air')}
      }
      spoken='Feet '+b.y.toFixed(2)+' u · Land F'+end+' · Can block F'+(end+k.lag);
    };
  }
  function missiles(){
    const fire=54,spawn=.62,travel=k.gap-spawn-k.width-k.radius;
    const incoming=fire+Math.ceil(60*travel/k.speed-1e-8);
    const jump=id==='projectile-jump'||id==='seeking-shot';
    const reflect=id==='deflection',absorb=id==='absorption',phase=id==='projectile-evade';
    const clash=id==='projectile-clash'||id==='projectile-strength';
    const crossing=id==='trade-projectile';
    const takeoff=fire+k.leap,counter=fire+k.replyAt;
    let freeAt=-1,impact=-1,leapt=false,disrupted=false,flight=[],stored=0;
    const cast=(owner,speed,charges)=>{
      flight.push({owner,x:A[owner].x+A[owner].dir*spawn,y:k.altitude,vy:k.vertical,
        vx:speed*A[owner].dir,r:k.radius,charges,born:t,bounced:false,reflected:false});
      note(names[owner]+' releases');
    };
    mark('Fire',fire);mark('Line',incoming);
    if(reflect||absorb||phase)tap('replyAt',fire,phase?'Phase':reflect?'Reflect':'Absorb');
    if(crossing)tap('replyAt',fire,'Interrupt');
    if(jump)tap('leap',fire,'Leap');
    focus=incoming;
    return ()=>{
      // Projectiles update independently of their creator after release.
      if(strike(a,fire,k.altitude,.92,18,1,k.after,'cast'))cast(0,k.speed,k.durability);
      a.live=false;
      if(jump&&t>=takeoff&&t<takeoff+k.air){
        b.y=arc(t-takeoff,k.air,k.apex);
        if(t>=b.lockedUntil)pose(b,'idle','jump');
        leapt=true;
      }
      if(id==='zoning'&&t>=36&&t<36+k.advance&&t>=b.lockedUntil&&b.x-a.x>1){
        b.x-=k.walk/60;b.walk=true;pose(b,'idle','advancing');
      }
      if(clash&&!disrupted){
        if(strike(b,counter,k.altitude,.92,13,1,16,'cast'))cast(1,k.rivalSpeed,k.rivalPower);
        b.live=false;
      }
      if(crossing&&strike(b,counter,1.26,k.interceptReach,14,1,14)&&overlaps(b,a)){
        land(1,11,'interrupted');mark('Interrupt');
        if(!k.persist&&flight.length){
          flight=[];note('Jade’s shot clears');focus=t;
        }
      }
      const shieldUp=t>=counter&&t<counter+k.shieldFrames&&t>=b.lockedUntil;
      if(shieldUp&&(reflect||absorb||phase)){
        if(phase){pose(b,'dodge','shot safe');b.safe=true}
        else {guard(b,false,reflect?'reflect':'absorb');b.guardGlow=true}
      }
      if(id==='projectile-advantage'&&t>=fire&&impact<0)guard(b);
      for(const m of flight){
        if(t-m.born>=k.life){m.gone=true;note('Shot expires');mark('Expire');focus=t;continue}
        if(t===m.born)continue;
        if(id==='seeking-shot'){
          const delta=b.y+.51-m.y;
          m.vy=clamp(delta*60,-k.turn,k.turn);
        }
        m.x+=m.vx/60;
        m.y+=m.vy/60-k.gravity/7200;
        m.vy-=k.gravity/60;
        if(m.y<m.r){
          if(id==='bank-shot'&&!m.bounced){
            m.y=m.r;m.vy=Math.abs(m.vy)*k.bounce/100;m.bounced=true;
            note('Floor bounce');contact(m.x,m.y);mark('Bounce');
          }else{
            m.gone=true;note('Shot meets floor');mark('Floor');focus=t;
          }
        }
        if(Math.abs(m.x)>4.95)m.gone=true;
      }
      flight=flight.filter(m=>!m.gone);
      if(flight.length===2){
        const [l,r]=flight;
        if(l.x+l.r>=r.x-r.r-1e-8){
          const used=Math.min(l.charges,r.charges);
          if(id==='projectile-clash'&&k.priority!==k.rivalPriority){
            if(k.priority>k.rivalPriority)r.charges=0;else l.charges=0;
          }else{l.charges-=used;r.charges-=used}
          const survivor=l.charges?l:r.charges?r:null;
          contact((l.x+r.x)/2,k.altitude);
          note(survivor?names[survivor.owner]+' retains '+survivor.charges:'Both shots cancel');
          mark('Clash');focus=t;
          flight=flight.filter(m=>m.charges);
        }
      }
      for(const m of flight){
        const q=A[1-m.owner],dx=Math.abs(m.x-q.x);
        if(dx>m.r+k.width+1e-8||m.y+m.r<q.y||m.y-m.r>q.y+q.target)continue;
        if(q.safe){if(!m.phased)note('Shot passes through');m.phased=true;continue}
        if(q===b&&shieldUp&&(absorb||reflect)){
          contact(m.x,m.y);mark('Shield');focus=t;
          if(reflect){
            m.owner=1;m.vx=-Math.abs(m.vx);m.reflected=true;
            note('Ember sends it back');
          }else{
            m.gone=true;stored=k.refill;note('Absorbed · +'+stored+' meter');
          }
        }else{
          m.gone=true;impact=t;mark('Hit');
          if(q===b&&q.act==='guard'){
            shield(2,'guards shot',k.block);state.impactY=m.y;freeAt=t+k.block;
          }else{
            if(q===b&&t<counter)disrupted=true;
            land(m.owner,k.damage,m.reflected?'hit by return':'hit by shot',13,m.y);
          }
          if(!clash&&!m.reflected)focus=t;
        }
      }
      if(absorb)meter(b,stored,100,'Stored');
      if(jump&&t>=takeoff+k.air&&leapt&&impact<0&&!flight.length){note('Ember lands clear');leapt=false}
      state.shots=flight.filter(m=>!m.gone).map(m=>({...m}));
      flight=flight.filter(m=>!m.gone);
      const head=flight[0];
      if(id==='projectile-advantage'){
        const ready=fire+1+k.after;
        spoken='Jade ready F'+ready+' · '+(freeAt<0?'Shot in setup':'Ember ready F'+freeAt+' · Jade lead '+(freeAt-ready)+' f');
      }else if(clash){
        spoken=(id==='projectile-clash'?'Level '+k.priority+' vs '+k.rivalPriority+' · ':'Durability · ')+'Jade '+(flight.find(m=>m.owner===0)?.charges??(t<fire?k.durability:0))+
          ' / Ember '+(flight.find(m=>m.owner===1)?.charges??(t<counter?k.rivalPower:0));
      }else if(reflect||absorb||phase){
        spoken='Defense F'+counter+'–'+(counter+k.shieldFrames-1)+' · Contact line F'+incoming+(absorb?' · '+b.gauge:'');
      }else spoken='Launch F'+fire+(head?' · Flight '+(t-head.born)+' f · Height '+head.y.toFixed(2)+' u':
        impact>=0?' · Contact F'+impact+' · Flight '+(impact-fire)+' f':' · Speed '+k.speed+' u/s');
    };
  }
  function flightArc(){
    const launch=54;
    const wall=id==='wall-bounce'||id==='wall-splat',splat=id==='wall-splat';
    const bounce=id==='ground-bounce',otg=id==='otg',tech=id==='landing-tech';
    const combo=id==='juggle'||id==='juggle-limit'||id==='recapture';
    const follow=launch+k.follow,down=launch+k.air,landInput=down+k.timing;
    const carry=id==='launch-scaling'?k.power*(1+k.percent/100)*100/k.mass:k.carry;
    let first=-1,start=launch,air=k.air,height=k.apex,grounded=false,tries=0,count=0,techOK=false,recaptured=false;
    let touchdown=-1;
    const launchX=b.x;
    const rise=(duration,lift)=>{start=t;air=duration;height=lift;grounded=false};
    mark('Launch',launch);
    if(combo||otg||bounce){tap('follow',launch,'Follow up');mark('Follow',follow)}
    if(tech)tap('timing',down,'Recover');
    focus=wall||id==='launch-scaling'?launch+round(air*.72):combo||otg||bounce?follow:tech?down:launch+round(air/2);
    return ()=>{
      if(strike(a,launch,1.6,2.4,18,1,12,'launcher')){
        land(0,12,'launched',0,1.42);
      }
      if(t<launch){spoken='Launch F54 · Flight '+air+' f';return}
      if(wall||id==='launch-scaling'||id==='launcher'){
        if(first<0){
          b.x=Math.min(k.wall,launchX+carry*Math.min(k.air,t-launch)/k.air);
          if(b.x>=k.wall){
            first=t;contact(k.wall,arc(t-start,air,height)+1.3);mark('Wall');
            note(splat?'Wall splat':wall?'Wall rebound':'Lane limit');
            if(wall)focus=Math.min(239,t+8);
          }
        }
        if(first>=0&&wall&&!splat)b.x=k.wall-k.returnDist*clamp((t-first)/25,0,1);
        state.bound=k.wall;
      }
      const stuck=splat&&first>=0&&t<first+k.cling;
      const elapsed=t-start-(splat&&first>=0?Math.min(k.cling,t-first):0);
      if(tech&&t===landInput)note(t>down?'Late input':t<=down-k.window?'Early input':'Recovery queued');
      if(!grounded&&elapsed>=air){
        if(bounce&&start===launch){
          rise(Math.max(8,round(k.air*k.rebound/100)),k.apex*Math.pow(k.rebound/100,2));
          note('Ground rebound');contact(b.x,.16);mark('Rebound');
        }else{
          grounded=true;touchdown=t;mark('Land');techOK=tech&&landInput<=t&&landInput>t-k.window;
          note(techOK?'Recovery succeeds':'Ember touches down');
        }
      }
      if(!grounded){
        b.y=t===start?0:arc(elapsed,air,height);
        if(b.lift)b.y+=b.lift*Math.max(0,1-(t-start)/air);
        b.tilt=stuck?-.25:.52;
        pose(b,'stun',stuck?'wall splat':'airborne');
      }else if(!techOK&&!recaptured&&t<touchdown+k.floor){
        pose(b,'down','down');b.target=.7;
      }
      if(techOK&&t>=down&&t<down+18){
        b.x=launchX+k.rollAway*(t-down+1)/18;pose(b,'dodge','tech roll');b.safe=true;
      }
      if(combo||otg||bounce){
        const n=id==='juggle-limit'?3:1;
        for(let j=1;j<=n;j++){
          const hit=launch+j*k.follow;
          const active=strike(a,hit,otg?.38:k.intercept,2.42,8,1,8,'follow-up');
          if(!active)continue;
          tries++;
          if(otg){
            if(b.act!=='down')note('Outside grounded window');
            else if(!k.canPick)note('Downed target excluded');
            else {land(0,10,'grounded hit',0,.35);rise(23,.81)}
          }else if(grounded||b.y<=0)note('Too late for an air hit');
          else if(!overlaps(a,b))note('Below target');
          else if(id==='juggle-limit'&&count>=k.budget)note('Juggle limit reached');
          else {
            count+=k.weight;
            land(0,9,'air hit',0,a.h);
            if(id==='recapture'){
              recaptured=true;grounded=true;b.y=0;touchdown=t;mark('Pin');hold(b,t+k.pin,'stun','recaptured');
            }else{
              const from=b.y;
              rise(k.air,k.apex);
              // Re-launch from the contact height instead of teleporting to the floor.
              b.lift=from;
            }
          }
        }
      }
      if(recaptured&&t<follow+k.pin)pose(b,'stun','recaptured');
      if(id==='juggle-limit')meter(b,count,k.budget,'Count');
      if(tech)spoken='Recover F'+(down-k.window+1)+'–'+down+' · Input F'+landInput;
      else if(wall)spoken='Wall '+k.wall.toFixed(2)+' u · '+(first>=0?'Contact F'+first:'Travel '+carry.toFixed(2)+' u');
      else if(id==='juggle-limit')spoken=b.gauge+' · Attempts '+tries;
      else spoken='Feet '+b.y.toFixed(2)+' u · Base landing F'+down+(id==='launch-scaling'?' · Planned travel '+carry.toFixed(2)+' u':'');
    };
  }
  function status(){
    const buildup=id==='buildup'||id==='status-decay'||id==='resistance';
    const diminishing=id==='diminishing-returns',marked=id==='hit-threshold';
    const count=marked||diminishing?5:3;
    const strikes=Array.from({length:count},(_,n)=>54+k.interval*n);
    const reduction=id==='healing-cut',purge=id==='cleanse';
    const trigger=54+k.intervene;
    const tickSize=18;
    let amount=0,stacks=[],immune=-1,previous=-Infinity,applications=0,total=0;
    let limit=k.threshold??100;
    if(reduction)b.hp=57;
    mark('First',54);mark('Again',strikes[1]);mark('Last',strikes.at(-1));
    if(purge||reduction){tap('intervene',54,purge?'Cleanse':'Heal');mark(purge?'Cleanse':'Heal',trigger)}
    focus=purge||reduction?trigger:buildup||marked||diminishing?strikes[Math.min(2,strikes.length-1)]:strikes[1]+6;
    return ()=>{
      stacks=stacks.filter(until=>until>t);
      if(buildup&&t>54)amount=Math.max(0,amount-(t-previous>k.quiet?k.decay:0));
      const n=strikes.indexOf(t);
      for(const f of strikes){
        if(f-10<=t&&t<=f+8)strike(a,f,1.22,2.25,10,1,8);
      }
      if(n!==-1){
        const bonus=id==='vulnerability'?k.amplify*stacks.length/100:0;
        land(0,k.base*(1+bonus),bonus?'vulnerable':'struck',diminishing||marked?0:4);
        if(buildup){
          // Integer sixtieths keep exact threshold cases stable.
          previous=t;amount+=k.deposit*60;
          if(amount>=limit*60){
            amount=0;total++;land(0,k.burst,'status burst',16);mark('Burst');focus=t;
            if(id==='resistance')limit+=k.resist;
          }
        }else if(marked){
          if(t<immune)note('No new mark while immune');
          else if(++amount>=k.needed){
            amount=0;immune=t+k.grace;
            hold(b,t+k.bind,'stun','stunned');note('Marks spent · stun '+k.bind+' f');focus=t;
          }
        }else if(diminishing){
          if(t-previous>=k.resetAt)applications=0;
          const stun=applications>=k.cutoff?0:Math.max(1,round(k.bind/(2**applications)));
          previous=t;applications++;
          if(stun)hold(b,t+stun,'stun','stunned');
          note(stun?'Control '+stun+' f':'Control immunity');
        }else if(id==='stack-duration'){
          stacks=[(stacks[0]??t)+k.duration];
        }else if(id==='stack-intensity'||id==='vulnerability'){
          stacks.push(t+k.duration);
        }else stacks=[t+k.duration];
      }
      if((reduction||purge)&&t===trigger){
        if(purge){
          note(stacks.length?'Effect cleared':'Nothing to clear');stacks=[];
        }else{
          const restored=Math.min(k.health-b.hp,round(k.heal*(stacks.length?1-k.penalty/100:1)));
          b.hp+=restored;note('Ember heals +'+restored+' HP');
        }
      }
      if(stacks.length&&id!=='vulnerability'&&t>54&&(t-54)%tickSize===0&&b.hp){
        const lost=hp(b,k.tick*stacks.length);total+=lost;
        note(stacks.length+' layer'+(stacks.length===1?'':'s')+' · −'+lost+' HP');
        contact(b.x,1.55);
      }
      if(buildup){
        if(amount)b.status='harm';
        meter(b,amount/60,limit,'Buildup');
        spoken=b.gauge+' · Bursts '+total;
      }else if(marked){
        meter(b,amount,k.needed,'Marks');
        if(t<immune)b.status='ward';
        spoken=b.gauge+' · '+(t<immune?'Protected to F'+(immune-1):'Can gain marks');
      }else if(diminishing){
        const cleared=t-previous>=k.resetAt;
        if(!cleared&&applications>=k.cutoff)b.status='ward';
        spoken='Control attempts '+(cleared?0:applications)+' · '+(cleared?'First duration ready':'Reset F'+(previous+k.resetAt));
      }else{
        const timeLeft=Math.max(0,(stacks.at(-1)??0)-t),n=stacks.length;
        if(n)b.status='harm';
        meter(b,timeLeft,id==='stack-duration'?k.duration*3:k.duration,'Duration');
        spoken=n+' active · '+timeLeft+' f remaining · '+(id==='vulnerability'?n*k.amplify+'% extra damage':total+' HP from pulses');
      }
    };
  }
  function crowd(){
    const immune=id==='control-armor',ward=id==='single-ward',armor=id==='hit-armor',bypass=id==='armor-break';
    const at=54+k.castAt;
    let stock=k.stock,disarmed=false,prevented=0;
    const impacts=[54,54+k.interval,54+2*k.interval];
    mark('First',54);mark('Cast',at);mark('Third',impacts[2]);focus=impacts[1];
    return ()=>{
      const shielded=t>=k.protectAt&&t<k.protectAt+k.duration&&stock>0;
      if(shielded)b.status='ward';
      if(!disarmed&&strike(b,at,1.31,2.24,at-36,1,12,'return')){
        land(1,20,'countered');disarmed=true;
      }
      for(const f of impacts){
        if(!strike(a,f,1.32,2.24,10,1,10))continue;
        const pierce=bypass&&k.crush===impacts.indexOf(f)+1;
        if(immune&&k.control!==impacts.indexOf(f)){
          land(0,k.damage,'plain hit',0);continue;
        }
        if(shielded&&!pierce){
          stock--;prevented++;
          if(ward){contact(b.x-.38);note('Ward consumes hit')}
          else land(0,k.damage,immune?'resists stun':'absorbs reaction',0);
          if(!stock)b.status='';
        }else{
          land(0,k.damage,pierce?'armor pierced':'staggered',k.bind);
          disarmed=true;
          if(f<=at)focus=f;
        }
      }
      meter(b,stock,k.stock,'Protection');
      spoken=b.gauge+' · '+(t<k.protectAt?'Begins F'+k.protectAt:t>=k.protectAt+k.duration?'Expired':
        (ward?'Hits blocked ':immune?'Stuns resisted ':'Reactions absorbed ')+prevented);
    };
  }
  function restrictions(){
    const root=id==='root',slow=id==='snare',blind=id==='blind',silence=id==='daze';
    const command=54+k.stepAt,at=command+11,end=54+k.duration;
    const again=at+29;
    let stopped=false,used=false;
    const active=()=>t>=54&&t<end&&!used;
    mark('Debuff',54);mark('Command',command);mark('Hit',at);mark('Expire',end);
    focus=at;tap('stepAt',54,'Attack');
    return ()=>{
      if(strike(a,54,1.18,3.8,16,1,12,'tag'))land(0,4,'tagged',0);
      if(active())b.status='harm';
      if(t>=54&&t<command&&b.x-a.x>1.16){
        const speed=k.walk*(active()?(root?0:slow?1-k.penalty/100:1):1);
        b.x-=speed/60;b.walk=speed>0;
        pose(b,'idle',speed===0?'rooted':active()&&slow?'slowed':'approach');
      }
      if(t===command&&active()&&silence){
        stopped=true;note('Command rejected');
      }
      if(!stopped&&strike(b,at,1.25,k.reach,11,1,10)){
        if(!overlaps(b,a))note('Attack out of reach');
        else if(blind&&active()){used=true;b.status='';note('Blind consumed · miss')}
        else land(1,13,'hit by Ember');
      }
      if(blind&&strike(b,again,1.25,k.reach,11,1,10)){
        if(!overlaps(b,a))note('Second attack short');
        else if(active()){used=true;b.status='';note('Blind consumed · miss')}
        else land(1,13,'hit on retry');
      }
      spoken='Debuff '+(used?'consumed':t<54?'at F54':t<end?'to F'+(end-1):'ended')+
        ' · Command F'+command+' · Reach '+(k.reach+k.width).toFixed(2)+' u';
    };
  }
  function defiance(){
    const end=54+k.channel,windowStart=54+k.unlock,attempts=[54,54+k.interval,54+k.interval*2];
    let bar=k.capacity*60,broken=false;
    if(windowStart<end)mark('Open',windowStart);
    mark('Second',attempts[1]);mark('Cast',end);
    focus=attempts[2];
    return ()=>{
      if(!broken&&strike(b,end,1.32,2.52,end-36,1,12,'spell'))land(1,28,'hit by spell');
      if(!broken&&t>=windowStart&&t<end)bar=Math.min(k.capacity*60,bar+k.refill);
      for(const f of attempts)if(strike(a,f,1.2,2.24,10,1,10,'interrupt')){
        if(broken||t<windowStart||t>=end){
          land(0,4,'hit · bar locked',0);continue;
        }
        const spent=Math.min(bar,60*k.breakPower);
        bar-=spent;
        land(0,4,'loses '+(round(spent/6)/10)+' control',0);
        if(!bar){
          hold(b,t+35,'stun','interrupted');broken=true;note('Cast interrupted');focus=t;
        }
      }
      meter(b,bar/60,k.capacity,'Defiance');
      if(!broken&&t>=windowStart&&t<end)b.status='harm';
      spoken=b.gauge+(windowStart<end?' · Open F'+windowStart+'–'+(end-1):' · Bar closed until cast F'+end)+(broken?' · Broken':'');
    };
  }
  function spending(){
    const heat=id==='overheat',build=id==='super-meter';
    const cooldown=id==='cooldown',charges=id==='skill-charges';
    const mode=id==='power-window';
    const uses=Array.from({length:5},(_,i)=>36+k.interval*i);
    let next=0,stock=k.ammo,amount=heat?0:k.resource,powered=false,locked=false,activeAt=-1,casts=0,reason='';
    const cost=k.price,boost=k.extra;
    mark('First',36);mark('Again',uses[1]);mark('Third',uses[2]);
    focus=uses[2]+10;
    return ()=>{
      if(charges&&stock<k.ammo&&t===next){
        stock++;next+=k.recharge;note('Charge restored');
      }
      if(heat&&t>36){
        amount=Math.max(0,amount-k.cool);
        if(locked&&!amount){locked=false;note('Heat cleared')}
      }
      const n=uses.indexOf(t);
      if(n!==-1){
        reason='';
        if(charges||cooldown){
          if(charges?stock===0:t<next)reason=charges?'No charges':'Cooling down';
          else{
            if(charges){
              if(stock===k.ammo)next=t+k.recharge;
              stock--;
            }else next=t+k.recharge;
          }
        }else if(heat){
          if(locked)reason='Overheated';
          else{
            amount=Math.min(6000,amount+k.heat*60);
            if(amount>=6000)locked=true;
          }
        }else if(mode){
          powered=t>=k.activate&&t<k.activate+k.duration;
        }else{
          powered=(!build||n>=1)&&amount>=cost;
          if(powered)amount-=cost;
        }
        if(reason)note(reason);
        else{activeAt=t;casts++;note(powered?'Enhanced strike':'Skill starts')}
      }
      if(activeAt>=0&&strike(a,activeAt+10,powered?1.8:1.13,2.25,10,1,10,powered?'enhanced':'skill')){
        land(0,k.base+(powered?boost:0),powered?'power hit':'hit',8);
        if(build&&!powered)amount=Math.min(100,amount+k.earn);
      }
      if(heat){
        meter(a,amount/60,100,'Heat');
        if(locked)a.status='harm';
      }else if(charges)meter(a,stock,k.ammo,'Charges');
      else if(cooldown)meter(a,Math.max(0,next-t),k.recharge,'Cooldown');
      else if(mode){
        if(t>=k.activate&&t<k.activate+k.duration)a.status='ward';
        meter(a,t<k.activate?0:Math.max(0,k.activate+k.duration-t),k.duration,'Power');
      }else meter(a,amount,100,'Meter');
      spoken=a.gauge+' · Uses '+casts+(charges&&stock<k.ammo?' · +1 at F'+next:
        heat&&locked?' · Locked to zero':mode?' · Active F'+k.activate+'–'+(k.activate+k.duration-1):'');
    };
  }
  function escapes(){
    const burst=id==='burst-escape',at=54+k.respond,follow=54+k.follow;
    const available=burst?k.bind:k.rest;
    let used=false;
    const p=burst?b:a;
    mark(burst?'Hit':'Block',54);mark('Spend',at);mark('Reply',follow);
    tap('respond',54,burst?'Escape':'Cancel');focus=follow;
    return ()=>{
      if(!burst&&t>=36&&t<54)guard(b);
      if(!used&&strike(a,54,1.3,2.24,18,1,available)){
        if(burst)land(0,11,'struck',k.bind);
        else shield(0,'blocks',9);
      }
      if(t===at){
        const during=t<54+available+(burst?0:1);
        if(during&&k.resource>=k.price){
          used=true;
          if(burst){
            b.lockedUntil=t;
            hold(a,t+15,'stun','pushed');a.x-=1.4;
            b.guardGlow=true;contact((a.x+b.x)/2,1.3);note('Burst ends the chain');
          }else note('Jade cancels recovery');
        }else note(during?'Need more meter':'Outside cancel state');
      }
      if(burst){
        if(!used&&strike(a,follow,1.4,2.25,10,1,10)){
          if(t<b.lockedUntil)land(0,20,'chained');
          else shield(0,'recovers and guards');
        }
      }else{
        if(t>54&&(t>=55+k.rest||used)&&t<=follow)guard(a);
        if(strike(b,follow,1.31,2.24,8,1,10)){
          if(a.act==='guard'){contact(a.x+.44);note('Jade blocks reply')}
          else land(1,21,'punished');
        }
      }
      meter(p,k.resource-(used?k.price:0),100,'Meter');
      spoken=p.gauge+' · Cost '+k.price+' · Last input F'+(54+available-(burst?1:0));
    };
  }
  function comboBets(){
    const breaker=id==='combo-breaker',bait=id==='counter-breaker',locked=id==='breaker-lockout';
    const hits=[54,76,98,120],at=76+k.escape,follow=98;
    const labels=['Light','Medium','Heavy'];
    let ended=-1,lock=-1,success=false;
    const listen=76-k.window;
    const breakFree=(f)=>{
      success=true;ended=t;hold(a,f+18,'stun','repelled');
      hold(b,f+8,'idle','break');b.status='ward';a.x-=1.15;
      note('Ember breaks the chain');contact(b.x-.4,1.26);
    };
    mark('Start',54);if(!bait||k.guess)mark('Try',at);mark('Second',follow);
    focus=breaker?at:follow;
    if(!bait||k.guess)tap('escape',76,'Break');
    return ()=>{
      if(bait&&t>=listen&&t<77&&t>=a.lockedUntil){
        pose(a,'parry','bait');a.status='ward';
      }
      if(t===at&&!success){
        if(bait&&k.guess&&t>=listen&&t<=76){
          lock=126;note('Jade catches the break');contact(b.x-.44);focus=t;
        }else if(!bait||k.guess){
          if(!bait&&at>=listen&&at<=76&&k.read===k.strength)breakFree(t);
          else{
            lock=t+k.lockout;note((at<listen||at>76?'Timing':labels[k.read]+' read')+' lockout');
          }
        }
      }
      if(bait&&t===77&&lock!==126){
        ended=t;hold(a,97,'idle','exposed');b.lockedUntil=t;
        note('Ember waits out the bait');
      }
      if(bait&&ended===77&&strike(b,90,1.31,2.25,12,1,12)){
        land(1,23,'punished');focus=t;
      }
      if(locked&&t===follow&&ended<0){
        if(t>=lock)breakFree(t);else note('Retry locked out');
      }
      for(const [i,f] of hits.entries()){
        if(ended>=0||i===1&&bait)continue;
        if(!strike(a,f,1+k.strength*.36,2.25,10,1,10,i?labels[k.strength]:'start'))continue;
        land(0,i?6+3*k.strength:9,'hit '+(i+1),bait&&i===0?45:24);
      }
      if(t<lock)b.status='harm';
      spoken=labels[k.strength]+' · '+(t<lock?'Locked to F'+(lock-1):success?'Escaped':
        bait?'Bait F'+listen+'–76':'Break F'+listen+'–76 · Input F'+at);
    };
  }
  function comboFinish(){
    const cash=id==='combo-ender',confirm=id==='hit-confirm';
    let count=0,potential=0,ended=false,receipt=0;
    const hits=[54,76,98,120,142,164];
    if(confirm){
      const choice=54+k.confirm,finish=choice+8;
      let commit=false;
      focus=finish;mark('Probe',54);mark('Decide',choice);mark('Finish',finish);
      tap('confirm',54,'Confirm');
      return ()=>{
        if(k.guard&&t>=36&&t<54)guard(b);
        if(strike(a,54,1.22,2.25,12,1,5)){
          if(k.guard)shield(0,'guards',15);
          else land(0,9,'hit',35);
        }
        if(t===choice){
          commit=k.confirm<k.window&&(!k.guard||k.forceFollow);
          note(commit?'Jade commits':k.confirm>=k.window?'Cancel closed':'Jade stops on block');
        }
        if(commit&&strike(a,finish,1.61,2.3,8,1,26)){
          if(k.guard)shield(0,'blocks finisher',8);
          else land(0,24,'chained');
        }
        if(commit&&k.guard&&strike(b,finish+17,1.2,2.25,8,1,10))land(1,18,'punished');
        spoken='Cancel F54–'+(53+k.window)+' · Decision F'+choice+(k.guard?' · Block':' · Hit');
      };
    }
    const last=hits[k.finish-1];mark('First',54);mark('Chosen end',last);focus=last;
    return ()=>{
      for(const [i,f] of hits.entries()){
        const end=i===k.finish-1;
        if(ended||!strike(a,f,end?1.72:1.19,2.25,10,1,8,end?'finisher':'link'))continue;
        if(end){
          receipt=Math.min(b.hp,k.base+potential);
          land(0,receipt,'finisher');note('Ender converts '+potential+' HP');
          potential=0;ended=true;
        }else if(!cash&&count>=k.budget){
          hold(b,t+21,'down','escape');note('Limit exceeded · no payout');
          ended=true;potential=0;focus=t;
        }else{
          land(0,k.base,'link '+(i+1),24);
          count+=k.weight;potential+=k.bank;
        }
      }
      meter(b,cash?potential:count,cash?60:k.budget,cash?'Bank':'Limit');
      spoken=(cash?'Payout '+receipt+' HP':b.gauge)+' · Pending '+potential+' HP · Ender F'+last;
    };
  }
  // Resolve the recorded edges first. The resulting move still has to start,
  // reach and connect in the lane. A rejected special can leave a short jab.
  function commands(){
    const chord=id==='button-chord',priority=id==='command-priority';
    const release=id==='negative-edge',charge=id==='charge-motion'||id==='diagonal-charge'||id==='charge-retention';
    const near=id==='proximity-normal',direction=id==='command-normal';
    const history=[];
    let action='jab',reason='',summary='',at=54,close=false;
    const record=(f,label)=>history.push([f,label]);
    if(charge){
      const end=36+k.store,axis=k.axis?'down':'back';
      const valid=k.held===2||k.held===k.axis;
      at=end+k.drop;
      const label=['back','down','down-back'][k.held];
      record(36,'Hold '+label);
      if(k.drop)record(end,'Neutral');
      record(at,(k.axis?'Up':'Forward')+' + attack');
      if(valid&&k.store>=k.need&&k.drop<=k.grace)action=k.axis?'rise':'drive';
      else reason=!valid?'Wrong axis':k.store<k.need?'Too little charge':'Charge lost';
      summary='Need '+k.need+' f '+axis+' · Neutral '+k.drop+' / '+k.grace+' f';
      if(id==='charge-retention')tap('drop',end,'Finish');
      else tap('store',36,'Release');
      return wrap(()=>{
        const howMuch=valid&&t<end+k.grace+1?clamp(t-35,0,k.store):0;
        meter(a,t<=at?Math.min(k.need,howMuch):0,k.need,'Charge');
        if(t>=36&&t<end){
          if(k.held===1){a.crouch=true;pose(a,'idle','hold down')}
          else guard(a,k.held===2,label);
        }
        return t>=at?summary:a.gauge+' f '+axis+' · '+label;
      });
    }
    if(chord){
      const second=54+k.separation;
      at=Math.min(second,54+k.grace);
      record(54,'Light');record(second,'Heavy');
      if(second===at)action='smash';
      else reason='Chord expired';
      summary='Light F54 · Heavy F'+second+' · Deadline F'+(54+k.grace);
      tap('separation',54,'Heavy');
    }else if(priority){
      record(36,'Forward');record(42,'Down');record(48,'Down-forward');record(54,'Forward');
      at=54+k.button;record(at,'Attack');
      // Both motions are ordered subsequences. A rising command can end
      // before the final forward edge here, while the drive needs that edge.
      const rise=at>=48&&at-36<=k.keep,drive=at>=54&&at-42<=k.keep;
      const both=rise&&drive;
      if(rise&&(!drive||k.prefer))action='rise';
      else if(drive)action='drive';
      else reason='History too short';
      summary='History '+k.keep+' f · '+(both?'Both match':rise?'Rise only':drive?'Drive only':'Neither matches');
      tap('button',54,'Press');
    }else if(near||direction){
      if(near){
        close=k.gap<=k.split+1e-8;
        action=close?'close':'far';
        summary='Pick at '+k.gap.toFixed(2)+' u · Close to '+k.split.toFixed(2)+' u';
      }else{
        const dir=54+k.offset;
        record(dir,'Forward');
        if(dir<=54&&dir+k.hold>54)action='step';
        else reason=dir>54?'Direction too late':'Direction released';
        summary='Forward F'+dir+'–'+(dir+k.hold-1)+' · Press F54';
        tap('offset',54,'Forward');
      }
      record(54,'Attack');
    }else{
      const finish=36+k.motion;
      if(release)record(32,'Hold attack');
      record(36,'Down');record(36+Math.floor(k.motion/2),'Down-forward');record(finish,'Forward');
      at=finish+k.button;record(at,release?'Release':'Attack');
      if(release&&!k.edge){action='none';reason='Release ignored'}
      else if(k.motion>k.keep||at<finish||k.button>k.grace){
        if(release)action='none';
        reason=k.motion>k.keep?'Motion expired':at<finish?'Button too early':'Button too late';
      }else action='drive';
      summary='Roll '+k.motion+' / '+k.keep+' f · Button F'+at+' · End F'+(finish+k.grace);
      tap('button',finish,release?'Release':'Press');
    }
    return wrap(()=>{
      if(t>=36&&t<at){
        if(direction&&t>=54+k.offset&&t<54+k.offset+k.hold)pose(a,'idle','forward');
        if(id==='quarter-circle'||release){
          a.crouch=t<36+k.motion;
          pose(a,'idle',a.crouch?'roll':'forward');
        }
        if(chord&&t>=54)pose(a,'parry','pending');
      }
      return summary;
    });
    function wrap(prepare){
      history.sort((x,y)=>x[0]-y[0]);
      const origin=a.x;
      // Preparation, blade height, reach, damage and optional travel.
      const moves={
        jab:[5,1.31,1.23,7,0],close:[4,1.53,1.55,15,0],far:[11,.92,k.reach,11,0],
        step:[11,1.72,1.93,15,.52],drive:[10,1.16,2.1,18,.48],rise:[6,1.74,2.14,15,0],
        smash:[13,.9,2.48,k.damage,.25],none:[0,1.32,0,0,0]
      };
      const [prep,h,reach,damage,travel]=moves[action],hit=at+prep;
      focus=hit;
      mark('Start',history[0][0]);mark('Resolve',at);mark('Contact',hit);
      return ()=>{
        const details=prepare();
        for(const [f,label] of history)if(f===t)note(label);
        if(t===at)note(reason?reason+(action==='none'?'':' · jab'):'Jade selects '+action);
        if(action!=='none'&&t>=at){
          a.x=origin+Math.min(travel,Math.max(0,k.gap-1.05))*clamp((t-at)/prep,0,1);
          if(action==='rise')a.y=arc(t-at,22,.55);
          if(strike(a,hit,h,reach,prep,1,13,action)){
            if(overlaps(a,b))land(0,damage,'hit by '+action);
            else note(action+' falls short');
          }
        }
        spoken=details+' · '+(t<at?'Resolve F'+at:action==='none'?'No move':action+' F'+hit);
      };
    }
  }
  function dashes(){
    const back=id==='backdash',air=id==='air-dash',triangle=id==='tri-jump';
    const cue=36,origin=a.x,target=b.x;
    if(back){
      const f=cue+k.test;
      let stopped=false;
      tap('test',cue,'Strike');
      mark('Retreat',cue);mark('Exposed',cue+k.safe);mark('Check',f);focus=f;
      return ()=>{
        if(t>=cue&&t<cue+22&&!stopped){
          b.safe=t<cue+k.safe;
          b.x=target+k.travel*(t-cue+1)/22;b.walk=true;
          pose(b,'dodge',b.safe?'safe dash':'exposed dash');
        }
        if(strike(a,f,1.31,k.reach,Math.min(14,k.test),1,12)){
          if(b.safe)note('Dash protection');
          else if(!overlaps(a,b))note('Retreat clears blade');
          else {stopped=true;land(0,18,'caught in retreat')}
        }
        spoken='Dash F36–57 · Exposed from F'+(cue+k.safe)+' · Check F'+f;
      };
    }
    if(!air&&!triangle){
      const second=cue+k.separation,dash=k.separation<=k.grace;
      const duration=18,hit=second+duration+8;
      tap('separation',cue,'Tap again');
      mark('Tap',cue);mark('Again',second);mark('Strike',hit);focus=hit;
      return ()=>{
        if(t===cue)note('First forward tap');
        if(t===second)note(dash?'Double tap accepted':'Two separate steps');
        if(t>=second&&t<second+duration){
          a.x=origin+(dash?k.travel:.32)*(t-second+1)/duration;
          a.walk=true;pose(a,dash?'dodge':'idle',dash?'dash':'walk');
        }
        if(strike(a,hit,1.26,2.1,8,1,13)){
          if(overlaps(a,b))land(0,15,'hit on approach');
          else note('Approach falls short');
        }
        spoken='Tap F36 and F'+second+' · Deadline F'+(cue+k.grace)+' · Attack F'+hit;
      };
    }
    const boost=cue+k.dash,landAt=triangle?boost+k.drop:cue+42;
    const hit=triangle?landAt-1:cue+37;
    const dropStart=arc(k.dash,42,1.58),stand=cue+k.swap;
    const available=triangle||boost+k.commit<=hit;
    const length=triangle?k.drop:10;
    mark('Leap',cue);mark('Dash',boost);mark('Strike',hit);mark('Land',landAt);
    tap(triangle?'swap':'dash',cue,triangle?'Stand':'Air dash');
    focus=hit;
    return ()=>{
      const step=clamp((t-boost)/length,0,1);
      const drift=triangle?clamp((Math.min(t,boost)-cue)/42,0,1):clamp((t-cue)/42,0,1);
      a.x=origin+.72*drift+k.travel*step;
      if(t>=cue&&t<landAt){
        a.y=triangle&&t>=boost?dropStart*(1-step):arc(t-cue,42,1.58);
        pose(a,'idle',t>=boost&&t<boost+length?'air dash':'jump');
      }
      if(t===boost)note(triangle?'Dive begins':'Air dash begins');
      if(triangle&&t>=cue&&t<=hit&&t>=b.lockedUntil)guard(b,t<stand);
      if(!available&&t===hit)note('Attack locked by dash');
      if(available&&strike(a,hit,triangle?1.46:.93,1.85,triangle?4:Math.min(8,hit-boost),1,10,'overhead')){
        if(!overlaps(a,b))note('Air strike misses');
        else if(triangle&&!b.crouch)shield(0,'stands in time');
        else land(0,16,'hit high');
      }
      spoken='Dash F'+boost+' · Land F'+landAt+' · '+(triangle?'Stand F'+stand:'Can attack F'+(boost+k.commit));
    };
  }
  function sides(){
    const protect=id==='crossup-protection',empty=id==='empty-jump-low',reverse=id==='auto-turn';
    const cue=36,down=76,across=cue+k.cross;
    const origin=a.x,target=b.x,finish=k.side?target+k.landing:target-k.landing;
    const low=empty&&k.low,hit=empty?down+(low?k.delay:-k.delay):cue+k.test,input=cue+k.swap;
    const sample=hit-k.anticipate;
    mark('Jump',cue);if(k.side)mark('Cross',across);
    mark('Land',down);mark('Strike',hit);
    if(reverse){mark('Face',sample);tap('test',cue,'Intercept')}
    else tap('swap',cue,empty?'Crouch':'Switch');
    focus=hit;
    return ()=>{
      // An airborne attacker may cross the other body. Start and landing
      // separation remain explicit, so no grounded pushbox has to teleport.
      if(t>=cue){
        const progress=clamp((t-cue)/(down-cue),0,1);
        a.x=k.side?t<across?origin+k.gap*(t-cue)/k.cross:
          target+k.landing*clamp((t-across)/(down-across),0,1):
          origin+(finish-origin)*progress;
        a.y=arc(t-cue,40,2.4);
        if(t<down&&t>=a.lockedUntil)pose(a,'idle','jump');
        if(k.side&&t===across)note('Jade crosses to right');
      }
      const right=k.side&&t>=across;
      a.dir=right?-1:1;
      b.dir=-a.dir;
      if(reverse){
        if(t>=sample&&t<=hit+12)b.dir=sample>=across?1:-1;
        if(t===sample)note(b.dir===1?'Aim right':'Aim left');
        if(strike(b,hit,2.12,2.32,12,1,12,'intercept')){
          b.thick=1;
          if(b.dir===a.dir)note('Facing away');
          else if(!overlaps(b,a))note('Interception misses');
          else land(1,18,'intercepted');
        }
        spoken='Cross F'+across+' · Face F'+sample+' · Strike F'+hit;
        return;
      }
      const protectedSide=protect&&right&&t<across+k.grace;
      const heldLeft=empty?false:t>=input;
      if(t>=cue&&t<=hit&&t>=b.lockedUntil){
        guard(b,empty&&t>=input,empty?undefined:heldLeft?'hold left':'hold right');
        if(protectedSide){b.guardGlow=true;b.label='both sides'}
      }
      if(strike(a,hit,low?.52:.83,1.83,low?k.delay:8,1,12,low?'low':'overhead')){
        const correct=empty?!!low===b.crouch:protectedSide||heldLeft===!!right;
        if(!overlaps(a,b))note('Blade misses');
        else if(correct)shield(0,protectedSide?'guards either side':'blocks');
        else land(0,18,empty?(low?'hit low':'hit high'):'wrong direction');
      }
      if(empty)spoken='Land F76 · Crouch F'+input+' · '+(low?'Low':'High')+' F'+hit;
      else spoken=(k.side?'Cross F'+across:'Stay left')+' · Hold left F'+input+' · '+
        (protect?'Both F'+across+'–'+(across+k.grace-1):'Strike F'+hit);
    };
  }
  function area(){
    const lock=id==='target-lock',sustain=id==='hazard-pulse',falloff=id==='radial-falloff';
    const f=36+k.tell,at=36+k.moveAt,freeze=f-k.notice;
    const origin=b.x;
    let center=origin,hits=0;
    mark('Warning',36);mark('Start moving',at);mark('Blast',f);
    if(lock)mark('Fix aim',freeze);
    focus=f;tap('moveAt',36,'Run');
    return ()=>{
      if(t>=at&&t<at+55&&b.x<4.12){
        b.x=Math.min(4.12,origin+k.walk*(t-at+1)/60);pose(b,'idle','running');b.walk=true;
      }
      if(lock&&t<freeze)center=b.x;
      const d=Math.abs(b.x-center),end=sustain?f+k.pulses*k.period:f+6;
      if(t>=36&&t<end){
        const pulse=t>=f&&(t-f)%k.period===0&&(sustain||t===f);
        state.area={x:center,radius:k.radius,inner:falloff?k.core:0,hot:t>=f,
          pct:clamp((t-36)/k.tell,0,1),pulse};
        if(t<f)pose(a,'parry',lock&&t<freeze?'aiming':'casting');
        if(pulse){
          if(d<=k.radius+1e-8){
            const u=falloff?clamp((d-k.core)/(k.radius-k.core),0,1):0;
            const loss=falloff?round(k.minimum+(k.damage-k.minimum)*Math.pow(1-u,k.curve)):k.damage;
            land(0,loss,'in area',0,.34);hits++;
          }else note('Outside the ring');
        }
      }else state.area=null;
      spoken='Radius '+k.radius.toFixed(2)+' u · Offset '+d.toFixed(2)+' u · '+(lock?'Fixed F'+freeze:'Hits '+hits);
    };
  }
  const route={height,grabs,pressure,defenses,rising,antiAir,missiles,flightArc,status,
    crowd,restrictions,defiance,spending,escapes,comboBets,comboFinish,commands,dashes,sides,area};
  const run=route[k.engine]();
  for(t=0;t<END;t++){
    if(a.hp&&b.hp){
      tick(a);tick(b);run();
      if(!a.hp||!b.hp){state.note=names[a.hp?0:1]+' wins';state.shots=[];state.area=null}
    }
    const snapshot={...state,tick:t,events:events.slice(-3),actors:A.map(p=>({...p})),spoken};
    frames.push(snapshot);
  }
  // Foot paths and shot paths are sampled from the actual replay, including
  // steering, collisions and reflection. A changed input recompiles both.
  const trail=[];
  for(const sample of frames){
    if(sample.tick%4)continue;
    for(const shot of sample.shots||[])trail.push([shot.x,shot.y,shot.owner]);
    for(const [i,p] of sample.actors.entries())if(p.y>.04)trail.push([p.x,p.y,i]);
  }
  k.trail=trail;
  return {frames,k,marks:marks.sort((a,b)=>a[1]-b[1]),focus:focus??54,practice,
    tracks:[track(frames,0),track(frames,1)],events};
 };
})();
