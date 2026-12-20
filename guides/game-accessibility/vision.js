// Players can inspect identical objects against a busier field, remove a
// color channel or compare individual still frames. No automatic motion.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const names=['Water','Tools','Food'];
  h.games.mark=([m,rotate,color,needed],events)=>{
    const codes=[['Circle','Triangle','Square'],['One bar','Two bars','Three bars'],['W','T','F'],names][m];
    const slots=names.map((_,i)=>(i+rotate)%3);
    const fills=[[mint,red,gold],['#99c5ff','#e89ce7','#fce184'],['#e1cc9a','#e1cc9a','#e1cc9a']][color];
    let index=needed,result='Choose a crate',points=0,miss=0;
    for(const a of events){
      if(a===3){index=(index+1)%3;result='New order'}
      else if(slots[a]===index){points++;index=(index+1)%3;result='Loaded'}
      else {miss++;result='Wrong cargo'}
    }
    const label=['Distinct shapes','Countable marks','Initial letters','Written names'][m];
    return {
      label:'Sorting supplies',buttons:['Left','Middle','Right','Change order'],
      goal:'Load '+names[index]+'. Each match changes the request. Equal fill tests whether removing every color difference preserves the task.',
      status:result+'. Requested '+names[index]+'. Left to right · '+slots.map(i=>names[i]).join(', ')+'. Loaded '+points+'.',
      footer:result,measure:points+' loaded · '+miss+' errors',points,index,miss,slots,
      draw(k){
        h.waves(k);
        k.word(label,47,105,22,white,720);
        k.word('Find '+names[index],672,105,20,gold,720,'right');
        slots.forEach((value,i)=>{
          const x=150+i*210;
          k.box(x-87,128,174,151,'#ae805e',8,navy,3);
          k.box(x-78,137,156,132,fills[value],4,navy,2);
          if(m===0)h.icon(k,value,x,198,39,navy,navy);
          if(m===1)for(let j=0;j<=value;j++)k.line([[x-35,198+(j-value/2)*24],[x+35,198+(j-value/2)*24]],navy,12);
          if(m>=2)middle(k,codes[value],x,213,136,m===2?54:31,navy,790);
          middle(k,['Left','Middle','Right'][i],x,306,160,17,white);
        });
        k.box(44,323,632,50,navy,10);
        names.forEach((name,i)=>middle(k,name+(m===3?'':' · '+codes[i]),150+i*210,355,190,17,i===index?gold:white));
      }
    };
  };
  scene('mark',{
    group:'Information beyond hue',selector:'Second channel',
    question:'Can I sort the supplies when every crate has the same color?',
    controls:['First crate/Water,Tools,Food','Color assignment/Warm,Cool,Equal fill','First order/Water,Tools,Food'],
    defaults:[1,2,0],links:['redundancy','x103','x109'],
    heading:'Remove the color difference and try the same task',
    evidence:'Xbox and Game Accessibility Guidelines recommend a second way to recover important visual information. Equal fill removes category hue from the crates. It is an information check, not a simulation of anyone’s vision. Shapes, marks, abbreviations and full names have different learning and space costs. The text readout always identifies each position.',
    experiment:'Set Equal fill. Move the first crate, read the key and load three orders. Change only the second channel and repeat. Check whether each category stays identifiable at the intended size.',
    rows:[
      ['symbol-categories','Distinct pickup silhouettes','A circle, triangle and square remain different when the crate colors match. The key connects each shape to its purpose.','Unfamiliar symbols need explanation. Very small outlines can collapse into similar marks.','Set all fills equal. Match the requested name to a shape in the key.','Add distinct silhouettes to color-coded pickup categories. Preserve color choices and show a readable key plus accessible names.','Remove the color differences and sort every category at the smallest supported scale. Verify each shape stays distinguishable.'],
      ['pattern-categories','Countable emblem marks','One, two or three solid strokes identify a category independently of fill. Counting works without memorizing a different shape for each item.','Dense or numerous marks are hard to count. Keep the set small and the strokes separated.','Find Food by the number of bars. Change the palette without moving the crates.','Use a few widely spaced marks to reinforce a small set of game categories. Preserve named alternatives and color cues.','Compare minimum and maximum size. Verify adjacent bars never merge and every category remains named in text.'],
      ['letter-categories','Letter emblems','A short letter can connect a pickup to its name in less space than a full label.','Translated categories may share initials or use another script. Do not rely on an English mnemonic in every locale.','Use the current key. T marks Tools even after changing the crate order.','Add locally appropriate letter badges to category markers. Keep full names on inspection and existing nonverbal cues.','Check translated names for collisions and read the badges at target size. Ensure a unique spoken or written identity remains.'],
      ['label-categories','Named pickup labels','Printing the category directly removes the extra step of matching a mark to a legend.','Long names can overlap nearby objects. Offer scalable detail or a focus label when the field is crowded.','Compare direct reading with matching the same order to the shape key.','Offer explicit pickup names at the point of selection. Keep the original shorthand and avoid masking neighboring objects.','Test the longest localized name, equal fills and a crowded cluster. Confirm focus exposes the complete label.']
    ]
  });

  h.games.find=([m,pier,clutter],events)=>{
    let slot=pier,selected=-1,found=false;
    for(const a of events){
      if(a===3){slot=(slot+1)%3;selected=-1;found=false}
      else {selected=a;found=a===slot}
    }
    const title=['Outline usable object','Solid interaction fill','Dim scenery','Hide scenery'][m];
    const label=['Left','Middle','Right'][slot];
    return {
      label:'Object clarity',buttons:['Left','Middle','Right','Move winch'],
      goal:'Find the working winch. Move it between the three piers and compare which scene details remain.',
      status:(selected<0?'Find the active winch.':found?'Winch engaged.':'Decorative wheel.')+' Active · '+label+'. '+title+'.',
      footer:found?'Winch engaged':'Find the active winch',measure:title,slot,found,
      draw(k){
        if(m!==3){
          h.harbor(k,{ship:425});
          for(let i=0;i<clutter;i++){
            const x=60+(i*113)%603,y=183+(i*61)%156;
            if(i%2)h.buoy(k,x,y,.68,'',gold);
            else {k.box(x-22,y-45,44,55,'#bc7649',2,navy,2);k.line([[x-20,y-44],[x+20,y+8]],gold,4)}
          }
          if(m===2)k.box(18,55,684,337,'#061b31ba',15);
        }else k.box(18,55,684,337,navy,15);
        for(let i=0;i<3;i++){
          const x=155+i*205,y=228,active=i===slot;
          if(m===3&&!active)continue;
          if(m===2&&!active)k.c.globalAlpha=.27;
          h.pier(k,x,y+44,1.62);
          k.box(x-12,y+5,24,52,navy,3);
          if(m===0&&active){k.oval(x,y,54,54,null,navy,12);k.oval(x,y,54,54,null,white,6)}
          k.oval(x,y,40,40,m===1&&active?mint:'#b96739',navy,5);
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            k.line([[x+Math.cos(a)*15,y+Math.sin(a)*15],[x+Math.cos(a)*35,y+Math.sin(a)*35]],navy,5);
          }
          k.oval(x,y,11,11,active?gold:ropeColor,navy,3);
          k.c.globalAlpha=1;
          if(selected===i)h.badge(k,found?'Engaged':'Decorative',x-78,94,156,true,found?mint:gold);
        }
        h.badge(k,title,54,333,314,true);
        h.badge(k,m===3?'Scene props hidden':clutter+' background props',387,333,276,false);
      }
    };
  };
  const ropeColor='#ac7246';
  scene('find',{
    group:'Spotting interactive objects',selector:'Highlight',
    question:'How do I separate the usable winch from decorative props?',
    controls:['Working winch/Left,Middle,Right','Background props/0 24 2'],
    defaults:[1,14],links:['ins','nd','clutter','x109'],
    heading:'Object contrast can come from the target or its surroundings',
    evidence:'Insomniac documents solid treatments for interactable objects. Other games use high-contrast rendering to separate foreground information. Removing scenery is a further option in Game Accessibility Guidelines. The winch can move without changing the layout. The text readout always names the active position.',
    experiment:'Increase clutter and move the active winch. Compare the outline, filled hub, subdued scene and isolated interaction layer. Which details disappeared that would still be needed to navigate?',
    rows:[
      ['interaction-outline','Outline around usable objects','A two-tone border separates an interactive silhouette from both bright and dark scenery without replacing its interior.','Overlapping outlines become visual noise. Limit the effect by relevance and offer adjustable thickness.','Move the winch. Look for an outer dark ring and an inner light one.','Offer an optional two-tone outline around eligible objects. Preserve the underlying surface and update it when eligibility changes.','Compare bright and dark backgrounds, an unavailable prop and two overlapping targets. Confirm the border follows only valid targets.'],
      ['interaction-fill','Flat highlight material','Replacing surface variation with a solid fill makes the active object stand apart from repeated decorative versions.','A replacement surface can erase important state. Keep symbols, damage or interaction state readable through another channel.','Compare the face of the usable wheel with the other two. Move it to another pier.','Provide a selectable flat material for interactable objects. Preserve outline geometry and expose state through labels or symbols.','Toggle usability at runtime, check silhouettes in busy scenes and confirm the original material returns when highlighting is disabled.'],
      ['suppress-scenery','Subdued background layer','Lowering background brightness and prop visibility increases separation around the active object while retaining a sense of place.','Dimmed hazards or routes may become hard to find. Essential geometry needs a separate treatment.','Look at the ladders and skyline as the working wheel remains lit.','Offer a background dimmer that preserves interaction targets and required navigation. Keep an undimmed route and visible hazards.','Compare at multiple strengths. Verify the target stays readable and every required landmark remains available.'],
      ['interaction-only','Interaction-only layer','Removing decorative objects can expose what is currently usable without asking the player to search through scene detail.','A sparse view can remove orientation cues and context. Make it reversible and preserve any collision or route information needed for play.','Only the working pier remains. Move the winch to verify the outline follows the live position.','Offer a reversible focus view for actionable objects. Preserve player position, valid paths and meaningful context through another channel.','Toggle focus while changing targets. Confirm decorative art disappears, gameplay state remains unchanged and normal view restores correctly.']
    ]
  });

  // One transition at a time. The only change is on command.
  h.games.comfort=([m,wind,offset],events)=>{
    let frame=0,answer=-1;
    for(const e of events){
      if(e===0||e===1){frame=wrap(frame+(e?7:1),8);answer=-1}
      else answer=e-2;
    }
    const phase=(frame+1)*Math.PI/4;
    const dx=Math.round(Math.sin(phase)*wind);
    const dy=Math.round(Math.cos(phase)*wind*.46);
    const bank=Math.sin(phase)*wind*.0017;
    const target=[161,242,338,419,510][offset]+frame*6;
    const goal=+(target>=360);
    const policy=['Fixed horizon','No camera sway','Still backdrop','Fixed center mark'][m];
    const x=m===1?0:dx,angle=m===0?0:bank;
    const result=answer<0?'Read the boat':answer===goal?'Side matched':'Check boat position';
    return {
      label:'Still frame comparison',buttons:['Next frame','Previous frame','Left half','Right half'],
      goal:'Step between eight still frames. Locate the boat relative to the center line. No movement or shaking plays on its own.',
      status:'Frame '+(frame+1)+'. Boat on the '+(goal?'right':'left')+'. '+policy+'. '+result+'.',
      footer:result,measure:'Frame '+(frame+1)+' · scene shift '+x+' px',
      frame,target,correctSide:goal,dx:x,angle,
      draw(k){
        // Keep a foreground scoring boat at the same viewport location.
        // The small distant service vessel belongs to the backdrop.
        h.harbor(k,{ship:m===2?580:556+frame*10,buildings:true,bird:m!==2,offset:x,horizon:angle,anchor:m===2?0:dy});
        k.box(18,255,684,137,sea,14);
        for(let i=0;i<19;i++){
          const x=31+(i*79+(m===2?0:frame*7))%597,y=266+(i*37)%86;
          k.line([[x,y],[x+34,y]],'#5798a4',2);
        }
        k.line([[360,263],[360,372]],fog,1.5);
        h.dinghy(k,target,319,1.27);
        if(m===3){
          k.oval(360,223,10,10,navy,white,2);
          k.oval(360,223,4,4,white);
        }
        h.badge(k,policy,39,79,218,true);
        h.badge(k,'Roll '+(angle*180/Math.PI).toFixed(1)+'°',497,79,175,false);
      }
    };
  };
  scene('comfort',{
    group:'Motion and reference points',selector:'Visual support',
    question:'Can I keep a boat readable without forcing the camera to roll?',
    controls:['Wind motion/0 44 2/ px','Boat starts/Far left,Left,Near center,Right,Far right'],
    defaults:[28,2],links:['x117','motion','nd','surprise'],
    heading:'Separate intended player travel from incidental screen motion',
    evidence:'Xbox distinguishes camera motion from other moving content. Naughty Dog documents an optional persistent center mark. Here snapshots isolate rotation, side-to-side motion, distant scene motion or a fixed reference. The foreground boat follows the same path. The drawings are inspection tools and make no claim about individual comfort.',
    experiment:'Start near center and step forward four frames. Compare the horizon with the fixed scoring line. Set wind motion to zero and check which background movements remain. These changes occur only on a deliberate step.',
    rows:[
      ['horizon-lock','Stable horizon','Removing roll holds the shoreline level while other changes such as horizontal drift can continue.','A stable horizon leaves translation and other moving effects intact. Expose those controls separately.','Step back and forward. Roll stays at zero while the scene shifts sideways.','Offer independent horizon stabilization during travel. Preserve intended navigation and retain a way to restore roll.','Inspect the same path frame by frame. Check that the horizon remains level, aiming remains aligned and player position stays unchanged.'],
      ['remove-camera-sway','Remove lateral camera sway','Holding the camera’s side offset at zero removes an added translation unrelated to the player’s route.','Other effects such as roll and weapon animation still move. A single sway toggle cannot address every motion source.','Change wind motion. Inspect the zero scene shift while rotation remains.','Let the player disable lateral camera sway independently of movement. Preserve the avatar trajectory and any deliberate camera turns.','Replay the same inputs with sway off. Confirm the lateral offset stays at zero through idle, travel and recovery.'],
      ['still-background','Freeze ambient movement','Holding decorative waves still removes motion unrelated to the foreground decision. The playable boat continues on the same path.','Freezing objects that communicate wind or timing can remove essential feedback. Separate ambient from gameplay animation first.','Step forward. Compare the lower wave marks with the moving foreground boat.','Provide an option to pause or remove decorative animation. Keep interactive movement and essential state changes active.','Compare frame sequences. Verify decorative layers stay fixed, hazards still update and any removed cue has a clear replacement.'],
      ['center-reference','Persistent center reference','A stationary dot provides a stable screen reference while the background moves. It does not change the underlying camera.','The dot may obstruct aiming or captions and will not suit everyone. Keep it optional and adjustable.','Step through frames. The dot stays fixed while the shoreline shifts behind it.','Offer a stationary center marker independent of camera motion. Preserve existing targeting and allow players to disable or restyle it.','Compare the marker’s screen coordinates through camera movement and scale changes. Check aiming, cinematic and dialogue views for collisions.']
    ]
  });

  const base=window.guide.inactive;
  window.guide.inactive=(s,v)=>s.scene==='find'&&v[0]===3?{2:'This view hides decorative props.'}:base(s,v);
})();
