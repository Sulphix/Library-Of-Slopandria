// Each note names its source keys separately from the proposed experiment.
(()=>{
const guide=window.guide;
guide.scope="The arena runs at 60 simulation ticks per second. Timing, bonuses, thresholds and rounding are local design choices. The glossary explains community vocabulary and uses JavaScript. Developer notes show how particular shipped versions or tests implemented a rule. They are historical examples.";
Object.assign(guide.sources,{
  "fighter": [
    "Riot · 2XKO 1.1.3, attack-state corrections",
    "https://2xko.riotgames.com/en-us/news/game-updates/2xko-patch-notes-1-1-3-mar-10-2026/"
  ],
  "punish": [
    "Riot · Live balance philosophy",
    "https://2xko.riotgames.com/en-us/news/dev/2xko-live-balance-philosophy/"
  ],
  "icombo": [
    "Riot · 2XKO 1.2.5, cancel inputs",
    "https://2xko.riotgames.com/en-gb/news/game-updates/2xko-patch-notes-12-5-july-23-2026/"
  ],
  "comboalt": [
    "The Complete KI Guide · Health and scaling",
    "https://ki.infil.net/basics.html"
  ],
  "ib": [
    "Riot · Alpha Lab 2, Push Assist",
    "https://2xko.riotgames.com/en-gb/news/game-updates/whats-new-in-alpha-lab-2/"
  ],
  "hitstop": [
    "PlayStation · Developers on God of War combat",
    "https://blog.playstation.com/2022/10/04/game-developers-explain-what-makes-god-of-war-2018s-combat-tick/"
  ],
  "juice": [
    "Epic · Gameplay effects and cosmetic cues",
    "https://dev.epicgames.com/documentation/unreal-engine/gameplay-attributes-and-gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine?application_version=5.2"
  ],
  "stam": [
    "Bandai Namco · Stamina gauge and actions",
    "https://en.bandainamcoent.eu/elden-ring/news/elden-ring-starter-guide-tips-know-playing-the-game"
  ],
  "hades": [
    "Nintendo · Damage percentage and launch",
    "https://www.smashbros.com/wiiu-3ds/en-uk/howto/entry1.html"
  ],
  "invin": [
    "Riot · 2XKO 1.1.5, parry restrictions",
    "https://2xko.riotgames.com/en-us/news/game-updates/2xko-patch-notes-1-1-5/"
  ],
  "approach": [
    "Epic · Gameplay abilities, costs and cooldowns",
    "https://dev.epicgames.com/documentation/en-us/unreal-engine/understanding-the-unreal-engine-gameplay-ability-system"
  ],
  "shieldAlt": [
    "Nintendo · Shield depletion and dodging",
    "https://www.smashbros.com/wiiu-3ds/sp/en-uk/howto/entry3.html"
  ]
});
guide.studies=[
  ["phases startup active recovery","Count intervals from an explicit frame","fighter start","Riot documents fixes to the exact frame when attacks enter recovery. The state determines which reaction is allowed. In Anatomy of a swing, the command starts on F36. Eighteen preparation ticks occupy F36–53 and the first active tick is F54.","Step across F54. The lab freezes the pose on impact. Count active simulation ticks separately from the displayed frame counter."],
  ["anticipation charge","A tell and a charge are independent","hitstop charge","The PlayStation developer discussion describes additional visual warnings for incoming attacks. A charge has a different purpose when extra preparation increases damage.","Compare Tell exaggeration with Charge time. Record the first contact frame and health loss. Ask which of those two outcomes should change."],
  ["tempo buffer","The frame when a queued input expires","buffer icombo","The buffer drill lasts 18 + 6 + 19 ticks, plus five ticks of hitstop. The fighter is ready at F84. The next request arrives at F76, and the queue accepts an input on its deadline. Extra rules can also prevent accidental cancels, as in Riot’s directional change.","Try buffers of seven and eight. The shorter expires on F83. The longer reaches F84 and starts a second swing. Use the default timing."],
  ["hitbox hurtbox inner disjoint","Calculate contact before playback","punish hit hurt","Subtract the target radius from the gap between centers to find the near edge. Add it for the far edge. The near edge must be within reach and the far edge must extend to the inner boundary. The attack interval must have positive length.","In Hitbox reach the default gap after the lunge is 2.71 units. With radius 0.39, a reach of 2.30 falls short and 2.35 connects."],
  ["approach lunge retreat","Which movement changes exposure?","space punish","A lunge moves the vulnerable body along with the blade. Extending only the weapon leaves the attacker in place. Walking here covers speed divided by 60 each tick until another state or a boundary intervenes.","Follow the cyan body relative to the floor. Match the tip’s final position in two trials and compare where the fighter ends up."],
  ["whiff punish counter","A late hit is not always a punish","fighter whiff counter","Riot’s timing corrections distinguish interruptions from punish opportunities. This lab checks what the target was doing before the hit. It awards different bonuses during wind-up and recovery. A hit after the target is idle gets neither.","Reduce recovery in the punish drill. Compare the label and damage when Ember lands before and after the return to idle."],
  ["late-contact stagger advantage blockstun","Derive the frame advantage","punish adv late","On the first active tick, subtract active time and recovery from the target’s stun. In Frame advantage the starting lead is 32 − 6 − 19 = 7 ticks. Contact three active ticks later leaves three fewer ticks to wait. Shared hitstop cancels in the difference.","Compare both returns to idle. For shield contact use block stun. The strip estimates a clean first-frame hit and excludes cancels, armor and knockdowns."],
  ["push corner block-push","Passive recoil versus a defensive action","ib push","The training lane pushes a struck fighter automatically. Its block setting scales that movement. In Riot’s Alpha Lab 2, Push Assist was an intentional input tied to an assist cooldown. That gives the defender a timing and resource decision.","Compare the first and second gaps. Decide whether you need a built-in recoil distance, a defensive command or both."],
  ["block chip","Track health and guard separately","shieldAlt chip","Blocking can prevent a direct hit while still spending defense or health. Here ordinary chip is the nearest integer to base damage times the selected fraction. A successful block at 18 damage and 15% costs three HP.","Keep guard reserve high and change only chip. Check health independently from the gold stamina bar."],
  ["guard-cost break pressure","Define the breaking point","stamina shieldAlt","Bandai Namco describes changes to guarding costs. Nintendo documents a shrinking shield that can break. Here each contact spends a numeric reserve. Exactly zero breaks guard and admits a full hit.","In Guard break set the cost to 37. Compare starting reserves of 37 and 38. For repeated attacks also account for refill time."],
  ["parry failed-parry","When does the parry window close?","invin parry","A parry can be restricted by when it is available and how long it lasts. The Parry window drill starts defense on F48. The sword connects on F54, six ticks later. A seven-tick window includes offsets zero through six.","Change seven ticks to six. The same F54 strike now deals 18 HP. In Missed parry, inspect the exposed state between the window ending and the hit."],
  ["dodge dodge-start dodge-distance","Overlap and immunity are different tests","shieldAlt safe","A directional dodge can carry a fighter away. This model separately tests whether incoming strikes should be ignored. It repeats that test on each active tick until the swing connects or ends.","In Dodge i-frames set travel to zero. Check protection on the last active tick. Test movement alone by reducing immunity to zero."],
  ["trade armor","What can interrupt an attack?","armor fighter","The KI reference describes armor that can absorb a hit without preventing damage. This drill uses a damage threshold instead of a hit count. Both contacts in a trade are collected before the first reaction changes either fighter’s state.","In Armor threshold the opening counter deals 25 HP after rounding. Compare limits of 24 and 25. Check both the HP loss and whether Ember finishes the swing."],
  ["down wake","Where does protection end?","down safe shieldAlt","The grounded period here prevents a second hit. Standing protection can continue after that period. This is separate from allowing movement or an attack immediately on standing.","Set wake-up safety to zero. Vary the second input until it lands just after standing. Restore protection and leave that input unchanged."],
  ["link cancel","Can the next move start before recovery ends?","icombo cancel link","A link leaves the first action intact. A cancel authorizes early replacement. The drill checks for contact and allows the cancel only at the beginning of recovery. Riot’s dash-cancel example shows how input direction can be another condition.","Use the event list to distinguish an accepted cancel from a buffered attack. Keep the second command fixed and close the window."],
  ["scaling repeat escape","A chain can fail three different ways","comboalt punish","The next attack must be permitted, still be in reach and arrive before stun ends to count toward the same chain. The scaling drill retains 72% per additional hit. It rounds 18 × 0.72 to 13 on the second hit. Games can use other scaling schedules.","If total damage drops, count the events. Distinguish fewer hits from weaker hits. Check the gap and defender state before changing the multiplier."],
  ["health","Damage can serve different win conditions","hades comboalt","Fixed-health combat has discrete breakpoints. With 26 damage per hit, three strikes remove 78 HP. In a launch-based system, damage can instead change how far the target travels.","Compare 78 and 79 starting health. The fourth hit arrives before the loop ends. Specify what counts as a defeat before requesting a damage curve."],
  ["stamina regen","When does the resource start recovering?","stam approach","Bandai Namco’s starter guide documents regeneration and loss of stamina-consuming actions at zero. In this lab the cost is paid when the swing begins. Refill requires idle time after a delay measured from spending.","At 60 simulation ticks per second a refill rate of 30 restores half a point per eligible tick. Compare two rhythms at the same cost and watch for exhausted."],
  ["freeze sparks shake","Separate the hit from its presentation","hitstop juice quake","The God of War developers describe holding the contact poses. Epic’s gameplay cues provide a separate channel for effects such as sound or particles. Here the pose can freeze while sparks and camera displacement continue.","Compare a short freeze with a long spark burst. The same isolated strike should remove the same HP. Freeze can still change whether a later timed input succeeds."]
];
})();

// Further readings tied to the interactive studies below.
(() => {
  const g=window.guide;
  Object.assign(g.sources,{
    "tip":["Fighting Game Glossary · Tipper","https://glossary.infil.net/?t=Tipper"],
    "clean":["Fighting Game Glossary · Clean hit","https://glossary.infil.net/?t=Clean+Hit"],
    "sour":["Fighting Game Glossary · Sour spot","https://glossary.infil.net/?t=Sour+Spot"],
    "zoning":["Fighting Game Glossary · Hitbox","https://glossary.infil.net/?t=Hitbox"],
    "effects":["Epic · Gameplay effects and durations","https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine"],
    "lifeStealRules":["Riot Games · Which attacks heal in patch 10.23?","https://www.leagueoflegends.com/en-us/news/game-updates/patch-10-23-notes/"],
    "stealing":["Guild Wars 2 Wiki · Life stealing","https://wiki.guildwars2.com/wiki/Life_stealing"],
    "barrier":["Guild Wars 2 Wiki · Barrier","https://wiki.guildwars2.com/wiki/Barrier"],
    "reduction":["Guild Wars Wiki · Damage reduction","https://wiki.guildwars.com/wiki/Damage_reduction"],
    "gray":["Fighting Game Glossary · Recoverable life","https://glossary.infil.net/?t=Recoverable+Life"]
  });
  g.studies.push(
    ["tipper close-hit sour-spot","Where did the hit land?","tip clean sour","The fighting game terms distinguish which part of an attack gives a different result. Here an orange attack includes a gold region. Damage is chosen by the nearest edge of the cyan target, clamped to the attack span. These teaching multipliers do not describe a commercial game.","Pause on the first active frame. Compare 160 and 55 percent at the same tip contact. Reduce the gap until both return to base damage."],
    ["flat-reduction percent-reduction barrier","What happens to small hits?","reduction barrier","Fixed subtraction applies to every clean hit. Percentage mitigation rounds the remaining amount per hit. A barrier is a finite pool. All three are independent of reaction armor, which determines whether a hit interrupts an action.","At 24 damage compare an 8 point subtraction, a 50 percent reduction and a 30 point pool over two hits. Check the event log."],
    ["periodic recoverable lifesteal","When does the health change?","effects gray stealing lifeStealRules","A timed pulse, a recovery window and a transfer on contact put health changes at different points in a fight. Which hits count? In patch 10.23, Riot included physical damage from on-hit effects in life steal. This drill uses only health removed by a direct hit. Healing stops at full health. The timer keeps counting during hitstop.","Record both health totals at contact, fifteen frames later and after the quiet period. Compare the changes to the events before closing the drill."]
  );
})();

// Controlled exchanges. Each group links its implementations to the rules
// they illustrate. Controls are deliberately local to a topic so saved skill
// exports contain only the parameters that the trainer actually exercises.
(() => {
 'use strict';
 const g=window.guide;
 const ki='https://ki.infil.net/',wiki='https://wiki.guildwars2.com/wiki/';
 Object.assign(g.sources,{
   airRoute:['The Complete KI Guide · Air dashes and redirects',ki+'omen.html'],
   tri:['Infil · Jump into a downward dash','https://glossary.infil.net/?t=Tri-Jump'],
   sideRules:['Infil · Cross-up protection','https://glossary.infil.net/?t=Cross-up+Protection'],
   emptyJump:['Infil · Empty jumps','https://glossary.infil.net/?t=Empty+Jump'],
   autoAim:['Infil · Automatic correction of facing','https://glossary.infil.net/?t=Auto-Correct'],
   capCommands:['Capcom · Joystick rolls, charge directions and timing','https://game.capcom.com/cfn/sfv/column/131406?lang=en'],
   readInputs:['Andrea Demetrio · Motion recognition, button intervals and priority','https://andrea-jens.medium.com/i-wanna-make-a-fighting-game-a-practical-guide-for-beginners-part-6-311c51ab21c4'],
   kof15:['SNK · KOF XV normal attacks, directions and button pairs','https://www.snk-corp.co.jp/webmanual/kofxv/en/howtoplay2.php'],
   kof:['SNK · Guards, throws, cancels and power in KOF XIV','https://www.snk-corp.co.jp/us/games/kof-xiv/webmanual/howtoplay2.php'],
   rev:['SNK · Just Defense, REV Guard and overheating','https://www.snk-corp.co.jp/us/games/fatalfury-cotw/guide/'],
   gg:['Arc System Works · Burst, Tension and R.I.S.C.','https://www.guiltygear.com/ggst/en/battle/systems/'],
   kih:['The Complete KI Guide · Guard direction and jumping',ki+'basics.html'],
   kia:['The Complete KI Guide · Overheads, normals and frame traps',ki+'basics2.html'],
   kit:['The Complete KI Guide · Throws, knockdown and safe jumps',ki+'basics3.html'],
   kis:['The Complete KI Guide · Armor, wall splat and stagger',ki+'basics4.html'],
   kirk:['The Complete KI Guide · Layered armor and projectiles',ki+'raam.html'],
   kic:['The Complete KI Guide · Combo breakers and lockouts',ki+'cbreaker.html'],
   kik:['The Complete KI Guide · Counter breakers',ki+'cbreaker2.html'],
   kie:['The Complete KI Guide · Enders, potential damage and combo length',ki+'combo4.html'],
   kir:['The Complete KI Guide · Air recapture',ki+'shinhisako.html'],
   jim:['The Complete KI Guide · Committing on block',ki+'mira.html'],
   profile:['Crow’s Nest Studio · Hitbox design and low profiles','https://blog.crowsneststudio.org/posts/hitboxes/'],
   pressureRule:['Capcom · The timing of blocks and guaranteed punishes','https://game.capcom.com/cfn/sfv/column/131611?lang=en'],
   juggleRule:['Capcom · Air combo counts (PDF)','https://game.capcom.com/cfn/sfv/as/pdf/en/adjustmentsce202102ver.pdf?20220329_2=&h=04997d2b3008c26f290cb2b2287786a7#page=2'],
   tickThrow:['Dustloop · Tick throws and post-block protection','https://www.dustloop.com/w/Tick_Throw'],
   clash:['Dustloop · BlazBlue projectile clashes','https://www.dustloop.com/w/BBCF/Mechanics'],
   stages:['Riot · 2XKO test rules for launches and reaction limits','https://2xko.riotgames.com/en-us/news/game-updates/whats-new-in-alpha-lab-2/'],
   shotRule:['Riot · 2XKO projectile rules in 1.1.1','https://2xko.riotgames.com/en-us/news/game-updates/2xko-patch-notes-1-1-1-jan-20-2026/'],
   shotArc:['Epic · Projectile speed, gravity, bounce and homing','https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/UProjectileMovementComponent?application_version=5.5'],
   reflect:['Nintendo · Reflecting projectiles','https://www.smashbros.com/wii/en_us/characters/fox.html'],
   mel:['Riot · Lessons from redesigning a reflect ability','https://www.leagueoflegends.com/en-gb/news/dev/dev-mel-midscope/'],
   hitMarkers:['Riot · Clarity and visible hit regions','https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/'],
   powerLaw:['Epic · Radial damage and falloff','https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Game/Damage/ApplyRadialDamagewithFalloff'],
   kb:['SmashWiki · Weight and knockback growth','https://www.ssbwiki.com/Knockback'],
   gameRoles:['Epic · Ability costs, commitments and cooldowns','https://dev.epicgames.com/documentation/unreal-engine/using-gameplay-abilities-in-unreal-engine'],
   piles:['Epic · Applying, stacking and overflowing status effects','https://dev.epicgames.com/documentation/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine?lang=en-US'],
   returns:['Blizzard · Diminishing returns in the Midnight update','https://news.blizzard.com/en-us/article/24244455/midnight-pre-expansion-content-update-notes'],
   defiance:['ArenaNet · Combining control against a wyvern’s takeoff','https://www.guildwars2.com/en-gb/news/meet-the-wyvern-in-guild-wars-2-heart-of-thorns/'],
   marks:['Riot · A four-stack stun and a protected interval','https://www.leagueoflegends.com/en-us/champions/braum/'],
   ailments:['Bandai Namco · Status ailment gauge','https://en.bandainamcoent.eu/elden-ring/news/elden-ring-nightreign-starter-manual-ps5'],
   stack:['Guild Wars 2 Wiki · Duration and intensity',wiki+'Stacking'],
   weak:['Guild Wars 2 Wiki · Vulnerability',wiki+'Vulnerability'],
   cleanStatus:['Guild Wars 2 Wiki · Removing harmful conditions',wiki+'Condition'],
   poisoned:['Guild Wars 2 Wiki · Healing penalties',wiki+'Poisoned'],
   dazed:['Guild Wars 2 Wiki · Daze',wiki+'Daze'],
   slowed:['Guild Wars 2 Wiki · Movement impairment',wiki+'Crippled'],
   rooted:['Guild Wars 2 Wiki · Immobilization',wiki+'Immobile'],
   blinded:['Guild Wars 2 Wiki · The next attack misses',wiki+'Blinded'],
   ammo:['Guild Wars 2 Wiki · Stored uses and recharge',wiki+'Ammunition_System'],
   stability:['Guild Wars 2 Wiki · Stability',wiki+'Stability'],
   ward:['Guild Wars 2 Wiki · Aegis',wiki+'Aegis'],
   circles:['Guild Wars 2 Wiki · Area effects',wiki+'Area_of_Effect']
 });
 const knob=(label,min,max,d,unit,hint,step=1)=>[label,min,max,d,step,unit,hint];
 const frames=(label,min,max,d,hint)=>knob(label,min,max,d,' f',hint);
 const distance=(label,min,max,d,hint)=>knob(label,min,max,d,' u',hint,.05);
 const rate=(label,min,max,d,hint)=>knob(label,min,max,d,' u/s',hint,.1);
 const hp=(label,min,max,d,hint)=>knob(label,min,max,d,' HP',hint);
 const choose=(label,choices,d,hint)=>[label,0,choices.length-1,d,1,'',hint,choices];
 const count=(label,min,max,d,hint)=>knob(label,min,max,d,'',hint);
 const percent=(label,min,max,d,hint)=>knob(label,min,max,d,'%',hint);
 const options={
  damage:hp('Strike damage',4,35,18,'Health lost on an unguarded hit'),
  gap:distance('Starting gap',1.25,3,2.1,'Center to center along the lane'),
  reach:distance('Blade reach',1.1,3.8,2.25,'Distance from the attacker’s center'),
  input:frames('Input after cue',0,36,13,'Ember responds this many frames after frame 36'),
  stance:choose('Guard height',['Standing','Crouching'],1,'Hold this stance from the input onward'),
  windup:frames('Time to contact',8,30,18,'Preparation from frame 36 to the one-tick strike'),
  grabRange:distance('Grab range',.9,2.15,1.5,'Maximum distance between centers, including the edge'),
  escape:frames('Break offset',-4,17,5,'Zero presses at contact. Negative values are early'),
  window:frames('Break window',1,14,7,'The contact tick counts as the first opportunity'),
  block:frames('Block stun',6,32,18,'Frames during which ordinary actions stay unavailable'),
  follow:frames('Follow-up delay',14,42,21,'Count from the first blocked hit on frame 54'),
  jab:frames('Jab wind-up',2,14,6,'Frames before Ember’s reply can hit'),
  respond:frames('Reply offset',1,31,7,'Delay after the first impact on frame 54'),
  reserve:count('Ember meter',0,100,60,'Available at the start of the exchange'),
  resource:count('Jade meter',0,100,60,'Available at the start of the exchange'),
  price:count('Spend',10,95,50,'Pay only on a successful activation'),
  interval:frames('Contact spacing',24,64,35,'Frames between scheduled attacks'),
  rise:frames('Time down',12,50,30,'Count from frame 54 to the first standing tick'),
  cover:frames('Cover offset',10,54,27,'First active tick, counted from frame 54'),
  active:frames('Active span',1,16,6,'Consecutive ticks that can catch the rise'),
  reply:frames('Reversal wind-up',2,19,9,'The response starts on the first standing frame'),
  immunity:frames('Reversal safety',0,18,8,'Protection begins on the first frame of the reversal'),
  lag:frames('Landing lock',0,16,4,'Frames after touchdown until guarding is possible'),
  air:frames('Air time',26,60,42,'Time from takeoff to landing'),
  apex:distance('Peak height',.35,1.65,1.2,'Maximum height of the fighter’s feet'),
  test:frames('Intercept offset',8,70,21,'Jade attacks this many frames after takeoff on frame 36'),
  intercept:distance('Strike height',.4,2.15,1.4,'Center of the orange attack in world units'),
  after:frames('Cast recovery',4,58,34,'Unusable frames following the shot release'),
  speed:rate('Projectile speed',2.4,12,5,'Horizontal speed, evaluated at 60 ticks per second'),
  leap:frames('Jump offset',1,62,21,'Takeoff relative to the shot release on frame 54'),
  replyAt:frames('Response offset',1,68,34,'Start after the release on frame 54'),
  shieldFrames:frames('Response length',1,34,12,'The first response frame counts toward this duration'),
  walk:rate('Move speed',.6,6,3,'Distance per second when free to move'),
  bind:frames('Stun duration',6,45,20,'Time lost on an unprotected interruption'),
  duration:frames('Duration',10,110,60,'The last active frame is one before expiration'),
  base:hp('Base damage',1,12,6,'Direct health loss per strike'),
  hold:frames('Hold',1,24,12,'Length of the active window'),
  intervene:frames('Response delay',1,126,69,'Count from the first hit on frame 54'),
  penalty:percent('Reduction',0,95,60,'Percentage removed while the condition is active'),
  period:frames('Pulse interval',9,42,22,'Count from the first effect pulse'),
  tick:hp('Pulse damage',1,5,3,'Health removed per active layer on the shared pulse'),
  control:choose('Stun on',['First hit','Second hit','Third hit'],1,'Only this contact carries a control effect'),
  cost:count('Cost',1,100,35,'Meter spent per activation')
 };
 function series(group,engine,controls,preset,refs,heading,evidence,experiment,rows){
   const fields={...options,...controls};
   const ids=[];
   for(const [id,title,names,changes,why,watch,limit,prompt,verify] of rows){
     const keys=names.split(' '),rules={engine,...preset,...changes};
     const sliders=keys.map(key=>{
       const f=fields[key]?.slice();
       if(!f)throw Error(id+' missing '+key);
       if(rules[key]!==undefined)f[3]=rules[key];
       return f;
     });
     ids.push(id);
     g.items.push({id,title,group,keys,fields:sliders,mode:'study',preset:rules,refs,why,watch,limit,prompt,verify});
   }
   g.studies.push([ids.join(' '),heading,refs,evidence,experiment]);
 }
 series('Reading a guard','height',{
   duck:frames('Crouch time',2,28,12,'Duration of the smaller cyan box'),
   attack:choose('Incoming strike',['Overhead','Low'],0,'Both choices share a cue. The low arrives first'),
   spread:frames('Timing gap',2,20,12,'Frames from the early low to the slower overhead'),
   swap:frames('Stand offset',-5,25,5,'Switch up this many frames after the low could arrive')
 },{},'kof kih kia profile','Is the guard wrong, or did the attack miss?',
 'SNK distinguishes crouching and standing defense. The KI guide describes one common convention for mids, lows and overheads. The drill uses those flags only after the boxes overlap. Duck under a high strike instead changes the cyan region itself.',
 'Select one guard and replay both heights. In Duck under a high strike, watch how lowering the cyan box lets the attack pass without any contact flash.',[
  ['overhead','Overhead attack','stance windup input',{},
   'An overhead opens a crouching guard. Standing in time covers it even though the same blade still reaches the body.',
   'Pause on Contact. Switch to Standing and watch the HP bar stay full.',
   'A downward animation can be misleading if the actual block requirement is unclear.',
   'Give the overhead a distinct tell and require a standing guard. Preserve its reach and total damage.',
   'Replay standing, crouching and late guards against the same strike. Only a timely standing guard should block.'],
  ['low-strike','Low attack','stance windup input',{stance:1},
   'A low strike reaches under a standing guard. Crouch blocking covers the feet before contact.',
   'Try Standing. Restore Crouching and delay the input until one frame after the attack.',
   'Lows can be hard to distinguish when the camera or effects hide the attacker’s lower body.',
   'Require crouch block on the low strike and keep other attack classes unchanged.',
   'Hold each guard against the same low. Check the first and last valid input frames.'],
  ['mid-strike','Mid attack','stance windup input',{},
   'Either guard height stops a mid in this ruleset. A player can keep their preferred stance if they recognize the attack.',
   'Test both guard choices at the same time. Move the input later than the wind-up to let the attack through.',
   'Some fighters use “mid” for a move that beats crouching. Name the actual block rule in a specification.',
   'Allow both guard heights to stop this move. Preserve the active frame and startup pose.',
   'Compare all standing, crouching and late-guard cases. Distinguish a blocked overlap from a miss.'],
  ['duck-high','Duck under a high strike','input duck windup',{},
   'Lowering the vulnerable region lets a high swing pass overhead. The smaller box still accepts a low hit.',
   'At contact, check for air between the cyan top edge and orange bottom edge.',
   'Here the crouch changes the collision region on the input frame. A transition animation may need several frames.',
   'Shrink the vulnerable region for a low-profile move. Preserve the attack path and all other hit rules.',
   'Measure both vertical bounds before, during and after the crouch. Only actual separation should prevent contact.'],
  ['guard-switch','Timed high–low guard','attack spread swap',{},
   'An early low and a late overhead can both be covered by one timed switch from crouching to standing.',
   'Test both attacks without moving Stand offset. Then set the offset to zero and try the low again.',
   'A delayed low or a faster overhead can defeat the same sequence. This test assumes known timing and no throw.',
   'Model a timed guard sequence against an early low and a later overhead. Keep the two attack cues aligned.',
   'Sweep the switch frame across both impacts. Report the overlap of timings that block either choice.']
 ]);
 series('Throws and escapes','grabs',{
   gap:distance('Starting gap',.95,2.4,1.3,'Center distance at the beginning of the throw drill'),
   evadeAt:frames('Avoidance offset',-16,6,-5,'Negative values begin before the grab'),
   travel:distance('Roll travel',0,1.6,.35,'Distance over a 22-frame retreat'),
   retreat:distance('Bait distance',0,1.6,.65,'Jade steps back in the 18 frames before Ember reaches'),
   miss:frames('Throw recovery',6,35,23,'Occupied ticks after a missed grab'),
   returnAt:frames('Counter delay',5,42,15,'Time from the grab check until Jade’s counter lands'),
   protect:frames('After-block protection',0,14,4,'Extra ticks during which a new grab is invalid')
 },{gap:1.3,damage:23,grabRange:1.5,window:7,escape:2},'kof kit tickThrow','Why can a throw beat a block and still miss?',
 'The KOF XIV manual describes close throws, a timed throw escape and special throws without that escape. The KI guide also distinguishes recovery on a miss. In this lane grabs compare centers once on frame 54. A tick throw instead follows a blocked jab. Protection after the block is adjustable.',
 'Put Ember inside the grab range. Compare the same escape timing against a normal and a special throw. Then move just beyond the range and check what happens before any escape is needed.',[
  ['normal-throw','Throw through guard','grabRange gap damage',{},
   'A close grab catches a fighter who keeps blocking. Once the hold begins, the exchange pauses briefly before the throw deals damage.',
   'Keep Ember’s shield raised. Increase the starting gap past the grab radius.',
   'This trainer checks the distance between centers once. Games with moving grab boxes can catch a different set of positions.',
   'Add a close throw that ignores ordinary guard but still respects range. Keep the opponent’s guard input intact.',
   'Compare the exact range boundary with one step farther out. Check that the grab applies damage once.'],
  ['throw-tech','Throw break','escape window gap',{},
   'A throw tech releases both fighters when the defender responds during the capture window.',
   'Try offsets 6 and 7 with the seven-frame window. Follow both fighters after separation.',
   'Early inputs expire immediately in this model. A buffered throw input would change the first accepted frame.',
   'Add a timed escape after a normal grab. Preserve the grab range and walk speeds.',
   'Check a premature input, both window edges and a late input. Verify that success cancels damage and releases both fighters.'],
  ['command-throw','Unbreakable command throw','gap grabRange damage',{},
   'A special grab can deny the usual button escape. Here Ember tries to break on the third tick and still gets thrown.',
   'Compare the rejected break with an ordinary throw break. Increase the gap to escape before capture.',
   'Special command throws have different rules across games. A move without a break needs readable ways to avoid it.',
   'Make this special grab ignore the ordinary break command. Preserve its range, damage and avoidance options.',
   'Test a valid normal escape input after capture and a separate attempt outside the grab range. Only the latter should avoid the throw.'],
  ['throw-roll','Strike immunity against a throw','evadeAt travel grabRange',{evadeAt:-8},
   'A roll can ignore strikes while remaining throwable. Moving out of reach can still save the rolling fighter.',
   'Look for yellow at the grab frame. Increase travel until Ember escapes by distance.',
   'Yellow here protects against strikes. Other games give the same roll additional protection against throws.',
   'Separate strike immunity from throw immunity on a moving roll. Keep the movement curve fixed.',
   'Compare a grab during strike immunity at close range and after leaving throw range.'],
  ['throw-jump','Jump out of a throw','evadeAt apex air',{},
   'A grounded grab misses when the target has actually left the floor. A late jump leaves a short chance to be caught.',
   'Move takeoff from one frame before the grab to the grab frame. Check Ember’s feet.',
   'This drill checks height. Other games grant throw immunity during jump preparation or allow separate air grabs.',
   'Scope this throw to grounded targets and preserve the original jump arc.',
   'Replay before takeoff, during flight and after landing. Record the first tick ineligible for a grounded grab.'],
  ['tick-throw','Tick throw','follow block protect',{follow:24},
   'A light blocked strike encourages the defender to stay put. The throw works once block stun and throw protection have both expired.',
   'Set the follow-up to 21 and 22 with the starting settings. The jab keeps the fighters in range.',
   'Longer protection or an active escape can defeat the setup. The training defender holds guard after the jab.',
   'Follow a blocked light attack with a close throw. Preserve block stun and add an explicit post-block protection interval.',
   'Probe the final locked frame, each protection boundary and the first legal grab tick.'],
  ['shimmy','Shimmy and punish','retreat miss returnAt',{},
   'Jade steps back to draw a grab into empty space, then returns a longer strike while Ember is recovering.',
   'Watch the grab miss and move the counter past the first frame when Ember can guard.',
   'A short step gets grabbed. Too much retreat leaves even the reply out of reach.',
   'Bait a throw with a small retreat and punish its recovery. Keep the grab radius and counter reach fixed.',
   'Sweep the retreat distance and counter delay. Distinguish getting grabbed, punishing, being blocked and missing the reply.']
 ]);
 series('Gaps in pressure','pressure',{
   rest:frames('Jade recovery',5,42,26,'Occupied frames after the one active tick'),
   recoil:distance('Block separation',0,1.3,.25,'Distance added on the first block')
 },{},'pressureRule kia guard','Can a jab fit between two attacks?',
 'Capcom describes punishes in terms of who recovers first. A true blockstring keeps Ember locked. A frame trap leaves time to begin a response but catches the response before it becomes active. In this model, a six-frame wind-up means six preparation ticks and contact on the next tick.',
 'Set block stun to 18 and jab wind-up to 6. Try follow-ups at offsets 17, 18, 23, 24 and 25. Look for uninterrupted guard, an interrupted jab, a trade and a successful reply.',[
  ['blockstring','True blockstring','follow block recoil',{follow:16,jab:6,recoil:0},
   'The next strike lands while the first block still holds. Ember never reaches the first frame when a jab is available.',
   'Step from a follow-up delay of 17 to 18. The first free input changes the outcome.',
   'A defensive action allowed during block stun can still escape this sequence. The defender here always tries a jab once free.',
   'Create uninterrupted pressure against a held guard. Preserve the two individual strikes and their damage.',
   'Check that ordinary responses cannot begin between the two contacts. Shorten block stun by one frame at the boundary.'],
  ['frame-trap','Frame trap','follow block jab',{},
   'Ember gets a turn long enough to begin a jab. Jade’s second strike reaches Ember before the jab can hit.',
   'With the original spacing compare jab wind-ups of 2, 3 and 4. Look for a jab, trade and interruption.',
   'A faster response, invulnerable option or continued block changes the result. A frame trap depends on the reply.',
   'Leave a small actionable gap before the second strike. Keep the attack damage and reach fixed.',
   'Verify that a slow jab starts and loses. Test the equal-contact trade and a faster response separately.'],
  ['block-punish','Punish after blocking','rest block jab recoil',{block:15},
   'After blocking, Ember can hit a recovering attacker only if the jab is ready in time and can still reach.',
   'Compare Jade’s ready frame with Ember’s jab. Increase separation until a timely response misses.',
   'The defender responds immediately on becoming free here. A player may need to buffer the response to match that timing.',
   'Expose a blocked heavy attack to a fast reply. Preserve successful hit stun and use the actual separation after block.',
   'Test the last recovery tick, the first guard tick and a reply that is fast enough but too short.']
 ]);
 series('Active defense','defenses',{
   respond:frames('Guard offset',-16,9,-2,'Negative values guard before the frame 54 strike'),
   just:frames('Perfect interval',1,12,4,'The first few ticks of a raised guard count as precise'),
   gain:hp('Health returned',1,25,8,'Restored immediately after a precise block'),
   remaining:hp('Ember remaining',1,25,5,'Health at the beginning of the exchange'),
   chip:percent('Chip fraction',0,100,35,'Fraction of base damage rounded to whole HP'),
   lethal:choose('Can chip defeat?',['No','Yes'],0,'Stop at one HP or allow the block to end the round')
 },{},'rev kof chip','Does the block reward timing or still threaten defeat?',
 'The Fatal Fury guide describes a timed guard that restores some health. SNK’s KOF manual distinguishes chip from certain special attacks and damage-free blocks. The healing amount, early guard penalty and one-HP floor tested here are local policies.',
 'Vary when Ember raises the shield. Distinguish an early block, a precise block and being hit. In Chip knockout, keep the same hit and switch just the last-HP policy.',[
  ['just-defend','Precise block','respond just gain',{},
   'Blocking just before contact can reward precision. In this drill Ember recovers health, an early guard loses four HP to chip, and a late guard takes the full hit.',
   'With a four-frame interval try offsets −4, −3, 0 and 1. Compare Ember’s health with the starting 70 HP.',
   'A reward window can be mistaken for an ordinary block unless the cue and resource change are clear.',
   'Reward a last-moment block with a small heal. Preserve the normal shield and incoming attack.',
   'Compare early, precise and late inputs, including the first accepted frame. Confirm the heal stays below maximum health.'],
  ['chip-finish','Chip knockout','remaining chip lethal damage',{},
   'Small damage through a guard can finish a round if the health rule allows it. A one-HP floor keeps defense viable against the last point.',
   'Keep Ember at five HP and change only Can chip defeat. Compare the knockout with the surviving sliver.',
   'If repeated blocking is safe at one HP, a different rule may be needed to end defensive stalemates.',
   'Specify whether damage through guard can finish a round. Leave ordinary hits and damage rounding intact.',
   'Compare chip just below, equal to and above the remaining health. Verify that only guard damage uses the chosen floor.']
 ]);
 series('Spending under pressure','defenses',{
   shove:distance('Push distance',0,1.6,.95,'Jade is moved back when the defensive input succeeds'),
   risk:percent('Risk per block',5,70,30,'Two block gains cap at 100% before a clean hit clears the gauge')
 },{interval:38,block:18},'kof rev gg ib','How can the defender change a pressure sequence?',
 'A guard cancel in KOF XIV spends power to replace a guard with another action. A REV Guard in Fatal Fury creates more separation. Guilty Gear’s R.I.S.C. increases the danger of taking a hit after guarding. These drills isolate the action, the distance and the accumulated damage risk.',
 'Leave the same input time and reduce the meter below the cost. Inspect whether a counter, a forced retreat or another hit follows the first block.',[
  ['guard-cancel','Guard cancel counter','respond reserve price block',{},
   'A defender can spend meter during block stun to replace the rest of the block with a counter. A successful response pushes Jade away before the next attack.',
   'Try timing the counter on frame 71 and again on 72. Restore the timing and run short of meter.',
   'This counter has protected startup and reaches at the starting gap. Other counters can be baited or blocked.',
   'Allow a paid defensive counter only while locked in guard. Preserve ordinary block and guard recovery.',
   'Test a valid cancel, a late one and a shortfall of one meter unit. Only the valid request may spend meter.'],
  ['pushblock','Pushblock','respond shove reserve price',{},
   'An active push during block stun creates space. A failed follow-up from Jade can buy Ember a turn without dealing damage.',
   'Reduce Push distance below the spare reach of the next swing. Check both meter and health.',
   'A long weapon may still cover the new gap. This version moves the attacker and uses a separate meter.',
   'Add a paid push away from block stun. Preserve the blocked attack and the defender’s starting position.',
   'Keep the follow-up fixed and verify whether its hit region reaches after a short push and a long push.'],
  ['guard-risk','Risk from repeated blocks','risk damage interval',{interval:35},
   'Each block adds to a risk gauge. Losing the next exchange then costs more health, even though the previous blocks prevented direct damage.',
   'Watch the gold bar after two blocks. Compare Ember’s loss on the third strike with base damage.',
   'The gauge has no decay here. A longer round might need a way to reduce risk by escaping pressure.',
   'Build a capped damage-risk gauge on block. Keep blocked attacks harmless and consume the accumulated risk on the next clean hit.',
   'Check the base hit, two-block bonus, cap and reset. Record health separately from risk.']
 ]);
 series('Wake-up decisions','rising',{
   shift:distance('Roll distance',0,1.7,.85,'Travel during the last 18 grounded frames'),
   hang:frames('Air attack remaining',1,8,4,'Frames between the jump strike and touchdown')
 },{active:6,reach:2.25,lag:4,hang:4,reply:10,immunity:14},'kit kih kia kof','What overlaps the first standing frame?',
 'A meaty attack covers the opponent’s return to play. A reversal starts as soon as the fighter can act. In a safe jump, the attacker lands and blocks before the invulnerable response can reach. The timing varies by game. Here grounded protection ends exactly on Rise and the drills begin during the knockdown.',
 'First slide the active window across the rise. Next try the protected response. In Safe jump keep its startup fixed and lengthen the time Jade is unable to guard after landing.',[
  ['meaty','Meaty on wake-up','cover active rise',{},
   'A strike already active when Ember stands can connect immediately. Starting too early lets the active interval end during knockdown.',
   'Hold the rise at frame 84. Start at offset 24 and then 25 with six active frames.',
   'A protected wake-up response or different rise time can defeat this setup.',
   'Place the active end of a strike across the first vulnerable wake-up frame. Keep the original damage and recovery.',
   'Check the final down tick, the first vulnerable tick and a strike whose last active frame ends just too soon.'],
  ['wake-roll','Roll away on wake-up','shift reach cover', {rise:30},
   'A retreat while rising changes the distance of the next contact. The same well-timed attack can miss the new position.',
   'Keep the strike across Rise. Compare half a unit of travel with a full unit.',
   'The roll here always completes before standing and cannot leave the lane. A corner or tracking attack can remove the escape.',
   'Move the defender during recovery without extending grounded immunity. Keep the incoming hit time unchanged.',
   'Compare a stationary rise and a rolling one. Test whether a longer strike can reach the new position.'],
  ['reversal','Invulnerable reversal','immunity reply cover active',{rise:30,cover:29,active:7,immunity:8},
   'Ember starts a response on the first standing tick. Protection can carry the fighter through an incoming strike until the reply hits.',
   'Shorten protection until the final active tick interrupts the response.',
   'Starting on the first possible frame and being invulnerable are separate properties. At equal timing this drill checks the reversal first.',
   'Enable a first-frame wake-up response with independently adjustable strike immunity. Keep the attacker’s timing fixed.',
   'Compare an unprotected reversal, safety ending during the strike and safety lasting through the full overlap.'],
  ['safe-jump','Safe jump','hang lag reply cover',{rise:30,cover:29,reply:10},
   'A late air strike threatens the rise. Against Ember’s protected reversal, Jade can land and guard before the counter reaches.',
   'Compare the Guard marker with Return. Try a three-frame response and then the original ten.',
   'A faster response can catch Jade before guarding. This example tests only the protected reversal branch.',
   'Time the end of a jump attack over the wake-up. Preserve the reversal and the landing restriction.',
   'Confirm a vulnerable rise would overlap the air strike. Compare landing early enough to guard with landing one frame too late.']
 ]);
 series('Air approach','antiAir',{
   approach:distance('Forward travel',0,2.1,1.3,'Horizontal travel measured at landing')
 },{gap:3.18,air:42,approach:1.3,lag:4,reach:2.25,apex:1.35},'kih stages profile','Can the defender cover the route or the landing?',
 'The KI guide separates jump preparation, flight and recovery. The target follows a parabolic arc here. The defender compares an orange vertical span against the cyan shape at the instant of interception. The return to guard is a second test after landing.',
 'Pause near the highest point. Compare a low and high intercept from the same horizontal position. Then move the intercept to the instant before landing recovery ends.',[
  ['anti-air','Anti-air coverage','intercept test apex approach',{},
   'A raised attacking region can catch a jumping rival even while a low swing would pass underneath. Both height and horizontal reach must overlap.',
   'At the same intercept time, lower the blade below Ember’s feet and then raise it.',
   'A hit here interrupts the pose while the recorded movement arc continues. There is no directional air steering.',
   'Give the anti-air a vertical coverage region. Preserve the original reach and jump arc.',
   'Inspect both axes on the active frame. Test early, near the apex and late in the descent with the same strike.'],
  ['landing-lag','Landing recovery','lag test air',{test:44},
   'A jumping attack can leave a short delay before the fighter may guard. Jade can aim for this landing interval instead of attacking in the air.',
   'Compare intercept offsets 45 and 46. The default landing occurs 42 ticks after takeoff.',
   'This drill assumes a committed air attack. Games sometimes let a jump without an attack block sooner.',
   'Add a landing restriction after an airborne attack without moving the jump’s touchdown.',
   'Check the last locked frame and the first legal guard. Repeat with no landing lock.']
 ]);
 const bolts={gap:4.65,radius:.16,altitude:1.12,vertical:0,gravity:0,speed:5,
   air:46,apex:1.3,leap:21,life:168,after:34,durability:1,rivalPower:1,rivalSpeed:5,
   replyAt:34,shieldFrames:12};
 const boltKnobs={
   gap:distance('Starting gap',2.2,5.5,4.65,'Center distance before launch'),
   radius:knob('Shot half-size',.06,.5,.16,' u','Half-width and half-height of the shot’s square contact region',.02),
   life:frames('Shot lifetime',5,104,42,'The shot expires before movement on this tick after release'),
   speed:rate('Projectile speed',2.4,12,5,'Horizontal speed, evaluated at 60 ticks per second')
 };
 series('Projectile flight','missiles',boltKnobs,bolts,'shotArc hit','When does the shot become a threat?',
 'Epic’s projectile movement component separates launch speed, gravity and optional steering. This trainer fires at frame 54 from 0.62 units in front of Jade. Each tick advances a square contact region by speed divided by 60. The contact line estimates arrival at a stationary target’s near edge.',
 'With a 4.65-unit gap and a 0.16-unit half-size the shot travels 3.48 units to the target. At five units per second it takes 42 movement ticks. Compare lifetimes of 42 and 43.',[
  ['projectile-travel','Projectile travel time','speed gap radius',{},
   'A shot stays active after leaving the attacker. More separation gives the defender more time before the moving edge arrives.',
   'Compare the Fire and Line markers. Change speed while keeping the gap fixed.',
   'These are discrete ticks with bounded speeds. Very fast shots in another system may need a swept collision check.',
   'Make the ranged strike travel visibly at a chosen speed. Preserve the release frame and body size.',
   'Measure time from release to first overlapping edge at two distances. Compare with distance divided by speed, rounded up to a tick.'],
  ['projectile-expiry','Projectile lifetime','life speed gap',{life:42},
   'An attack with limited lifetime can vanish just short of its target. At a fixed speed, more active ticks extend its effective range.',
   'Increase lifetime from 42 to 43. The same projectile now reaches Ember on frame 96.',
   'The trainer removes the shot before movement on its expiry tick. Reversing the order adds one travel step.',
   'Give the shot a finite lifetime and keep release timing and speed fixed. Remove its damaging region when it expires.',
   'Place the target on the expiry boundary. Test the final legal travel tick and the next tick.'],
  ['projectile-advantage','Advantage at a distance','gap after block speed',{block:16},
   'Jade can recover while the projectile travels. A distant block may leave the shooter free much earlier than the defender.',
   'Compare the two ready frames after blocking. Increase the gap without changing either recovery.',
   'The number assumes the shot reaches a stationary guard and no other action interrupts either fighter.',
   'Resolve shooter recovery from release and defender recovery from projectile contact. Preserve both durations.',
   'At two distances record the first actionable frame for each fighter and explain any difference in their lead.']
 ]);
 series('Projectile routes','missiles',{
   ...boltKnobs,
   vertical:rate('Initial rise',0,8,4.5,'Upward speed when Jade releases the shot'),
   gravity:knob('Downward acceleration',3,28,12,' u/s²','Vertical speed lost per second',.1),
   bounce:percent('Bounce speed retained',10,100,68,'Share of downward speed converted to upward speed on first contact'),
   turn:rate('Vertical steering',0,7,3.8,'Maximum speed toward a point just above the target’s feet'),
   advance:frames('Advance duration',10,80,54,'Ember starts walking at frame 36')
 },bolts,'shotArc kih kirk','Which route does the defender have to cover?',
 'A projectile can follow a ballistic path, rebound or turn toward a moving fighter. This drill integrates constant downward acceleration and checks floor contact each tick. The banked shot reflects once. The guided shot limits vertical speed while retaining its horizontal speed. These are illustrative paths.',
 'Compare the low shot with the guided one using the same leap. Then adjust the lob and bank trajectories. Check the center height at the contact line, and whether the shot reaches the floor first.',[
  ['zoning','Projectile zoning','speed advance walk',{gap:5,walk:3.1},
   'A shot occupies part of the approach path. The approaching fighter must either give up movement time or risk contact before reaching close range.',
   'Watch when Ember’s advance stops during the hit reaction. Compare a slow shot with a fast one.',
   'The defender only tries to advance. Other routes, jumps and counterattacks can change the spacing problem.',
   'Use a moving projectile to control the approach lane. Preserve the defender’s ordinary speed and target size.',
   'Measure how far a fixed advance gets before contact. Repeat with a shorter advance and another shot speed.'],
  ['projectile-jump','Jump over a projectile','leap apex speed',{altitude:.51},
   'A low projectile misses while the bottom edge of the jumping target stays above the shot for the entire crossing.',
   'Jump early, then late. A clear first overlap can still be followed by landing on the back of the shot.',
   'The flight path is fixed here. A homing shot or a much wider attack can defeat the same jump.',
   'Let players avoid a low projectile by jumping with no invulnerability. Keep both hit volumes unchanged.',
   'Verify vertical separation on every tick of horizontal overlap, including the landing.'],
  ['arcing-shot','Lobbed projectile','vertical gravity speed',{vertical:5,gravity:13},
   'Upward speed lifts the shot while downward acceleration bends its path. A lob can pass above a target or drop to the floor before it arrives.',
   'Increase downward acceleration at fixed speed. Compare the shot height on the approach to Ember.',
   'A very high arc can leave the training camera. The numerical height still follows the trajectory.',
   'Launch a projectile on a gravity-driven arc. Preserve horizontal travel speed and release height.',
   'Trace the peak and landing positions. Check one shot that passes overhead and another that falls short.'],
  ['bank-shot','Single floor bounce','bounce speed gap',{vertical:-4.3,gravity:5.8,altitude:1.34},
   'A floor collision can return some downward speed upward. The retained fraction changes where the rebounding shot threatens the target.',
   'Track the floor flash and the next arc. Reduce retention until the second landing happens before contact.',
   'Only one rebound is allowed. The floor is flat and the horizontal speed does not decay.',
   'Allow one projectile rebound with a tunable retained speed. Keep horizontal travel unchanged.',
   'Compare velocities immediately before and after the bounce. Confirm the second floor contact ends the projectile.'],
  ['seeking-shot','Tracking projectile','turn leap apex',{altitude:.51},
   'A guided shot corrects its height as the target moves. If its vertical correction is fast enough, a jump that evades a straight shot can be caught.',
   'Set steering to zero and replay the default jump. Raise it gradually without changing the horizontal speed.',
   'This trainer tracks only the vertical axis and never turns back. Full homing would need a direction or turn-rate rule.',
   'Add bounded vertical tracking toward the moving target. Keep the shot’s horizontal speed and starting height fixed.',
   'Replay the same jump with steering off, low and high. Check that the shot never exceeds the allowed correction per tick.']
 ]);
 series('Answering a shot','missiles',{
   ...boltKnobs,
   refill:count('Meter on catch',5,100,35,'Resource gained only if the projectile is absorbed'),
   interceptReach:distance('Interrupt reach',1.3,3.7,3.1,'Length of Ember’s returning strike'),
   persist:choose('On owner hit',['Clear','Keep flying'],0,'Resolve an interrupted cast after its shot is already active')
 },bolts,'reflect mel shotRule kirk','Does the shot vanish, pass through or change sides?',
 'Nintendo documents returning a projectile. Riot’s account of testing different reflect designs describes how identifying which spell was caught can become difficult. A 2XKO patch separately removed shots on owner hit. Here a reflect transfers the shot back to Ember’s opponent while absorption grants local meter and destroys the shot.',
 'At the default speed, cover frame 96 with the same response window. Compare the surviving shot, its direction and both fighters’ health. In the owner-hit study switch only the projectile persistence rule.',[
  ['deflection','Projectile reflection','replyAt shieldFrames speed',{},
   'A well-timed reflector turns an incoming threat back on its creator. The returning shot changes owner and can damage Jade.',
   'Watch the color and direction after the shield flash. Follow the shot all the way back.',
   'This drill accepts one reflection and preserves speed. Repeated reflection or delayed ownership changes need their own rules.',
   'Transfer a reflected projectile to the defender and reverse its travel. Preserve its speed and remaining lifetime.',
   'Check owner identity and eligible targets on the exact reflection tick. Ensure the defender takes no hit and the original shooter can be hit once.'],
  ['absorption','Projectile absorption','replyAt shieldFrames refill',{},
   'Absorbing removes the shot and can reward the defender with resource instead of sending a new threat back.',
   'Watch Ember’s gold bar at contact and check that Jade takes no return damage.',
   'The meter reward is specific to the drill. Turning every shot into a free resource can make repeated ranged attacks unattractive.',
   'Let a timed defense consume an eligible shot and grant meter. Preserve the caster’s recovery and exclude return damage.',
   'Test the window edges and verify one meter gain per projectile, including a projectile overlapping for several ticks.'],
  ['projectile-evade','Projectile-only immunity','replyAt shieldFrames speed',{},
   'During the response, a shot can pass through Ember without being destroyed. Protection must last until the trailing edge clears.',
   'Try lengths of 12 and 26 with the initial timing. Check whether a late overlap still lands.',
   'The immunity is selective and has no retreat movement. It does not imply protection from a melee attack.',
   'Reject projectile contacts during the protected phase while letting the shot keep moving. Preserve ordinary melee eligibility.',
   'End protection inside the shot and then just after the trailing edge passes. Verify the two outcomes.'],
  ['trade-projectile','Shot after owner hit','replyAt interceptReach persist',{gap:3.25,replyAt:15},
   'A released shot may still hit after its owner is interrupted. Clearing it on owner damage gives an opponent a different reward for getting in early.',
   'Watch Ember’s longer strike interrupt Jade. Switch to Keep flying and compare the second health change.',
   'If the projectile lands first, the incoming strike may never reach the shooter. The clear rule must run at a defined event.',
   'Specify what happens to live projectiles when their owner takes a hit. Preserve the same launch and interrupt timings.',
   'Test before release, during flight and after contact. A clear-on-hit policy should remove only eligible live shots.']
 ]);
 series('Meeting projectiles','missiles',{
   replyAt:frames('Ember release delay',0,34,8,'Frame offset after Jade fires'),
   priority:count('Jade level',1,3,2,'A higher level survives a lower one'),
   rivalPriority:count('Ember level',1,3,2,'Equal levels spend one contact each'),
   durability:count('Jade durability',1,4,3,'Number of opposing contact units the shot can meet'),
   rivalPower:count('Ember durability',1,4,2,'Excess units remain after this clash'),
   rivalSpeed:rate('Ember speed',2,9,5,'Horizontal speed toward Jade')
 },{...bolts,replyAt:8},'clash shotArc','Which projectile survives the collision?',
 'The BlazBlue reference separates projectile level from remaining hits. These studies deliberately isolate two policies. Level compares two ranks. Durability cancels equal units from both shots at once and lets the surplus continue. Each surviving shot can still hit a fighter only once.',
 'Use equal levels first. Then give one shot a higher level. In Durability compare three against three, three against two and two against three at the same launch spacing.',[
  ['projectile-clash','Projectile clash priority','priority rivalPriority replyAt',{priority:2,rivalPriority:2},
   'When hostile shots collide, a rank comparison can let the stronger shot through. Equal ranks erase both threats.',
   'Watch the midpoint flash and the surviving color. Shift Ember’s release to move the clash.',
   'Rank is independent of damage. A high-priority projectile can be weak against a fighter and still win the collision.',
   'Resolve opposing projectiles by rank, canceling equal ranks. Preserve damage and launch velocities.',
   'Test equal ranks and both orderings. Reverse the update order and confirm the same owner survives.'],
  ['projectile-strength','Projectile durability','durability rivalPower rivalSpeed',{durability:3,rivalPower:2},
   'A clash can spend equal units from both projectiles. Only the shot with remaining durability continues.',
   'Read both durability values immediately before and after the impact. Equalize them for mutual cancellation.',
   'Durability here limits clashes only. Surplus units do not multiply damage against a fighter.',
   'Consume opposing projectile durability simultaneously. Preserve flight speed and single-contact damage.',
   'Compare equal and unequal values. Verify that surviving durability equals the absolute difference.']
 ]);
 const flight={air:42,apex:1.35,carry:0,follow:26,floor:32,intercept:1.6,weight:1,budget:3};
 series('Launch and juggle','flightArc',{
   follow:frames('Air follow-up',18,61,26,'Delay from launch on frame 54 to the next active tick'),
   power:distance('Base displacement',.25,2.4,1.25,'Travel for a fresh target of weight 100'),
   percent:percent('Prior damage',0,180,60,'Each 100% adds one base travel distance'),
   mass:count('Relative weight',65,180,100,'Heavier targets travel less at the same launch strength'),
   budget:count('Juggle limit',1,5,2,'The next air hit requires a current count below this value'),
   weight:count('Count per hit',1,3,1,'Increase the running count after each accepted follow-up'),
   pin:frames('Grounded stagger',5,48,25,'Duration after a successful recapture'),
   carry:distance('Horizontal carry',0,2.6,.7,'Distance covered by the airborne opponent')
 },flight,'hades kb juggleRule kir stages','Can a second hit extend the launch?',
 'A launcher creates airtime. The attacker must still reach the airborne target and the rules must permit the next hit. Capcom distinguishes the starting count, count gain and contact limit for air combos. Here the count starts at zero and the limit is exclusive. The weight lesson uses its own simple displacement formula, independent of flight duration.',
 'Keep airtime and height unchanged. Move the follow-up from the peak to the descent, then restore it and vary the juggle budget. A miss below the feet and a rejected overlapping hit have different causes.',[
  ['launcher','Launcher arc','air apex carry',{carry:.7},
   'A rising hit keeps the target off the floor for a predictable interval. More height changes the space a follow-up must cover.',
   'Compare the highest point with the Touchdown marker while varying height alone.',
   'Height, air time and carry are authored separately here. A gravity solver may link all three.',
   'Launch the target on a tunable arc. Preserve contact damage and the original hit frame.',
   'Measure the peak, horizontal travel and first landing frame. Verify a continuous path back to the floor.'],
  ['launch-scaling','Damage-scaled knockback','power percent mass',{},
   'A damaged target travels farther at the same launch strength. Greater weight reduces that movement, changing the risk of fighting near an edge.',
   'At weight 100, compare zero with 100% prior damage. Watch for travel clipped by the lane boundary.',
   'This example multiplies base travel by one plus the prior damage fraction and divides by relative weight. It illustrates the relationship using local rules.',
   'Make prior damage and weight affect knockback distance while preserving the original hit amount and launch timing.',
   'Test fresh and damaged targets at two weights away from boundaries. Then repeat against a wall to separate clamping from scaling.'],
  ['juggle','Air juggle','follow intercept apex',{},
   'A second hit before landing can launch Ember again. Jade’s strike must reach the bottom edge of the moving target.',
   'Place the follow-up near the peak. Lower the blade, then move the same low strike toward touchdown.',
   'The new arc starts at contact height and carries that height gradually back to zero. The drill omits air recovery inputs.',
   'Allow an eligible strike to extend an airborne combo without snapping the target to the floor.',
   'Compare a hit below the feet, a valid contact and a strike on landing. Check target height on either side of the valid contact.'],
  ['juggle-limit','Juggle count limit','budget weight follow',{budget:2,intercept:2},
   'A running count can refuse another air hit even when the weapon still reaches. A larger count increase spends the opportunity faster.',
   'At limit two, pause on the third follow-up. Change only Count per hit and check where the extension stops.',
   'The limit tests the count before contact. A game that checks the projected new total will end some chains earlier.',
   'Restrict juggle extensions with a per-target count. Preserve the launch arc and prior damage.',
   'Trace each attempted follow-up and the count before and after it. Confirm the count clears on a fresh launch.'],
  ['recapture','Air recapture','follow pin intercept',{},
   'A recapture converts a successful juggle hit into standing stagger. It opens a different follow-up route on the ground.',
   'Compare the second contact with Juggle. This version places Ember on the floor and starts a new lockout.',
   'The vertical transition is immediate here. A production animation needs a landing pose and careful floor alignment.',
   'Let a designated air hit return the target to a grounded stagger. Keep ordinary juggles unchanged.',
   'Test eligible air contact, a short strike and a grounded target. Check the first actionable tick after recapture.']
 ]);
 series('Surfaces and recovery','flightArc',{
   wall:distance('Wall position',2.2,4.15,3.05,'Boundary measured from the middle of the lane'),
   carry:distance('Planned travel',.8,3.7,3.3,'Displacement without a wall'),
   returnDist:distance('Return travel',.25,2.1,1.35,'Horizontal travel back toward Jade over 25 ticks'),
   cling:frames('Splat lock',4,47,25,'Ticks held at the collision height'),
   rebound:percent('Speed retained',20,90,66,'Vertical launch speed left after the first landing'),
   follow:frames('Second strike',24,92,55,'Delay after the first launch'),
   floor:frames('Grounded interval',4,60,30,'Time from the first landing until Ember stands'),
   canPick:choose('Hits downed targets',['No','Yes'],1,'Require explicit permission to lift a downed target'),
   timing:frames('Input from landing',-20,12,-3,'Negative values mean an input before landing'),
   window:frames('Recovery window',1,16,6,'Includes the first landing tick and preceding inputs'),
   rollAway:distance('Escape travel',0,1.8,.85,'Travel over 18 ticks after successful recovery')
 },{...flight,carry:3.3,wall:3.05,follow:55},'kis stages kof','Does a surface extend the exchange or end it?',
 'The KI guide explains why a wall splat depends on proximity. Riot’s 2XKO test notes distinguish ground bounces from wall bounces. SNK’s recovery command can prevent some knockdowns. In the drill a wall bounce reverses travel, a splat suspends time in the arc, and a floor rebound starts a smaller arc.',
 'Move the wall beyond the planned travel, then restore it. Compare a rebound with a splat. For ground recovery, step through the input at the beginning and end of the acceptance interval.',[
  ['wall-bounce','Wall bounce','carry wall returnDist',{},
   'If the launch reaches a boundary, a rebound brings the opponent back toward the attacker. A shorter launch keeps going away.',
   'Look for the gold boundary and return movement. Shorten travel until the impact marker disappears.',
   'The return distance is authored separately from impact speed and the initial flight still determines landing time.',
   'Reverse horizontal launch travel on a valid wall collision. Preserve vertical timing and ordinary mid-stage knockback.',
   'Test a trajectory that stops short, touches the boundary and crosses it. Allow one rebound per launch.'],
  ['wall-splat','Wall splat','carry wall cling',{},
   'Impact holds the opponent against the boundary. The extra time lets the attacker approach for a follow-up that would otherwise be too late.',
   'Compare how long Ember stays at the same height near the gold line. Move the wall farther away.',
   'The freeze here extends landing by the chosen lock. A game may instead enter a separate wall state with its own escape rules.',
   'Introduce a timed wall hold on qualifying impact. Preserve the no-wall trajectory and the contact height.',
   'Compare travel just short of the wall with a collision. Check the first held frame, hold length and resumed descent.'],
  ['ground-bounce','Ground bounce','rebound follow intercept',{carry:0,intercept:1.05,rebound:77},
   'The first landing starts a smaller second arc. A follow-up can connect even after the original airtime would have ended.',
   'Step through frame 96, then alter the rebound or delay the next strike beyond the second landing.',
   'The trainer allows one floor rebound. It relates new height to the square of retained speed and rounds the flight duration.',
   'Give the first floor impact a brief rebound while preserving the original launch and damage.',
   'Record both airtimes and heights. Verify the effect cannot recursively trigger on the next landing.'],
  ['otg','Off-the-ground hit','follow floor canPick',{carry:0},
   'Some moves can pick up a downed target. Permission alone is insufficient if the target has already stood up.',
   'Keep the follow-up between landing and standing. Toggle Hits downed targets and compare.',
   'This checks a ground-only hit. It deliberately ignores airborne and standing targets to expose the state requirement.',
   'Allow one designated follow-up to lift a downed target. Keep the usual knockdown protection for other moves.',
   'Test the last air frame, first and last down frames, and first standing frame with the permission on and off.'],
  ['landing-tech','Timed landing recovery','timing window rollAway',{carry:0},
   'A timed recovery can replace the normal knockdown with a roll. The defender regains distance instead of remaining on the floor.',
   'Try offsets −6 and −5 with a six-frame window. Follow the feet immediately after landing.',
   'The final accepted input is the landing frame. Other systems may allow a late input or forbid recovery on certain attacks.',
   'Read a limited recovery input before landing and convert a successful attempt into an escape roll.',
   'Replay early, last-valid and late inputs. Check that failed attempts enter knockdown and the roll never triggers twice.']
 ]);
 const ailments={interval:35,base:4,threshold:100,deposit:41,decay:0,quiet:0,burst:14,
   duration:62,tick:3,intervene:69};
 series('Status thresholds','status',{
   threshold:count('Buildup threshold',40,160,100,'Trigger on reaching or crossing this amount'),
   deposit:count('Buildup per hit',10,110,41,'Added on each of three contacts'),
   burst:hp('Trigger damage',4,24,14,'Extra damage on threshold crossing'),
   decay:knob('Drain rate',0,100,24,' /s','Buildup lost each second after the grace period'),
   quiet:frames('Delay before drain',0,50,12,'Ticks after each hit before loss begins'),
   resist:count('Threshold increase',0,80,30,'Added after each successful trigger'),
   needed:count('Required hits',2,5,4,'Consume accumulated marks at this total'),
   grace:frames('Mark immunity',0,80,42,'Time after activation when new marks cannot be applied'),
   interval:frames('Contact spacing',24,44,35,'Spacing between the scheduled applications')
 },ailments,'piles ailments marks','Why did the third hit trigger a status this time?',
 'Epic describes stacking and overflow. The Nightreign manual separates the time left to trigger an ailment from recovery. Riot’s four-mark example grants a protected interval after the trigger. In this trainer a numerical pool resets on reaching its threshold and discards any surplus. Marks count whole contacts.',
 'Compare three 33-point deposits with three of 34 at threshold 100. Turn on drain and vary the quiet interval. Watch for the difference between clearing a pool and resisting new applications.',[
  ['buildup','Status buildup','deposit threshold burst',{},
   'Several small applications can trigger one large effect. The yellow gauge fills even while the repeated direct hits look the same.',
   'Set the deposit to 33 and then 34. Watch the third strike and the change in health.',
   'Overflow is discarded here. Carrying it forward can cause more frequent later triggers.',
   'Track status buildup separately from direct damage. Trigger once at the threshold and reset the pool.',
   'Test totals just below, equal to and beyond the threshold. Verify that only the triggering blow gets the extra effect.'],
  ['status-decay','Buildup decay','decay quiet interval',{decay:24,quiet:12},
   'A pause between applications gives the status gauge time to drain. The same three hits can trigger at one rhythm and fail at another.',
   'Compare short and long contact spacing. Read the meter just before each new deposit.',
   'The drain here is linear and restarts its delay on every application. Some systems use a fixed expiry instead.',
   'Add delayed continuous decay to status buildup without changing the amount each hit contributes.',
   'Replay the same deposits with different spacing. Check the first drain tick, exact loss per second and zero floor.'],
  ['resistance','Rising status resistance','threshold deposit resist',{threshold:50,deposit:55},
   'After a trigger, raising the next threshold makes it harder to apply the same status again immediately.',
   'Start with no increase, then add 30. Watch the denominator after a burst.',
   'This threshold does not fall during the example. Permanent growth in a longer fight can make a status unusable.',
   'Increase the next status threshold after activation. Preserve the initial threshold, hit rate and per-hit buildup.',
   'Record the threshold before and after each trigger. Verify that partial deposits never raise it.'],
  ['hit-threshold','On-hit marks','needed grace bind',{interval:35,bind:20},
   'Counted marks turn a sequence of contacts into a predictable stun. A protected interval stops the next hit from immediately starting another sequence.',
   'Try a requirement of two with a gap of 35 ticks. Change protection across the next hit.',
   'This trainer has a single attacker. In group combat, specify who may add marks and who receives credit.',
   'Build one mark per qualifying contact and consume the set for a timed stun. Leave direct hit damage fixed.',
   'Trace the hit that completes the set and the first hit after mark immunity. Check that protected hits deal damage without gaining marks.']
 ]);
 series('Repeated effects','status',{
   amplify:percent('Extra per layer',5,90,35,'Added damage taken from each existing layer'),
   heal:hp('Attempted heal',5,38,28,'Health restored if the condition is absent')
 },ailments,'stack weak piles cleanStatus poisoned','Does reapplying add strength or time?',
 'The Guild Wars 2 stacking reference distinguishes a longer effect from overlapping layers with separate end times. Here expired layers leave first, new hits apply next and a heal or cleanse resolves before any scheduled pulse. Pulses use one shared clock, every 18 frames after frame 54. This order belongs to the trainer.',
 'Match duration, spacing and damage. Compare refresh, extended time and independent layers. Then move a cleanse onto a pulse frame. Watch both remaining duration and the running damage total.',[
  ['refresh-duration','Refresh duration','duration interval tick',{},
   'A new hit starts the same timer again. It maintains one damage pulse at a time even when the previous application was still running.',
   'Watch remaining frames jump back to the full duration after each strike. The layer count stays at one.',
   'Reapplying here keeps the shared pulse clock. Starting a new clock on every hit changes how many pulses occur.',
   'Refresh the duration of a repeated damage effect without increasing per-pulse strength or resetting the pulse clock.',
   'Test applications before, on and after expiry. Verify a single layer and the new end frame.'],
  ['stack-duration','Stacking duration','duration interval tick',{},
   'Adding time to the unspent part of a status extends the same strength. Repeated applications can continue long after the last strike.',
   'Read the remaining frames after the second application and compare with Refresh duration.',
   'The four-second drill can end with time still on the clock. Account for the remaining duration when comparing total damage.',
   'Extend an active status by its full new duration. Keep the effective intensity at one layer.',
   'Apply twice while active and once after expiry. Confirm durations add only while a previous timer remains.'],
  ['stack-intensity','Stacking intensity','duration interval tick',{},
   'Each application keeps its own expiry. Overlapping layers hit harder together, then weaken one by one.',
   'Look for two simultaneous layers and compare the pulse size before and after one expires.',
   'This example adds layer damage linearly and has only three applications. Larger stacks may need a cap.',
   'Give each application an independent end frame and sum active layers on each damage pulse.',
   'At each pulse compare the active intervals with the health change. Test a layer expiring on the pulse.'],
  ['vulnerability','Vulnerability stacks','amplify duration interval',{base:10},
   'Each hit can leave a short opening for later hits. Only layers already present increase the next direct damage.',
   'Compare the first and third health losses. Shorten duration until every attack arrives after expiry.',
   'The example adds percentage bonuses before rounding. Multiplying layers separately gives a different result.',
   'Apply vulnerability after resolving each hit. Keep the first strike at base damage and define additive stacking.',
   'Check incoming damage against zero, one and two prior layers. Repeat at the exact expiry boundary.'],
  ['healing-cut','Healing reduction','penalty intervene heal duration',{duration:40,intervene:74},
   'A timed penalty reduces how much health an attempted heal restores. Its effect on recovery is separate from ongoing damage.',
   'Compare the event showing the heal with the attempted amount. Move the heal past the final expiry.',
   'One penalty applies here even after several hits. Overlapping healing penalties need a defined stacking rule.',
   'Reduce incoming healing while the status is active. Preserve the base heal and independent damage pulses.',
   'Compare identical heals inside and outside the effect. Check the amount before health caps and after rounding.'],
  ['cleanse','Condition cleanse','intervene duration tick',{intervene:77},
   'Removing the active effect stops its remaining pulses. A later hit can apply a fresh effect.',
   'Cleanse before the third strike, then after it. Compare how much pulse damage is prevented.',
   'This removes the only ongoing condition and grants no future immunity. Several simultaneous effects require a removal order.',
   'Clear the active damage condition when the cleanse fires. Preserve damage already taken and allow a fresh application.',
   'Test before the first pulse, on a pulse tick and between two hits. Confirm past damage stays and later applications still work.']
 ]);
 series('Surviving interruptions','crowd',{
   stock:count('Protected contacts',1,3,2,'One charge is spent on each eligible event'),
   protectAt:frames('Protection begins',20,100,35,'Frame when protection becomes active'),
   crush:choose('Bypass on',['No hit','First','Second','Third'],2,'This hit ignores reaction armor without using a charge'),
   castAt:frames('Counter delay',14,84,66,'Time after the first incoming hit until Ember’s reply can land')
 },{interval:25,protectAt:35,duration:90,castAt:66,stock:2,damage:14,bind:20},'kis kirk ward stability',
 'Which part of an attack does protection remove?',
 'The KI guide describes armor that can take damage without interruption and particular attacks that defeat it. The Guild Wars 2 references distinguish blocking one hit from resisting control effects. Ember begins a slow attack at frame 36 in every case. The gold bar counts remaining protections.',
 'Keep the three incoming hits unchanged. Compare health, charges and whether Ember finishes the reply. Try covering the first two hits with armor, then give one of them a bypass flag.',[
  ['single-ward','One-hit ward','protectAt duration damage',{stock:1},
   'A ward consumes itself on the first covered attack. It removes both the hit’s damage and interruption, leaving later hits dangerous.',
   'Delay the ward until just after the first hit. Check which of the three contacts it blocks.',
   'A single-use ward can be spent on a small hit before a heavy one. This model does not distinguish damage types.',
   'Add a single-use timed shield that blocks one complete contact. Preserve the attacker’s cadence.',
   'Compare an expired ward, a ward covering the first strike and one covering a later strike. Count absorptions and health changes.'],
  ['hit-armor','Hit-count armor','stock castAt damage',{},
   'Armor can absorb a fixed number of hit reactions. The protected fighter still loses health while continuing a slow attack.',
   'With two charges the third strike stops the counter. Add one charge and watch both health bars.',
   'This counts hits regardless of damage. A rapid weak sequence can exhaust armor faster than a heavy swing.',
   'Protect an ongoing action against a limited number of interruptions. Preserve incoming damage and the original startup.',
   'Use one fewer, exactly as many and one more hit than the armor budget. Check damage and motion independently.'],
  ['armor-break','Armor-breaking hit','crush stock castAt',{stock:3},
   'A marked strike bypasses remaining reaction armor and interrupts the action. Its damage can stay identical to an ordinary hit.',
   'Set Bypass on to No hit and then Second. Compare the interrupted wind-up and remaining charges.',
   'Bypass here ignores armor for one strike and spends no charge. Removing all remaining armor would change subsequent hits too.',
   'Give a designated hit a reaction-armor bypass. Preserve normal damage and armor charges on an ignored defense.',
   'Replay with the bypass off and on. Verify the marked strike interrupts and the next ordinary strike still consumes protection.'],
  ['control-armor','Control-only protection','control protectAt duration',{stock:1},
   'A charge reserved for control effects survives ordinary damage. It is consumed only when a strike would stun Ember.',
   'Move Stun on to the third hit. Look for an unspent charge after two health losses.',
   'The protected charge prevents a new stun. It cannot remove a stun already in progress.',
   'Reserve protection for incoming crowd control. Keep plain damage and unrelated debuffs unchanged.',
   'Send damage-only hits ahead of a stun. Verify they leave the charge untouched and only a timely charge blocks control.']
 ]);
 series('Limiting repeated control','status',{
   cutoff:count('Full immunity after',1,4,2,'Number of attempts before further control is refused'),
   resetAt:frames('Quiet time for reset',18,70,44,'Restart this timer on every control attempt'),
   interval:frames('Contact spacing',24,44,35,'Time between the five control attempts')
 },{base:4,interval:35,bind:20},'returns piles','Why did the second stun end sooner?',
 'Blizzard’s Midnight notes describe different crowd-control policies for players and creatures. This training sequence halves successive stun lengths, rounds each to frames and then rejects the effect. Each attempt restarts a shared reset timer, even if the stun was refused.',
 'Leave the reset at 44 ticks. Compare two contacts 43 ticks apart with two contacts 44 ticks apart. Check the duration of the second stun as well as the next application.',[
  ['diminishing-returns','Crowd-control diminishing returns','cutoff resetAt interval bind',{},
   'Repeated stuns can become shorter and eventually fail. Waiting long enough before the next attempt restores the original duration.',
   'Read the first two stun lengths and the later immunity messages. Increase spacing until the sequence resets.',
   'The drill shares one control category. Separate families may need their own timers and rules for refreshing immunity.',
   'Reduce repeated control durations on each target, then enforce an immunity point. Preserve direct damage.',
   'Trace successive applications, rejected attempts and an attempt after the reset. Confirm that only control duration changes.']
 ]);
 series('Restricting actions','restrictions',{
   stepAt:frames('Time to attack',12,48,30,'Walking ticks before Ember requests a strike')
 },{duration:35,stepAt:30,walk:2.8,gap:3.3,reach:2.25},'rooted slowed dazed blinded','Can the target move, begin a skill and land it?',
 'The Guild Wars 2 descriptions distinguish losing movement, reduced travel speed, inability to begin a cast and a missed attack. Jade applies a condition at frame 54. Ember then tries to walk and requests a strike with an 11-tick wind-up. The trainer checks each restriction at its relevant stage.',
 'Compare the feet during the approach, the sword at the command frame and the health bar at impact. Changing a duration can affect one stage while leaving the others intact.',[
  ['root','Root or immobilize','duration stepAt reach',{duration:28},
   'A root prevents the approach but still lets Ember swing. A long enough weapon can connect without taking a step.',
   'Keep Ember rooted through the command. Raise reach until the attack connects from the original position.',
   'The drill excludes movement during the attack. A skill with built-in movement needs a separate rule while rooted.',
   'Lock movement for a fixed duration without disabling stationary attacks. Preserve the hit timing and weapon reach.',
   'Test from inside and outside attack range. Confirm the command is still accepted and walking resumes on expiry.'],
  ['snare','Movement slow','penalty duration stepAt',{duration:27},
   'A slow reduces distance traveled before a scheduled attack. Unlike a full stop, the affected fighter can keep closing the gap.',
   'Watch the feet against the half-unit marks. Compare a small reduction with a near-total one.',
   'This is a linear reduction to walking speed alone. It leaves the attack’s wind-up and recovery untouched.',
   'Reduce movement speed during the approach only. Preserve the scheduled attack, animation timing and starting distance.',
   'Measure distance during the effect and afterward. Verify full walking speed returns and the attack still starts on time.'],
  ['daze','Daze during an approach','duration stepAt walk',{duration:35},
   'A dazed fighter can walk into reach but fail to begin a cast. If the restriction expires first, the command can succeed.',
   'Set the same approach time and change duration across it. Compare a rejected command with a swing that misses.',
   'A rejected command is dropped here. A queue that retries after the condition expires would behave differently.',
   'Prevent starting cast-time abilities during daze while preserving ordinary movement.',
   'Attempt the cast just before and exactly at expiry. Verify movement is uninterrupted and only the eligible cast begins.'],
  ['blind','Blind the next attack','duration stepAt walk',{duration:84},
   'A blind condition lets the animation play and spends itself when a covered hit would land. A retry can connect even before the original expiry.',
   'Watch the first overlap and the retry 29 frames later. Shorten duration to end before the first hit.',
   'Here the effect is consumed by a valid overlap. Other systems may spend it on attack start or on any attempt.',
   'Invalidate the next eligible contact and consume the condition. Keep attack preparation and recovery unchanged.',
   'Replay an overlap, a miss outside range and a retry. Confirm a consumed blind never cancels a second hit.']
 ]);
 const barKnobs={
   capacity:count('Defiance capacity',55,160,100,'Amount of control required to interrupt the cast'),
   breakPower:count('Control per strike',15,75,43,'Removed only while the bar is open'),
   refill:knob('Defiance refill',0,70,18,' /s','Recovery between control contacts'),
   channel:frames('Cast length after cue',45,112,86,'The enemy finishes at this offset from frame 54'),
   unlock:frames('Unlock delay',0,54,0,'The bar opens this many frames after the first attempted interruption')
 };
 series('Interrupting a boss','defiance',barKnobs,
  {channel:86,unlock:0,capacity:100,interval:32,breakPower:43,refill:18},'defiance','Why does one stun fail against a boss?',
  'ArenaNet describes the wyvern’s takeoff as a vulnerable interval. Control depletes a separate regenerating bar. The trainer checks three attempts against one slow spell. Direct damage always counts, but control outside the open interval cannot help interrupt the spell.',
  'Compare three clustered control hits with the same three spread apart. Then hold spacing fixed and delay the opening until after the first hit.',[
   ['defiance','Break bar','capacity breakPower refill interval',{},
    'A boss can resist each individual stun while accumulating their combined effect. Control in quick succession can outrun bar recovery.',
    'Watch the gold bar between hits. Raise refill until Ember finishes casting despite three impacts.',
    'This drill accepts one kind of control. Real encounters can weight stuns, pushes and slows differently.',
    'Route crowd control into a regenerating break bar during the boss cast. Preserve ordinary health damage.',
    'Compare isolated and clustered applications. Check that emptying the bar interrupts once and a surviving cast completes.'],
   ['interrupt-window','Interruptible cast window','unlock channel interval breakPower',{unlock:8,breakPower:55},
    'Only attempts made during the highlighted part of the cast contribute to an interruption. A fast response can arrive too early.',
    'Leave the first hit outside the window. Change the cast duration until the last control hit is too late.',
    'The final cast frame resolves before an interruption on that tick. Reversing the ordering changes the boundary.',
    'Expose an interruptible portion of a boss cast. Leave normal damage enabled throughout and show when control is effective.',
    'Test the tick before opening, the opening tick, the final eligible tick and the completion tick.']
 ]);
 const chargeControls={
   interval:frames('Use spacing',24,46,34,'Ticks between five planned skill requests starting at frame 36'),
   recharge:frames('Recharge time',20,120,67,'Time to regain one use after paying for a skill'),
   ammo:count('Initial charges',1,4,2,'Maximum stored uses, full at the start'),
   heat:count('Heat per use',10,80,40,'Reaching 100 starts an overheat lock'),
   cool:knob('Cooling rate',10,90,36,' /s','Heat removed each second, including during lockout'),
   earn:count('Meter on hit',5,60,30,'Resource gained from normal hits'),
   extra:hp('Additional damage',1,11,7,'Added only to a successful powered strike'),
   activate:frames('Power begins',10,114,64,'First frame to start a powered skill'),
   duration:frames('Power duration',12,148,70,'Time during which starting an attack grants the bonus')
 };
 const charged={base:7,extra:7,interval:34,resource:60,price:50};
 series('Paying for attacks','spending',chargeControls,charged,'kof rev gg','Which attack gets the upgrade?',
 'The KOF XIV manual describes building a power gauge and spending stocks on stronger actions. A temporary mode creates a different decision. Here the skill checks power when the command starts. Normal contact can fund a later upgrade in Super meter. The simpler Enhanced special starts with a fixed budget.',
 'Replay the same five requests and note the first gold-bar drop. Compare a cost just above the starting reserve with one exactly equal to it. Then compare a temporary window that ends during wind-up.',[
  ['enhanced-special','Enhanced special','resource price extra',{},
   'Paying for a stronger version trades a resource for immediate damage. When the reserve is short, the ordinary strike still happens.',
   'Watch when Jade’s gold bar drops. Set the starting reserve to just below the price and then exactly the price.',
   'This trainer falls back to the regular move. Another design may reject an unaffordable special outright.',
   'Offer a paid enhanced move with an ordinary fallback. Keep the two attack timings and ranges equal.',
   'Compare a shortfall, exact payment and enough meter for two uses. Confirm spending occurs only on upgraded attacks.'],
  ['super-meter','Building a super meter','earn resource price',{resource:10},
   'Ordinary hits build the resource needed for a stronger follow-up. A hit can fund the next attack even when the opening reserve is low.',
   'Watch which request becomes enhanced. Raise Meter on hit while preserving the original price.',
   'Here the first strike is always ordinary and upgraded hits provide no refund. Other meter rules change the repeat cycle.',
   'Add meter on ordinary contact and spend it on the next eligible enhancement. Keep maximum meter and baseline damage fixed.',
   'Trace meter before each request and after each contact. Check the cap and that the powered strike gives no unintended refund.'],
  ['power-window','Temporary power mode','activate duration interval extra',{},
   'A timed bonus rewards fitting multiple attacks into a limited window. Attacks that begin just before it closes keep the bonus through contact.',
   'Move the opening across one request and inspect the strike ten ticks later. The power bar can empty before that hit.',
   'This snapshots power at the input frame. A rule checked only at contact would count different attacks.',
   'Apply a temporary power state and capture its bonus at skill activation. Preserve the underlying attack schedule.',
   'Start one attack before opening, one near expiry and one on expiry. Match damage against the activation frames.']
 ]);
 series('Reuse limits','spending',chargeControls,charged,'gameRoles ammo rev','Why did that request fail?',
 'Epic documents ability costs and cooldowns. Guild Wars 2 ammunition skills distinguish stored uses from time to recover a charge. SNK’s REV example locks actions on overheating. These drills use a common request schedule with different gates. A cooldown begins on use. Charges refill one at a time. An overheated skill waits for zero heat.',
 'Set the same use spacing in all three drills. Note the first refused action and the next accepted one. For charges, check whether spending again postpones the next refill.',[
  ['cooldown','Ability cooldown','recharge interval base',{},
   'After a successful activation the skill stays unavailable until a fixed frame. Early requests fail without extending the wait.',
   'Set recharge to the request spacing, then add one frame. Check the second request.',
   'This cooldown starts on activation. Starting after the move ends would add its execution time to the delay.',
   'Limit this ability with a cooldown that begins on activation. Preserve the original move timing and damage.',
   'Test the last locked frame and the first legal frame. Verify a failed input neither deals damage nor resets the timer.'],
  ['skill-charges','Stored ability charges','ammo recharge interval',{},
   'A stored charge allows several fast uses. Once the reserve is empty, the refill schedule controls the next activation.',
   'Watch the gold bar and the next refill frame. Spend the second charge before the first has returned.',
   'Refills are sequential here. Independent timers per use would restore a burst of charges on a different schedule.',
   'Give the ability a limited reserve with one refill timer. Keep the normal attack duration and cost per activation.',
   'Compare a burst with spaced uses. Confirm using another charge does not restart a pending refill and the count stays within bounds.'],
  ['overheat','Overheat lockout','heat cool interval',{heat:50},
   'Frequent activations add heat faster than it cools. The move that fills the bar still works, then further requests fail until the bar empties.',
   'Raise the cost per use. Check whether a partly cooled bar accepts another input after overheating.',
   'Requiring a full cooldown can create long periods without the action. This drill offers no alternate heat vent.',
   'Accumulate heat on use, cool continuously and lock the skill at the threshold. Preserve the threshold-crossing activation.',
   'Compare a schedule below the limit with one that overheats. Verify refused requests add no heat and full cooling restores use.']
 ]);
 series('Canceling a commitment','escapes',{
   rest:frames('Jade recovery',3,45,33,'Recovery after a blocked heavy attack'),
   resource:count('Available meter',0,100,65,'The fighter attempting the escape pays for it')
 },{rest:33,follow:23,bind:34},'gg ib','Which commitment can the player buy out of?',
 'Arc System Works describes spending resources to cancel actions and escape pressure. Riot’s historical Fury Break used different effects depending on combat state. The trainer isolates two cases. Jade can buy out of blocked recovery, or Ember can spend while locked by an incoming hit.',
 'Delay the spend until after the next attack. Compare that with a timely request that fails because the reserve is too small. Verify whose bar moved.',[
  ['meter-cancel','Metered recovery cancel','respond resource price rest',{},
   'Jade can spend meter after a blocked heavy attack to recover early and guard the reply. That meter is no longer available for another escape.',
   'Compare the spend frame with the reply on frame 77. Reduce the reserve below the price.',
   'The local cancel goes directly to guard. Other games permit a new attack, add slowdown or limit this to particular moves.',
   'Allow a paid recovery cancel into guard while the original heavy is recovering. Preserve block stun and the opponent’s response.',
   'Replay with sufficient and insufficient meter and a late request. Verify the original block still happened and only a valid cancel spends.'],
  ['burst-escape','Burst out of hit stun','respond resource price bind',{},
   'A defender can spend during hit stun to interrupt the chain and push the attacker away. Holding the resource risks taking the next hit.',
   'Watch the first health loss. Try the escape before and after the planned follow-up at frame 77.',
   'The burst starts immediately and cannot be baited here. It must arrive during the original hit reaction.',
   'Give the defender a paid escape during hit stun. Preserve damage already received, displace the attacker and end the chain.',
   'Compare a successful escape, insufficient meter and a request after the follow-up. Confirm the original damage remains.']
 ]);
 const breakerKnobs={
   strength:choose('Attack strength',['Light','Medium','Heavy'],1,'The strength to match on the second strike'),
   read:choose('Break input',['Light','Medium','Heavy'],1,'Ember’s choice for the second strike'),
   escape:frames('Break offset',-16,9,-3,'Press relative to the second impact on frame 76'),
   lockout:frames('Lockout',5,55,34,'Time after a failed attempt before another can work'),
   guess:choose('Ember action',['Wait','Try to break'],1,'Choose whether Ember challenges the bait'),
   window:frames('Read interval',2,14,9,'Frames before the planned impact, plus the impact frame')
 };
 const breakerRules={strength:1,read:1,escape:-3,lockout:34,window:9};
 series('Reading a combo','comboBets',breakerKnobs,breakerRules,'kic kik',
 'Is it safer to challenge or wait?',
 'The KI guide separates timing and strength errors and describes an offensive counter that punishes an attempted break. In this example the second strike can be broken through frame 76. The lockout drill retries with a correct input on frame 98. A counter attempt gives up the second hit and waits for a response.',
 'Keep the attack strength fixed. Miss the timing, then miss only the strength. In Counter breaker, let Ember wait and identify who can punish whom.',[
  ['combo-breaker','Combo breaker','strength read escape window',{},
   'A defender can interrupt a chain by recognizing a breakable attack and matching its strength within the allowed time.',
   'Keep the timing centered and change the input strength. Restore the match and move the input too early.',
   'Only one designated strike accepts this break. Guessing does not undo damage from the opening hit.',
   'Permit a correctly timed and matched response on a designated combo hit. Preserve the opening damage.',
   'Test each strength with a matching and mismatched input at both window edges. Confirm a successful break ends further contacts.'],
  ['breaker-lockout','Failed-break lockout','lockout read escape',{read:0},
   'A wrong break can make the next correct response unavailable. The defender must wait for the penalty to end.',
   'The retry arrives at frame 98. Change the penalty from 25 to 26 ticks with the original first attempt.',
   'The automatic retry is a controlled comparison. The penalty here starts on the failed input, including a timing error.',
   'After an incorrect break, reject further attempts until a defined unlock frame. Preserve the combo schedule.',
   'Try a correct response just before and exactly at unlock. Verify that only the valid retry ends the chain.'],
  ['counter-breaker','Counter breaker','guess escape window',{},
   'Jade can give up an attack to catch an anticipated escape. If Ember waits, Jade’s empty counter leaves time for punishment.',
   'Switch Ember to Wait. Compare who loses health after the missing second attack.',
   'The trainer checks one known response window. A live opponent can also vary when they attempt their break.',
   'Add a risky counter to a predicted combo escape. Keep the initial combo hit and expose the attacker if no response arrives.',
   'Replay a matching break attempt, no attempt and an input outside the bait interval. Check who can act afterward.']
 ]);
 series('Finishing a combo','comboFinish',{
   finish:count('End on hit',2,6,4,'The finisher replaces that numbered hit'),
   bank:hp('Pending per link',2,10,6,'Extra damage held until the finisher lands'),
   budget:count('Chain limit',15,90,60,'At this value the next ordinary link drops the combo'),
   weight:count('Limit per link',5,35,20,'Added after each ordinary link'),
   guard:choose('Probe result',['Hit','Blocked'],0,'Set whether Ember guards the opening attack'),
   window:frames('Cancel duration',4,24,16,'Count from frame 54, including the contact tick'),
   confirm:frames('Decision delay',1,28,10,'Time required to react to the opening result'),
   forceFollow:choose('Commit on block',['Stop','Continue'],0,'Risk an unsafe follow-up on a guarded attack')
 },{finish:4,bank:6,base:6,budget:60,weight:20},'kie jim cancel',
 'When should a sequence stop?',
 'A hit confirm routes the next input according to the first result. The KI examples describe convertible damage and a running combo limit. This arena stores a simple bonus per link. A finisher converts it. Once the limit is reached, the next ordinary link loses the bonus, but a finisher is still allowed.',
 'Compare ending on hit four with trying one more ordinary link. Then in Hit confirm, switch the probe to Blocked and compare stopping with continuing into the unsafe move.',[
  ['combo-ender','Cash-out finisher','finish bank base',{},
   'Ordinary hits build a pending bonus. Ending the sequence converts the bonus into health loss on the final contact.',
   'Track pending damage between hits. Compare an early finisher with a later one.',
   'This isolated drill always reaches the chosen end. Real defenders may escape before a late conversion.',
   'Separate immediate combo damage from a pending amount paid by a finisher. Keep each link’s base damage unchanged.',
   'Compute the pending amount after each link. Confirm conversion happens exactly once and clears the pending balance.'],
  ['combo-limit','Combo limit and escape','finish weight budget',{},
   'A running limit stops a chain from extending forever. At the limit Jade can finish, but one more ordinary link frees Ember.',
   'Try ending on hit four, then five. Check both the remaining health and lost pending damage.',
   'This limit counts successful links and accepts an ender at the boundary. Other rules may drop the combo immediately on reaching the limit.',
   'Cap ordinary combo extensions while leaving a final conversion available. Preserve the cost of each link.',
   'Test an ender before and at the limit, then an extra link. Confirm a dropped chain gives up the pending bonus.'],
  ['hit-confirm','Hit confirm','guard confirm window forceFollow',{guard:1,forceFollow:1},
   'Waiting to see whether the first attack connected can prevent an unsafe follow-up on block. Taking too long loses the cancel.',
   'Switch the probe to Blocked and try Continue. Compare the reply with Stop, then delay a confirmed hit past the window.',
   'A fixed decision delay is a model input. It cannot establish how quickly real players recognize the cue.',
   'Route a follow-up from the first contact result. Preserve the attack timing and close the branch after a defined input window.',
   'Compare a confirmed hit, a guarded stop, a blocked commitment and a late decision. Verify the punish occurs only on unsafe commitment.']
 ]);
 series('Floor hazards','area',{
   tell:frames('Warning duration',15,70,42,'Time from the first circle on frame 36 to detonation'),
   moveAt:frames('Movement delay',0,64,14,'Frames after the warning before Ember starts running'),
   radius:distance('Outer radius',.75,2.4,1.3,'The ring includes its outer boundary'),
   notice:frames('Aim lock lead',1,40,16,'Frames before the blast when tracking ends'),
   pulses:count('Pulse count',1,5,4,'Number of attempts including the first blast'),
   core:distance('Full damage radius',0,.7,.5,'Full damage inside this central disc'),
   curve:knob('Falloff exponent',.25,3,1,'','Power applied to remaining distance fraction',.25),
   minimum:hp('Edge damage',0,16,5,'Minimum damage at the outer edge')
 },{gap:1.9,tell:42,moveAt:14,radius:1.3,walk:3.1,period:20,damage:16},'circles hitMarkers powerLaw',
 'What exactly does the warning predict?',
 'Riot describes clear effects as a way to communicate gameplay. Epic exposes inner radius, outer radius and a falloff exponent. These drills mark a floor zone at frame 36. They sample the center of Ember’s feet on the blast tick, with movement applied first. The moving warning follows until aim locks and then stays fixed.',
 'Move just outside the ring before the blast. Compare a fixed circle with one that follows Ember. For the persistent version, count damaging ticks rather than the length of the animation.',[
  ['area-warning','Ground attack warning','tell moveAt radius walk',{},
   'A warning circle tells the player how far to move before a single blast. The available running time begins only after the response.',
   'Pause on Blast and compare the center of Ember’s feet with the ring. Change only Movement delay.',
   'This example tests the feet at one instant. A body-volume test could still count an edge overlap.',
   'Draw the exact area a delayed floor attack will sample. Preserve movement speed and indicate when the warning becomes dangerous.',
   'Compare the center just inside, on and just outside the ring at detonation. Check warning alignment at different delays.'],
  ['target-lock','Tracking warning and aim lock','notice moveAt walk',{},
   'A moving warning follows the target at first. Once the aim freezes, the remaining time decides how far the player can escape.',
   'Follow the center until Fix aim. Increase the lead until Ember crosses the final boundary before impact.',
   'Locking too late can make the hit unavoidable at the available speed. The example uses a stationary caster and an unobstructed path.',
   'Track the defender during preparation, freeze the target zone at a clear cue and preserve the final radius.',
   'Inspect the center on both sides of the lock. Confirm it stops following and that sufficient travel time permits escape.'],
  ['hazard-pulse','Persistent damage zone','period moveAt radius pulses',{damage:12,moveAt:48},
   'A persistent zone checks for occupants repeatedly. Leaving after the first pulse can prevent later damage.',
   'Start running after the first flash. Count the damaging pulses and compare with a shorter interval.',
   'This zone uses one shared clock. A separate timer per target would make the first tick depend on entry time.',
   'Apply periodic damage only to occupants of a persistent zone. Preserve its size and first damaging tick.',
   'Walk out between two pulses. Check that the pulse count, timing and health loss agree, including the final pulse.'],
  ['radial-falloff','Radial damage falloff','core radius curve moveAt minimum',{damage:35,radius:2},
   'Distance from the center can soften a blast. A full-strength inner disc gives way to a declining band and an outer cutoff.',
   'Keep the feet between the rings and change the exponent. Then move all the way outside.',
   'This lane samples the feet and uses one curve without cover or occlusion. A wall would need a separate visibility test.',
   'Set inner and outer blast radii and an adjustable damage curve. Preserve central damage and the visible outer boundary.',
   'Sample damage at the center, inner rim, halfway point, outer rim and just outside. Check monotonic falloff and the minimum.']
 ]);
 const commandKnobs={
   motion:frames('Roll duration',6,36,18,'Ticks from down through the diagonal to forward'),
   keep:frames('History span',8,32,20,'Largest age of the first required direction'),
   button:frames('Button offset',-4,10,3,'Press or release relative to the final forward direction'),
   grace:frames('Late allowance',0,10,5,'Extra ticks allowed for the final command input'),
   edge:choose('Release input',['Ignore','Accept'],1,'Read the release of a button held before the motion'),
   separation:frames('Button spacing',0,8,2,'Delay from light attack to heavy attack'),
   prefer:choose('First choice',['Drive','Rise'],1,'Which move wins when both patterns match'),
   store:frames('Time held',12,78,42,'Hold begins on frame 36 and ends before the opposite direction'),
   need:frames('Charge required',12,72,36,'How long the requested axis must be held continuously'),
   held:choose('Hold direction',['Back','Down','Down-back'],2,'Down-back contributes to both charge axes'),
   axis:choose('Requested charge',['Back','Down'],0,'Finish with forward after back charge or up after down charge'),
   drop:frames('Neutral gap',0,16,4,'Ticks with no direction before completing the command'),
   offset:frames('Forward offset',-16,9,-3,'Start holding forward relative to attack on frame 54'),
   split:distance('Close threshold',1.15,2.4,1.8,'Use the short attack up to this center distance')
 };
 const commandRules={gap:2.2,keep:20,motion:18,button:3,grace:5,need:36,held:0,axis:0,store:42,drop:0};
 series('Reading a command','commands',commandKnobs,commandRules,'capCommands kia readInputs kof15',
 'Which input completes the move?',
 'Capcom describes rolling through directions before a button press. Infil documents how a button release can also count in Killer Instinct. SNK lists moves using two buttons together. Andrea Demetrio explains why a command interpreter needs explicit timing and priority rules. These examples use synthetic recordings, with each direction and button edge listed in the event log. All timing limits belong to this trainer.',
 'Pause at Resolve and change just one edge. Check which command was chosen, then whether that move reaches. A normal jab can be a valid fallback even if it misses.',[
  ['quarter-circle','Quarter-circle motion','motion keep button grace',{},
   'Jade rolls from down through down-forward to forward. A button can finish this special if the directions were fast enough and the press arrives on time.',
   'Read down, diagonal and forward in the log. Press a tick before forward, exactly on it and a tick past the allowance.',
   'This example always supplies the diagonal. A real recognizer also needs a policy for missing or extra directions.',
   'Recognize a quarter-circle special from ordered direction changes and a press. Preserve ordinary jabs when the motion fails.',
   'Replay early, simultaneous, last-valid and late presses. Check the chosen move before testing its reach.'],
  ['negative-edge','Negative edge input','edge button grace',{button:2},
   'Letting go can finish a special. A button held before the motion supplies a fresh release event even without another press.',
   'Switch release input off with the same roll. Turn it back on and release a frame after the deadline.',
   'The button starts held. A game accepting both edges must decide whether one physical click can trigger two actions.',
   'Allow an optional button-release trigger for a completed special. Preserve held behavior and ordinary button presses.',
   'Hold before the motion, release inside and outside the allowed time, then disable release input. Confirm one action at most per accepted edge.'],
  ['button-chord','Simultaneous button input','separation grace damage',{grace:3,damage:24},
   'A short wait can combine two slightly staggered presses into one heavy swing. If the second input misses the deadline, the first becomes a jab.',
   'Set the spacing equal to the allowed wait, then increase by one. Watch when the fallback actually starts.',
   'Waiting for a chord delays the single-button result. A game may instead start the jab immediately and allow a short replacement window.',
   'Interpret two nearby attack presses as a chord and expose the allowed delay. Preserve the single-button fallback.',
   'Replay same-tick, last-allowed and late presses. Verify the decision time and that this pair produces only one attack.'],
  ['command-priority','Overlapping command priority','keep button prefer',{button:0},
   'A forward step before the roll creates two possible motions. When both fit in memory, a priority rule selects the rising attack or the drive.',
   'With the original trace, reduce history from 18 to 17 frames. The oldest forward input drops out, leaving the drive.',
   'The rising route here accepts a final extra forward input. Strict final-direction matching would remove that ambiguity.',
   'Resolve overlapping forward-down-diagonal and down-diagonal-forward commands in a documented order. Preserve the recorded edges.',
   'Try both orders while both patterns match. Expire only the oldest direction, then both patterns. Verify a single selection each time.']
 ]);
 series('Storing a charge','commands',commandKnobs,commandRules,'capCommands readInputs',
 'What counts as holding a direction?',
 'Capcom describes building charge while occupied and counting down-back toward two axes. The gold meter here tracks the requested axis alone. Completing a move requires the necessary hold followed by the opposite direction and attack. For the retention drill this trainer grants a configurable neutral interval after releasing a complete charge.',
 'Start the hold at frame 36. Compare a hold one tick short with one exactly long enough. Then change which axis is requested while keeping down-back held.',[
  ['charge-motion','Directional charge move','store need axis',{held:2},
   'A stored direction can unlock a move in the opposite direction. Holding down-back here prepares either a forward drive or an upward strike.',
   'Use the gold gauge to time Release. Compare a full charge with a release one frame early.',
   'This is a fixed hold requirement. Extra hold time does not scale damage the way a charged weapon swing might.',
   'Gate a directional special on a continuous qualifying hold and an opposite-direction finish. Preserve base attack damage.',
   'Check one frame below, at and above the threshold for each axis. Confirm that extra time does not increase damage.'],
  ['diagonal-charge','Charging two axes','held axis store',{held:2,axis:1},
   'A diagonal input includes a vertical and horizontal component. Down-back can keep a backward charge available while also preparing a rising attack.',
   'Request a down charge. Compare holding back, down and down-back. Now try the forward drive with the same three holds.',
   'The display tracks only the requested move. It does not imply that spending one charge leaves the other intact.',
   'Count a down-back hold toward both relevant directions. Preserve the difference between pure down and pure back.',
   'Check all six hold and request combinations. A diagonal of sufficient duration should qualify for either finish.'],
  ['charge-retention','Charge retention','drop grace store',{drop:4},
   'A short neutral interval after releasing back leaves enough time to move the stick through center. Stay neutral longer and the stored charge expires.',
   'Hold long enough and compare four, five and six neutral ticks. Inspect the gauge at the forward input.',
   'Only one interruption after a full hold is allowed here. Combining several shorter holds would require a separate rule.',
   'Allow a brief neutral gap after a completed back charge. Preserve the minimum continuous hold and reset on expiration.',
   'Replay zero, last-allowed and first-expired neutral gaps. Confirm an incomplete hold stays incomplete.']
 ]);
 series('Choosing a normal attack','commands',commandKnobs,commandRules,'kia kof15',
 'Why did one button produce a different attack?',
 'Infil distinguishes normal attacks selected by proximity from those selected by a direction held with a button. SNK also documents command moves. This trainer picks one move at the button press and keeps that choice through wind-up. The later collision check uses the reach of the selected blade.',
 'Compare the Resolve marker with Contact. Move the selection threshold or direction edge while holding the attack frame fixed.',[
  ['proximity-normal','Proximity normal','gap split reach',{gap:2.1,reach:2.4},
   'The same button selects a quick close swing nearby and a slower extended cut farther away. The distance threshold chooses the move before its reach is tested.',
   'Raise the close threshold until a shorter sword comes out. Check whether it can actually reach the selected target.',
   'A generous close threshold can select a strike that misses. Targets moving during wind-up complicate the boundary further.',
   'Choose a close or far normal from target distance on the press frame. Preserve each move’s startup and effective reach.',
   'Test both sides of the distance threshold and compare the selected move with the actual collision. Avoid selecting again during the swing.'],
  ['command-normal','Directional normal','offset hold gap',{hold:7},
   'Holding forward when attack is pressed selects a stepping cut. The same button without that direction gives a short jab.',
   'Move the forward input across frame 54. Then end the hold just before the button arrives.',
   'This input samples a held direction once. A motion special would instead need a history of direction changes.',
   'Use a held direction to select a stepping normal on attack press. Preserve the neutral jab and the gap to the target.',
   'Test forward pressed early and held, released before the button, simultaneous and late. Confirm the selected reach and travel.']
 ]);
 series('Moving in a burst','dashes',{
   separation:frames('Time between taps',2,20,7,'Tap forward once on frame 36 and again after this delay'),
   grace:frames('Double-tap limit',2,18,9,'The second tap may arrive as late as this offset'),
   travel:distance('Dash distance',.35,2.1,1.8,'Travel over the complete dash'),
   test:frames('Strike offset',3,28,12,'Jade tests the retreat this many ticks after it starts'),
   safe:frames('Initial protection',0,18,7,'Ignore strikes during this many ticks from the start'),
   dash:frames('Air dash offset',4,34,21,'Ticks after the jump starts on frame 36'),
   commit:frames('Dash commitment',1,22,6,'Time from the air dash until Jade may attack'),
   drop:frames('Dive time',7,23,11,'Airborne time remaining after the downward dash'),
   swap:frames('Stand delay',7,56,25,'Ember rises from low guard this many ticks after takeoff')
 },{gap:3.7,travel:1.8,swap:25,commit:6},'kih airRoute tri',
 'How much of a dash is safe?',
 'Infil documents double taps, backdash protection and airborne changes of direction. A tri-jump combines a jump and a descending dash. This trainer treats input acceptance, distance, protected ticks and time until a new attack as separate rules. Its turquoise trail samples the actual airborne path.',
 'First watch the feet and the target box. Replay at quarter speed and compare the last protected tick with the first vulnerable tick. Use the event log to distinguish missed contact from protected contact.',[
  ['forward-dash','Double-tap dash','separation grace travel',{},
   'Two quick forward taps can cover the gap before a strike. A delayed second tap produces two short steps and leaves the same blade out of range.',
   'Tap again on the last allowed tick and the next tick. Then shorten a successful dash until the attack misses.',
   'Both responses take the same time here to isolate travel. A run that continues while held needs different stop and turn rules.',
   'Recognize a double-tap dash with a tunable deadline. Preserve ordinary movement when the second tap is late.',
   'Check both sides of the timing limit and record the actual distance before the identical follow-up swing.'],
  ['backdash','Backdash vulnerability','test safe travel',{gap:1.65,travel:1.15,reach:2.15},
   'A retreat can escape a strike through early protection or by covering enough ground. Between those two events, the exposed fighter can still get hit.',
   'Watch when yellow turns cyan. Move the strike from the protected start to the middle, then past the end of the retreat.',
   'Protection against a strike says nothing about a grab. This lane also leaves space behind Ember for the full retreat.',
   'Separate backdash travel from its protected startup. Preserve the attacking blade and stop retreat on a real hit.',
   'Sample the last safe tick, the next exposed tick and a late swing beyond reach. Check that the event log explains each outcome.'],
  ['air-dash','Air dash commitment','dash travel commit',{travel:1.65},
   'A burst during a jump carries Jade farther without changing landing time. Starting too late can leave Jade unable to swing at the planned moment.',
   'Keep the strike on frame 73. Compare a short dash, an early long dash and a long dash that starts too late.',
   'This version keeps the vertical arc. Some air dashes suspend gravity or change both velocity components.',
   'Add an airborne burst with independent travel and attack lockout. Preserve jump height, landing time and the planned strike.',
   'Confirm a short burst can miss through distance and a late burst can reject the attack. Verify equal landing times.'],
  ['tri-jump','Tri-jump overhead','dash drop swap',{gap:3.35,dash:12,travel:1.9},
   'Dashing diagonally down soon after takeoff brings a high attack close to the floor. A defender who keeps guarding low can get hit just before the landing.',
   'Follow the triangular trail. Match Stand to the strike one tick before landing, then move it one tick later.',
   'This is a fixed diagonal descent after the dash. Drift, collision with a ceiling and canceling into another air move are omitted.',
   'Support a jump into a down-forward dash and an overhead just before landing. Preserve the required standing guard.',
   'Vary the dash start and descent time. Confirm the attack always occurs one tick before landing and test both guard heights.']
 ]);
 series('Changing sides','sides',{
   side:choose('Jump route',['Stay in front','Cross over'],1,'Choose which side Jade will land on'),
   cross:frames('Crossing offset',13,32,23,'Tick after takeoff when Jade crosses Ember’s center'),
   test:frames('Contact offset',32,39,36,'Strike on descent after the jump begins at frame 36'),
   swap:frames('Change guard',10,57,38,'Ticks from frame 36 before reversing guard direction or switching low'),
   grace:frames('Either-side guard',1,24,14,'Frames from the crossing that accept either direction'),
   low:choose('Jump follow-up',['Air overhead','Empty jump low'],1,'Choose an airborne attack or a low strike after landing'),
   delay:frames('Landing offset',2,8,4,'Distance in ticks before landing for a high or after landing for a low'),
   anticipate:frames('Aim lead',0,12,8,'Lock the intercept direction this many ticks before contact')
 },{gap:2.1,landing:1.35,cross:23,side:1,test:36,swap:38,anticipate:8},'kih kia sideRules emptyJump autoAim',
 'Which way should the defender hold?',
 'A cross-up moves the threat across the defender. Infil’s glossary describes guards that briefly accept both directions, a jump without an airborne strike and automatic correction of a move’s facing. These examples use a fixed landing time and let you change the crossing, a direction sample or a guard change separately. The facing drill isolates when a move turns, without decoding a full reversal command.',
 'Compare the same jump with and without a short guard grace period. Then switch to the front route. Read the required direction from the fighters’ positions on contact.',[
  ['cross-up','Jumping cross-up','side swap test',{},
   'An attack from the opposite side reverses which direction counts as back. A guard that was correct before the jump can point into the attacker on contact.',
   'Hold right through contact. Change the jump route, then make Ember hold left one tick before impact.',
   'The strike checks which side Jade occupies on contact. A projectile could use its owner’s position or its own travel direction.',
   'Resolve standing guard from the attacker’s side at contact. Preserve jump duration, attack height and damage across both routes.',
   'Test attacks landing in front and behind with each guard direction. Check that switching on the impact tick is accepted.'],
  ['crossup-protection','Cross-up protection','cross grace swap test',{},
   'Allowing either direction briefly after a side switch can protect a player who is still holding their original guard.',
   'Keep holding right. Compare 13 and 14 protected ticks with the original crossing and contact times.',
   'Only direction is forgiven here. A high attack still needs a standing guard, and the allowance ends even if the player keeps holding.',
   'Accept either guard direction for a short time after crossing. Preserve height checks and ordinary blocking after expiration.',
   'Test the first crossing tick, the last protected tick and first exposed tick. Verify late correct guards still work.'],
  ['empty-jump-low','Empty jump into a low','low swap delay',{side:0,swap:46},
   'An empty jump skips the expected high strike. The attacker lands and immediately attacks low, catching a defender still guarding high.',
   'Set the guard change to 40 ticks after takeoff to cover the original pair. Change the high and low timing around that landing.',
   'The defender can switch instantly here. Landing recovery, a throw and an airborne delay could all change the available answers.',
   'Compare an airborne overhead with an empty jump into a low on the same path. Preserve the landing frame and attack damage.',
   'Verify the airborne attack needs standing guard and the grounded attack needs crouching guard. Test one guard schedule against both.'],
  ['auto-turn','Automatic facing correction','cross anticipate test',{cross:26,test:33},
   'A move can aim the wrong way when the attacker crosses during wind-up. Sampling the target side later can turn the same intercept around.',
   'Watch the Face and Cross markers. Move Face to the crossing or later and follow the orange blade.',
   'Real auto-correction can depend on buffered directions and the last button edge. Here only the sampling time changes.',
   'Choose the tick when an anti-air locks its facing after a side switch. Preserve strike timing, height and reach.',
   'Sample just before, on and after the crossing. Verify the blade faces its recorded side even while the target continues moving.']
 ]);
 g.pairs.push(
   ['air-dash','tri-jump','Keep the arc or dive?','Follow both trails to the landing tick. Check whether each attack starts before touchdown.'],
   ['cross-up','crossup-protection','Can I keep holding back?','Keep the same crossing and attack. Compare which guard direction works during the grace period.'],
   ['quarter-circle','negative-edge','Press or release?','Keep direction timing fixed and compare which button edge finishes the command.'],
   ['proximity-normal','command-normal','Distance or held direction?','Press on the same tick. Compare the selected move, its forward travel and contact time.'],
   ['low-strike','overhead','Low or overhead?','Select the same guard height on each strike and compare the contact result.'],
   ['throw-tech','command-throw','Can this throw be broken?','Both grabs reach. Compare a normal timed escape with a special grab that rejects it.'],
   ['blockstring','frame-trap','Blocked throughout or caught pressing?','Step to Ember’s first free tick. Does the jab begin before the next swing?'],
   ['pushblock','guard-cancel','Push away or counter?','Compare the defender’s resource cost and both health bars after the response.'],
   ['meaty','reversal','Cover the rise or fight back?','Check whether Ember is protected while the strike overlaps the wake-up.'],
   ['projectile-jump','seeking-shot','Straight or tracking?','Watch how much the projectile bends when both targets follow the same jump arc.'],
   ['deflection','absorption','Return or absorb?','Compare health and meter after the projectile meets the shield.'],
   ['wall-bounce','wall-splat','Rebound or splat?','Compare the first ten frames after the same wall impact.'],
   ['juggle','recapture','Stay airborne or return to ground?','Inspect Ember’s feet after the second contact.'],
   ['refresh-duration','stack-duration','Restart or extend?','Compare the remaining duration just after reapplication with the same pulse strength.'],
   ['stack-duration','stack-intensity','Longer or stronger?','Compare the number of active layers and health loss on the next pulse.'],
   ['root','daze','Stop movement or stop a cast?','Watch whether Ember reaches the target and whether the swing begins.'],
   ['cooldown','skill-charges','Wait or use a stored charge?','Request the same five attacks. Count successes before and after the first recharge.'],
   ['area-warning','target-lock','Fixed or tracking warning?','Follow the center of each floor marker during the same escape.']
 );
})();
