// Editorial studies. A shot is sampled from an independent virtual camera.
// Clips use an inclusive start and an exclusive end throughout the timeline.
(() => {
  'use strict';
  const g=window.guide;
  const {action,addReel,set:{camera,master,single,insert,clock,clips,clamp,ease,mix}}=g.film;
  const {round,max,hypot}=Math;
  const editing=['Yale · Editing, matches, rhythm and duration','https://filmanalysis.yale.edu/editing/'];
  const joins=['David Bordwell · Building a scene out of its parts','https://www.davidbordwell.net/blog/2008/02/04/what-happens-between-shots-happens-between-your-ears/'];
  const link=['Filmmakers Academy · Matching shape or motion','https://www.filmmakersacademy.com/glossary/match-cut/'];
  const density=['James Cutting · The evolution of pace in popular movies','https://link.springer.com/article/10.1186/s41235-016-0029-0'];
  const craft=['StudioBinder · Complex master shots','https://www.studiobinder.com/blog/directing-technique-complex-master-shot/'];
  const scale='Framing scale/80 125 5/%/Enlarge the shots from the same camera positions.';
  const change='Picture cut/48 96 2/ frames/Select the join on the six-second timeline.';
  const handoff='Handoff length/28 84 2/ frames/Change the movement duration while preserving its midpoint.';
  const boat=(motion,scale=100)=>camera([motion.boatX??6.7-1.08*motion.t,1.22,-3.36],
    [motion.boatX??6.7-1.08*motion.t,.03,-8.6],2.08*100/scale,'Ferry');
  const at=(f,segments)=>segments.find(t=>t.start<=f&&f<t.end);
  const mark=(label,f)=>[label,f];
  const strip=(ids,times,n)=>ids.map(([name,tone],i)=>clips(times[i]||0,times[i+1]||n,times[i]||0,name,tone));
  addReel({
    group:'Revealing geography',selector:'Coverage',question:'Should I show the whole scene before cutting to its parts?',
    controls:['Middle passage/32 66 2/ frames/Change the duration of the close view around the slide.',scale],
    defaults:[48,100],
    links:[editing,joins,['Filmmakers Academy · Re-establishing the space','https://www.filmmakersacademy.com/glossary/re-establishing-shot/'],['David Bordwell · Analytical and constructive editing (PDF)','https://www.davidbordwell.net/books/planethongkong-davidbordwell-110111.pdf#page=142']],
    heading:'One room or separate pieces?',
    evidence:'In an analytical breakdown, a view of the whole space supplies a map for closer shots. Constructive editing asks viewers to infer that layout from parts. These related sequences preserve the source clock and vary when the two people share the frame. The first shot’s function can be establishing even in a small location.',
    experiment:'Hide the opening shot with your hand. Try to sketch both couriers’ positions from the close views alone. Reveal the wide view and compare.',
    verify:'Ask someone unfamiliar with the scene to place the participants and explain the route of the object. Note which image first makes the layout clear.',
    rows:[
      ['analytical-editing','Analytical editing','Seeing both people before the detail places the moving parcel on a known route. The close views can then select pieces of that layout.',
       'An opening map may reveal a person or location you want to withhold. It can also spend time on irrelevant space.',
       'Locate the sender and receiver before the first close view.','Establish the whole scene before isolating the action and response. Keep source time continuous and check that each detail belongs to the established space.','establishing shot wide master geography analytical breakdown'],
      ['constructive-editing','Constructive editing','A sender, a moving object and a receiver can imply one encounter without ever showing the whole space.',
       'These fragments can also imply a relationship between unrelated places. A new participant or unexpected route may need an overview.',
       'Check that neither portrait includes the other courier. Identify the cue that connects them.','Build the exchange from a sender, a detail and a receiver. Preserve movement direction. Check whether viewers can reconstruct the geography without a wide shot.','synthesizing space juxtaposition fragments'],
      ['delayed-establishing','Delayed establishing shot','Starting close withholds the full layout. The first wide view answers where the earlier details belong.',
       'The earlier shots still need enough clues to follow the action. Withholding context can make a simple task seem arbitrary.',
       'Find the first frame where both people appear together.','Open with a character and a detail, then reveal their full setting. Preserve the underlying action and check what the wide image resolves.','late establishing shot reveal layout'],
      ['reestablishing','Re-establishing shot','Returning to the whole space after a detail reminds viewers how the two people relate and where the box has landed.',
       'A wide return can be redundant if geography has stayed clear. It may also miss a small reaction.',
       'Compare the location of the parcel in the opening and closing wide views.','Return to the opening geography after the action detail. Keep the camera mark consistent and verify that the changed state reads in both views.','return to master reestablishing geography']
    ],
    // Start at the return so the two ends of the guided comparison differ.
    focus:([,d])=>74+d/2,draw([mode,a,b],f,n,motion){
      const ids=[['Pier','Parcel','Teo'],['Mira','Parcel','Teo'],['Mira','Parcel','Pier'],['Pier','Parcel','Pier']][mode];
      const band=strip(ids.map((id,i)=>[id,i===1?2:id==='Pier'?0:1]),[0,72-a/2,72+a/2],n);
      const label=at(f,band).name;
      const shot=label==='Parcel'?insert(motion,b):label==='Pier'?master(b):single(label==='Teo'?1:0,39,1,b);
      const detail=ids.includes('Pier')?'First shared view   '+band.find(c=>c.name==='Pier').start+' f':'No shared view';
      return {shot,detail,band,marks:[mark('Open',0),mark('Detail',band[1].start),mark('Return',band[2].start)]};
    }
  });
  const contextPlan=([mode,object,duration])=>{
    const name=['Clock','Parcel','Ferry'][object],side=72-duration/2;
    const ids=[[[name,2],['Face',0]],[['Face',0],[name,2]],[['Face',0],[name,2],['Face',0]]][mode];
    return strip(ids,[[0,duration],[0,144-duration],[0,side,side+duration]][mode],144);
  };
  addReel({
    group:'Meaning from neighboring shots',selector:'Sequence',question:'How can the same expression suggest a different thought?',
    controls:['Context/Clock,Parcel,Ferry//Change the image paired with exactly the same portrait.',
      'Context length/22 62 2/ frames/Change how long the context image remains visible.',
      'Face scale/82 134 4/%/Change how much of the surrounding scene appears with the face.'],
    defaults:[0,48,110],
    links:[['Cao et al. · Film context and neutral expressions','https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0308295'],
      ['Szaszkó and Loebus · How the task changes the result','https://journals.sagepub.com/doi/full/10.1177/20416695251410119'],
      ['Mullennix et al. · Context in photographic stills','https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0224623']],
    heading:'Hold the expression constant',
    evidence:'Cao and colleagues found that happy or fearful context changed how viewers judged a neutral face. In a separate task, Szaszkó and Loebus found a shift in ratings of pleasantness but no change in named emotion categories. This harbor exercise reuses one still portrait. It invites interpretation without prescribing what Mira feels.',
    experiment:'Watch once with the clock and once with the parcel. Describe Mira’s apparent thought before checking the portrait frame number. Ask another viewer without naming an emotion.',
    verify:'Confirm the portrait pixels are identical across contexts. Collect free descriptions and keep evidence about the images separate from individual interpretations.',
    rows:[
      ['context-first','Context before a reaction','An object appears first. The face that follows can be read as a response to that object even though the portrait contains no new information.',
       'Another explanation may fit the same look. The context can invite an interpretation without proving it.',
       'Compare the final portrait after the clock and after the parcel.','Put a contextual detail before an unchanged neutral reaction. Keep face framing fixed and test what thought viewers infer.','object then reaction priming juxtaposition'],
      ['face-first','Face before the reveal','The portrait creates a question about what might matter to this person. The next image offers a possible answer.',
       'The cut alone does not establish a literal point of view. A spatially unrelated image may be read as a memory.',
       'Pause on the face. Predict the next subject before the edit reveals it.','Show the neutral face before revealing the new detail. Preserve the expression and check whether the second shot answers the intended question.','face then object reveal look before context'],
      ['kuleshov-effect','Kuleshov effect','The same face before and after a detail can seem different once the viewer has a context for it. No change of acting is required.',
       'Context effects depend on the material and the question asked. Different viewers can see different emotions or none at all.',
       'Use First face and Same face to compare the identical still around each context.','Repeat exactly the same neutral portrait around alternative context shots. Hold shot length fixed and ask viewers what changed in their reading.','Kuleshov montage context reaction unchanged face association']
    ],
    focus:v=>v[0]===0?v[2]+2:v[0]===1?12:72,
    draw(v,f,n){
      const [mode,object,duration,b]=v,band=contextPlan(v),clip=at(f,band),face=clip.name==='Face';
      // Each context uses the same source range regardless of its position.
      for(const row of band)row.source=row.name==='Face'?10:72-duration/2;
      const source=face?10:clip.source+f-clip.start,motion=action(source);
      const shot=face?single(0,39,1,b):[clock(100),insert(motion),boat(motion)][object];
      const detail=face?'Held portrait   /   Frame 10':'Context   /   '+clip.name;
      const marks=band.map((q,i)=>mark(q.name!=='Face'?'Context':mode!==2?'Face':i?'Same face':'First face',q.start));
      return {shot,source,motion,detail,band,marks};
    }
  });
  function simultaneous({box},s,w,h,draw){
    const a=w*s.share;
    if(s.inset){
      draw(s);
      // Preserve the shape of the full second view in the inset.
      const b=h*s.share;
      box(w-a-12,8,a+4,b+4,'#fff3c9');
      draw({...s,shot:s.extra},w-a-10,10,a,b);
    }else{
      draw(s,0,0,w-a-2,h);
      draw({...s,shot:s.extra},w-a+2,0,a-2,h);
      box(w-a-2,0,4,h,'#112733');
    }
  }
  addReel({
    group:'Parallel action',selector:'Presentation',question:'How can I show a departure happening during the handoff?',
    controls:['Second view/Ferry,Clock//Show another subject on the same harbor clock.',
      'Second share/28 58 2/%/Give the second subject a share of each cut cycle or of the image width.',scale],
    defaults:[0,40,100],
    links:[['Columbia · Parallel editing','https://filmglossary.ccnmtl.columbia.edu/term/parallel-editing/'],
      ['StudioBinder · Split-screen storytelling','https://www.studiobinder.com/blog/split-screen-film-examples/'],
      ['Adobe · Picture in picture','https://helpx.adobe.com/uk/premiere-elements/desktop/applying-special-effects/creating-picture-picture.html'],
      ['Cognitive Research · Split screens in learning videos','https://link.springer.com/article/10.1186/s41235-026-00720-2']],
    heading:'Related actions can alternate or share the screen',
    evidence:'Cross-cutting can imply simultaneity even when scenes were recorded separately. Here the two views do share a clock. Two studies of learning videos found no strong evidence of a memory difference from adding an unrelated second video. That result cannot tell us whether viewers will track both important events in this scene.',
    experiment:'Set the second view to the clock. When the parcel crosses the center, try to report where the red second hand points. Compare the three arrangements.',
    verify:'Check time alignment and the legibility of both actions at the intended size. Ask viewers to describe the relation between the two events.',
    rows:[
      ['cross-cutting','Cross-cutting','Alternating between the handoff and a second line of action links them while allowing each to occupy the whole frame.',
       'One action disappears while the other is on screen. An important contact can occur in the missing interval.',
       'Follow the clock or ferry during the two visits. Time keeps passing between them.','Intercut two related actions over the same interval. Keep the clocks aligned and make sure no essential beat is hidden.','parallel editing alternating cutting simultaneous events'],
      ['split-screen','Split screen','Two neighboring panels let a viewer compare actions at the same instant without waiting for a cut.',
       'Each view gets less screen width. Both actions may be readable in isolation yet hard to follow together.',
       'Play across the middle of the slide while watching the right panel.','Stage both actions side by side. Keep the timing synchronized and check each subject at the narrowest panel width.','double frame divide frame side by side'],
      ['picture-in-picture','Picture in picture','An inset holds a secondary view over the main shot. This keeps the wide image available while signaling a difference in emphasis.',
       'The inset conceals part of the main shot. It can cover the very action it is meant to explain.',
       'Increase the inset size and watch what disappears in the top-right corner.','Overlay a synchronized second view in an inset. Preserve the main composition and verify the covered region across the full shot.','PIP window secondary frame video inset']
    ],
    focus:()=>72,draw([mode,a,b,c],f,n,motion){
      const other=a?clock(c):boat(motion,c),w=b/100;
      if(!mode){
        const edge=round(72*(1-w));
        const band=strip([['Parcel',0],[other.label,1],['Parcel',0],[other.label,1]],[0,edge,72,72+edge],n);
        return {shot:at(f,band).tone?other:insert(motion,c),band,
          detail:'Two visits   /   '+(72-edge)+' frames each'};
      }
      const main=insert(motion,c);
      // A narrow split needs a wider field than a full-width panel.
      if(mode===1){
        main.fov=2*Math.atan(Math.tan(main.fov*Math.PI/360)*max(1,.51/(1-w)))*180/Math.PI;
        other.fov=2*Math.atan(Math.tan(other.fov*Math.PI/360)*max(1,(a?.56:.87)/w))*180/Math.PI;
      }
      return {shot:main,extra:other,inset:mode===2,share:w,compose:simultaneous,
        band:[clips(0,n,0,other.label,1)],upper:[clips(0,n,0,'Parcel',0)],rows:['Primary','Second'],
        detail:other.label+'   /   '+b+'% of frame width',marks:[['Push',46],['Transfer',72],['Catch',98]]};
    }
  });
  const switchShots=(left,right,cut,f,n)=>({
    shot:f<cut?left:right,band:[clips(0,cut,0,left.label,0),clips(cut,n,cut,right.label,1)]
  });
  addReel({
    group:'Graphic links',selector:'Join',question:'Can I connect two unrelated objects by their shape?',
    controls:[change,'Second offset/-28 28 2/%/Move the second composition horizontally to test the match.',scale],
    defaults:[72,0,100],
    links:[editing,link,['Adobe · What a smash cut changes','https://www.adobe.com/creativecloud/video/post-production/cuts-in-film/smash-cut.html']],
    heading:'An image can carry a shape into a new place',
    evidence:'The clock and the life ring are separate objects on the pier. Their outer radii are close and each is filmed head-on at a similar scale. A graphic match links contours, even if the subjects have no physical continuity. A smash cut here deliberately breaks that scale relationship.',
    experiment:'Pause on the join. Offset the second image by a quarter of the width. Compare the circles in the dissolve, then inspect the hard cut one frame at a time.',
    verify:'Overlay the outgoing and incoming frames temporarily. Compare the positions and image sizes of the linked shapes, then inspect the intended transition without guides.',
    rows:[
      ['graphic-match','Graphic match cut','Replacing a round clock with a similarly sized ring in the same position keeps a contour stable while its meaning changes.',
       'Matching a contour can imply a connection that the story never supports. Large offsets weaken the link.',
       'Trace the outside edge of the clock just before the cut and compare the life ring.','Cut directly between matching contours in different settings. Keep the two actions independent and align the projected edges.','shape match graphic bridge visual rhyme'],
      ['match-dissolve','Match dissolve','A short blend exposes both corresponding outlines together. Their alignment can make the first shape appear to transform into the next.',
       'Even a small offset can produce a conspicuous double rim. A longer blend prolongs that overlap.',
       'Pause halfway through the blend and separate the clock numerals from the ring bands.','Dissolve between two aligned objects. Preserve their outline scale and check the midpoint for doubled edges.','morphing match crossfade graphic dissolve'],
      ['smash-cut','Smash cut','A sudden leap from the clock face to the entire pier breaks the tight framing and forces a rapid change of scale.',
       'An abrupt switch can read as an error when the new subject is obscure. A longer pause or a more related view can clarify it.',
       'Compare how much of the picture the clock occupies before and after the edit.','Use a sharp cut to a strongly contrasting shot size. Preserve the time of the reveal and check that the new view reads immediately.','abrupt cut contrast jarring change scale']
    ],
    focus:([,a])=>a,draw([mode,a,b,c],f,n){
      const left=camera([2.62,2.59,1.46],[3.64,2.59,-1.62],1.38*100/c,'Clock');
      const right=mode===2?master(65*c/100):camera([-2.62,1.35,1.32],[-2.62,1.35,-1.92],1.38*100/c,'Ring');
      right.x=b/100;
      const result=switchShots(left,right,a,f,n);
      if(mode===1){
        result.span=[a-12,a+12];result.transition='dissolve';
        if(f>a-12&&f<a+12)Object.assign(result,{shot:left,second:right,blend:(f-a+12)/24});
      }
      return {...result,ring:mode!==2,detail:mode===2?'Clock to pier':'Clock to ring   /   Offset '+b+'%'};
    }
  });
  const velocity=[1,-1,.29];
  addReel({
    group:'Carrying motion forward',selector:'Second movement',question:'Can a moving box turn into a moving boat at the cut?',
    controls:[handoff,scale,'Motion ruler/Off,On//Show the travel direction and normalized horizontal velocity at the join.'],
    defaults:[52,100,1],
    links:[link,['Adobe · Matching action across scenes','https://www.adobe.com/creativecloud/video/post-production/cuts-in-film/match-cut.html']],
    heading:'Same screen motion, different action',
    evidence:'A match on action usually continues one gesture across two views. A match between different moving objects can instead link two events. Here each camera sees its subject traveling parallel to the image plane. The second world speed is scaled by the ratio of visible widths, so the object centers can have the same screen speed at the cut.',
    experiment:'Pause on frame 71 and step twice. Compare the direction and distance of the two center points. Increase the handoff length and repeat.',
    verify:'Measure the center displacement in screen space on both sides of the edit. Check the direction, pace and registration independently.',
    rows:[
      ['motion-bridge','Motion match between actions','The boat takes over at the parcel’s screen position with the same direction and projected speed. The motion links different objects and places.',
       'Different sizes and textures may still draw attention to the cut. Equal world speeds would not automatically give matching screen speeds.',
       'Follow the center of the parcel, then the center of the boat.','Cut between different actions with matched screen velocity. Keep the source objects distinct and compare their projected centers around the join.','motion match cut kinetic link movement visual rhyme'],
      ['opposing-motion','Opposing motion cut','The boat starts at the same screen point and heads back the way the parcel came. The reversal can suggest a response or collision.',
       'The two motions may seem to belong to one confused route. Establish separate locations if that distinction matters.',
       'Check that the direction reverses without a change in the speed magnitude at the cut.','Use equal and opposing screen velocities for successive subjects. Preserve the join position and inspect the reversal.','motion opposition cut against direction'],
      ['motion-brake','Motion speed contrast','The direction continues but the second subject advances much more slowly across the frame. The cut acts like a sudden brake.',
       'A severe change can suggest a stalled shot. Ensure there is enough movement to distinguish the slower subject from a hold.',
       'Compare the horizontal distance covered in five frames on either side of the edit.','Keep the direction of motion and reduce the incoming screen speed sharply. Check that the second shot still shows movement.','speed mismatch visual slowdown at cut']
    ],
    focus:()=>81,draw([mode,a,b,c],f,n){
      const motion=action(f,a),left=camera([0,1.13,3.54],[0,1.13,.34],1.13*100/b,'Parcel');
      const right=camera([0,.045,-4.88],[0,.045,-8.6],3.82*100/b,'Ferry');
      const rate=1.34/(a*.72);
      motion.boatX=velocity[mode]*(f-72)*rate*3.82/1.13;
      const speed=(f<72?1:velocity[mode])*rate/(1.13*2.2)*b/100;
      const travel=(f<72?motion.x/1.13:motion.boatX/3.82)*b/220;
      const overlay=({line,oval,box},s,w,h)=>{
        const y=h-28,X=w*(.5+travel),d=Math.sign(speed),x=w/2,x2=x+speed*w*8;
        box(x-w*.25,y-15,w*.5,30,'#112733df',5);
        line([[x,y],[x2,y]],'#a4e7d5',3);
        line([[x2-d*7,y-5],[x2,y],[x2-d*7,y+5]],'#a4e7d5',3);
        line([[X,h*.31],[X,h*.69]],'#fff9cd',1.8);
        oval(X,h*.5,4,4,'#ffc549','#242e2d',1.2);
      };
      return {...switchShots(left,right,72,f,n),motion,speed,travel,overlay:c?overlay:null,
        detail:'At cut   '+(speed*100).toFixed(2)+'% width per frame'};
    }
  });
  const orderings=[[0,1,2],[1,0,2],[0,2,1],[2,1,0]];
  const tell=(order,size)=>order.map((k,i)=>clips(i*size,(i+1)*size,24+48*k-size/2,['Prepare','Slide','Arrive'][k],k));
  addReel({
    group:'Narrative order',selector:'Story order',question:'How can the ending appear first while the action still plays forward?',
    controls:['Beat length/24 48 2/ frames/Take an equal window around each of three source beats.',scale,
      'Source labels/Off,On//Show where each segment begins in the original event.'],
    defaults:[48,100,1],
    links:[['Kim et al. · Visualizing nonlinear narratives with story curves (PDF)','https://vcg.seas.harvard.edu/publications/20180101-visualizing-nonlinear-narratives-with-story-curves/paper#page=6'],
      ['StudioBinder · What a flashback reveals','https://www.studiobinder.com/blog/what-is-a-flashback-definition/'],editing],
    heading:'The order of shots and the order of events can differ',
    evidence:'Kim and colleagues compare the order in which events occur with the order in which a viewer encounters them. These edits use the same three source windows in different arrangements. A shorter beat removes material at both ends of each window. Within every beat, time still runs forward.',
    experiment:'Set Beat length to 48. Read each lower block against its place on the upper strip. Shorten the beats and distinguish the gaps from the changes of order.',
    verify:'List the chronological order and the presentation order separately. Check that each source segment plays forward and that the return from a time shift is clear.',
    rows:[
      ['chronological-edit','Chronological sequence','The preparation, transfer and arrival appear in the order they happen. The first gesture supplies a visible cause for the result.',
       'Chronological order can disclose the cause too early. Shortened shots can still omit events even when the order is unchanged.',
       'Compare the order of the colored blocks on both tracks.','Assemble the beats in event order. Preserve their individual source ranges and check that each visible consequence follows its cause.','linear edit chronology source order'],
      ['flashback-edit','Flashback in the edit','Starting on the slide and cutting back to its preparation lets the viewer see an effect before learning how it began.',
       'Without a clear cue the earlier moment may look like an accidental repeat. This short model uses a visible source counter as a study aid.',
       'Read the source counter as the slide gives way to the preparation.','Insert an earlier beat to explain the current action. Preserve forward movement within each shot and make the return to the present legible.','analepsis temporal order retrospective cut'],
      ['flash-forward','Flash-forward','Showing the arrival early gives a glimpse of the outcome. The return to the slide makes the route to that outcome the remaining question.',
       'Revealing the result can remove the suspense the scene depends on. A brief future image can also be mistaken for an imagined event.',
       'Compare the arrival with the slide that appears after it.','Preview a later consequence before returning to the action that leads to it. Keep the underlying events intact and test when viewers recognize the time jump.','prolepsis flashforward jump into future'],
      ['reverse-chronology','Reverse chronology','The last event comes first and each successive shot moves further back in the story. Movement inside the individual shots stays forward.',
       'A new event boundary can be mistaken for reverse playback. Show enough motion inside each shot to distinguish the two.',
       'Watch the source numbers increase within each progressively earlier block.','Order the selected beats from latest to earliest. Preserve the direction of playback within each and verify the chronology on a separate event list.','retrograde narrative reverse order backwards story']
    ],
    frames:([,d])=>3*d,focus:([,d])=>d/2,
    draw([mode,a,b,c],f){
      const upper=tell(orderings[0],a),band=tell(orderings[mode],a),q=at(f,band);
      const source=q.source+f-q.start,motion=action(source);
      const shot=[single(0,35,1,b*.82),insert(motion,b*.91),single(1,35,1,b*.82)][q.tone];
      const detail='Story beat '+(q.tone+1)+'   /   Shown '+(band.indexOf(q)+1)+' of 3';
      return {upper,band,rows:['Story','Shown'],source,motion,shot,detail,labels:!!c,trace:'Source frame '+source,
        marks:band.map(row=>mark(row.name,row.start))};
    }
  });
  // Cumulative rounding preserves the exact reel length. The four distributions
  // have the same number of shots and the same mean for a chosen shot count.
  const durations=(mode,count,n)=>{
    const weights=Array.from({length:count},(_,i)=>[1,count-i,i+1,i%2?1:3][mode]);
    const sum=weights.reduce((x,y)=>x+y);
    let elapsed=0;
    return weights.map((w,i)=>{
      const start=round(elapsed*n/sum);elapsed+=w;
      return clips(start,round(elapsed*n/sum),start,['M','Box','T','Pair'][i%4],[0,2,1,2][i%4]);
    });
  };
  addReel({
    group:'Cutting rhythm',selector:'Shot pattern',question:'Why do edits with the same number of cuts feel differently paced?',
    controls:['Shot count/4 8 2/ shots/Partition the same six seconds into this many shots.',scale,
      'Length chart/Off,On//Compare each shot duration with the others. The gold bar marks the current shot.'],
    defaults:[6,100,1],
    links:[editing,density,['Scientific Reports · Editing and judgments of duration','https://www.nature.com/articles/s41598-022-23992-2']],
    heading:'The average can hide the accent',
    evidence:'James Cutting documents changes in shot duration and motion across the structure of popular films. Separate experiments on time judgments found that continuously edited clips could be rated longer than unedited ones. The chart here measures actual frame counts. Every pattern has the same mean at a given count, yet the accents fall in different places.',
    experiment:'Pin six even shots. Switch to accelerating cuts with the same count. Follow the gold bar and note which camera is active during the catch.',
    verify:'Compare the full sequence duration, number of shots, individual shot lengths and placement of the key movement. Play at normal speed to judge the perceived rhythm.',
    rows:[
      ['metric-edit','Metric cutting','Giving each image the same number of frames produces a regular visual pulse independent of movement inside the shot.',
       'A fixed interval can cut through a meaningful gesture. Equal shot duration does not make different images equally easy to read.',
       'Compare the widths of the strips and heights of the duration bars.','Set an even shot duration across the sequence. Keep the original overall length. Check the key gestures against the resulting boundaries.','metronomic editing evenly spaced cuts'],
      ['accelerating-cut','Accelerating cuts','Progressively shorter views make camera changes arrive closer together toward the end. The on-screen action keeps its original speed.',
       'A very short last shot can obscure the outcome just when it matters. Motion and shot scale also influence perceived pace.',
       'Watch the gold bar descend from the first shot to the last.','Shorten each successive shot toward the climax. Preserve total duration and action speed. Check that the final beat remains legible.','accelerando cutting faster shortening shot lengths'],
      ['slowing-cut','Decelerating cuts','Increasing shot duration gradually gives the later images more time. The eye can settle after a dense opening.',
       'Short early shots must still explain the setup. A late hold with little new information can feel like a stall.',
       'Watch how often the first two cuts arrive compared with the last two.','Lengthen successive shots without slowing the performance. Keep the sequence length fixed and verify that the opening remains comprehensible.','slowing cuts lengthening pace deceleration'],
      ['alternating-lengths','Alternating shot lengths','Repeating a long interval and a short one gives the sequence a recurring accent even though the average stays the same.',
       'The fixed accent can fall on a less important image. A regular pattern may become predictable.',
       'Locate the brief shot that follows each longer one.','Alternate a sustained image with a brief accent. Preserve the sequence duration and check which information lands on the short beat.','long short montage pulse alternating rhythm']
    ],
    focus:()=>31,
    draw([mode,count,b,c],f,n,motion){
      const band=durations(mode,count,n),clip=at(f,band),index=band.indexOf(clip);
      const shot=[single(0,34,1,b),insert(motion,b),single(1,34,1,b),master(b)][index%4];
      const detail='Shot '+(index+1)+'   /   '+(clip.end-clip.start)+' f   /   Mean '+(n/count)+' f';
      const overlay=({box,line},s,w,h)=>{
        const pitch=20,W=count*pitch+16,H=h-11;
        box(w-W-11,H-72,W,72,'#112733df',6);
        for(const [i,t] of band.entries())box(w-W-3+pitch*i,H-8-(t.end-t.start),14,t.end-t.start,i===index?'#ffcd61':'#89c7c0',2);
        line([[w-W-5,H-8-n/count],[w-18,H-8-n/count]],'#fff9e2',1);
      };
      return {band,shot,detail,overlay:c?overlay:null};
    }
  });
  const switchFrame=([mode,len,offset])=>72+[ -len/2-offset,0,len/2+offset ][mode];
  addReel({
    group:'Where to cut a gesture',selector:'Cut cue',question:'When should the edit move from the person to the action?',
    controls:[handoff,'Margin/2 20 2/ frames/Separate a held moment from the nearest end of the movement.',scale],
    defaults:[52,8,100],inactive:v=>v[0]===1?{2:'The moving cut stays on the midpoint of the slide.'}:{},
    links:[['Smith and Henderson · Edit blindness','https://www.mdpi.com/1995-8692/2/2/11'],
      ['Film Editing Pro · Timing a cut','https://www.filmeditingpro.com/timing-your-cut-to-enhance-the-drama/'],editing],
    heading:'Does the edit lead, share or follow the movement?',
    evidence:'Smith and Henderson found that sudden motion around a same-scene edit made some cuts harder to notice. These illustrations keep the action and source time continuous. The gold interval shows the slide and the vertical join shows the change of view. A quieter cut may be useful when the new shot itself needs to register.',
    experiment:'Place the join before, during and after the slide. Step through each boundary and check which view contains the instant the parcel starts moving.',
    verify:'Mark the actual start, peak movement and end of the gesture on the timeline. Check the outgoing and incoming camera on each frame and verify that no source time was dropped.',
    rows:[
      ['anticipatory-cut','Cut before the action','Changing view during the setup gives the eye a moment to inspect the new angle before the box starts moving.',
       'A long lead can give away what the scene is setting up or leave too much inactive screen time.',
       'Count the incoming frames before the gold interval begins.','Move the picture cut just before motion begins. Preserve the source clock and verify a readable preparation in the new angle.','cut on anticipation prep hold'],
      ['mid-gesture-cut','Cut during movement','The moving parcel carries attention through the join. The two cameras share the visible gesture.',
       'A mismatched direction or pose can attract more attention during fast motion. Movement cannot cover every error.',
       'Compare the stripe on the outgoing and incoming frame near the middle of the gold interval.','Place the change of view inside the movement. Keep the performance continuous and check that the viewer can follow the same feature.','movement masking edit blindness mid gesture'],
      ['settled-cut','Cut after the action','Keeping the first view until the object settles shows the full gesture in one frame of reference. The second view becomes a look at the result.',
       'Waiting too long can miss a quick response or leave the landing feeling detached from its cause.',
       'Find the gap after the gold interval and before the detail.','Hold the first angle through the gesture, then cut to its result. Preserve the action timing and check how long the camera waits after contact.','hold the beat aftermath late edit reaction']
    ],
    focus:v=>v[0]===2?72:switchFrame(v)+1,
    pair:['anticipatory-cut','settled-cut','Preparation or result?','Pause on frame 72. Check which camera holds the moment of transfer.'],
    draw(v,f,n){
      const [mode,d,,c]=v,cut=switchFrame(v),motion=action(f,d),lo=72-d/2,hi=72+d/2;
      return {...switchShots(master(c),insert(motion,c),cut,f,n),motion,span:[lo,hi],
        marks:[mark('Move',lo),mark('Cut',cut),mark('Settle',hi)],
        detail:'Join   '+cut+' f   /   Slide   '+lo+'–'+hi+' f'};
    }
  });
  addReel({
    group:'Directing one shot',selector:'Single take',question:'Can I move attention between people without cutting away?',
    controls:[handoff,'Camera distance/4.5 7.5 0.1/ m/Move the first camera mark without changing the lens.',
      'Pause at transfer/0 24 2/ frames/Temporarily stop the moving camera as the parcel passes the center.'],
    defaults:[52,5.7,8],inactive:v=>v[0]?{}:{3:'The fixed master holds the camera throughout.'},
    links:[craft,editing,['Tim Smith · Tracking gaze through a single shot','https://www.davidbordwell.net/blog/2011/02/14/']],
    heading:'A camera can redirect attention within a take',
    evidence:'A master covers the scene so the main action can be followed from beginning to end. In a moving master the framing itself changes. A long take refers to unusually sustained duration for its context. This six-second miniature illustrates continuous coverage without proposing a minimum length for a long take.',
    experiment:'Pin the fixed view. Compare the moving views and pause the camera around the transfer. Identify which part of the action now commands attention.',
    verify:'Trace the camera path, blocking and lens across the whole take. Verify uninterrupted action and check what is visible at each designed pause.',
    rows:[
      ['master-shot','Master shot','A single view covers both couriers and their shared action. The editor can return to it wherever closer coverage leaves a gap.',
       'One broad framing may conceal a small response. It also exposes timing and blocking errors across the entire scene.',
       'Follow both hands through the complete transfer from one viewpoint.','Cover the full action from a stable shared angle. Keep the staging and timing unchanged and verify every necessary gesture remains visible.','continuous coverage master scene wide shot'],
      ['developing-shot','Developing shot','The composition moves from Mira through the transfer to Teo. One take can perform some of the work of an edit by changing what fills the picture.',
       'A misplaced camera cue can pass a face before its response. A hidden obstruction or a rushed change can lose the handoff.',
       'Read the opening portrait, the central box and the final recipient in one move.','Choreograph an uninterrupted move between three compositions. Preserve the performance and check that each important beat has a steady reading interval.','moving master oner plan sequence one take camera blocking'],
      ['sustained-take','Sustained moving two-shot','The camera changes its viewing angle while retaining both participants. Their behavior can be compared continuously across the exchange.',
       'The angle can still hide a hand or place one body over another. The shot must work across all of its intermediate positions.',
       'Compare each shoulder against the harbor while the camera crosses the center.','Stage an uninterrupted two-shot with a gentle move and one pause. Keep the entire gesture and both reactions legible from start to finish.','long take continuous scene camera choreography']
    ],
    focus:()=>36,draw([mode,d,distance,pause],f){
      const motion=action(f,d),lo=72-pause/2,hi=72+pause/2;
      const t=f<lo?ease((f-8)/(lo-8))-1:f>hi?ease((f-hi)/(136-hi)):0;
      const target=mode===1?[t*1.03,1.138+.49*Math.abs(t),.27-.18*Math.abs(t)]:[0,1.08,.1];
      const angle=mode===2?t*.73:0;
      const eye=[mode===1?t*.75:distance*Math.sin(angle),mode===1?1.81:1.66,
        mode===1?distance*.46:distance*Math.cos(angle)];
      const h=hypot(...eye.map((x,i)=>x-target[i]))*.452;
      const shot=camera(eye,target,h,'One shot');
      const detail=mode===0?'Fixed master':mode===1?'Aim   '+(t<-.35?'Mira':t>.35?'Teo':'Parcel'):'Arc   '+round(t*.73*180/Math.PI)+'°';
      return {motion,shot,detail,marks:[mark('Open',0),mark('Transfer',72),mark('Finish',143)],
        span:mode&&pause?[lo,hi]:null,rangeName:'Hold'};
    }
  });
  const rig=(f,cut,w,mode,scale)=>{
    const start=cut-w/2,u=clamp((f-start)/w),b=f>=cut;
    const eye=[b?.37:-.37,1.65,2.52];
    const x=(b?1:-1)*1.02;
    // The second setup inherits the direction of travel of the first.
    // Five exposures are sampled from the 3D camera, not a stretched still.
    const delta=mode===2?(b?-1:1)*.92*(b?2*(1-u):2*u)**2:0;
    const base=Math.atan2(x-eye[0],eye[2]),yaw=base+delta;
    const range=hypot(x-eye[0],eye[2]);
    return camera(eye,[eye[0]+range*Math.sin(yaw),1.65,eye[2]-range*Math.cos(yaw)],1.26*100/scale,b?'Teo':'Mira');
  };
  function streak({c},s,w,h,draw){
    c.save();
    for(let i=0;i<5;i++){
      const shot=rig(s.f+(i+.5)/5,s.cut,s.width,2,s.scale);
      c.globalAlpha=1/(i+1);draw({...s,shot});
    }
    c.restore();
  }
  addReel({
    group:'Concealing a cut',selector:'Join',question:'How do I hide a switch between two camera setups?',
    controls:[change,'Cover length/8 24 2/ frames/Allow more or fewer frames for the foreground pass or pan.',scale],
    defaults:[72,16,100],inactive:v=>v[0]?{}:{2:'An exposed cut has no covering movement.'},
    links:[['Adobe · Concealing a join','https://www.adobe.com/creativecloud/video/hub/ideas/what-is-an-invisible-cut-in-film.html'],
      ['Befores & Afters · Stitching takes with visual effects','https://beforesandafters.com/2020/01/17/the-big-effects-moments-in-the-one-shot-1917/'],
      ['Yale · Whip pans','https://filmanalysis.yale.edu/cinematography/']],
    heading:'The join still has a frame number',
    evidence:'A near obstruction can give an editor a matching patch across a cut. A fast sweep instead trades visible detail for movement in the same direction. The dark blue panel here is an illustrative foreground mask. The whip blends five camera samples within each frame. At slow speed, any mismatch in direction or detail becomes easier to see.',
    experiment:'Pause before the cut and step. Compare the exposed change with the masked and moving joins. Increase the cover length and examine whether the cut becomes easier to spot.',
    verify:'Inspect outgoing and incoming frames for complete coverage, matched direction, speed and color. Review at normal speed and with audio muted. Flag visible seams.',
    rows:[
      ['exposed-cut','Exposed change of setup','The picture switches directly from one courier to the other. The abrupt boundary makes the new viewpoint explicit.',
       'A visible join breaks the impression of a single traveling camera. It may be preferable when the viewer needs a clear change of speaker.',
       'Compare the face and the background at the picture boundary.','Cut directly to the second setup on the planned beat. Preserve the actors’ timing and verify the new subject reads without transition cover.','visible cut comparison exposed join'],
      ['occlusion-cut','Cut behind an obstruction','A foreground panel briefly fills the picture. The view switches when neither camera can see around it.',
       'A remaining sliver of either background can expose the seam. The foreground motion also needs a plausible reason on the set.',
       'Step to the last frame of the outgoing camera and inspect both corners.','Hide the setup change behind a passing foreground object. Keep its direction and speed consistent and verify complete coverage at the switch.','invisible cut hidden wipe foreground mask stitch seamless transition'],
      ['whip-pan-cut','Whip-pan transition','Both shots sweep in the same direction near the join. The shared streak of motion can make the change of camera less distinct.',
       'A slow sweep reveals detail at the join. Rapid motion can be uncomfortable, so use Step to inspect it without playback.',
       'Compare the lateral motion of the harbor on each side of the join.','Join two rapid pans in the same direction. Preserve the intended start and end compositions and check the peak speed, blur and alignment frame by frame.','swish pan cut concealed transition camera blur']
    ],
    focus:([mode,a,b])=>mode===1?a-round(b/4):a,draw([mode,a,b,c],f,n){
      const result=switchShots(rig(0,a,b,mode,c),rig(n-1,a,b,mode,c),a,f,n);
      const u=clamp(.5+(f+.5-a)/b);
      if(mode){
        result.span=[a-b/2,a+b/2];
        result.marks=[mark('Cover',a-b/2),mark('Last A',a-1),mark('First B',a),mark('Clear',a+b/2)];
      }
      if(mode===1&&u>0&&u<1)result.overlay=({box},s,w,h)=>{
        const x=(1-2*u)*w*1.34;
        box(x-.17*w,0,w*1.34,h,'#173846');
        box(x-.15*w,0,w*1.30,h,'#214757');
        box(x-.13*w,0,.029*w,h,'#446774');
      };
      if(mode===2){
        result.shot=rig(f,a,b,mode,c);result.cut=a;result.width=b;result.scale=c;
        if(u>0&&u<1)result.compose=streak;
      }
      const detail='Camera '+(f<a?'A':'B')+'   /   Cut at frame '+a;
      return {...result,detail,readback:detail+' · '+(mode&&u>0&&u<1?(mode===1?'Mask moving':'Camera sweeping'):'Clear view')};
    }
  });
})();
