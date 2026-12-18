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
