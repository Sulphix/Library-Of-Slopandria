'use strict';
(()=>{
// A tick is 1/60 s. Each take replays the same commands from the start when
// parameters change. Contacts are gathered before resolving simultaneous blows.
const defs={
 zone:['Special region',10,80,30,'%','Share of the active span measured from the selected end'],
 force:['Region power',20,200,160,'%','Damage multiplier in the highlighted section'],
 absorb:['Flat reduction',0,35,8,' HP','Subtracted once for each clean contact'],
 reduce:['Mitigation',0,100,35,'%','Damage removed before rounding'],
 shell:['Barrier',0,80,30,' HP','One non-refilling pool in front of Ember’s health'],
 pulse:['Pulse damage',1,12,4,' HP','Health removed per periodic tick'],
 period:['Pulse spacing',10,60,30,' f','Simulation frames between ticks'],
 pulses:['Pulse count',1,5,3,'','Each new clean hit refreshes the schedule'],
 recover:['Recoverable share',0,100,55,'%','A later hit erases the unhealed share'],
 quiet:['Quiet period',10,95,45,' f','Delay after impact before health starts returning'],
 steal:['Life returned',0,100,50,'%','A fraction of actual damage dealt'],
 missing:['Jade missing HP',0,70,30,' HP','Leave space for healing'],
 start:['Wind-up',4,40,18,' f','Frames before the first active tick'],
 active:['Active time',1,22,6,' f','Frames that can connect'],
 end:['Recovery',2,45,19,' f','Delay after the last active tick'],
 reach:['Reach',1,3.8,2.25,' u','From the centre of the attacker',.05],
 gap:['Starting gap',1.25,5.5,2.55,' u','Distance between fighter centres',.05],
 width:['Hurtbox radius',.14,.67,.39,' u','Half the width of the cyan target',.01],
 inner:['Inner gap',0,2.4,.4,' u','No strike closer than this point',.05],
 step:['Lunge',0,1.6,.15,' u','Travel during wind-up',.05],
 walk:['Foot speed',.6,6,2.7,' u/s','Movement while free to act',.1],
 delay:['Rival delay',-15,55,6,' f','Rival attacks relative to Jade'],
 wait:['Defense lead',-10,32,5,' f','How early Ember defends before contact'],
 push:['Pushback',0,2,.48,' u','Separation added by a hit',.02],
 chip:['Chip damage',0,100,15,'%','Damage that passes through a block'],
 block:['Block stun',0,42,12,' f','How long the defender stays locked'],
 drain:['Guard cost',0,100,32,'','Stamina lost on block'],
 reserve:['Guard reserve',5,100,62,'','Starting stamina of Ember'],
 broken:['Break stun',5,80,48,' f','Time exposed when the shield fails'],
 parry:['Parry window',1,20,7,' f','First frames that deflect a strike'],
 miss:['Parry recovery',0,44,22,' f','Vulnerable frames after the window'],
 deflect:['Deflect stun',4,65,33,' f','Attacker lockout on a successful parry'],
 safe:['Invulnerable time',0,25,11,' f','Yellow frames reject contact'],
 evade:['Dodge travel',0,2,.45,' u','Retreat distance over the dodge',.05],
 onset:['Dodge warm-up',0,13,2,' f','Delay before protection begins'],
 armor:['Armor limit',0,50,0,' HP','Absorb hit reaction up to this damage'],
 stun:['Hit stun',0,60,24,' f','Time until the target can act'],
 floor:['Knockdown',0,65,0,' f','Extra time grounded after a hit'],
 immunity:['Wake-up safety',0,35,0,' f','Protection after standing up'],
 damage:['Base damage',1,45,18,' HP','Health removed on a clean hit'],
 bonus:['Counter bonus',0,100,40,'%','Extra damage against wind-up'],
 punish:['Punish bonus',0,100,25,'%','Extra damage during recovery'],
 health:['Starting health',20,160,100,' HP','Shared maximum health'],
 cost:['Swing cost',0,60,20,'','Stamina consumed on attack'],
 energy:['Jade stamina',5,100,90,'','Starting resource for attacks'],
 regen:['Refill rate',0,75,15,' /s','Stamina restored while idle'],
 lock:['Refill delay',0,70,25,' f','Quiet time needed after spending'],
 buffer:['Input buffer',0,20,6,' f','Remember a request while busy'],
 again:['Second input',6,100,41,' f','Time after the first command'],
 cancel:['Cancel window',0,30,0,' f','First recovery frames that accept a chain'],
 scale:['Combo damage',10,100,72,'%','Damage retained for each extra hit'],
 repeat:['Hit interval',0,12,0,' f','Zero limits each swing to one hit'],
 stop:['Hitstop',0,18,5,' f','Freeze both fighters on impact'],
 spark:['Spark life',0,32,14,' f','Duration of the contact burst'],
 shake:['Camera shake',0,12,0,'','Impact vibration, disabled with reduced motion'],
 wind:['Tell exaggeration',0,100,60,'%','How far the sword winds back'],
 resistance:['Block push',0,100,40,'%','Share of full push on a block'],
 charge:['Charge time',0,36,0,' f','Add preparation for a heavier attack'],
 power:['Charge gain',0,100,55,'%','Bonus damage per 30 charge frames'],
 wall:['Lane limit',2.8,4.2,4.15,' u','Maximum distance from the centre',.05],
 stride:['Walk time',0,35,15,' f','Movement before a scripted attack'],
 tempo:['Pressure interval',32,95,60,' f','Time between incoming attacks in drills']
};
const clip=(x,l,h)=>Math.max(l,Math.min(x,h));
function setup(item,values){
 const k=Object.fromEntries(Object.entries(defs).map(([id,f])=>[id,f[3]]));
 Object.assign(k,item.preset);
 item.keys.forEach((key,i)=>k[key]=values[i]);
 k.start+=k.charge;
 return k
}
function fresh(k){
 return {tick:-1,impact:-100,contact:0,freeze:0,note:'Ready',events:[],actors:[0,1].map(i=>({
   x:(i?.5:-.5)*k.gap,hp:i||k.effect!=='steal'?k.health:Math.max(1,k.health-k.missing),shell:i&&k.effect==='barrier'?k.shell:0,
   pulses:0,gray:0,energy:i?k.reserve:k.energy,act:'idle',age:0,life:0,
   dir:i?-1:1,reach:k.reach,lastHit:-999,buffer:null,spent:-1000,inv:0,chain:0,walk:false
 }))};
}
function transition(a,act,life){
 a.act=act;a.age=0;a.life=life;a.live=false;a.safe=false;
}
const names=['Jade','Ember'];
function event(s,i,text){
 s.note=names[i]+' · '+text;s.events.push([s.tick,s.note])
}
function command(s,k,i,action){
 const a=s.actors[i];if(!action||!a.hp)return;
 const chain=action==='attack'&&a.act==='attack'&&a.connected&&a.age>=k.start+k.active&&a.age<k.start+k.active+k.cancel;
 if(a.act!=='idle'&&!chain){
   if(k.buffer)a.buffer={action,until:s.tick+k.buffer};
   return
 }
 a.buffer=null;
 if(action==='attack'){
   if(a.energy<k.cost){event(s,i,'exhausted');return}
   a.energy-=k.cost;a.spent=s.tick;
   transition(a,'attack',k.start+k.active+k.end);a.connected=false;a.lastHit=-999;
   event(s,i,chain?'cancel → attack':'wind-up')
 }else if(action==='guard')transition(a,'guard',32);
 else if(action==='parry')transition(a,'parry',k.parry+k.miss);
 else if(action==='dodge')transition(a,'dodge',Math.max(24,k.onset+k.safe+5));
}
function move(a,b,x,k){
 a.x=clip(a.x+x,-k.wall,k.wall);
 if((b.x-a.x)*a.dir<.83)a.x=b.x-.83*a.dir;
}
function phase(a,k){
 if(a.act==='attack')return a.age<k.start?'wind-up':a.live?'active':'recovery';
 if(a.act==='parry'&&a.age>=k.parry)return 'exposed';
 if(a.act==='guard'&&a.locked)return 'block stun';
 if(a.act==='dodge'&&a.safe)return 'i-frames';
 return a.act
}
function step(s,k,mode,manual){
 const t=++s.tick,A=s.actors;
 if(!A[0].hp||!A[1].hp)return;
 const start=36,contact=start+k.start;
 const commands=[null,null],walking=[0,0];
 if(manual){
   const input=manual.get(t);
   if(input)commands[0]=input;
   walking[0]=manual.get('walk'+t)||0;
   if(t>35&&(t-36)%k.tempo===0)commands[1]='attack';
   if(A[1].x-A[0].x>k.reach+.12)walking[1]=-1;
 }else{
   if(t===start)commands[0]='attack';
   if(mode==='race'&&t===start+k.delay)commands[1]='attack';
   if(['guard','parry','dodge'].includes(mode)&&t===Math.max(0,contact-k.wait))commands[1]=mode;
   if(mode==='pair'&&t===start+k.again)commands[0]='attack';
   if(mode==='barrage'&&t>start&&(t-start)%k.tempo===0)commands[0]='attack';
   if(mode==='block'&&t>=start&&t%k.tempo===start%k.tempo)commands[0]='attack';
   if(mode==='block'&&(t-contact+k.wait)%k.tempo===0)commands[1]='guard';
   if(mode==='walk'&&t>=start-k.stride&&t<start)walking[0]=1;
   if(mode==='retreat'&&t>=start&&t<start+k.stride)walking[1]=1;
   if(mode==='enter'&&t>=contact-k.stride&&t<contact+18)walking[1]=-1;
   if(mode==='punish'){
     if(t>=contact+k.active&&t<contact+k.active+k.stride)walking[1]=-1;
     if(t===contact+k.active+k.stride)commands[1]='attack'
   }
 }
 // Status timers count wall-clock simulation ticks including impact freezes.
 for(const [i,a] of A.entries()){
   if(a.pulses&&t>=a.nextPulse){
     a.pulses--;a.nextPulse+=k.period;
     const lost=Math.min(a.hp,k.pulse);
     a.hp-=lost;event(s,i,'pulse −'+lost+' HP');
     if(!a.hp){s.note=names[1-i]+' wins';return}
   }
   if(a.gray&&t>=a.healAt){
     a.hp=Math.min(k.health,a.hp+1);a.gray--;a.healAt=t+3;
   }
 }
 if(s.freeze>0){
   s.freeze--;
   commands.forEach((action,i)=>{if(action&&k.buffer)A[i].buffer={action,until:t+k.buffer}});
   return
 }
 for(const i of [0,1]){
   const a=A[i],b=A[1-i];
   if(a.act!=='idle'&&++a.age>=a.life){
     if(a.act==='attack'&&!a.connected)event(s,i,'whiff');
     if(a.act==='stun'&&a.fall){transition(a,'down',k.floor);a.fall=false}
     else{
       if(a.act==='down')a.inv=k.immunity;
       transition(a,'idle',0);a.locked=false;
     }
   }
   if(a.act==='idle'&&a.spent>=0&&t-a.spent>=k.lock)a.energy=Math.min(100,a.energy+k.regen/60);
   if(commands[i])command(s,k,i,commands[i]);
   else if(a.buffer&&a.buffer.until>=t&&(a.act==='idle'||(a.act==='attack'&&a.age>=k.start+k.active&&k.cancel))){
     const request=a.buffer;a.buffer=null;
     if(a.act==='idle'||(a.connected&&a.age<k.start+k.active+k.cancel))command(s,k,i,request.action);
     else a.buffer=request;
   }
   a.walk=a.act==='idle'&&walking[i]!==0;
   if(a.walk)move(a,b,walking[i]*k.walk/60,k);
   if(a.act==='attack'&&a.age<k.start)move(a,b,a.dir*k.step/k.start,k);
   if(a.act==='dodge')move(a,b,-a.dir*k.evade/a.life,k);
   a.safe=a.inv>0||a.act==='down'||(a.act==='dodge'&&a.age>=k.onset&&a.age<k.onset+k.safe);
   if(a.inv>0)a.inv--;
   a.live=a.act==='attack'&&a.age>=k.start&&a.age<k.start+k.active;
 }
 const dist=A[1].x-A[0].x;
 const hits=A.map((a,i)=>a.live&&!A[1-i].safe&&a.reach>k.inner&&dist<=a.reach+k.width&&dist+k.width>=k.inner&&
   (!a.connected||(k.repeat>0&&a.age-a.lastHit>=k.repeat)));
 const old=A.map(a=>phase(a,k));
 for(const i of [0,1]){
   if(!hits[i])continue;
   const a=A[i],b=A[1-i];a.connected=true;a.lastHit=a.age;
   s.impact=t;s.contact=b.x-a.dir*k.width;s.freeze=k.stop;
   if(old[1-i]==='parry'){
     transition(a,'stun',k.deflect);a.fall=false;event(s,1-i,'parry');continue
   }
   const guarding=b.act==='guard';
   const bonus=old[1-i]==='wind-up'?k.bonus:old[1-i]==='recovery'?k.punish:0;
   if(guarding){
     b.energy=Math.max(0,b.energy-k.drain);b.spent=t;
     if(b.energy>0){
       b.locked=true;transition(b,k.block?'guard':'idle',k.block);
       const chip=Math.round(k.damage*k.chip/100);
       b.hp=Math.max(0,b.hp-chip);
       move(b,a,a.dir*k.push*k.resistance/100,k);
       event(s,1-i,'block · −'+chip+' HP');continue
     }
   }
   b.chain=old[1-i]==='stun'?b.chain+1:1;
   const region=clip((dist-k.width-k.inner)/Math.max(.001,k.reach-k.inner),0,1);
   const special=k.region==='base'?region<=k.zone/100:k.region==='tip'&&region>=1-k.zone/100;
   const raw=k.damage*(1+k.charge*k.power/3000)*(1+bonus/100)*Math.pow(k.scale/100,b.chain-1);
   let dmg=Math.max(1,Math.round(raw*(special?k.force/100:1)));
   const incoming=dmg;
   if(k.effect==='flat')dmg=Math.max(0,dmg-k.absorb);
   if(k.effect==='percent')dmg=Math.round(dmg*(1-k.reduce/100));
   if(b.shell){
     const used=Math.min(b.shell,dmg);b.shell-=used;dmg-=used;
   }
   const removed=Math.min(b.hp,dmg);
   b.hp-=removed;
   if(k.effect==='pulse'){b.pulses=k.pulses;b.nextPulse=t+k.period}
   if(k.effect==='gray'){b.gray=Math.round(removed*k.recover/100);b.healAt=t+k.quiet}
   if(k.effect==='steal'&&a.hp){
     const gain=Math.min(k.health-a.hp,Math.round(removed*k.steal/100));
     a.hp+=gain;event(s,i,'restore +'+gain+' HP');
   }
   const armored=i===0&&k.armor>0&&dmg<=k.armor&&!guarding;
   if(!armored){
      const lock=guarding?k.broken:k.stun;
      if(lock)transition(b,'stun',lock);
      b.fall=!!(k.floor&&lock)
   }
   move(b,a,a.dir*k.push,k);
   const label=guarding?'guard break':armored?'armor':hits[1-i]?'trade':old[1-i]==='wind-up'?'counter':old[1-i]==='recovery'?'punish':b.chain>1?'chain ×'+b.chain:'hit';
   event(s,i,(special?'special zone':label)+' · −'+removed+' HP'+(incoming>dmg?' · saved '+(incoming-dmg):''));
 }
 if(A.some(a=>a.hp===0))s.note=A.every(a=>a.hp===0)?'Draw':names[A[0].hp?0:1]+' wins';
}
const sources={
 "start": [
  "Infil · Startup",
  "https://glossary.infil.net/?t=Startup"
 ],
 "active": [
  "Infil · Active",
  "https://glossary.infil.net/?t=Active"
 ],
 "end": [
  "Infil · Recovery",
  "https://glossary.infil.net/?t=Recovery"
 ],
 "boxes": [
  "Infil · Disjointed Hitbox",
  "https://glossary.infil.net/?t=Disjointed+Hitbox"
 ],
 "hurt": [
  "Infil · Hurtbox",
  "https://glossary.infil.net/?t=Hurtbox"
 ],
 "hit": [
  "Infil · Hitbox",
  "https://glossary.infil.net/?t=Hitbox"
 ],
 "space": [
  "Infil · Footsies",
  "https://glossary.infil.net/?t=Footsies"
 ],
 "counter": [
  "Infil · Counter Hit",
  "https://glossary.infil.net/?t=Counter+Hit"
 ],
 "whiff": [
  "Infil · Whiff Punish",
  "https://glossary.infil.net/?t=Whiff+Punish"
 ],
 "trade": [
  "Infil · Trade",
  "https://glossary.infil.net/?t=Trade"
 ],
 "late": [
  "Infil · Meaty",
  "https://glossary.infil.net/?t=Meaty"
 ],
 "stun": [
  "Infil · Hit Stun",
  "https://glossary.infil.net/?t=Hit+Stun"
 ],
 "push": [
  "Infil · Pushback",
  "https://glossary.infil.net/?t=Pushback"
 ],
 "down": [
  "Infil · Knockdown",
  "https://glossary.infil.net/?t=Knockdown"
 ],
 "guard": [
  "Infil · Block Stun",
  "https://glossary.infil.net/?t=Block+Stun"
 ],
 "chip": [
  "Infil · Chip Damage",
  "https://glossary.infil.net/?t=Chip+Damage"
 ],
 "break": [
  "Infil · Guard Crush",
  "https://glossary.infil.net/?t=Guard+Crush"
 ],
 "parry": [
  "Infil · Parry",
  "https://glossary.infil.net/?t=Parry"
 ],
 "safe": [
  "Infil · Strike Invincible",
  "https://glossary.infil.net/?t=Strike+Invincible"
 ],
 "armor": [
  "The Complete KI Guide · Armor",
  "https://ki.infil.net/basics4.html"
 ],
 "link": [
  "Infil · Link",
  "https://glossary.infil.net/?t=Link"
 ],
 "buffer": [
  "Infil · Buffer Window",
  "https://glossary.infil.net/?t=Buffer+Window"
 ],
 "cancel": [
  "Infil · Cancel",
  "https://glossary.infil.net/?t=Cancel"
 ],
 "scale": [
  "Infil · Damage Scaling",
  "https://glossary.infil.net/?t=Damage+Scaling"
 ],
 "stop": [
  "Infil · Hitstop",
  "https://glossary.infil.net/?t=Hitstop"
 ],
 "adv": [
  "Infil · Frame Advantage",
  "https://glossary.infil.net/?t=Frame+Advantage"
 ],
 "charge": [
  "Nintendo · Charge attacks",
  "https://www.smashbros.com/wii/en_uk/howto/basic/basic04.html"
 ],
 "shield": [
  "Nintendo · Shield and dodge",
  "https://www.smashbros.com/en_US/howtoplay/technique.html"
 ],
 "stamina": [
  "Bandai Namco · Guard costs",
  "https://en.bandainamcoent.eu/elden-ring/news/elden-ring-patch-notes-version-112"
 ],
 "telegraph": [
  "Game Developer · Anticipation",
  "https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games"
 ],
 "quake": [
  "Unity · Camera impulses",
  "https://docs.unity3d.com/ja/Packages/com.unity.cinemachine%402.6/api/Cinemachine.CinemachineIndependentImpulseListener.html"
 ]
},items=[];
function chapter(group,rows){
 for(const [id,title,keys,mode,preset,refs,why,watch,limit,goal] of rows){
   const list=keys.split(' ');
   const fields=list.map(key=>{
     const [label,min,max,d,unit,hint,step=1]=defs[key];
     return [label,min,max,preset[key]??d,step,unit,hint];
   });
   const prompt=goal+' Keep the other combat rules fixed. Test with the same input sequence and show the result frame by frame.';
   items.push({id,title,group,keys:list,fields,mode,preset,refs,why,watch,limit,prompt})
 }
}
chapter('Attack timing',[
['phases','Anatomy of a swing','start active end','single',{},'start active end','The blade winds up, threatens space and returns to rest. Only the middle interval checks for contact.','Follow the marker on the three-colour strip. Pause and step across the first orange frame.','This lab counts wind-up frames before the first active frame. Frame tables sometimes include that frame.','Separate the swing into readable preparation, contact and recovery. Make the first damaging frame obvious.'],
['anticipation','Readable anticipation','wind start delay','race',{delay:16},'telegraph start','Pulling the blade back shows the next action before it becomes dangerous. A broader arc can make the same timing easier to read.','Watch the tip of the sword in the first half of the wind-up.','Raising the blade can look slow even if its contact time stays fixed.','Make the wind-up silhouette easy to see without delaying the first hit.'],
['startup','Startup race','start delay stun','race',{delay:4},'start counter','When both attacks share a wind-up, starting first can interrupt the slower response. Stun cancels an unfinished attack here.','Try a rival delay of −3, zero and 3. Check who loses health.','A longer shared wind-up moves both contact times by the same amount.','Let the earlier swing interrupt a later one. Verify the equal-start case separately.'],
['active','Active frames','active gap walk','enter',{gap:3.85,stride:15},'active late','A strike can stay dangerous after its first active moment. A rival walking into it late may still get caught.','Ember walks into range. Lengthen the orange interval until the hit lands.','Sustained contact still counts once per swing here.','Keep the strike active long enough to catch a late approach, with one damage event per swing.'],
['recovery','Recovery commitment','end stride walk','punish',{gap:3.1,end:37,walk:4,stride:9},'end whiff','Missing leaves Jade occupied while Ember closes the gap. A long recovery makes this commitment more expensive.','Compare the rival contact frame with the end of the blue interval.','The demonstration does not automatically guard after recovery. Check the punish label.','Give a missed heavy attack a punishable recovery. Show the frame when control returns.'],
['late-contact','Late active contact','gap active stun','enter',{gap:4,active:19,walk:3.7},'late adv','A late connection leaves fewer active frames before recovery. The defender still receives the full stun duration.','Watch how much orange remains after the spark.','The rival moves for a fixed time. Excess separation causes a miss.','Make later contact improve the attacker’s timing advantage without increasing damage.'],
['charge','Charged attack','charge power damage','single',{charge:19},'charge start','Holding the attack adds preparation time in exchange for stronger contact. Charge gain sets the exchange rate.','Compare the end of wind-up with the health lost on contact.','This uses a selected charge duration. There is no variable release input.','Trade a longer wind-up for higher damage. Show both the earliest hit frame and the health cost.'],
['tempo','Attack cadence','tempo end cost','barrage',{tempo:54},'end buffer','Requesting attacks faster than the fighter can recover causes some requests to expire.','Watch the second swing as you shorten the interval.','A missed request can also mean the fighter ran out of stamina.','Set a repeatable pressure rhythm. Separate dropped inputs from resource failures.']
]);
chapter('Space & contact',[
['hitbox','Hitbox reach','reach gap active','single',{gap:2.86},'hit boxes','The orange rectangle marks the damaging region. Contact requires overlap with a vulnerable region while that box is active.','Pause on the active interval. Extend the blade until the two boxes overlap.','The hitbox is a planar rectangle, so the blade mesh is only a visual guide.','Match the attack box to the extended blade. Test just inside and outside tip range.'],
['hurtbox','Hurtbox size','width gap reach','single',{gap:2.91},'hurt','The cyan rectangle defines a target around each body. A wider target can turn the same near miss into a hit.','Change only the cyan half-width and inspect the outside edge.','A single upright target cannot describe every limb or crouch.','Tune the body target independently of the weapon so a glancing strike reads fairly.'],
['inner','Inner blind spot','inner gap width','single',{inner:1.9,gap:1.58},'hit hurt','A strike can miss at close range if only the far end of its arc deals damage.','Watch the near edge of the orange region pass the cyan box.','This gap is measured from the attacker centre and clipped by blade reach.','Reserve damage for the outer blade and verify a deliberate close-range blind spot.'],
['disjoint','Disjointed weapon','reach width delay','race',{reach:3.2,gap:3.75},'boxes hurt','The blade reaches beyond the vulnerable body. Touching a weapon does not count as touching its owner.','At equal timing check whether the tips overlap before either body is in reach.','Both fighters use the same weapon. This drill has no blade collision.','Extend the offensive region beyond the vulnerable arm. Ignore weapon-to-weapon overlap.'],
['lunge','Forward lunge','step gap start','single',{gap:3.37,step:.93},'space start','Moving during preparation carries the whole body into range. Unlike a longer weapon, it also moves the attacker closer to danger.','Track Jade’s feet against the floor marks before the sword extends.','The lunge stops when the bodies meet.','Advance during preparation and keep weapon length fixed. Check final separation on a miss.'],
['approach','Walk into range','walk stride gap','walk',{gap:3.35,stride:18},'space','Ordinary footwork before the swing determines where the attack begins. Speed and walking time both affect the final gap.','Use the half-unit ticks in front of the fighters to measure the approach.','Footwork is limited to one lane.','Let a short walk bring a previously unreachable opponent into range.'],
['retreat','Back out of range','stride walk step','retreat',{gap:2.1,step:.32},'space whiff','Ember retreats while Jade prepares. Moving clear before the active interval can avoid damage without invulnerability.','Look for a clean miss while the target remains cyan.','A long lunge may still catch the retreat.','Make backstepping evade by distance alone and check it against a longer lunge.'],
['whiff','Whiff punish','gap stride end','punish',{gap:3.16,walk:4,stride:10,end:39},'whiff end','A rival can enter after the final active frame, then strike while the first fighter is still recovering.','Check the event log for a punish rather than a normal hit.','Entering too late gives time to recover. Entering too little leaves the counter short.','Let a correctly spaced miss open a brief punish opportunity. Show the remaining recovery on impact.'],
['push','Pushback','push again reach','pair',{again:54,push:.65},'push link','A hit increases the gap. The follow-up can fail even when there is time to attack again.','Compare the first and second swings against the same target.','This drill applies separation instantly. There is no sliding friction.','Make the first hit push the target just outside a second stationary swing.'],
['corner','Corner pressure','wall push step','barrage',{push:1.35,step:.72,tempo:59,cost:5},'push space','A boundary limits retreat. Pushback that created space in the middle may leave a target close at the edge.','Track Ember against the lane limit and watch later swings.','There is no bounce or automatic attacker recoil at the wall.','Clamp the target to a boundary and test repeated advancing strikes at the edge.']
]);
chapter('Guard & evasion',[
['block','Guard timing','wait block chip','guard',{},'guard chip','A raised shield converts the incoming hit into a smaller loss and a period of restricted movement.','Set defense lead below zero. Ember now tries to guard after contact.','Guard lasts 32 ticks before contact in this drill. Starting too early also fails.','Give the shield a defined guard duration and show whether each incoming hit was blocked.'],
['blockstun','Block stun','block end wait','guard',{block:26},'guard adv','Blocking can still lock the defender in place. Compare this lockout with the time remaining on the swing.','Step until each fighter becomes idle. Who is free first?','The example treats all blocked swings alike.','Show a separate recovery period for a blocked hit and compare the two return-to-control frames.'],
['chip','Chip damage','chip damage health','guard',{chip:31},'chip','A fraction of the incoming damage reaches health through the shield. Repeated blocking therefore has a cost.','Read the HP change while the result still says block.','This example rounds chip to whole health points and allows it to end a round.','Pass only a chosen fraction of damage through a successful block and round once per hit.'],
['guard-cost','Guard stamina','drain reserve regen','block',{tempo:66},'stamina break','Each block spends a resource. A shield can withstand one attack yet fail against a sequence.','Watch the lower gold bar below Ember’s health between strikes.','This example breaks guard at exactly zero. Different rules change that threshold.','Deduct stamina on block. Make the shield fail visibly when the resource reaches zero.'],
['break','Guard break','reserve drain broken','guard',{reserve:30,drain:37},'break stamina','When guard cost consumes the last stamina, the hit gets through and the defender enters a longer stagger.','Raise the reserve above the cost and compare the resulting lockout.','A break deals normal hit damage here. Some designs reserve damage for the follow-up.','Show the difference between a successful guard and a guard break on the same strike.'],
['block-push','Shield pushback','resistance push reach','block',{push:.8,tempo:58,resistance:65},'push guard','The shield changes how much separation a strike creates. A little recoil can make the next attack miss.','Track the shield against the floor marks on each block.','High recoil may end pressure before stamina matters.','Scale shield recoil separately from direct hit recoil and test the next swing.'],
['parry','Parry window','parry wait deflect','parry',{wait:6},'parry shield','A short defensive window redirects the attack. Success stuns the attacker while the defender keeps full health.','Try a window of 6 and then 7 with the same six-frame lead.','The first parry tick counts as zero. A six-frame window ends after tick five.','Reward a precisely timed parry with an attacker stun. Check the last valid and first invalid tick.'],
['failed-parry','Missed parry','miss wait parry','parry',{wait:12,parry:5,miss:19},'parry end','Once the deflection window closes, the defender may still be committed to the attempt.','Follow Ember’s state from parry to exposed. Shorten recovery until idle arrives before contact.','Returning to idle alone will not block. Try guarding manually after a miss.','Give unsuccessful parries a visible period of vulnerability without extending the successful window.'],
['dodge','Dodge i-frames','safe wait evade','dodge',{evade:.1},'safe shield','Yellow marks temporary invulnerability. A strike can overlap the body without registering during those ticks.','Reduce protection until the last active tick catches Ember.','Safety is checked every tick. A lingering strike can connect as protection expires.','Give the dodge a short invulnerable interval and test an attack that outlasts it.'],
['dodge-start','Dodge startup','onset wait safe','dodge',{wait:4,evade:.13},'safe start','A dodge may move before it protects. A late input can start an animation and still take a hit.','Inspect whether the box is yellow at the first contact.','Long travel can carry the body clear, hiding a timing mistake.','Let the first part of the dodge remain vulnerable. Mark the exact frame that immunity starts.'],
['dodge-distance','Dodge travel','evade wait gap','dodge',{safe:0,wait:14,evade:1.1},'space shield','With immunity disabled, retreat distance alone decides whether the attack reaches.','Compare the gap at the start of the swing and again at contact.','The lane boundary can shorten a retreat.','Tune retreat travel without immunity. Verify that a wall reduces the available distance.']
]);
chapter('Impact & initiative',[
['stagger','Hit stun and stagger','stun end damage','single',{stun:33},'stun adv','Damage takes health. Hit stun takes control for a period of time, which can create a follow-up opportunity.','Watch the defender’s state after the spark disappears.','At zero stun this drill allows the opponent to keep acting.','Separate damage from stagger duration. Let the same damage produce two different response windows.'],
['advantage','Frame advantage','stun active end','single',{stun:32},'adv active','If the target stays stunned after the attacker can act, the attacker has time in hand. A shared impact freeze delays both equally.','Check the first-contact estimate against the two state labels.','This estimate assumes a normal hit on the first active tick, with both fighters free to recover.','Show the difference between the two action-ready frames, excluding shared freeze.'],
['counter','Counter hit','bonus delay damage','race',{delay:6,bonus:52},'counter start','An incoming strike during wind-up interrupts the attack and earns a damage bonus in this design.','Reverse the sign of the rival delay to change which fighter gets interrupted.','The bonus only applies during preparation, before a strike is active.','Reward an interruption before the active phase. Keep ordinary hits at base damage.'],
['punish','Recovery punish','punish end stride','punish',{gap:3.04,walk:4,stride:8,end:37,punish:63},'whiff end','A recovery hit rewards attacking after the rival has committed and missed. It uses its own damage adjustment.','Lower recovery until the result stops saying punish.','The bonus rule belongs to this lab. A punish in another game may simply guarantee a hit.','Give a hit during recovery a distinct result and compare it with a wind-up interruption.'],
['trade','Simultaneous trade','delay damage health','race',{delay:0},'trade','Both collisions are collected before either hit reaction is applied. Two attacks can therefore land together.','Set rival delay to zero and watch both health bars. Shift one tick to break the tie.','There is no priority system to resolve equal-time contacts.','Resolve attacks that land on the same frame simultaneously. Avoid favouring the first fighter in the update order.'],
['armor','Armor threshold','armor damage delay','race',{armor:30,delay:5,push:0},'armor stun','Ember can take damage without losing an unfinished attack if the hit stays at or below the armor limit.','Watch for health loss followed by the armored fighter finishing the swing.','Only Ember has armor in this drill. A stronger strike interrupts normally.','Let armor absorb the reaction but still take damage. Test both sides of the strength threshold.'],
['down','Knockdown','floor stun immunity','single',{floor:39,immunity:13},'down stun','A grounded state extends the time a target cannot act. This drill protects the target while down.','Watch the transition from stagger to grounded and back to standing.','The grounded pose is schematic and the hurtbox remains upright.','Add a protected knockdown after hit stun, with a clear transition back to standing.'],
['wake','Wake-up safety','immunity floor again','pair',{floor:18,stun:18,again:51,immunity:16,push:0},'down safe','Protection can continue briefly after a fighter stands. A timed follow-up may overlap without landing.','Move the second strike past the last yellow frame.','If the attack lasts longer than the protection, a later tick may still connect.','Prevent an immediate follow-up on wake-up. Show when the target first becomes vulnerable.']
]);
chapter('Chains & inputs',[
['buffer','Input buffer','buffer again end','pair',{again:40,push:.1},'buffer end','An early command can wait in a small queue until recovery ends. If it expires first, there is no second swing.','With the starting timing, compare a buffer of 7 frames with 8.','This queue holds one action. A newer request overwrites the previous one.','Store one early attack request through recovery and discard it after a precise deadline.'],
['link','Link timing','again stun end','pair',{stun:50,again:49,push:0},'link stun','A link starts after the first move ends and lands before the opponent recovers. No animation needs to be cut short.','Watch for chain ×2. Delay the second command until the result becomes a separate hit.','A queued command can start as soon as possible. Set the follow-up later to see the upper limit.','Allow a second independent attack to link only if it lands during the original hit stun.'],
['cancel','Recovery cancel','cancel again stun','pair',{again:34,cancel:9,stun:32,push:.1},'cancel link','During eligible recovery ticks a second input starts a new attack immediately after contact.','Look for cancel in the event list. Set the window to zero and replay the same input.','This drill requires contact and only cancels into another swing.','Offer a short on-contact recovery cancel. Keep misses committed for the full recovery.'],
['scaling','Combo scaling','scale damage stun','pair',{stun:54,push:0,again:50},'scale link','During uninterrupted stun each extra hit retains a portion of the previous damage. The first hit remains unchanged.','Compare the two HP losses, then shorten stun until the second strike becomes independent.','Integer rounding can hide small changes at low damage.','Reduce damage on consecutive hits in the same chain. Reset the multiplier when the target recovers.'],
['repeat','Multi-hit interval','repeat active push','single',{repeat:5,active:18,push:.12,stop:3},'active stop','A repeat interval permits several damage events within the same active box. The interval counts unfrozen attack ticks.','Set the interval to zero to allow exactly one connection.','Pushing the target out of reach can end the series before the active interval closes.','Limit repeated contact to one hit per interval and support a single-hit setting.'],
['escape','Escaping a chain','push stun again','pair',{push:.49,again:49,stun:53},'push link','A valid timing link also needs enough reach. Separation can prevent a second hit while the target is still stunned.','Reduce pushback until the second hit reaches the cyan region.','This drill uses fixed movement during each attack, with no tracking.','End the chain by spatial separation and test that the defender can remain stunned without taking a second hit.']
]);
chapter('Resources & feedback',[
['health','Hits to defeat','health damage tempo','barrage',{push:0,cost:0,damage:26,health:72,tempo:52},'scale chip','Health and damage set a whole-number threshold. A small adjustment can add an entire extra swing.','Compare 78 HP with 79 HP at 26 damage per attack.','The loop only demonstrates a short exchange. Use Play Jade for longer rounds.','Choose a target number of clean hits to defeat the opponent. Check the boundary one health point above it.'],
['stamina','Attack stamina','cost energy tempo','barrage',{cost:35,energy:79,push:0},'stam approach','A swing spends energy at the start even if it misses. An empty reserve prevents another commitment.','Watch for exhausted as the gold meter falls below the cost.','This is a simple shared pool for offense and defense. There is no separate special meter.','Charge the attack cost when the swing begins. Refuse an unaffordable input without taking health.'],
['regen','Stamina refill','regen lock tempo','barrage',{cost:31,energy:59,tempo:64,push:0},'stam approach','The meter refills during idle time once the spending delay expires. A slower rhythm leaves more time to recover.','Look at Jade’s gold bar after the first recovery.','Attacking and guarding suspend regeneration here.','Refill stamina only after the cooldown and while idle. Compare rapid and spaced attacks.'],
['pressure','Sustained guard pressure','tempo drain reserve','block',{drain:27,reserve:65,push:0,cost:0},'break stamina','Repeated blocks can wear down energy before it refills. Enough recovery between attempts can preserve the guard.','Read the result of each incoming swing alongside Ember’s gold bar.','A very short interval may also interrupt the attacker’s cadence.','Create pressure through repeated shield contacts and show the exact swing that breaks guard.'],
['freeze','Hitstop','stop spark stun','single',{stop:11},'stop stun','A short pause on impact lets the contact pose register. Both fighters freeze together before independent recovery resumes.','Single-step through the freeze counter. The sword and pose hold while the sparks continue.','A long freeze slows repeated hits and changes input timing in this lab.','Hold both fighters on impact and resume their original recovery timings together.'],
['sparks','Impact burst','spark stop active','single',{spark:21},'stop telegraph','A brief visual mark pinpoints successful contact. Its lifetime can differ from both the damage interval and the shared pause.','Try keeping sparks on screen after hitstop ends.','A long burst can obscure the next tell. The particles do no damage.','Mark the contact point with a short burst. Keep feedback duration independent of collision checks.'],
['shake','Camera impulse','shake stop spark','single',{shake:5},'quake stop','A decaying camera displacement adds a short response to contact. World positions and collision tests stay fixed.','Compare the arena edge with the fighters during impact.','Reduced-motion preferences disable shake. High intensity can make action harder to follow.','Use a brief optional camera impulse only when a hit lands. Preserve simulation positions and respect reduced motion.']
]);
chapter('Contact zones',[
 ['tipper','Tip sweet spot','gap zone force reach','single',{region:'tip',gap:2.55,force:160},'tip zoning',
  'The outer section of the strike pays a bonus. Stepping closer can reduce damage even while the attack still connects.',
  'Look at the gold strip. Compare the nearest cyan edge with the start of the strip.',
  'This rule samples the nearest target edge. A game with multiple overlapping hitboxes must decide priority.',
  'Give the tip a stronger region while preserving total reach. Check damage just inside and outside the boundary.'],
 ['close-hit','Close clean hit','gap zone force reach','single',{region:'base',gap:1.55,force:160,zone:40},'clean zoning',
  'The bonus is near the fighter. A long-range contact can land without receiving it.',
  'Pull the fighters apart until the ordinary hit replaces the special one.',
  'A strike with a large inner blind spot may never reach a target standing too close.',
  'Reward close contact within the existing active span. Keep the same timing and verify the far hit still deals base damage.'],
 ['sour-spot','Sour spot','gap zone force reach','single',{region:'tip',gap:2.55,force:55},'sour zoning',
  'A weak outer zone lets the edge of a swing connect for reduced damage.',
  'At the same gap, compare the damage with the sweet spot. Raise Region power to 100 for a neutral hit.',
  'Some games weaken knockback instead of damage. The push distance stays fixed in this drill.',
  'Reduce damage on grazing tip hits only. Preserve reach and pushback. Compare contact inside and outside the weak region.']
]);
const pressure={push:0,cost:0,damage:24,tempo:59};
chapter('Damage mitigation',[
 ['flat-reduction','Flat damage reduction','absorb damage tempo','barrage',{...pressure,effect:'flat'},'reduction',
  'Subtracting a constant amount per hit can erase small attacks while leaving large attacks dangerous.',
  'Set damage equal to the reduction, then add one point.',
  'A zero-damage hit still causes a reaction in this model. Other games may set a minimum damage floor.',
  'Apply a flat reduction per contact. Keep hit timing unchanged. Verify zero damage at the threshold and one point above it.'],
 ['percent-reduction','Percentage mitigation','reduce damage tempo','barrage',{...pressure,effect:'percent'},'reduction',
  'Removing a fraction scales the protection with incoming damage.',
  'Use 50 percent and compare odd and even damage. Each hit rounds separately.',
  'Rounding many small contacts can change the total. The example uses a single modifier.',
  'Apply a percentage reduction with explicit rounding per hit. Preserve the contact schedule and verify odd and even base values.'],
 ['barrier','Depleting barrier','shell damage tempo','barrage',{...pressure,effect:'barrier'},'barrier',
  'A temporary pool takes damage first. Only the remainder reaches health when the pool runs out.',
  'Watch Ember’s barrier count after each impact. Compare the first two hits.',
  'This pool lasts until spent. It has no decay, recharge or stacking.',
  'Add an absorption pool ahead of health. Preserve maximum health. Verify an exact depletion and an overflowing hit.']
]);
chapter('Health over time',[
 ['periodic','Damage over time','pulse period pulses damage','single',{effect:'pulse'},'effects',
  'A single contact schedules later losses, keeping the threat active after the fighters separate.',
  'Step from the hit to each pulse in the event log.',
  'The drill refreshes the timer on later contact. A long schedule can extend beyond the four-second preview.',
  'Attach a bounded periodic damage effect to contact. Preserve initial damage. Verify pulse timestamps and the refresh policy.'],
 ['recoverable','Recoverable health','recover quiet tempo damage','barrage',{...pressure,effect:'gray',tempo:76},'gray effects',
  'Part of a hit can heal after a quiet period. Another hit removes the remaining opportunity.',
  'Watch the recoverable count after each hit, then lengthen the gap between attacks.',
  'The recovery rule is local to this drill. It restores one point every three frames and cannot revive a defeated actor.',
  'Mark part of each hit as recoverable. Keep total health fixed. Verify the wait, gradual return and interruption by a new hit.'],
 ['lifesteal','Life steal','steal missing damage','single',{effect:'steal'},'stealing effects',
  'Restoring a share of health actually removed rewards landing a hit while injured.',
  'Compare Jade’s gain with Ember’s loss. Reduce missing health until the gain hits its cap.',
  'At full health the healing is wasted. This version excludes chip and damage over time.',
  'Return a fraction of direct damage to the attacker. Keep maximum health fixed. Verify overhealing is capped and overkill earns no extra healing.']
]);
const pairs=[
 ['tipper','sour-spot','Strong or weak tip?','Use the same outer contact and compare damage with identical pushback.'],
 ['flat-reduction','percent-reduction','Fixed cost or fraction?','Compare each saved amount as the same incoming attack repeats.'],
 ['startup','recovery','Before or after contact?','Compare the preparation with the return to idle. One changes when the blade becomes dangerous. The other changes how long a miss can be punished.'],
 ['hitbox','hurtbox','Weapon or target?','Change the cyan width, then drag the divider over the tip. Either region can determine a close call.'],
 ['lunge','approach','Lunge or footwork?','Check whether the fighter closes the gap before the attack begins or during preparation.'],
 ['block','parry','Guard or parry?','Reveal each health bar after contact. Check which fighter is locked in place.'],
 ['dodge','dodge-distance','Time or distance?','A yellow box can overlap safely. A cyan target must leave the orange region.'],
 ['counter','punish','Interrupt or punish?','Look at what the target was doing before the blow. Did it start a swing or miss one?'],
 ['link','cancel','Link or cancel?','Watch whether Jade returns to neutral or skips recovery.'],
 ['freeze','stagger','Freeze or stagger?','Does the attacker stop along with the defender? Look at the pose during contact.']
];
let manual=null,held=0,boxes=true;
const views=new Set();
function mount(root,tools,initial,initialValues,redraw){
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n};
 const node=el('div','duel'),canvas=el('canvas','ring'),hud=el('div','hud'),read=el('div','reading'),timing=el('div','timing'),meter=el('div','sequence'),cursor=el('i','cursor'),events=el('div','events'),bars=[];
 canvas.setAttribute('aria-label','Jade and Ember spar on a circular practice stage. In manual mode use A and D to move, J to attack, K to guard, L to parry and Space to dodge.');
 canvas.tabIndex=0;
 for(const i of [0,1]){
   const card=el('div','duelist'),label=el('b',''),hp=el('div','health'),energy=el('div','energy');
   card.append(label,hp,energy);hud.append(card);bars.push({label,hp,energy})
 }
 const pieces=['wind','active','recover'].map(cls=>el('span',cls));
 meter.append(...pieces,cursor);
 node.append(canvas,hud,read,meter,timing,events);root.append(node);
 const arena=makeArena(canvas);
 const rails=el('div','duel-rails'),rows=[el('div',''),el('div','')],head=el('i','');
 rails.append(...rows,head);rails.setAttribute('aria-hidden','true');meter.after(rails);
 const training=el('div','coach'),marks=el('div','coach-marks');
 const catcher=el('button','tap-input'),feedback=el('span','coach-result');
 feedback.setAttribute('role','status');
 const log=el('details','coach-log'),summary=el('summary',''),history=el('div','');
 log.append(summary,history);
 training.append(catcher,marks,log,feedback);
 let k,mode,state,frame=0,plan;
 const replay=()=>{state=plan?plan.frames[0]:fresh(k);redraw()};
 function jump(t){
   const scrub=document.getElementById('scrub');
   if(!scrub||manual)return;
   scrub.value=t;scrub.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function link(label,t){
   const b=el('button','',label);
   b.type='button';b.onclick=()=>jump(t);b.title='Pause at frame '+t;
   return b;
 }
 function listen(){
   if(!plan?.practice)return;
   const {i,action,min,max,origin}=plan.practice;
   // A keyboard scrub updates its native value before the next animation frame.
   const at=Number(document.getElementById('scrub')?.value??frame);
   if(at<min||at>max){
     feedback.textContent=(at<min?'Early':'Late')+' at F'+at+'. Try F'+min+'–'+max+'.';return;
   }
   const input=document.getElementById('slider'+i);
   input.value=at-origin;input.dispatchEvent(new Event('input',{bubbles:true}));
   jump(Math.max(at,plan.focus));
   feedback.textContent=action+' recorded at F'+at+'.';
 }
 catcher.type='button';catcher.onclick=listen;
 function annotate(){
   training.hidden=rails.hidden=!plan;meter.hidden=!!plan;
   node.classList.toggle('guided',!!plan);
   feedback.textContent='';
   if(!plan)return;
   rows.forEach((row,i)=>row.style.background=plan.tracks[i]);
   const anchors=plan.marks.slice();
   if(!anchors.some(m=>m[1]===plan.focus))anchors.push(['Result',plan.focus]);
   marks.replaceChildren(...anchors.sort((a,b)=>a[1]-b[1]).map(([label,t])=>link(label+' · '+t,t)));
   summary.textContent='Event log · '+plan.events.length;
   history.replaceChildren(...plan.events.map(([at,text])=>link('F'+at+' · '+text,at)));
   catcher.hidden=!plan.practice;
   if(plan.practice)catcher.textContent=plan.practice.action+' now';
 }
 let previous=initial;
 function set(item,values){
   if(previous!==item&&root.id==='after'&&manual){
     manual=null;held=0;for(const ui of views)ui.update();
   }
   if(previous!==item)log.open=false;
   previous=item;mode=item.mode;
   plan=mode==='study'?window.makeExchange(item,values):null;
   k=plan?plan.k:setup(item,values);replay();annotate();ui.update();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)k.shake=0;
   pieces.forEach((n,i)=>{
     const v=[k.start,k.active,k.end][i];
     n.style.flexBasis=(v/Math.max(76,k.start+k.active+k.end)*100)+'%';
   });
 }
 const pad=el('div','fightpad');
 function button(label,fn,tip){
   const b=el('button','',label);b.type='button';b.onclick=fn;if(tip)b.title=tip;pad.append(b);return b
 }
 function play(){
   const b=document.getElementById('play');
   if(b.textContent.includes('Play'))b.click()
 }
 function toggle(on){
   held=0;manual=on?new Map():null;
   for(const v of views)v.update();
   document.getElementById('home').click();play();
 }
 const switcher=button('Play Jade',()=>toggle(!manual));
 const toggleBoxes=button('Boxes on',()=>{boxes=!boxes;for(const v of views)v.update();redraw()});
 function input(action){
   if(!manual)toggle(true);
   if(!state.actors.every(a=>a.hp))toggle(true);
   manual.set(state.tick+1,action);play();redraw()
 }
 for(const [text,dir] of [['←',-1],['→',1]]){
   const b=button(text,()=>{},'Move '+(dir<0?'left (A)':'right (D)'));b.style.touchAction='none';
   b.setAttribute('aria-label',b.title);
   b.onpointerdown=e=>{if(!manual)toggle(true);play();held=dir;b.setPointerCapture(e.pointerId)};
   b.onlostpointercapture=()=>{held=0};
   b.onclick=e=>{if(!manual)toggle(true);if(!e.detail)play();for(let n=1;n<=(e.detail?3:7);n++)manual.set('walk'+(state.tick+n),dir)};
 }
 for(const [key,act] of [['J','attack'],['K','guard'],['L','parry'],['Space','dodge']]){
   button(act[0].toUpperCase()+act.slice(1),()=>input(act),key)
 }
 const detail=el('small','duelTip');
 tools.append(pad,training,toggleBoxes,detail);
 const ui={update(){
   switcher.textContent=manual?'Watch drill':'Play Jade';
   toggleBoxes.textContent=boxes?'Boxes on':'Boxes off';
   toggleBoxes.setAttribute('aria-pressed',boxes);
   pad.hidden=!!plan;
   toggleBoxes.className='boxes-toggle';
   if(plan){
     const key=plan.practice;
     const hint=key?' Tap '+key.action+' now or focus the arena and press Space at F'+key.min+'–'+key.max+' to set the timing.':'';
     detail.textContent='Jump to a frame or scrub.'+hint;
     canvas.setAttribute('aria-label',previous.title+'. '+previous.watch+hint);
     if(key)canvas.setAttribute('aria-keyshortcuts','Space');else canvas.removeAttribute('aria-keyshortcuts');
     return;
   }
   canvas.removeAttribute('aria-keyshortcuts');
   canvas.setAttribute('aria-label','Jade and Ember spar on a circular practice stage. In manual mode use A and D to move, J to attack, K to guard, L to parry and Space to dodge.');
   detail.textContent=manual?'A/D move · J attack · K guard · L parry · Space dodge. Ember approaches and strikes. Focus the arena for keys.':'Auto drill · Cyan target, orange strike, yellow immunity. Play Jade to take control.';
 }};
 views.add(ui);set(initial,initialValues);
 canvas.onkeydown=e=>{
  if(plan){
    if(plan.practice&&e.key===' '){e.preventDefault();if(!e.repeat)listen()}
    return;
  }
  const key=e.key.toLowerCase(),a={j:'attack',k:'guard',l:'parry',' ':'dodge'}[key];
  if(a||key==='a'||key==='d'){e.preventDefault();if(e.repeat)return;if(a)input(a);else{if(!manual)toggle(true);play();held=key==='a'?-1:1}}
 };
 canvas.onkeyup=e=>{if(['a','d'].includes(e.key.toLowerCase()))held=0};
 canvas.onblur=()=>held=0;
 function draw(seconds,paused){
   frame=Math.floor(seconds*60+.00001);
   if(!manual||plan)frame%=240;
   if(plan)state=plan.frames[frame];
   else if(frame<state.tick)replay();
   while(!plan&&state.tick<frame){
     if(manual&&held&&state.tick>=frame-7)manual.set('walk'+(state.tick+1),held);
     step(state,k,mode,manual)
   }
   arena.draw(state,k,boxes);
   const [a,b]=state.actors;
   state.actors.forEach((v,i)=>{
    const ba=bars[i];ba.label.textContent=names[i]+' · '+v.hp+' HP · '+(v.label||phase(v,k))+
      (k.effect==='barrier'&&i?' · barrier '+v.shell:v.gray?' · recoverable '+v.gray:v.pulses?' · pulses '+v.pulses:'');
    ba.hp.style.width=100*v.hp/k.health+'%';ba.energy.style.width=v.energy+'%';
    ba.energy.hidden=!!plan&&!v.gauge;
    ba.energy.title=v.gauge||Math.floor(v.energy)+' stamina';
   });
   if(plan){
     head.style.left=(frame/239*100)+'%';
     read.textContent='F'+String(frame).padStart(3,'0')+' · ' +Math.abs(b.x-a.x).toFixed(2)+' u · '+state.note;
     timing.textContent=state.spoken;
     events.textContent=state.events.slice(-2).map(([at,text])=>'F'+at+' '+text).join('   ·   ')||'The exchange begins on frame 36.';
     return;
   }
   const total=Math.max(76,k.start+k.active+k.end);
   cursor.hidden=a.act!=='attack';cursor.style.left=(a.age/total*100)+'%';
   read.textContent='F'+String(frame).padStart(3,'0')+'  ·  '+(b.x-a.x).toFixed(2)+' u  ·  '+(state.freeze?'Freeze '+state.freeze:state.note);
   const adv=k.stun-k.end-k.active;
   timing.textContent='Jade · Wind-up '+k.start+'  /  Active '+k.active+'  /  Recovery '+k.end+' f · First-hit lead '+(adv>=0?'+':'')+adv+' f';
   events.textContent=state.events.slice(-3).map(([f,v])=>'F'+f+' '+v).join('   ·   ')||'The exchange begins on frame 36.';
 }
 return {set,draw,reset(){held=0;manual?.clear();replay()},dispose(){views.delete(ui);arena.dispose()},
   saveTime:seconds=>manual?0:seconds%4,
   saveView:()=>({boxes,manual:!!manual}),
   restoreView(data,here){
     if(!data)return;
     boxes=data.boxes!==false;
     if(here&&data.manual===true&&!plan)manual=new Map();
     for(const v of views)v.update();
   }
 };
}
window.guide={title:'Combat system design',noun:'drills',intro:'Watch the four-second drill, slow it down or use Step. Each frame (f) is 1/60 s and each floor mark is half a unit (u). First-hit lead assumes a clean first-frame strike. Play Jade opens free sparring on the original drills. In coached drills, use the numbered markers, event log or a timed response. Scrub or step to follow either fighter. Restart clears free-play inputs. These are adjustable training rules, independent of any specific game.',description:'A live 3D combat drill with two armored sparring partners.',animated:true,sources,items,pairs,mount,
  timeline:()=>manual?null:{length:4,step:1/60,label:n=>'F'+String(n).padStart(3,'0')+' · '+(n/60).toFixed(2)+' s'},
  inactive:(s,v)=>s.id==='counter-breaker'&&!v[0]?{1:'Choose Try to break to time Ember’s input.'}:
    s.id==='hit-confirm'&&!v[0]?{3:'Set the probe to Blocked to choose the response to a guard.'}:{},
  openPausedAt:(s,v)=>s.mode==='study'?window.makeExchange(s,v).focus/60:0
 };
})();
