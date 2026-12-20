// The last key. Original silent panels drawn independently of any existing
// strip. The same gull, jetty, key and otter recur across the reading studies.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  const terms=['Andrei Molotiu · Terms for comics studies (PDF)','https://comicsforum.org/wp-content/uploads/2013/07/list-of-terms-for-comics-studies-andrei-molotiu.pdf#page=4'];
  const narrative=['Neil Cohn · Visual narrative structure','https://onlinelibrary.wiley.com/doi/full/10.1111/cogs.12016'];
  function key(k,x,y,angle=0,scale=1){
    const {c,oval,line,box,path,ink}=k;
    within(c,x,y,()=>{
      path('M7 -4H46V9H38V4H33V10H26V3H7Z','#ffb632',ink,2.1);
      oval(0,0,12,12,'#ffc347',ink,2.1);oval(0,0,5,5,'#fff3cb',ink,1.8);
      line([[14,-1],[38,-1]],ivory,1.5);
    },angle,scale);
  }
  function gull(k,x,y,angle=0,scale=1,pose=0,blink=false){
    const {c,oval,line,path,ink}=k;
    within(c,x,y,()=>{
      const flight=pose===2;
      if(flight){
        path('M-51 -7 Q-72 -44 -56 -86 L-18 -14Z','#82a6a7',ink,3.5);
        path('M-38 15L-83 34L-78 24L-88 15L-27 4Z','#ef9d4b',ink,2.6);
      }else{
        for(let i=0;i<2;i++){
          const x=-29+26*i,y=60;
          line([[x,33],[x,y],[x+13,y]],ink,8);
          line([[x,33],[x,y],[x+13,y]],'#e68041',3.3);
        }
      }
      path('M-58 21 L-85 29 L-82 21 L-93 13 L-70 -7 Q-44 -20 -6 -15 Q-8 -47 16 -53 C43 -61 53 -36 52 -9 Q53 29 18 42 Q-34 60 -58 21Z','#fff7db',ink,3.6);
      path('M-51 26 Q-18 46 20 24 L28 33 Q-3 50 -30 42Z','#ccd6c8');
      if(flight){
        path('M-55 1 C-56 -48 -33 -78 -20 -96 L-17 -71 L-7 -74 L-6 -54 L4 -56 Q5 -8 -28 6 Z','#79a4ac',ink,3.5);
        path('M-52 -12 Q-35 -31 -20 -87 L-17 -71 L-7 -74 L-6 -54 L4 -56 Q1 -41 -4 -28Z',ink);
      }else{
        path('M-72 10 Q-53 -18 -21 -7 Q-13 30 -62 30 L-57 24 L-81 19Z','#87b4b1',ink,3);
        path('M-77 16 L-57 7 L-59 14 L-54 15 L-56 22 Z',ink);
      }
      path('M42 -24 Q69 -25 80 -8 Q59 -5 43 -9Z','#ffb845',ink,2.8);
      path('M44 -10L74 -8 Q58 4 44 -3Z','#e77e42',ink,2.3);
      if(blink)path('M18 -27Q25 -22 31 -28',null,ink,3.2);
      else{
        oval(25,-28,6.1,7.3,ink);oval(27,-31,1.8,1.8,ivory);
        path('M14 -39 Q20 -43 29 -41',null,ink,2);
      }
      oval(18,-12,9,4.6,'#efaa8d');
      path('M-8 -21 Q8 2 38 4 L34 16 Q4 13 -15 -10Z','#bf4731',ink,2.6);
      path('M-9 -16 Q-26 -34 -53 -28 L-47 -20 L-53 -14 Q-36 -23 -12 -6Z','#e5643c',ink,2.4);
      if(pose===1||pose===2)key(k,69,-7,Math.PI*.48,.86);
    },angle,scale);
  }
  function otter(k,x,y,scale=1){
    const {c,oval,line,path,box,ink}=k;
    within(c,x,y,()=>{
      oval(0,18,57,65,'#955433',ink,3);
      oval(-36,-41,18,20,'#9b6045',ink,3);oval(43,-39,18,20,'#9b6045',ink,3);
      oval(-5,-10,62,54,'#bf794d',ink,3);
      oval(-20,12,42,26,'#ffe0a2',ink,2);
      oval(-41,-20,4.5,6,ink);oval(3,-21,5,7,ink);
      oval(-35,3,13,9,ink);
      for(const i of [0,1,2])line([[-46,12+i*4],[-87,2+i*13]],ink,1.6);
      path('M-34 11 Q-31 23 -19 11',null,ink,2.5);
      box(-49,-61,95,21,'#488887',8,ink,3);
      path('M-36 -61 Q4 -110 39 -61Z','#65a39a',ink,3);
      for(const side of [-1,1])oval(side*41,55,18,27,'#835438',ink,2.5,side*.4);
    },0,scale);
  }
  function port(k,night=false){
    const {c,box,line,path,oval,ink}=k;
    box(-260,-120,860,510,night?'#234469':'#9ed0c8');
    oval(245,53,30,30,night?'#fff5ce':'#f9d79a');
    if(night){
      const r=random(51);for(let i=0;i<46;i++)oval(380*r()-35,r()*110,1,1,ivory);
    }else{
      for(const [x,y] of [[45,48],[185,30],[274,88]]){
        oval(x,y,40,9,'#f9f3d9');oval(x-5,y-7,18,11,'#f9f3d9');
      }
    }
    path('M-250 128L-1 67 57 77 103 113 172 133 237 112 286 126 411 81 658 133V238H-250Z',night?'#0c243f':'#538687');
    box(-255,130,870,220,night?'#11455a':'#367c83');
    for(let i=0;i<13;i++){
      const x=(i*83)%332-18,y=137+i*5;
      line([[x,y],[x+34+i,y]],night?'#aabcc0':'#b4d7c5',2);
    }
    box(-254,184,860,98,night?'#82584c':'#d99b69',0,ink,3);
    for(let j=0;j<3;j++)line([[-256,192+24*j],[607,192+24*j]],ink,1.5);
    for(let j=0;j<4;j++)line([[38+j*89,192],[38+j*89,216]],ink,1.5);
    for(let j=0;j<3;j++)line([[96+j*81,216],[96+j*81,240]],ink,1.5);
  }
  // Coordinates use a 320 by 246 panel centered in the available rectangle.
  // Action is concentrated in the middle so the framing can be adjusted.
  function scene(k,stage){
    const {c,line,oval,box,path,ink}=k;
    port(k,stage===6);
    switch(stage){
      case 11:
        gull(k,141,111,-.07,1.1,1);break;
      case 12:
        gull(k,139,112,.25,1.12,1);break;
      case 13:
        gull(k,139,112,.25,1.12);
        key(k,217,149,1,.88);break;
      case 14:
        gull(k,139,112,.25,1.12);
        for(let i=0;i<5;i++){
          const a=Math.PI+(i+.4)*Math.PI/5;
          line([[219+Math.cos(a)*25,182+Math.sin(a)*21],[219+Math.cos(a)*42,182+Math.sin(a)*37]],ink,2.4);
        }
        key(k,215,181,-.12,1);break;
      case 15:
        gull(k,95,142,.15,.78);
        key(k,180,185,0,.8);otter(k,246,129,.8);break;
      case 0:case 1:case 2:
        oval(126,185,71,7,'#795d49');
        gull(k,120,125,stage===1?.06:stage===2?.115:0,1,0,stage===2);
        key(k,217,180,-.1,.94);break;
      case 3:
        oval(126,185,64,7,'#795d49');
        gull(k,131,125,0,1,1);break;
      case 4:
        gull(k,172,137,-.08,1.13,2);break;
      case 5:
        otter(k,173,110,1.04);break;
      case 6:
        box(110,74,89,108,'#dbad73',0,ink,3);
        path('M94 87L151 38L217 87Z','#a34536',ink,3);
        box(137,113,35,69,'#244354',0,ink,3);
        oval(162,145,3.5,3.5,'#fecc71');
        line([[230,170],[230,197]],ink,5);break;
      case 7:
        box(79,98,24,108,'#ae6944',0,ink,3);
        line([[91,98],[124,44],[165,48],[166,111]],ink,7);
        oval(166,112,21,28,'#ffd174',ink,3);
        line([[146,110],[186,110]],ink,3);
        line([[150,123],[182,123]],ink,3);break;
      case 8:
        box(-260,-120,860,510,'#e68c59');
        for(let i=0;i<6;i++)oval(164,115,126-i*17,91-i*12,i%2?ink:'#f7dda4');
        break;
      case 9:
        key(k,155,183,-.09,.94);break;
      case 10:
        gull(k,165,101,0,.92,2);
        key(k,186,164,.43,.75);break;
    }
  }
  function panel(k,x,y,w,h,stage,zoom=1,frame=3){
    pane(k,x,y,w,h,ivory,()=>{
      const z=zoom*Math.min(w/320,h/246);
      within(k.c,x+w/2,y+h/2,()=>{k.c.translate(-160,-123);scene(k,stage)},0,z);
    },0);
    if(frame)k.box(x,y,w,h,null,0,k.ink,frame);
  }
  g.illustrator.comic={gull,key,otter,port,panel,terms,narrative};
  series({
    group:'Panel transitions',selector:'Transition',question:'How much should change from one comic panel to the next?',
    controls:['Gutter/4 54 2/ units','Framing/85 118 1/%','Second panel/Covered,Visible'],defaults:[16,100,1],
    links:[terms,['University of Chicago · McCloud’s panel categories','https://csmt.uchicago.edu/glossary2004/comics.htm'],narrative],
    heading:'Identify the connection the reader supplies',
    evidence:'These are Scott McCloud’s six transition labels, with distinctions discussed by Andrei Molotiu. A moment may continue an action, while an action change keeps the character. A place can also be explored without advancing a plot. Non sequitur is a contested residual label. Readers can find relationships the author never planned. Cohn’s narrative roles ask a separate question about what an image does for a larger sequence.',
    experiment:'Cover panel 2 and predict the next image. Change the transition and reveal it. Track which clues survive, then vary the blank gap. A wider gutter does not define a duration on its own.',
    rows:[
      ['moment-transition','Moment to moment','A small change within one ongoing movement keeps attention on that instant. The gull inclines its head a little farther and blinks.',
       'Two almost identical panels can look like an accidental repeat if the change is too subtle.',
       'Compare the eye and the slope of the beak.',
       'Draw two held views of one continuing action with a small but visible change in pose. Preserve the environment and screen direction.',
       'Toggle the panels. The movement should be perceptible without implying a new action.'],
      ['action-transition','Action to action','The same gull now carries the key. The reader can infer the missing pickup from the new location of a familiar object.',
       'Moving several props at once can make the omitted action difficult to infer.',
       'Follow the key from the boards to the beak.',
       'Advance one subject to the next clear action and preserve the prop and setting across the gap.',
       'Ask a fresh reader to describe the omitted action. Check that the endpoints and object continuity support that account.'],
      ['subject-transition','Subject to subject','Changing the subject while retaining the pier suggests a relationship between the gull and the waiting otter.',
       'Looking away from the first subject can suggest disconnection. Spatial context matters.',
       'Compare the direction of the two faces and the repeated horizon.',
       'Cut from one character to another in the same scene. Retain the setting and orient the second character toward the first.',
       'Hide any caption. Check that both characters still appear to occupy one scene and their relative positions make sense.'],
      ['scene-transition','Scene to scene','A changed sky and a different location can imply a substantial leap in time or space between pictures.',
       'A new palette alone might read as a local lighting effect. Provide an independent landmark when timing matters.',
       'Look for the change from daytime pier to a hut under the stars.',
       'Move to a later scene with a recognizable location and a time cue. Preserve a clear link to the previous setting.',
       'Check that a reader notices the new place or time and can identify the cue without a written explanation.'],
      ['aspect-transition','Aspect to aspect','Two details of one unhurried setting can build atmosphere without specifying the next event.',
       'A conspicuous state change in either view may imply a causal action instead.',
       'Watch the waiting gull and harbor lantern as two details of the same quiet pier.',
       'Pair two stable details of one setting. Preserve time of day and avoid depicting a new action.',
       'Check that viewing the pair in reverse still describes a coherent place without requiring a plot reversal.'],
      ['nonsequitur-transition','Non sequitur','A sudden unrelated image interrupts the search for a literal next event. Here an abstract set of rings replaces the pier.',
       'A reader may link the rings to the key or interpret them as a thought. Absence of continuity is difficult to guarantee.',
       'Cover the rings and decide what connection, if any, you made.',
       'Insert an abrupt graphic interruption while keeping the surrounding story intelligible. Avoid an unintended required plot clue.',
       'Ask what connection readers inferred. Check that skipping the interruption leaves the necessary events intact.']
    ],
    render(k,s,[mode,gap,z,show]){
      const {head,foot,word,box,ink,teal}=k;
      head(s.title,'The last key');
      const w=(672-gap)/2,y=76,h=269;
      panel(k,24,y,w,h,mode===4?0:1,z/100);
      if(show)panel(k,360+gap/2,y,w,h,[2,3,5,6,7,8][mode],z/100);
      else{
        box(360+gap/2,y,w,h,'#e8e2d4',0,ink,3);
        word('What comes next?',360+gap/2+w/2,221,19,ink,620,'center');
      }
      word('1',24+w/2,378,17,ink,680,'center');
      word('2',360+gap/2+w/2,378,17,ink,680,'center');
      foot('Gutter   '+gap+' units',show?'Read left to right':'Panel 2 covered');
    }
  });
})();


// Panels have local subject changes and larger functions within the sequence.
(() => {
  const g=window.guide;
  const {within,pane,series,ivory,orange}=g.illustrator;
  const {panel,narrative}=g.illustrator.comic;
  const roles=['Establisher','Initial','Prolongation','Peak','Release'];
  series({
    group:'Narrative panel roles',question:'Which picture can I omit and still make the action readable?',
    selector:'Role',choices:roles,
    controls:['Focused panel/Masked,Visible','Framing/92 126 2/%','Role labels/Hidden,Shown'],defaults:[1,106,1],
    links:[narrative,['Cohn and colleagues · Narrative roles in strips','https://onlinelibrary.wiley.com/doi/full/10.1111/cogs.12116']],
    heading:'The same picture can do different work in another strip',
    evidence:'In Neil Cohn’s visual narrative grammar an Establisher sets up a situation, an Initial starts tension, a Prolongation extends it, a Peak carries the central event and a Release resolves or comments on the outcome. These are functions in context. The theory permits omissions and nested sequences. This five-panel key drop illustrates one possible analysis.',
    experiment:'Hide a different panel in each pass. Read the small strip first and describe what happened. Then reveal the missing panel and decide whether it changes the event, the timing, or only how the event feels.',
    rows:[
      ['strip-establisher','Establisher panel','Showing who has the key before it drops establishes ownership and location. This can make a later change easier to read.',
       'An opening image that supplies no information beyond the next panel can slow a short strip.',
       'Hide panel 1. Can you still tell who held the key?',
       'Open the strip with the initial relationship between the participants and the object. Preserve the later action.',
       'Remove the opening image and compare which facts a reader can still recover. Keep it when it supplies needed context.'],
      ['strip-initial','Initial panel','The first change in posture sets an event in motion. It gives the following drop a lead-in.',
       'A pose too similar to the resting state may look like an accidental duplicate.',
       'Compare the tilt of the head and the key angle in panels 1 and 2.',
       'Draw the beginning of the motion before the main event. Retain the framing and prop position continuity.',
       'Check that the onset is visible without depicting the outcome prematurely.'],
      ['strip-prolongation','Prolongation panel','An intermediate trajectory holds an unresolved action open. The key is no longer in the beak and has yet to hit the pier.',
       'A redundant intermediate pose can spend a panel without clarifying movement or timing.',
       'Cover the third panel and compare the implied fall.',
       'Add a single intermediate panel showing a point along the trajectory. Keep the start and impact unchanged.',
       'Compare the two readings for timing and spatial continuity. The new image must fit between the same endpoints.'],
      ['strip-peak','Peak panel','The central event answers the immediate question. Here the key strikes the boards and the impact marks make contact explicit.',
       'A large or dramatic drawing is not automatically the narrative peak. Its role depends on the surrounding event.',
       'Omit panel 4 and ask whether you saw the impact or inferred it.',
       'Make the main event explicit in one panel. Keep its buildup and following consequence separate.',
       'Ask which image resolves the immediate action. Confirm that its effect connects to the setup and aftermath.'],
      ['strip-release','Release panel','A quiet aftermath lets the new state settle. The otter sees the fallen key, giving the drop a consequence.',
       'A long aftermath can dilute a punchline that belongs at the moment of impact.',
       'Hide panel 5. The key still lands. The waiting otter disappears from the story.',
       'Show the consequence or reaction after the main event without restaging it. Preserve the event outcome.',
       'Check whether the ending supplies a changed state, reaction or interpretation beyond repeating the peak.']
    ],
    render(k,s,[mode,visible,zoom,labels]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      head(s.title,'The last key');
      for(let i=0;i<5;i++){
        const x=25+i*136,y=276;
        if(i===mode&&!visible)box(x,y,126,97,'#d7d4cb',0,ink,2);
        else panel(k,x,y,126,97,11+i,zoom/100,2);
        if(i===mode)box(x-3,y-3,132,103,null,0,orange,3.8);
        word(labels?roles[i]:String(i+1),x+63,396,14,i===mode?k.rust:ink,650,'center');
      }
      if(visible)panel(k,218,58,284,202,11+mode,zoom/100,2.4);
      else{
        box(218,58,284,202,'#d7d4cb',0,ink,2);
        word('What is missing?',360,161,19,ink,650,'center');
      }
      foot('Panel   '+(mode+1)+' of 5',visible?'Study the key':'Read past the gap');
    }
  });

  // Rectangles stay separate for all gutters and offsets. The numbers are an
  // authored reading, not simulated eye tracking or estimated probabilities.
  function rectangles(mode,gap){
    const W=656,H=304,x=32,y=73;
    const dx=gap+(mode===2?86:0),w=(W-dx)/2,h=(H-gap)/2;
    if(mode===3)return [[x,y,w,h],[x,y+h+gap,w,h],[x+w+gap,y,w,H]];
    const d=mode===1?42:0;
    return [[x,y,w,h+d],[x+w+dx,y,w,h-d],[x,y+h+gap+d,w,h-d],[x+w+dx,y+h+gap-d,w,h+d]];
  }
  g.illustrator.comic.rectangles=rectangles;
  series({
    group:'Reading paths',question:'Which panel should I read next when the rows no longer line up?',
    selector:'Layout',
    controls:['Gutter/4 38 2/ units','Contents/Empty,Artwork','Numbered route/Off,On'],defaults:[12,1,1],
    links:[
      ['Neil Cohn · How readers ordered empty panels','https://pmc.ncbi.nlm.nih.gov/articles/PMC3629985/'],
      ['Cohn · Layout and narrative comprehension','https://pmc.ncbi.nlm.nih.gov/articles/PMC4076615/']
    ],
    heading:'Test the layout before adding arrows and text',
    evidence:'In a panel-numbering study summarized by Cohn, the conventional left-to-right Z route appeared in 95% of responses to a standard grid and 31% with blockage. These are results for specific empty layouts. The numbers on this original strip show a proposed reading order. They do not predict your gaze. Other reading traditions can start from the right.',
    experiment:'Turn the route off and select Empty. Decide which panel you would visit second. Restore the art and compare your route with the proposed numbers. Try a wider gutter. The blockage variant merges the final two beats into one panel.',
    rows:[
      ['panel-grid','Regular panel grid','Continuous horizontal gutters can group panels into rows. In a left-to-right strip the next stop is usually across the row.',
       'Strong speech balloons or diagonal action can compete with the intended row order.',
       'Read the upper pair before crossing the uninterrupted gap.',
       'Align the panels in a regular grid for the intended reading direction. Preserve the events and gutters.',
       'Hide all numbers and text. Ask a reader to order the empty panels, then compare with the illustrated sequence.'],
      ['panel-stagger','Staggered panels','Offsetting the horizontal breaks removes a continuous row boundary. The reader may attend more to nearby panel edges.',
       'A large offset can make the next panel ambiguous when both columns look independent.',
       'Find the two different heights of the horizontal gap.',
       'Offset one panel boundary while preserving the story order and enough clear spacing.',
       'Ask readers which panel comes second with all text hidden. Check both the unlettered and lettered page.'],
      ['panel-separation','Separated panel groups','A larger central gap leaves the two vertical pairs closer to each other. Proximity can compete with a row-by-row reading.',
       'If the page actually needs continuous rows, the wide channel can encourage a premature move down the column.',
       'Cover the numbers. Decide whether you would read down the left or cross the large gap.',
       'Use extra space to distinguish panel groups while preserving the intended event sequence.',
       'Inspect the empty rectangles and collect a first reading. Check whether artwork or lettering needs to bridge the gap.'],
      ['panel-blockage','Blockage layout','A tall right-hand panel breaks the regular rows. Reading both left panels before it can avoid a return jump.',
       'A dominant image on the right can attract attention before the smaller sequence is finished.',
       'Follow the suggested route down the left pair and then into the tall panel.',
       'Compose a pair of related small panels beside a tall panel. Preserve the intended direction of reading.',
       'Compare the route without numbers and then with dialogue. Confirm no panel is skipped or read twice.']
    ],
    render(k,s,[mode,gap,art,numbers]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const rects=rectangles(mode,gap);
      head(s.title,'Left-to-right example');
      const points=[];
      for(const [i,[x,y,w,h]] of rects.entries()){
        const stage=(mode===3?[11,13,15]:[11,13,14,15])[i];
        if(art)panel(k,x,y,w,h,stage,mode===3&&i===2?1.12:1.28);
        else box(x,y,w,h,ivory,0,ink,3);
        points.push([x+21,y+21]);
      }
      if(numbers)for(const [i,[x,y]] of points.entries()){
        oval(x,y,14,14,ink,ivory,2);word(i+1,x,y+5,16,ivory,700,'center');
      }
      foot(numbers?'Suggested sequence':'Choose the next panel',rects.length+' panels');
    }
  });
})();


// A single phrase, two visible speakers and a transceiver let readers compare
// the source assigned to the voice separately from the words themselves.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  const {gull,key,otter,port,panel,terms}=g.illustrator.comic;
  const letters=['Blambot · Lettering conventions by Nate Piekos','https://blambot.com/pages/comic-book-grammar-tradition'];
  function backdrop(k){
    within(k.c,360,219,()=>{k.c.translate(-160,-123);port(k)},0,1.56);
  }
  g.illustrator.comic.backdrop=backdrop;
  function balloon(k,mode,x,size,side){
    const {head,foot,c,box,word,line,oval,path,teal,ink}=k;
    const y=131,w=108,h=40;
    const [X,Y]=mode===4?[side?458:288,293]:mode===2?side?[527,179]:[200,184]:side?[474,273]:[273,253];
    const d=X-x,T=x+Math.max(-51,Math.min(51,d*.45));
    if(mode===2){
      for(const q of [.32,.58,.82])oval(mix(x,X,q),mix(y+h*.6,Y,q),11-7*q,11-7*q,ivory,ink,2.4);
      // One scalloped contour keeps the center clear for letters.
      const cloud=[];
      for(let i=0;i<=168;i++){
        const a=tau*i/168,t=1+.088*Math.cos(14*a);
        cloud.push([x+w*t*Math.cos(a),y+1.03*h*t*Math.sin(a)]);
      }
      line(cloud,ink,2.8,ivory);
    }else{
      const tail=mode===4?[[T-10,y+17],[mix(T,X,.49)-10,224],[mix(T,X,.49)+5,216],[X,Y],
        [mix(T,X,.5)+22,201],[mix(T,X,.5)+6,206],[T+12,y+17]]:[[T-14,y+16],[X,Y],[T+14,y+16]];
      if(mode===1)c.setLineDash([6,5]);
      line(tail,ink,2.5,ivory);
      if(mode===3||mode===4){
        const edge=[],r=random(13),n=mode===3?19:31;
        for(let i=0;i<2*n;i++){
          const a=tau*i/(2*n),q=i%2?1:mode===3?1.06+r()*.35:1.13;
          edge.push([x+100*q*Math.cos(a),y+38*q*Math.sin(a)]);
        }
        line([...edge,edge[0]],ink,mode===3?4:2.5,ivory);
      }else oval(x,y,w,h,ivory,ink,2.5);
      // Clear the seam at the root of the tail without cutting the balloon edge elsewhere.
      line([[T-12,y+18],[mix(T,X,.24),y+18+(Y-y-18)*.24],[T+12,y+18]],ivory,1.8,ivory);
      c.setLineDash([]);
    }
    const phrase=mode===1?'Keep it…':mode===3?'KEEP IT!':'Keep it!';
    c.save();c.translate(x,y);
    if(mode===2||mode===4)c.transform(1,0,-.17,1,0,0);
    word(phrase,0,size*.31,size,ink,mode===3?850:680,'center',174);
    c.restore();
  }
  series({
    group:'Balloon lettering',question:'How do readers know if a line was spoken, whispered or only thought?',
    selector:'Voice',
    controls:['Voice position/Left,Right','Balloon center/176 544 4/ units','Letter size/17 31/ units'],defaults:[0,292,25],
    links:[letters,terms],
    heading:'Make the source and delivery of a line legible',
    evidence:'These are English-language lettering conventions described by professional letterer Nate Piekos. Another visual tradition may cue volume or thought differently. The words are held nearly constant. A speech tail points toward a mouth, thought dots toward a head and a broadcast tail toward the device. Long tails can cross important features as you change the center.',
    experiment:'Move the voice from left to right with the balloon fixed. Compare the solid, dashed, cloud and burst outlines. Now choose a broadcast and trace the angular tail to the radio rather than the face.',
    rows:[
      ['speech-tail','Speech tail','A pointed tail connects the balloon to a speaker. Its direction can establish ownership before the reader reaches the words.',
       'A long tail crossing another face can suggest the wrong speaker.',
       'Follow “Keep it!” toward the beak, then move the voice to the otter.',
       'Place a speech balloon with its tail directed toward the intended mouth. Keep the text and faces clear.',
       'Hide the lettering and ask which character is speaking. Check the reading order after restoring the words.'],
      ['whisper-balloon','Whisper balloon','A broken outline signals a softer delivery without requiring the reader to decipher tiny lettering.',
       'A very fine dash pattern can merge into a solid outline during reduction.',
       'Keep the letter size fixed and compare the dashed boundary with ordinary speech.',
       'Cue a whisper through a readable broken outline. Preserve the words, text contrast and speaker direction.',
       'Compare against ordinary speech at the smallest intended size. Check that the dashes remain distinct and the phrase stays legible.'],
      ['thought-balloon','Thought balloon','A cloud linked by small circles can distinguish private thought from spoken words.',
       'Some readers expect a caption for inner speech. A dotted chain can also disappear against busy artwork.',
       'Trace the small circles toward the head instead of a mouth.',
       'Present the sentence as private thought. Keep the character’s expression and connect the bubble to the intended head.',
       'Inspect without dialogue context. Verify that readers attribute the thought to the right character and distinguish it from speech.'],
      ['burst-balloon','Burst balloon','An irregular, heavy outline and emphatic letters can make the same short line feel louder.',
       'Using bursts for ordinary dialogue leaves little room for a stronger interruption.',
       'Compare the irregular outline with the orderly points of the broadcast version.',
       'Reserve a burst balloon for the shout. Keep the dialogue legible and preserve the speaker’s face.',
       'Compare with a normal balloon at the same size. Check word clearance inside the sharpest points.'],
      ['radio-balloon','Broadcast balloon','A regular spiked edge and angular tail direct the voice to a device. Italics add another conventional cue.',
       'A jagged edge can read as shouting when the tail misses the device.',
       'The lightning tail points to a little radio. Switch sides and follow it again.',
       'Letter a transmitted voice with a distinct outline and a tail aimed at its source device. Keep the wording and scene.',
       'Check that the tail terminates near the device and that readers can distinguish the voice from the nearby characters.']
    ],
    render(k,s,[mode,side,x,size]){
      const {head,foot,c,box,word,line,oval,path,teal,ink}=k;
      head(s.title,'The last key');
      pane(k,20,56,680,338,ivory,()=>{
        backdrop(k);
        gull(k,164,267,0,1.46);otter(k,538,257,1.01);
        key(k,356,319,.06,.86);
        if(mode===4){
          const x=side?458:288;
          line([[x+14,301],[x+21,267]],ink,3.8);
          box(x-24,299,48,32,'#df854b',4,ink,2.5);
          oval(x+9,315,8,8,ink);
          for(let j=0;j<3;j++)line([[x-18,309+5*j],[x-3,309+5*j]],ink,1.6);
        }
        balloon(k,mode,x,size,side);
      },1);
      box(20,56,680,338,null,1,ink,2.7);
      foot('“Keep it!”',mode===4?'Radio on the '+(side?'right':'left'):side?'Otter':'Gull');
    }
  });

  // One short story, with different information placed in the caption and drawing.
  const captions=[
    'At dawn the gull took the last key to the keeper.',
    'A key.',
    'The gull carries the key.',
    'Only the keeper knew what it opened.',
    'Across town, the bakers opened early.',
    'No one took the key.'
  ];
  const pairings=series({
    group:'Words and pictures',question:'Does the caption tell me anything the art leaves out?',
    selector:'Relation',
    controls:['Visible information/Both,Picture only,Caption only','Letter size/15 23/ units','Image scale/85 130 5/%'],
    defaults:[0,21,115],
    links:[terms,['Yale National Initiative · Comics, words and action','https://teachers.yale.edu/curriculum/units/2025/3/6/2']],
    heading:'Read each channel independently',
    evidence:'These six relationships follow Andrei Molotiu’s adaptation of McCloud’s categories. The focus is the relevant story information. Even a literal caption can introduce tone through its lettering. The controlled exercise lets you hide a channel to identify what it contributes.',
    experiment:'Cover the art, then the words. Write down who has the key, what happened, where and why. Compare the inferences after revealing both channels. A reader’s background can change what counts as an obvious detail.',
    rows:[
      ['word-dominant','Word-dominant panel','The words identify a courier, destination and time. The drawing alone supplies only the key and its setting.',
       'Too many facts in a caption can force the image into an illustrative afterthought.',
       'Hide the words. Can the picture explain the destination?',
       'Let the caption convey the essential facts. Use the image to show one concrete aspect without repeating the whole sentence.',
       'Read only the words and check whether the intended event is understandable. Then verify what the picture adds.'],
      ['image-dominant','Image-dominant panel','The drawing shows who is carrying what. The short caption labels just one element.',
       'Small or ambiguous props can remove the information the text assumes is visible.',
       'Hide the art. The words “A key.” leave the carrier unknown.',
       'Show the action directly and use a minimal verbal cue. Preserve the staging and make the relevant prop readable.',
       'Cover the words and ask what happened. Check that no essential actor or action depends on the caption.'],
      ['redundant-caption','Redundant caption','The drawing and words state the same central fact. The repetition can emphasize an action or support a learning exercise.',
       'A phrase that only narrates the visible action may interrupt a fast sequence.',
       'Check which fact about the gull is available through either channel alone.',
       'Reinforce one essential fact in both caption and picture. Preserve the action and remove unrelated exposition.',
       'Cover each channel separately. Verify both still communicate the intended shared fact.'],
      ['interdependent-caption','Interdependent caption','The image identifies the carrier. The caption introduces a different character who alone knows the key’s purpose. The reader joins those facts.',
       'If the verbal clue has no visible referent, the intended inference may be lost.',
       'Which channel supplies the key, and which explains the keeper’s knowledge?',
       'Split one event across words and image. Keep the visible subject and let the caption add one necessary missing fact.',
       'Hide each channel in turn. Confirm that the complete intended interpretation requires both.'],
      ['parallel-caption','Parallel narration','The gull’s trip and a report about a distant bakery run together. The caption introduces a second event.',
       'An unrelated sentence can look like a caption placed on the wrong image if the second thread never returns.',
       'Check whether the bakers are visible in this image.',
       'Run a parallel event through the caption while keeping the main action visual. Make the change of place explicit.',
       'Read each thread separately and verify that the reader can identify which characters belong to each.'],
      ['caption-irony','Word–image irony','A visible key in the gull’s beak contradicts the narration. The mismatch can call the speaker’s reliability into question.',
       'If the key is too small to notice, a deliberate contradiction may appear to be a continuity error.',
       'Read the denial and inspect the beak before looking away.',
       'Create a deliberate contradiction between the words and a visible action. Preserve legibility of the decisive detail.',
       'Ask which visible fact conflicts with the sentence. Check that the discrepancy reads as intentional in context.']
    ],
    render(k,s,[mode,view,size,z]){
      const {head,foot,c,box,word,line,oval,path,teal,ink}=k;
      head(s.title,'The last key');
      if(view!==1){
        box(31,60,658,48,'#ffe2a5',1,ink,2);
        word(captions[mode],360,85+.32*size,size,ink,650,'center',622);
      }else word('Caption covered',360,92,16,muted,600,'center');
      if(view!==2)panel(k,31,116,658,272,mode?4:9,z/100);
      else{
        box(31,116,658,272,'#e1ddce',0,ink,2);
        word('Picture covered',360,260,18,muted,650,'center');
      }
      foot('Compare the two channels',['Both visible','Picture only','Caption only'][view]);
    }
  });
  for(const item of pairings)item.off=v=>v[1]===1?{2:'Reveal the caption to adjust its type.'}:v[1]===2?{3:'Reveal the picture to adjust its scale.'}:{};
})();


// Motion signs keep the current key fixed. Each treatment changes the traces
// around it, or substitutes strokes for part of its silhouette.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,ivory,orange}=g.illustrator;
  const {gull,key,otter,port,panel,terms,backdrop}=g.illustrator.comic;
  const list=series({
    group:'Motion in a still panel',selector:'Motion sign',
    question:'How do I show which way an object moved in a single still picture?',
    controls:['Extent/35 100 5/%','Trace opacity/0 100 5/%','Tilt/-20 20 2/°','Direction/Right,Left'],
    defaults:[80,80,-10,0],
    links:[
      ['Whoosh! · A corpus of motion marks in comics','https://pmc.ncbi.nlm.nih.gov/articles/PMC12552011/'],
      ['Cohn and Maher · Motion lines and viewing time (PDF)','https://visuallanguagelab.com/P/NC_motionlines.pdf#page=1'],
      ['Neil Cohn · How the experiment worked','https://www.visuallanguagelab.com/2015/02/new-paper-notion-of-the-motion.html']
    ],
    heading:'Attach the hint to the object, the path or the background',
    evidence:'The Whoosh! corpus distinguishes trailing lines, repeated figures, partial repetition, background lines, substituted strokes and vibration marks. In Cohn and Maher’s first experiment, conventionally directed motion lines yielded shorter viewing times than absent or reversed lines. Reading experience mattered. The finding does not measure a speed for this original key drawing.',
    experiment:'Set Trace opacity to zero and pin the unmarked key. Increase opacity while comparing the two pictures. Switch between repeating the whole object and pivoting just the blade. Flip direction and see whether the trail still makes sense.',
    rows:[
      ['trailing-lines','Trailing motion lines','Lines behind a moving key can suggest the path already traveled. Their attachment helps assign motion to the object.',
       'Marks in front of the key may imply a different path, a collision or a force acting on it.',
       'Track the long tapered marks leading toward the ring.',
       'Draw trailing motion lines aligned with the recent trajectory. Preserve the current silhouette and direction of travel.',
       'Compare normal, absent and reversed trails with the same pose. Ask which direction each version suggests.'],
      ['repeated-figure','Repeated positions','Showing the whole object at successive locations offers a path through time in one image.',
       'Identical solid copies can look like several separate objects.',
       'Follow the faint keys toward the fully inked one.',
       'Repeat a moving object at earlier positions on a single path. Keep the final pose clear and separate it from the echoes.',
       'Check that copies preserve scale and trace a credible path. Ask whether readers perceive one moving object.'],
      ['partial-repetition','Partial repetition','Repeating only the swinging blade locates the pivot. The unchanged ring anchors the action.',
       'Duplicating the anchor can imply translation or a cluster of objects instead of rotation.',
       'Compare the repeated teeth with the single shared ring.',
       'Repeat the moving part around a fixed joint. Preserve the stationary base and the moving part’s length.',
       'Verify that all repetitions share one pivot and radius. Inspect whether the intended final position dominates.'],
      ['background-speed','Background speed lines','Streaks across the background can suggest that the reader moves with the sharply drawn subject.',
       'A regular stripe field can read as a decorative pattern. Show the directional contrast with the subject.',
       'The marks run behind the key and continue on both sides.',
       'Suggest a moving viewpoint using directional strokes behind the subject. Preserve the subject’s edge quality and pose.',
       'Compare the same silhouette with and without streaks. Verify that the strokes sit behind it and align with the intended movement.'],
      ['motion-substitution','Motion substitution','Replacing part of a moving outline with streaks blends the object into its path.',
       'Removing too much of the outline can make an important object unrecognizable.',
       'The back of the ring gives way to lines. Fade them down to reveal the intact silhouette.',
       'Replace a trailing sliver of the silhouette with streaks. Preserve the identifying leading edge and key details.',
       'Compare the untouched silhouette and the final reduced image. Verify that the object is still identifiable.'],
      ['vibration-lines','Vibration lines','Marks around both ends can suggest oscillation near a fixed position. They surround the form instead of tracing one path behind it.',
       'A single mark on one side alone can read as travel or an impact.',
       'Compare the arcs on both sides of the key.',
       'Place short opposing contour echoes around a stationary object to suggest vibration. Keep the actual center fixed.',
       'Check that the signs frame both sides and that they imply local movement without a long directional trail.']
    ],
    render(k,s,[mode,extent,opacity,angle,dir]){
      const {head,foot,c,box,word,line,oval,path,teal,ink,gradient}=k;
      const t=extent/100,a=opacity/100;
      head(s.title,'One key and its traces');
      pane(k,20,56,680,338,gradient(0,63,0,391,'#94c9bc','#f9e4b7'),()=>{
        within(c,360,219,()=>{
          c.save();c.globalAlpha=a;
          const drawKey=()=>key(k,0,0,0,3.35);
          if(mode===0||mode===4){
            for(let i=0;i<5;i++){
              const y=(i-2)*14,x=mode===0?-33:7;
              const L=-(124+127*t)+38*Math.cos(i*3);
              line([[L,y],[x,y-3],[x,y+3],[L,y]],ink,.8,ink);
            }
          }
          if(mode===1){
            for(const i of [3,2,1]){
              c.globalAlpha=a*(.8-i*.16);
              key(k,-i*85*t,0,-.08*i,3.35);
            }
          }
          if(mode===2){
            for(const i of [3,2,1]){
              c.globalAlpha=a*(.9-i*.21);
              key(k,0,0,-.32*i*t,3.35);
            }
          }
          if(mode===3){
            const r=random(569);
            for(let i=0;i<75;i++){
              const x=r()*985-548,y=r()*548-274;
              const size=1+r()*3;
              line([[x,y],[x+t*290,y-size],[x+t*290,y+size],[x,y]],i%2?'#376572':'#fff4d8',1,i%2?'#376572':'#fff4d8');
            }
          }
          if(mode===5){
            for(const side of [-1,1])for(let i=0;i<3;i++){
              const x=side<0?-53-i*12:175+i*12,q=(21+28*t)*(i+1)/2;
              path('M'+x+' '+(-q)+' q'+side*(22+t*23)+' '+q+' 0 '+2*q,null,ink,3.5);
            }
          }
          c.restore();
          if(mode===4){
            // Clip the rear of the current silhouette to expose the motion strokes.
            c.save();c.beginPath();c.rect(-51+54*a, -60,233,120);c.clip();drawKey();c.restore();
          }else drawKey();
        },angle*deg,dir?-1:1,1);
      },1);
      box(20,56,680,338,null,1,ink,2.4);
      foot('Trace opacity   '+opacity+'%',dir?'Faces left':'Faces right');
    }
  });
  for(const item of list)item.off=v=>!v[2]?{1:'Increase trace opacity to inspect the marks.'}:{};

  series({
    group:'Emotion signs',selector:'Mark',question:'How do simple marks change the expression of an unchanged face?',
    controls:['Number of signs/2 6','Size/50 120 5/%','Mark opacity/0 100 5/%'],defaults:[4,80,100],
    links:[
      ['Ojha, Forceville and Indurkhya · An experimental study of emotion lines','https://dare.uva.nl/id/87a7add8-c56b-4a03-9a82-a4733ee661f7'],
      terms
    ],
    heading:'Let the face and context qualify the signs',
    evidence:'Marks around a character are often called emanata or pictorial runes. Ojha, Forceville and Indurkhya tested altered comic panels and simpler figures. Signs helped communicate emotion, but the authors found no one-to-one code linking a sign to a specific emotion. Treat these examples as readings to test with your audience.',
    experiment:'Set opacity to zero and pin the face. Restore the signs. Give the character an emotion before you read the explanation. Try another mark at the same size and compare your interpretation.',
    rows:[
      ['emotion-drops','Droplet marks','Drops near the head can suggest heightened emotion or exertion. Direction and placement help distinguish them from rain in the scene.',
       'A drop alone does not distinguish embarrassment from fear or physical effort.',
       'Compare the same expression with and without the falling-away drops.',
       'Use a few expressive drops around the face. Keep the facial drawing fixed and separate the signs from literal weather.',
       'Compare readings with the marks hidden and shown. Ask what state the character seems to be in, without suggesting an emotion.'],
      ['emotion-spikes','Expressive spikes','Short outward spikes can draw attention to a sudden change or reaction around a character.',
       'The same shapes can resemble an impact or a loud noise. The face and cause need to support the reading.',
       'Watch where the narrow ends point relative to the head.',
       'Place radiating reaction marks near the character. Preserve the pose and avoid covering the expression.',
       'Inspect the marks alongside a silent panel and a sound effect. Check that the source of the reaction remains clear.'],
      ['emotion-spirals','Spiral marks','A winding sign above a head can suggest an unsettled state without changing the face.',
       'A spiral can also read as a physical swirl or an unrelated decoration.',
       'Follow the tight centers of the dark spirals. Compare with simple droplets.',
       'Use compact spirals near a character to suggest unease. Keep the face and setting stable.',
       'Ask readers which state the signs suggest in context. Remove extra spirals if they draw attention away from the face.'],
      ['emotion-twirls','Twirling lines','A turn with loose ends can suggest dizziness or confusion. Repetition can make the face feel less stable.',
       'A loose line next to a moving object may suggest a flight path instead.',
       'Compare the open loops with the tighter spiral version.',
       'Add restrained open loops around the character to suggest disorientation. Keep the character’s position fixed.',
       'Compare with plain motion trails. Ask whether the drawing suggests a change of state or actual travel.']
    ],
    render(k,s,[mode,n,size,opacity]){
      const {head,foot,c,box,word,line,oval,path,teal,ink}=k;
      head(s.title,'The face stays fixed');
      pane(k,20,57,680,336,'#e6d9bd',()=>{
        oval(353,291,197,173,'#efd39c');otter(k,352,300,1.9);
        c.globalAlpha=opacity/100;
        for(let i=0;i<n;i++){
          const a=Math.PI*(1.025+.95*i/(n-1));
          const x=352+Math.cos(a)*222,y=261+Math.sin(a)*161;
          within(c,x,y,()=>{
            if(mode===0)path('M0 21Q-27 -12 -3 -20Q24 -21 0 21Z','#85c4be',ink,2.7);
            if(mode===1)path('M-3 20L-9 -24H9L3 20Z',orange,ink,2.1);
            if(mode===2)line(Array.from({length:78},(_,i)=>[i*.3*Math.cos(.18*i),i*.3*Math.sin(.18*i)]),ink,3);
            if(mode===3)path('M-24 10C-3 -18 13 -24 9 -3C2 21 -10 -4 -6 -10Q0 -26 26 6',null,ink,3.1);
          },a+Math.PI*.5,size/100);
        }
      });
      foot('Compare at zero opacity',n+' signs');
    }
  }).forEach(item=>item.off=v=>!v[3]?{1:'Restore opacity to compare mark counts.',2:'Restore opacity to compare sign sizes.'}:{});
})();
