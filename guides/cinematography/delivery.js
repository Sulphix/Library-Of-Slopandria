// Picture delivery, graphic overlays and film-specific timed text. The guide
// clock is 24 fps. Sample captions and speech markers belong to this set.
(() => {
  'use strict';
  const g=window.guide;
  const {addReel,set:{camera,master,single,clips}}=g.film;
  const {round,max,min,abs}=Math;
  const app='https://helpx.adobe.com/premiere/desktop/';
  const key=['DCMP · Caption placement and line division','https://dcmp.org/learn/597-captioning-key---text'];
  const caption=['Netflix · Timed text requirements','https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements'];
  const timing=['Netflix · Subtitle timing guidelines','https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines'];
  const speed=['PLOS One · Subtitle speed and eye movements','https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0199331'];
  const format=['W3C · WebVTT cues and line positioning','https://www.w3.org/TR/webvtt/'];
  const size=['BBC · Testing subtitle size on different devices','https://bbc.github.io/gaad/how_big_should_subtitles_be/'];
  const lower=['Adobe · Lower thirds','https://www.adobe.com/creativecloud/video/discover/lower-third-graphics.html'];
  const inset='Edge inset/0 12 1/%/Measure the distance from the edge as a share of picture height or width.';
  const words='Text size/16 30 1/ px/Set the type size in this miniature preview. Actual playback sizes depend on the display.';
  const mark='Show guides/Off,On//Turn off the reference lines without changing the output.';
  const middle='Text duration/24 96 2/ frames/Center the display interval on frame 72.';
  const beforeAfter=(a,b)=>[['Before',a-1],['In',a],['Last',b-1],['Out',b]];
  const ruler=(kit,x,y,w,h,color)=>{
    kit.box(x,y,w,h,null,0,'#1c2f39aa',4);kit.box(x,y,w,h,null,0,color,1.8);
  };
  const lettering=(kit,lines,x,y,font=21,paper='#142630f3',ink='#fff6d8')=>{
    const {box,word,c}=kit;
    c.font='640 '+font+'px "Segoe UI",sans-serif';
    const widest=max(...lines.map(s=>c.measureText(s).width));
    const height=font*1.23;
    box(x-widest/2-9,y-height*lines.length-3,widest+18,height*lines.length+8,paper,4);
    lines.forEach((s,i)=>word(s,x,y-(lines.length-1-i)*height-font*.21,font,ink,640,'center'));
  };
  const frameLabels=['16∶9','1∶1','4∶5','9∶16'];
  function delivery({c,box,word,line},s,w,h,draw){
    const sw=w*.559,sh=sw/2.2,sx=8,sy=(h-sh)*.5;
    const slot=w-sw-32,W=min(slot,(h-40)*s.output),H=W/s.output;
    const x=sw+23+(slot-W)/2,y=(h-H)*.5;
    box(0,0,w,h,'#203f49');
    draw(s,sx,sy,sw,sh);
    word('Original   2.2∶1',sx,sy-10,15,'#fdf4d7',680);
    word('Output   '+s.display,x+W/2,y-8,14,'#fdf4d7',680,'center',slot);
    box(x,y,W,H,'#020507');
    const tw=s.method?H*2.2:W,th=tw/2.2;
    const ox=x+W*.5-tw*s.anchor,oy=y+H*.5-th*.5;
    c.save();c.beginPath();c.rect(x,y,W,H);c.clip();draw(s,ox,oy,tw,th);c.restore();
    if(s.matte){
      const vx=sx+sw*(s.anchor-W/tw*.5),vw=sw*W/tw;
      for(const [a,b] of [[sx,vx],[vx+vw,sx+sw]])if(b>a)box(a,sy,b-a,sh,'#0c182b99');
      ruler({box},vx,sy,vw,sh,'#ffd688');
      const edges='#e6dcc766';
      line([[vx+vw,sy],[x,y]],edges,1);line([[vx+vw,sy+sh],[x,y+H]],edges,1);
      ruler({box},x,y,W,H,'#ffd688');
    }
  }
  addReel({
    group:'Reframing for delivery',selector:'Conversion',question:'How can I make a vertical edit without losing the handoff?',
    controls:['Destination/'+frameLabels.join(',')+'//Convert the same wide image for a different display.',
      'Source scale/70 128 2/%/Make the original framing wider or tighter before cropping.',mark],
    defaults:[3,100,1],
    links:[['Adobe · Aspect ratio, letterboxing and pan and scan',app+'edit-projects/intro-to-editing/frame-aspect-ratio.html'],
      ['Adobe · Fit to frame and Fill frame',app+'edit-projects/intro-to-editing/edit-video-using-the-properties-panel.html'],
      ['Adobe · Reframing a moving subject',app+'add-video-effects/commonly-used-effects/auto-reframe-overview.html']],
    heading:'The image can fit inside the output or fill it',
    evidence:'The left monitor is a wide source. The right monitor has the chosen output shape. Both preserve proportions. A fit retains all of the source and adds bars. A fill preserves picture height and shows less width. The moving crop uses the known parcel path as a keyframe guide. It does not infer a subject from pixels.',
    experiment:'Set the output to 9∶16. Pause on the first frame and compare the side margins, then scrub through the crossing. Look for an elbow or hand that enters from outside the crop.',
    verify:'Check the actual destination aspect ratio at the beginning, midpoint and end. Confirm that shapes are not stretched and that critical movement, titles and gestures remain visible.',
    rows:[
      ['fit-letterbox','Letterbox fit','Shrinking the wide picture until it fits the output width keeps both people visible. Empty bars fill the remaining height.',
       'On a tall display the actual image can become very small. A gesture visible on the original monitor may be hard to read.',
       'Compare the full left picture with the horizontal strip on the right.','Fit the entire source inside a narrower output. Keep proportions and the complete action. Verify the bars and legibility at delivery size.','fit to frame letterboxing black bars'],
      ['center-cut','Center crop','Filling the destination height makes the parcel larger than in a letterboxed view. The side edges are cropped equally.',
       'Centered framing cannot follow a subject at an edge. A hand or face can disappear before the event is over.',
       'Follow the fixed gold boundary on the source while the box moves.','Create a centered fill crop. Keep the original height and geometry, then inspect both side losses throughout the action.','fill frame center cut crop vertical video'],
      ['pan-and-scan','Pan and scan','Moving a narrow crop across a wider source can follow the parcel while retaining the output height. The viewpoint of the original camera stays fixed.',
       'Following every small motion can look restless. A narrow crop still cannot hold widely separated subjects at the same time.',
       'Compare the travel of the gold window with the parcel’s travel.','Animate a narrower crop to follow the action. Keep the camera perspective and source timing fixed. Check all keyframes and the motion between them.','pan scan keyframe vertical video reframe follow crop']
    ],
    focus:()=>41,draw([mode,k,b,c],f,n,motion){
      const output=[16/9,1,4/5,9/16][k],visible=mode?output/2.2:1;
      const h=2.24*100/b,shot=camera([0,1.14,5.75],[0,1.14,.34],h,'Wide');
      const desired=.5+(mode===2?motion.x/(h*2.2):0),anchor=max(visible/2,min(1-visible/2,desired));
      const detail=round(100*visible)+'% of source width   /   '+frameLabels[k];
      return {shot,method:mode,matte:c,output,anchor,display:frameLabels[k],detail,compose:delivery,
        readback:detail+' · Crop center '+round(anchor*100)+'% across',marks:[['Start',41],['Transfer',72],['End',103]]};
    }
  });
  const safe=(kit,s,w,h)=>{
    const {box,word}=kit,m=s.margin,W=.251*w,H=.128*h,x=w*s.inset,y=h*(1-s.inset)-H;
    box(x,y,W,H,'#102632ef',3);box(x,y,6,H,'#eba858');
    word('PIER 04',x+W*.5,y+H*.69,19,'#fff5d5',720,'center',W-12);
    if(s.mask){
      box(0,0,w*m,h,'#07131d');box(w*(1-m),0,w*m,h,'#07131d');
      box(0,0,w,h*m,'#07131d');box(0,h*(1-m),w,h*m,'#07131d');
    }
    if(!s.guide)return;
    const x1=m*w,y1=m*h;
    ruler(kit,x1,y1,w-2*x1,h-2*y1,'#ffec99');
    word(s.mask?'Simulated edge loss':s.margin===.05?'Graphics':'Action',x1+8,y1+17,14,'#132839',780);
  };
  addReel({
    group:'Protecting the edges',selector:'Monitor',question:'Why does a title look complete in the editor and clipped on another screen?',
    controls:[inset,'Action scale/90 186 2/%/Move the first and last parcel positions nearer the frame edges.',mark],
    defaults:[3,152,1],
    links:[['EBU R 95 · Safe areas in 16∶9 television (PDF)','https://tech.ebu.ch/docs/r/r095.pdf#page=4'],
      ['Adobe · Safe-zone monitor guides',app+'get-started/source-and-program-monitor-adjustments/view-safe-zones-in-the-monitors.html']],
    heading:'A guide is a reference. A crop removes pixels.',
    evidence:'For its 16∶9 television presentation, EBU R 95 places the action guide 3.5% in from each edge and the graphics guide 5% in. The last view deliberately masks 5% on all sides to test the layout. It does not predict a particular screen. Check the actual delivery specification for other formats.',
    experiment:'Set Edge inset to 4%. Switch from the outer reference to the inner one. Try the edge-loss preview, then raise the inset to 6% and inspect the gold stripe beside the label.',
    verify:'Measure each margin against the corresponding frame dimension. Verify essential action and text separately at the intended delivery ratio and with overlays off.',
    rows:[
      ['action-safe','Action-safe area','The outer reference highlights a region for essential action. A moving object can leave this area even if its center stays visible.',
       'Checking only the middle frame can miss a clipped entrance or exit. The reference depends on the delivery standard.',
       'Inspect the outermost parcel edges at frames 42 and 102.','Overlay the delivery action guide without burning it into the image. Keep the source motion and check the full path of essential objects.','broadcast action safe margin safe action'],
      ['graphics-safe','Graphics-safe area','The inner reference leaves a larger margin for words and logos. A few missing pixels can change a letter even when the subject remains recognizable.',
       'A graphic can fit this rectangle and still be obscured by platform controls or subtitles.',
       'Compare the left and bottom edges of the label with the yellow line.','Place text within the specified graphics-safe region. Preserve the subject position and verify the full title bounds with the monitor overlay hidden.','title safe lower thirds logo graphics safe area'],
      ['edge-loss','Overscan rehearsal','A simulated mask hides the outer picture. It shows the consequence of a small edge loss that can be difficult to judge from a line alone.',
       'The fixed mask here is a stress test. Actual displays and players can crop differently or show the entire image.',
       'Hide the guide and inspect which parts of the label and package remain.','Preview the output with a measured edge mask. Keep the master uncropped. Inspect critical action and graphics under the proposed loss.','overscan hidden outer edges crop preview']
    ],
    focus:()=>42,draw([mode,a,b,c]){
      const shot=camera([0,1.13,3.54],[0,1.13,.34],1.39*100/b,'Counter');
      const margin=mode?.05:.035;
      return {shot,margin,inset:a/100,mask:mode===2,guide:c,ratio:16/9,overlay:safe,
        detail:'Margin   '+(100*margin).toFixed(1)+'%   /   Label   '+a+'%',marks:[['Start',42],['End',102]]};
    }
  });
  function identity(kit,x,y,w,h,text){
    kit.box(x,y,w,h,'#112733ec',4);
    kit.box(x,y,5,h,'#f8cb67');
    kit.word(text,x+17,y+h*.68,h*.41,'#fff6d8',680,'left',w-29);
  }
  addReel({
    group:'Writing on the picture',selector:'Text treatment',question:'Should a place name cover the scene or interrupt it?',
    controls:['Start frame/6 64 2/ frames/Move the first frame of the text passage.',
      'Hold/20 72 2/ frames/Change how long the words stay on screen.',
      'Copy/Place,Time,Person//Use the same words for each treatment.'],
    defaults:[24,48,0],
    links:[['Library of Congress · Motion-picture terms','https://www.loc.gov/catdir/cpso/app-glos.html'],lower,
      ['Adobe · Video titles and overlays','https://www.adobe.com/products/premiere/motion-graphics-templates.html']],
    heading:'One text, three relationships with the performance',
    evidence:'An intertitle occupies its own shot between images. A superimposed title shares the picture with the scene. A lower third is a particular kind of overlay. This exercise keeps the scene clock running behind each treatment, so a full card can hide an event. Inserting a card and delaying later footage would produce a different timing.',
    experiment:'Set the start to 48 and hold for 48 frames. Check whether you can read the words and still tell when the parcel crossed the midpoint.',
    verify:'Time the first and final readable frames, check the text at delivery size and verify whether the underlying action must pause, continue or remain visible.',
    rows:[
      ['intertitle','Intertitle','A separate card gives the words the whole screen. It creates a distinct pause in the flow of pictures.',
       'Replacing a section of the image can hide the key action. An inserted card that extends the running time may be preferable.',
       'Step from the picture into the card and check the parcel on the return.','Present the text as a separate graphic shot. Preserve the wording and choose explicitly whether the following footage should move later. Verify the return.','title card full screen filmed words'],
      ['superimposed-title','Superimposed title','Words over the moving image let a location or time arrive while the setting remains visible.',
       'Central text can obscure faces or gestures. Busy backgrounds can make a title hard to read.',
       'Check the central words against the hands and the box.','Superimpose the scene information over moving footage. Preserve timing and test legibility against every background it crosses.','super location text date overlay'],
      ['lower-third','Lower third','Placing an identifier in the lower region can leave faces clear. A dark backing separates it from changing textures.',
       'Hands, subtitles and notices may need the same space. Watch the lower region throughout the shot.',
       'Read the label and inspect the lower left of the scene underneath it.','Add a restrained lower-third identifier. Keep the speaker’s face visible, preserve picture timing and check collisions with captions and action.','name strap chyron lower third graphic']
    ],
    focus:([,a,d])=>a+round(d/2),draw([mode,a,d,c],f,n){
      const words=['North Pier','One minute to go','Mira · Dispatch'][c];
      const b=a+d,active=f>=a&&f<b;
      const overlay=(kit,s,w,h)=>{
        if(!active)return;
        if(!mode){
          kit.box(0,0,w,h,'#133141');
          ruler(kit,21,21,w-42,h-42,'#e1b05c');
          kit.word(words,w/2,h*.54,35,'#fff3d4',710,'center',w-72);
        }else if(mode===1)lettering(kit,[words],w*.5,h*.56,29);
        else identity(kit,w*.055,h*.75,w*.43,h*.17,words);
      };
      return {shot:master(103),overlay,span:[a,b],rangeName:'Text',marks:beforeAfter(a,b),
        detail:'Visible   '+(d/24).toFixed(2)+' s   /   '+a+'–'+(b-1)+' f',
        readback:active?words+' · '+d+' frames':'Picture only'};
    }
  });
  const speakerLinks=[['DCMP · Speaker identification','https://dcmp.org/learn/603-captioning-key---speaker-identification'],key,caption,format];
  addReel({
    group:'Caption placement',selector:'Text position',question:'Where can the caption go when the name banner is already at the bottom?',
    controls:['Speaker/Mira,Teo//Follow the speaker on the left or on the right.',
      'Name banner/Off,On//Show an overlapping on-screen identifier.',words],
    defaults:[0,1,24],links:speakerLinks,
    heading:'Position can identify a speaker or protect other information',
    evidence:'The Described and Captioned Media Program describes placing captions under a speaker when practical. Netflix’s timed-text guidance generally uses centered placement at the top or bottom. Policies differ. Check the target service, language and player. A label that fits one font size can still overlap another graphic at a larger size.',
    experiment:'Switch between speakers with the banner turned on. Increase the type size and compare which placement interferes with a name, face or moving hand.',
    verify:'Review the complete cue at target size and at an enlarged text setting. Check speaker identity, scene text and unobscured faces in the actual player.',
    rows:[
      ['bottom-captions','Bottom-centered captions','A consistent reading position gives viewers a predictable place to return between lines.',
       'A lower-third identifier or action at the bottom can be covered. Check the full cue against all of its frames.',
       'Switch on the banner and try reading both text elements.','Place text at a consistent lower center position. Preserve caption timing and inspect the banner and hand positions behind it.','captions subtitles centered bottom'],
      ['raised-captions','Raised captions','Moving a run of subtitles upward can leave a lower name banner unobstructed without changing the timing.',
       'The top of a close-up can contain eyes or an important label. Frequent up-and-down changes can make the text harder to locate.',
       'Compare the area around the hats with the area around the banner.','Move the affected cue sequence above the conflicting graphic. Keep the text and timing fixed and check the entire run for jumps and new overlaps.','avoid lower third captions top placement'],
      ['speaker-position','Speaker-relative captions','Placing a short line under the visible speaker can identify whose turn it is without changing the words.',
       'A moving subject, a name banner or a narrow screen can defeat the placement cue. Some delivery formats require centered text.',
       'Change speaker. Compare the placement with the body and name label.','Place the short cue near its visible speaker when the format permits. Preserve the action and use an explicit identifier if placement is ambiguous.','under character speaker identification positioned subtitles']
    ],
    focus:()=>72,draw([mode,a,b,font],f){
      const text=a?'Thank you.':'For you.',name=a?'Teo · Courier':'Mira · Dispatch';
      const active=f>=28&&f<115;
      const overlay=(kit,s,w,h)=>{
        if(b)identity(kit,w*(a?.53:.06),h*.75,w*.41,h*.18,name);
        if(active)lettering(kit,[text],w*(mode===2?(a?.735:.265):.5),mode===1?h*.055+font*1.25:h*.91,font);
      };
      const detail=name+'   /   '+font+' px';
      return {shot:master(106),overlay,span:[28,115],rangeName:'Caption',detail,marks:beforeAfter(28,115),
        readback:detail+(active?' · '+text:' · No caption')+(b?' · Banner on':'')};
    }
  });
  const phrases=[
    ['Meet us|at the ticket counter.','Meet us at the|ticket counter.'],
    ['Wait here|for the last ferry.','Wait here for the|last ferry.'],
    ['Look out|for the red parcel.','Look out for the|red parcel.']
  ];
  addReel({
    group:'Breaking subtitle lines',selector:'Line break',question:'Should I balance the line lengths or keep the words that belong together?',
    controls:['Sentence/Counter,Ferry,Parcel//Compare alternative breaks using exactly the same words.',middle,words],
    defaults:[0,52,24],
    links:[['Journal of Eye Movement Research · Preferred line breaks','https://www.mdpi.com/1995-8692/11/3/21'],
      ['Journal of Eye Movement Research · Effort and comprehension','https://www.mdpi.com/1995-8692/11/4/27'],key,speed,size],
    heading:'Read the syntactic group as well as the line length',
    evidence:'In a paired-screenshot study viewers preferred breaks that respected grammatical groups. A separate video study found higher cognitive load for split phrases without a corresponding loss of comprehension. The rate below counts spaces and punctuation and treats a line break as one space. Consult the target language guide for rate limits.',
    experiment:'Keep the sentence and duration unchanged. Read each layout aloud. Then shorten the cue and compare whether you can still follow the moving hands.',
    verify:'Confirm the words and timing are unchanged. Check grammatical units, line width and reading time using the actual language and display. Test with viewers when possible.',
    rows:[
      ['single-line-cue','Single-line subtitle','One line lets the eye traverse a phrase without making a return to a second line. It uses more width.',
       'Long lines can extend beyond the usable picture width or need to wrap in a small player.',
       'Raise the type size and compare the side margins.','Keep a short cue on one line. Preserve the full wording and duration and check for clipping or unintended wrapping.','one line subtitle reading width'],
      ['split-phrase','Broken phrase at a line end','A break after the article can even out line lengths while leaving the noun on another line. This makes the visual balance easy to compare with the reading break.',
       'The first line can leave the reader waiting for the word that completes the phrase. Balanced line lengths alone do not ensure readability.',
       'Watch for the word “the” at the end of the first line.','Flag a two-line subtitle that separates an article from its noun. Keep the original text and time and compare with a grammatical break.','non syntactic segmentation balanced line length'],
      ['syntactic-break','Phrase-based subtitle break','A break at a phrase boundary lets related words stay on the same line. It can leave the two lines visibly unequal.',
       'A complete phrase can be too wide for the available space. Another division or a different cue boundary may be necessary.',
       'Read the second line as one complete unit and compare the outline of the two lines.','Break the cue between grammatical groups. Keep the wording and timing intact and verify that the longer line fits the screen.','subtitle segmentation syntactic line break caption readability']
    ],
    focus:()=>72,draw([mode,a,d,font],f){
      const original=phrases[a][0].replace('|',' ');
      const lines=mode?phrases[a][2-mode].split('|'):[original],start=72-d/2,end=72+d/2,active=f>=start&&f<end;
      const overlay=(kit,s,w,h)=>{if(active)lettering(kit,lines,w*.5,h*.9,font)};
      const rate=(original.length*24/d).toFixed(1),detail=rate+' characters per second   /   '+d+' f';
      const lineReading=active?lines.join(' · New line · '):'No subtitle';
      return {shot:master(110),overlay,span:[start,end],rangeName:'Caption',detail,
        marks:beforeAfter(start,end),readback:lineReading+' · '+detail};
    }
  });
  function ranges(from,to,label){
    return [clips(0,from,0,'',0),clips(from,to,from,label,1),clips(to,144,to,'',0)];
  }
  function voiceBar(kit,x,active){
    kit.box(x-63,12,126,25,'#142d37ec',4);
    kit.oval(x-48,24,5,5,active?'#8aebb1':'#a6babb');
    kit.word(active?'Speech cue':'Quiet',x+6,30,14,'#fff5da',640,'center');
  }
  addReel({
    group:'Subtitles at a cut',selector:'End timing',question:'Should a subtitle disappear when the picture cuts away from a speaker?',
    controls:['Shot change/48 104 2/ frames/Switch from Mira to the listener.',
      'Speech end/-14 16 1/ frames/Move the end of the synthetic speech marker relative to the picture change.',
      'Speech cue/Off,On//Show when the simulated speech is active. Enable chimes separately to hear a tone.'],
    defaults:[72,-6,1],
    links:[timing,['Journal of Eye Movement Research · Subtitles and gaze at shot changes','https://pmc.ncbi.nlm.nih.gov/articles/PMC10723748/'],speed],
    heading:'The last spoken sound and the next shot are different anchors',
    evidence:'Netflix’s 24 fps examples allow about half a second of reading time after isolated dialogue. For speech ending just before a picture change they favor clearing the cue with a two-frame gap. A sentence continuing over a cut can keep its subtitle. These are service-specific examples. This study uses one isolated line and a synthetic chime in place of speech.',
    experiment:'Set Speech end to −6. Compare the three settings from frame 66 to 78. Change it to +6 and repeat. The upper strip shows picture, the lower one text. The dot shows the source cue.',
    verify:'Step through the last spoken frame, text removal and first incoming image. Review reading time, visual attribution and the current delivery rules together.',
    rows:[
      ['speech-boundary','Subtitle ending with speech','Clearing the text when speech ends gives a direct reference for checking synchronization.',
       'The subtitle may vanish before a viewer finishes reading. The speaker’s last sound is only one possible anchor.',
       'Compare the final green dot frame with the last caption frame.','Make a baseline cue timed exactly to speech. Preserve the wording and shot change. Check whether enough reading time remains.','caption audio sync speech out cue timing'],
      ['subtitle-tail','Reading-time extension','Holding the text briefly after the speech cue leaves extra reading time without changing the sound.',
       'An unexamined hold can carry one person’s words onto the next face. Check upcoming cuts and subtitle events.',
       'Count the twelve frames between the end of the tone marker and disappearance of the text.','Extend the isolated subtitle after speech where the edit permits. Keep its onset fixed and check whether it stays over the next speaker.','subtitle linger out time reading hold'],
      ['shot-aware-caption','Shot-aware subtitle timing','A line ending before a cut can clear with the outgoing image. A sentence spoken across the cut can justify keeping the text visible.',
       'Protecting an edit at any cost can make a short caption hard to read. A different segmentation or timing compromise may be needed.',
       'Move Speech end through zero and watch whether the text crosses the picture boundary.','Time the cue against both the voice and the shot join. Preserve the dialogue, check who appears to speak and confirm the applicable delivery rules.','subtitle crosses cut two frame gap spotting']
    ],
    focus:([,k])=>k-2,draw([mode,k,d,c],f,n){
      const start=k-36,voice=k+d;
      const end=mode===0?voice:mode===1?voice+12:d>0?voice+12:min(k-2,voice+12);
      const talking=f>=start&&f<voice,active=f>=start&&f<end;
      const text='The ferry is here.';
      const overlay=(kit,s,w,h)=>{
        if(c)voiceBar(kit,w/2,talking);
        if(active)lettering(kit,[text],w/2,h*.907,23);
      };
      const detail='Speech ends   '+voice+' f   /   Text ends   '+end+' f';
      const upper=[clips(0,k,0,'Mira',0),clips(k,n,k,'Teo',1)];
      const marks=[...new Set([voice-1,voice,k-1,k,end-1,end])].sort((a,b)=>a-b).map(t=>[t===k?'Cut':t===end?'Text off':t===voice?'Quiet':'Before',t]);
      return {shot:single(f<k?0:1,40),upper,band:ranges(start,end,'Subtitle'),rows:['Picture','Text'],overlay,marks,detail,
        cueTone:talking?0:-1,voice,end,readback:(f<k?'Mira':'Teo')+' on screen · '+(talking?'Speech cue':'Quiet')+' · '+(active?text:'No text')+' · '+detail};
    }
  });
  const captionSeries=(first,stop,start,last,one,two)=>[
    clips(0,first,0,'',0),clips(first,stop,first,one,1),clips(stop,start,stop,'',0),
    clips(start,last,start,two,1),clips(last,144,last,'',0)
  ];
  addReel({
    group:'Gaps between cues',selector:'Cue sequence',question:'Why does a short pause make the subtitles flash off and on?',
    controls:['Speech pause/4 10 1/ frames/Separate two parts of one request.',
      'Second onset/66 90 2/ frames/Place the final phrase on the action clock.',
      'Phrase length/24 44 2/ frames/Change the duration of both simulated speech intervals.'],
    defaults:[8,78,32],links:[timing,key,['DCMP · Presentation rate','https://dcmp.org/learn/captioningkey/601']],
    heading:'The speaker can pause without leaving a matching blank on screen',
    evidence:'One speaker delivers a short request in two parts. The upper strip marks the two synthetic speech cues. Netflix describes chaining nearby subtitle events by closing a short gap to two frames. The joined version instead presents the full line from the start. Use the timing and segmentation rules for the destination and preserve when important words become known.',
    experiment:'Choose an eight-frame pause. In each version step through the center of the pause, then the two frames before the next tone. Check when the destination becomes readable.',
    verify:'Count uncaptioned frames between the two events, inspect reading duration and confirm that no word or important reveal arrives prematurely.',
    rows:[
      ['caption-gap','Speech-length gap','Leaving the complete spoken pause blank makes the visual gap match the speaker’s pause.',
       'A brief blank can look like a flicker. Repeated short disappearances may make the text harder to follow.',
       'Watch the text disappear for exactly as long as the voice marker is quiet.','Leave the measured speech pause between separate cues. Keep both spoken onsets and inspect the gap at normal speed.','subtitle spacing pause flashing text'],
      ['caption-chaining','Subtitle chaining','Extending a nearby cue toward the next leaves a short, even break. Each phrase still appears at its own onset.',
       'The first line can remain too long after its sound. Distinct speakers or large pauses can need more separation.',
       'Compare the long upper gap with the two empty frames in the lower strip.','Chain consecutive subtitle events according to the target gap rule. Preserve both onsets and check that cues never overlap.','close short gaps chained subtitle cues'],
      ['merged-cue','Merged subtitle cue','Combining the two phrases removes the blank interval and lets the eye read the request as one unit.',
       'The ending becomes readable before it is spoken. Combining speakers or revealing a punchline early can change the scene.',
       'Notice when “at the pier” first becomes visible in the merged version.','Combine the two parts of one short statement if the wording fits. Preserve speech timing and check reading rate and early disclosure.','merge subtitle events one cue combining phrases']
    ],
    focus:([,gap,k])=>k-1-round(gap/2),draw([mode,gap,k,d],f){
      const start=k-gap-d,stop=k-gap,end=k+d,out=mode===1?k-2:stop;
      const talking=f>=start&&f<stop||f>=k&&f<end;
      const upper=captionSeries(start,stop,k,end,'Part 1','Part 2');
      const band=mode===2?ranges(start,end,'One cue'):captionSeries(start,out,k,end,'Meet me','at the pier.');
      const text=mode===2?(f>=start&&f<end?'Meet me at the pier.':''):(f>=start&&f<out?'Meet me':f>=k&&f<end?'at the pier.':'');
      const overlay=(kit,s,w,h)=>{
        voiceBar(kit,w/2,talking);
        if(text)lettering(kit,[text],w/2,h*.905,23);
      };
      const empty=mode===2?0:k-out;
      const detail='Speech gap   '+gap+' f   /   Text gap   '+empty+' f';
      return {shot:single(0,35,1,93),upper,band,rows:['Speech','Text'],overlay,detail,cueTone:talking?0:-1,empty,
        marks:[['Pause',stop],['Two left',k-2],['Resume',k]],readback:(talking?'Speech cue':'Quiet')+' · '+(text||'No text')+' · '+detail};
    }
  });
})();
