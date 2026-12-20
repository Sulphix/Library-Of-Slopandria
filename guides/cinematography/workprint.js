// Edit operations on one picture track of the harbor film. All frame spans use
// [in, out), so an edit point belongs to the incoming shot. Markers in the
// interface always go to real frames, even if an edit changes sequence length.
(() => {
  'use strict';
  const g=window.guide;
  const {action,addReel,set:{camera,master,single,insert,clock,clips,clamp,mix}}=g.film;
  const {max,min,sin,cos,PI,round,floor,ceil,hypot}=Math;
  const app='https://helpx.adobe.com/premiere/desktop/';
  const effects=app+'add-video-effects/';
  const edit=app+'edit-projects/';
  const trims=['Adobe · Insert and overwrite',edit+'intro-to-editing/add-media-to-the-timeline-using-source-patching.html'];
  const stretch=['Adobe · Time remapping and speed keyframes',edit+'change-clip-speed/change-clip-speed-and-duration-using-time-remapping.html'];
  const sample=['Adobe · Frame sampling, frame blending and optical flow',edit+'change-clip-speed/apply-time-interpolation-methods-to-adjust-clip-speed.html'];
  const timecode=['Adobe · Monitor names and timecodes',app+'organize-media/edit-metadata/overlay-settings-reference.html'];
  const first='First frame/30 82 2/ frames/Select the first frame of the affected interval.';
  const scale='Framing scale/80 125 5/%/Enlarge the shots from the same camera positions.';
  const cut='Picture cut/48 96 2/ frames/Place the outgoing and incoming shot boundary.';
  const duration='Transition length/8 42 2/ frames/Extend the time available for the effect.';
  const meter='Source labels/Off,On//Show the source frame number at the start of each segment.';
  const which=(list,f)=>list.find(q=>q.start<=f&&f<q.end);
  const wipe=(x,n)=>max(0,min(n-1,x));
  const tag=(kit,txt,x,y,w,active=true)=>{
    kit.box(x,y,w,25,active?'#163140ec':'#722e1add',4);
    kit.word(txt,x+w/2,y+17,14,active?'#fff8dd':'#ffe6c6',650,'center',w-8);
  };
  const blank=({box,word},s,w,h)=>{
    box(0,0,w,h,'#030709');
    word('Empty track',w/2,h/2+5,16,'#9bafb4',600,'center');
  };
  const length=([mode,,span])=>144+[span,0,0,-span][mode];
  function assemble([mode,start,d,labels],f,n){
    const end=start+d,bridge=mode<2;
    const after=mode===3?start:end,rejoin=mode===0?start:end;
    const original=[clips(0,start,0,'A',0),clips(start,end,start,'B',2),clips(end,144,end,'C',1)];
    const incoming=clips(start,end,bridge?72-d/2:0,bridge?'Clock':'Gap',2);
    const band=[original[0],...(mode<3?[incoming]:[]),clips(after,n,rejoin,mode===0?'B + C':'C',1)];
    const q=which(band,f),empty=q.name==='Gap',source=q.source+f-q.start;
    const motion=action(source),shot=q.name==='Clock'?clock(100):master(116);
    const detail='Edited length   '+n+' f   /   '+(mode===0?'B kept':mode===1?'B covered':mode===2?'Gap kept':'Gap closed');
    const marks=[['Last A',start-1],[mode===3?'First C':empty||mode===2?'Gap':'Clock',start]];
    if(mode<3)marks.push([mode===0?'Resume B':'Resume C',end]);
    return {shot,motion,source,detail,band,upper:original,labels:!!labels,marks,compose:empty?blank:null,
      trace:empty?'No source':q.name+' • Source '+source,readback:empty?'Empty track · '+detail:q.name+' · Source frame '+source+' · '+detail};
  }
  addReel({
    group:'Making or removing space',selector:'Edit',question:'Which edit moves later shots and which leaves the timing alone?',
    controls:[first,'Selection length/12 48 2/ frames/Change the duration of segment B and the new shot.',meter],
    defaults:[58,32,1],
    links:[trims,['Adobe · Lift and leave a gap',edit+'change-clip-sequence/lift-and-paste-frames.html'],
      ['Adobe · Extract and close the gap (PDF)','https://helpx.adobe.com/archive/en/premiere-pro/cc/2015/premiere_pro_reference.pdf#page=255']],
    heading:'What happens to the content after the selection?',
    evidence:'The upper strip splits one continuous view into A, B and C. The lower strip shows an edit to this single track. The clock comes from an independent camera. Inserting and extracting change the running time. Overwriting and lifting keep C in place. The gap label is a monitor annotation over an empty track.',
    experiment:'Set the selection to 24 frames. Compare where C begins on each lower strip, read its source mark and check the new duration. Step across both boundaries.',
    verify:'Record the output duration, retained source frames and destination of the next shot. Inspect adjacent tracks separately for sync changes.',
    rows:[
      ['insert-edit','Insert edit','Opening a space before B pushes the remaining material later. Every original frame survives along with the new shot.',
       'A new second of footage can displace sound cues or titles on other tracks. This exercise has a single picture track.',
       'Watch B resume from its first source frame after the clock.','Insert the selected material immediately before the marked range. Keep all original frames and check that later shots move by the insertion duration.','ripple insert extend timeline'],
      ['overwrite-edit','Overwrite edit','The new shot takes the place of B for the same number of frames. C stays at its original time.',
       'The underlying frames of B disappear from the edited track. Check whether an important movement was covered.',
       'Compare the first frame of C on the two strips.','Overwrite the marked interval with a replacement of equal length. Keep all later cues at their original positions and verify the return frame.','replace timeline material overlay'],
      ['lift-edit','Lift edit','Lifting B removes its images and keeps its time available. Later material stays fixed.',
       'An empty section may expose a lower track or appear black. An unplanned gap can make a finished edit look broken.',
       'Step from the last frame of A into the empty interval.','Lift the selected frames without moving following clips. Preserve the gap duration and check what a lower track would show.','leave blank gap remove footage'],
      ['extract-edit','Extract edit','Extracting B removes both its frames and its time. C moves earlier to meet the end of A.',
       'Closing the gap can create a jump in the action and alter later sync points.',
       'Watch the source counter skip at the join and the edited strip end early.','Extract the selected interval and close the gap. Preserve the content of both neighbors and inspect the new join and total length.','ripple delete close gap extract frames']
    ],
    frames:length,focus:([mode,a,b])=>mode===3?a:a+b/2,draw:assemble
  });
  // Source and sequence marks are independent. Treat a marked span as a
  // proposal, then retain only the points required by the chosen operation.
  function points([mode,d,w,x]){
    const src=72-d/2+x,dst=72-w/2;
    const from=mode===3?src+d-w:src,position=mode===1?dst+w-d:dst;
    const duration=mode<2?d:w,rate=mode===4?d/w:1;
    return {src,dst,from,position,duration,rate};
  }
  addReel({
    group:'Placing selected footage',selector:'Anchor',question:'How do I make a shot finish on an exact frame without losing the action?',
    controls:['Source length/24 60 2/ frames/Propose a range of the close camera.',
      'Timeline slot/24 60 2/ frames/Propose a destination range centered on the handoff.',
      'Source shift/-12 12 2/ frames/Slide the selected source range without moving the destination.'],
    defaults:[48,32,0],
    links:[['Apple · Three-point editing and backtiming','https://support.apple.com/guide/final-cut-pro/intro-to-three-point-editing-ver549f2208/mac'],
      ['Adobe · Three-point edits','https://helpx.adobe.com/ph_fil/premiere-pro/how-to/three-point-edits.html'],
      ['Blackmagic Design · Fit to fill (PDF)','https://documents.blackmagicdesign.com/UserManuals/DaVinci_Resolve_10_Reference_Manual.pdf?_v=1399618800000#page=216']],
    heading:'Three boundaries determine the fourth at normal speed',
    evidence:'The close camera has two source marks and the wide timeline has two proposed destination marks. At normal speed, setting any three calculates the fourth. Fit to fill uses all four and changes the speed. This monitor shows the destination slot above the result. A boundary marked 88 means frame 88 belongs to the next shot.',
    experiment:'Keep the 48-frame source and 32-frame slot. Compare the close-up’s first and last image in each mode. Fit to fill needs a 1.5× rate to keep both spans.',
    verify:'Write down source In, source Out, destination In, destination Out and playback rate. Check which three marks are fixed or how a changed rate honors all four.',
    rows:[
      ['three-point-in','Three-point edit from the start','The full source range starts at the timeline In mark. Its length determines where the close-up ends.',
       'A long source interval can cover a later cue. The proposed timeline Out is free to move.',
       'Compare the left edges of the slot and the detail.','Align the selected source span with the destination In. Keep playback at normal speed and verify the calculated end against later cues.','three point 3 point edit forward lock record in'],
      ['backtimed-edit','Backtimed edit','Anchoring the end of the selected shot makes it finish on a specific cue. The edit extends backward for its source length.',
       'A long shot can cover earlier material. There must be room before the chosen end.',
       'Compare the right edges of the upper and lower intervals.','Backtime the selected shot to the destination Out. Preserve source duration and check the calculated first frame.','three point edit anchor out backtime to end'],
      ['source-in-edit','Fill from a source In','Two timeline marks fix the duration. The source In selects the opening image and the source Out follows from the available time.',
       'The selected end of the source may be cut short, or the shot may need material beyond it.',
       'Read the first source number and compare it with the selected source start.','Fill a fixed slot from the marked source In at normal speed. Preserve the sequence boundaries and check the computed source Out.','three point specified destination duration'],
      ['source-out-edit','Fill to a source Out','The timeline slot is fixed and the incoming material must finish at a chosen source moment. Its starting image is calculated backward.',
       'The first image may fall before the intended action or before the available media.',
       'Adjust slot length and watch the first source frame move while the last stays fixed.','End the selected footage at its marked source Out. Keep the two timeline marks and verify the earlier source frames are available.','three point source end reverse back time'],
      ['fit-to-fill','Fit to fill','Using all four marks compresses or stretches the selected action to fit the slot. A longer source than destination requires faster playback.',
       'The timing of voices and movement can change. Recorded footage may require interpolation to avoid uneven motion.',
       'Compare source length with slot length and inspect the rate below.','Retain both source and timeline ranges by retiming the selected shot. Verify the source boundaries and new playback rate before checking motion quality.','four point edit fit clip to duration']
    ],
    focus:([,d,w])=>72+w/2-3,draw(v,f,n){
      const [,d,w]=v,{src,dst,from,position:a,duration,rate}=points(v),b=a+duration;
      const fill=(a,b,from,label)=>[clips(0,a,0,'A',0),clips(a,b,from,label,2),clips(b,n,b,'C',1)];
      const upper=fill(dst,dst+w,src,'Slot'),band=fill(a,b,from,'Detail');
      const inside=f>=a&&f<b,source=inside?from+(f-a)*rate:f,motion=action(source);
      const shot=inside?insert(motion):master();
      const last=round(from+rate*duration);
      const detail='Source '+from+'–'+last+'   /   Slot used '+a+'–'+b+'   /   '+Number(rate.toFixed(2))+'×';
      const overlay=(kit,s,width)=>tag(kit,'Proposed source   '+src+'–'+(src+d),width-221,10,210);
      return {upper,band,source,motion,shot,detail,overlay,trace:'Source frame '+Number(source.toFixed(2)),
        rows:['Slot','Edit'],marks:[['First close',a],['Last close',b-1],['Wide',b]],
        readback:detail+' · Current source '+Number(source.toFixed(2))};
    }
  });
  addReel({
    group:'Transition handles',selector:'Alignment',question:'Why does one image freeze during my dissolve?',
    controls:[duration,'Spare frames/0 42 1/ frames/How much media each camera has across the cut.',cut],
    defaults:[28,8,72],
    links:[['Adobe · Missing handles and repeated frames',effects+'apply-video-transitions/clip-handles-settings.html'],
      ['Adobe · Transition alignment',effects+'apply-video-transitions/align-transitions.html']],
    heading:'A dissolve can need footage beyond both edit points',
    evidence:'Handles are recorded frames outside the selected clip. An overlap asks for early frames of B and late frames of A. A centered 28-frame dissolve asks for 14 on each side. To expose short handles, this model repeats the nearest available frame in each missing slot. Editors may instead refuse a transition or shorten it.',
    experiment:'With eight spare frames, step through a centered 28-frame transition. Increase the supply to 14 and watch the warnings clear. Then start the entire transition at the cut.',
    verify:'Calculate the frames requested beyond each clip boundary. Inspect moving details throughout the overlap, including both ends, and count any repeated or unavailable images.',
    rows:[
      ['center-transition','Centered transition','Splitting the overlap across the edit gives both cameras equal demands for spare media.',
       'If one side lacks footage, a dissolve can contain a held image or require a shorter overlap.',
       'Compare the requested and held frame counts at both labels.','Center the transition across the cut. Keep its duration fixed and verify there are sufficient handles on each clip.','center at cut handles end freeze repeated frames'],
      ['start-transition','Start transition at cut','Delaying the blend until the join protects the new shot’s first frame. The outgoing shot must now continue for the whole overlap.',
       'A short outgoing tail can freeze the fading image. The incoming image becomes fully visible later.',
       'Watch the A label after the join as its spare frames run out.','Start the blend at the existing join. Preserve the incoming start mark and verify the entire outgoing tail.','start at cut after transition alignment'],
      ['end-transition','End transition at cut','Finishing the blend at the join protects the outgoing endpoint. The incoming shot must reach back before its selected start.',
       'An inadequate incoming head can produce a repeated first frame. The new image becomes visible before its chosen In.',
       'Inspect B as the overlap begins, before the original cut.','End the blend on the marked cut. Keep the outgoing endpoint and verify the incoming head contains enough moving footage.','end at cut before insufficient media']
    ],
    focus:([mode,len,,cut])=>cut+[0,len/2,-len/2][mode],
    draw([mode,d,h,k],f,n){
      const start=k-[d/2,0,d][mode],end=start+d;
      const a=max(0,end-k),b=max(0,k-start);
      const ta=min(f,k-1+h),tb=max(f,k-h),wa=max(0,a-h),wb=max(0,b-h);
      const blend=clamp((f-start+.5)/d),inFade=f>=start&&f<end;
      const motion=action(f),left=master(124),right=insert(action(tb),94);
      const compose=({c},s,w,H,draw)=>{
        if(blend<1)draw({...s,shot:left,motion:action(ta)});
        if(blend>0){
          c.save();c.globalAlpha=blend;
          draw({...s,shot:right,motion:action(tb)});c.restore();
        }
      };
      const label=(n,need,hold)=>n+' needs '+need+'   /   '+hold+' repeated';
      const overlay=(kit,s,w)=>{
        tag(kit,label('A',a,wa),10,10,215,!wa);
        tag(kit,label('B',b,wb),w-225,10,215,!wb);
      };
      const band=[clips(0,k,0,'A',0),clips(k,n,k,'B',1)];
      const holdA=inFade&&ta!==f,holdB=inFade&&tb!==f;
      const detail=holdA?'A held at frame '+ta:holdB?'B held at frame '+tb:inFade?'Both sources advancing':f<start?'A only':'B only';
      const marks=[['Blend in',start],['Halfway',start+d/2],['Clear',end]];
      return {band,motion,shot:blend<.5?left:right,compose,overlay,detail,blend,span:[start,end],marks,ta,tb,wa,wb,
        readback:detail+' · '+label('A',a,wa)+' · '+label('B',b,wb)};
    }
  });
  function reveal({c},s,w,h,draw){
    const t=s.blend,method=s.method;
    const second={...s,shot:s.nextView};
    if(method===2){
      draw(s,-t*w);draw(second,(1-t)*w);return;
    }
    draw(s);
    if(method===3){draw(second,(1-t)*w);return}
    c.save();c.beginPath();
    if(method===0)c.arc(.5*w,.5*h,hypot(w,h)*.5*t,0,2*PI);
    if(method===1)c.rect(.5*w*(1-t),0,t*w,h);
    if(method===4){
      const offset=2*t;
      c.moveTo(0,0);c.lineTo(w*offset,0);c.lineTo(0,h*offset);c.closePath();
    }
    c.clip();draw(second);c.restore();
  }
  addReel({
    group:'Moving picture boundaries',selector:'Reveal',question:'How do I tell a sliding image from a moving mask?',
    controls:[cut,duration,scale],defaults:[72,28,100],
    links:[['Adobe · Families of video transitions',effects+'effects-and-transitions-library/list-of-video-transitions.html'],
      ['Kdenlive · Transition masks','https://docs.kdenlive.org/en/compositing/transitions.html'],
      ['Yale · Iris and wipe','https://filmanalysis.yale.edu/editing/']],
    heading:'Watch a landmark on each side',
    evidence:'A moving mask changes which pixels are visible at fixed screen coordinates. A slide translates an entire picture. These simple linear examples use two continuing camera views. The percentage below measures elapsed transition time. A growing circle need not cover half the picture halfway through.',
    experiment:'Pause halfway and watch both hats. Step in each direction and check whether each hat moves or is progressively uncovered.',
    verify:'Step through the opening, midpoint and end. Track a fixed landmark in each source, check which image actually moves and confirm clean frame edges.',
    rows:[
      ['iris-transition','Iris reveal','A growing circular boundary exposes the center first and reaches the corners last. The incoming image stays in place.',
       'An off-center face can remain hidden until late in the transition. A circle may also call more attention to the edit than the subject.',
       'Watch the corners stay on Mira after Teo appears in the center.','Reveal the incoming shot through a growing circle. Hold both image positions fixed and check exactly when the focal detail appears.','iris round opening iris in circular wipe'],
      ['barn-doors','Barn doors','Two vertical edges move apart from the center. The incoming view appears in a widening strip while the old picture remains at both sides.',
       'An important object near an edge will arrive late. Unequal edge travel can make the opening feel lopsided.',
       'Check that Teo stays put while both outer strips narrow.','Open a central vertical slit into the new view. Preserve both source positions and verify symmetric travel of the two edges.','barn door wipe two edges split wipe'],
      ['push-transition','Push transition','Both pictures translate together. The entering shot appears to push the previous shot off the far edge.',
       'The movement can imply connected spaces or conflict with motion already inside the shots.',
       'Follow both hats. At the join, both pictures move left.','Push one image out with another. Preserve their relative edge contact, source playback and full frame coverage.','push slide offscreen transition'],
      ['slide-transition','Slide over','Only the incoming picture travels. The old view holds underneath until the new shot covers it completely.',
       'The moving edge can cut through a stationary face and draw attention away from the entering subject.',
       'Check that Mira stays fixed while Teo slides toward the middle.','Slide the new view over the old one. Keep the outgoing image stationary and verify the final position.','cover slide over video'],
      ['diagonal-wipe','Diagonal wipe','A slanted boundary crosses from corner to corner. The two images stay registered while the revealed area changes.',
       'A graphic diagonal can compete with strong lines in either image. A wide frame also changes the slope.',
       'Trace the boundary from the top left to the bottom right.','Replace the outgoing view with a corner-to-corner mask. Keep source geometry fixed and inspect the first and final corners.','directional gradient diagonal mask']
    ],
    focus:([,a])=>a,draw([mode,a,b,c],f,n){
      const start=a-b/2,end=a+b/2,blend=clamp((f-start)/b),left=single(0,39,1,c),right=single(1,39,1,c);
      const shot=f<end?left:right;
      return {shot,blend,nextView:right,method:mode,compose:blend>0&&blend<1?reveal:null,
        band:[clips(0,a,0,'Mira',0),clips(a,n,a,'Teo',1)],span:[start,end],transition:'reveal',
        detail:'Elapsed   '+round(blend*100)+'%   /   '+b+' f'};
    }
  });
  const held=([mode,step,speed],f)=>{
    const request=72+(f-72)*speed/100;
    const lo=step*floor(request/step),hi=min(143,lo+step),blend=(request-lo)/(hi-lo||1);
    return {request,lo,hi,blend,source:mode===0?lo:request};
  };
  function combine({c},s,w,h,draw){
    // Both endpoints are actual independently rendered poses. The operation
    // averages their display values and never invents a velocity field.
    draw({...s,motion:action(s.lo)});
    if(s.blend>0){
      c.save();c.globalAlpha=s.blend;draw({...s,motion:action(s.hi)});c.restore();
    }
  }
  addReel({
    group:'Missing source frames',selector:'Between samples',question:'Why does slow motion look jerky or leave a double image?',
    controls:['Sample interval/2 8 1/ frames/Space the recorded poses farther apart on the original 24 fps clock.',
      'Playback rate/30 90 5/%/Change how quickly the edit traverses the available samples.',scale],
    defaults:[6,50,100],
    links:[sample,['Adobe · Posterize Time and sampling cadence','https://helpx.adobe.com/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/time-effects.html']],
    heading:'A recorded frame is different from a new rendered pose',
    evidence:'The exercise simulates sparse capture by keeping every nth pose. Holding selects the earlier available image. Blending combines two recorded views. The third option evaluates the original animation at a fractional time. Optical flow on recorded video would have to estimate the motion from images and can struggle where objects overlap.',
    experiment:'At half speed with an interval of six, move to output frame 78. The requested source instant is 75, halfway between 72 and 78. Inspect the ribbon and hand.',
    verify:'Step through a moving contour between two known source frames. Look for repetitions, double edges or invented detail. Compare the output timing with the intended rate.',
    rows:[
      ['frame-sampling','Frame sampling','Holding each available pose until the next sample keeps each edge sharp. The movement advances in steps.',
       'Long holds can make motion look uneven. A short action between samples may disappear completely.',
       'Step from output frame 72 to 83. The box holds until the next sample.','Retime the fixed source with held samples. Preserve the requested speed and verify the repeated frame pattern.','hold previous nearest frame cadence judder'],
      ['frame-blending','Frame blending','A weighted mix of neighboring images softens each jump. Between samples both positions can be visible at once.',
       'Moving edges can double. Blending cannot locate a solid object at an intermediate position.',
       'Find the two faint yellow stripes between samples.','Blend neighboring source frames in proportion to time. Preserve duration and compare the edges of a fast detail with the held version.','ghosted trails frame mix two positions interpolation'],
      ['subframe-render','Subframe rendering','The original animation can be evaluated between recorded samples. The box occupies one new position and its edges remain single.',
       'This requires access to the underlying motion. An edited recording alone cannot supply that exact pose.',
       'Compare the one intermediate stripe against the two in the blended frame.','Render the original animation directly at fractional source times. Preserve the output rate, source trajectory and timing. Check one intermediate position against the animation.','fractional time resample animation re render']
    ],
    inactive:v=>v[0]===2?{1:'Direct rendering can evaluate any time without a recorded sample interval.'}:{},
    focus:()=>78,draw(v,f){
      const [mode,,,b]=v,record=held(v,f),motion=action(record.source);
      const shot=camera([0,1.3,2.38],[0,1.13,.34],.89*100/b,'Counter');
      const detail=mode===0?'Held source   '+record.lo:mode===1?'Mix   '+record.lo+' and '+record.hi+'   /   '+round(record.blend*100)+'%':
        'Rendered source   '+Number(record.request.toFixed(2));
      return {...record,shot,motion,detail,compose:mode===1?combine:null,
        trace:'Wanted '+Number(record.request.toFixed(2)),marks:[['Sample',72],['Later',78]]};
    }
  });
  // Source time is the integral of the displayed speed. Every curve has mean
  // one, preserving both endpoints even when the middle reaches a standstill.
  function remap([mode,d,amount],f){
    const start=72-d/2,end=start+d,u=clamp((f-start)/d),a=amount/100;
    const pos=[(1-a)*u+a*u*u,(1+a)*u-a*u*u,u-a*sin(2*PI*u)/(2*PI),u+a*sin(2*PI*u)/(2*PI)][mode];
    const speed=[1-a+2*a*u,1+a-2*a*u,1-a*cos(2*PI*u),1+a*cos(2*PI*u)][mode];
    const active=f>=start&&f<end;
    return {source:active?start+d*pos:f,speed:active?speed:1,start,end};
  }
  const graph=(kit,s,w,h)=>{
    const {box,line,oval,word}=kit,x=w-182,y=12,p=q=>[x+14+146*q,y+69-28*remap(s.recipe,s.start+q*(s.end-s.start-.001)).speed];
    box(x,y,172,78,'#112733eb',5);
    line([[x+14,y+41],[x+160,y+41]],'#93a6a7',1.2);
    line(Array.from({length:51},(_,i)=>p(i/50)),'#95edcc',2.4);
    word('1×',x+2,y+39,10,'#fff',650);
    if(s.f>=s.start&&s.f<s.end)oval(...p((s.f-s.start)/(s.end-s.start)),5,5,'#ffcb71','#193446',1);
  };
  addReel({
    group:'Speed ramps',selector:'Speed curve',question:'How do I stretch the catch but still finish at the original time?',
    controls:['Ramp length/24 104 2/ frames/Center the retimed interval on the handoff.',
      'Speed change/20 100 5/%/Set the departure from normal speed on either side.',
      'Speed graph/Off,On//Plot speed rather than frame position. The gray line represents normal speed.'],
    defaults:[72,75,1],
    links:[stretch,sample,['Blender · Retiming and transitions','https://developer.blender.org/docs/features/sequencer/retiming/']],
    heading:'A slow part needs a faster part if both ends must match',
    evidence:'Speed is the change in source time per displayed frame. Integrating each example’s speed over its interval gives the original duration. A slow section is paid back by a faster one. These curves are teaching choices. Their speed can jump at the edges even though source position remains continuous.',
    experiment:'Keep the interval fixed. Compare the source counter at the middle and at the end. Raise the change to 100% and find the moment of zero speed on the valley.',
    verify:'Lock the two endpoint source times. Inspect the source position and instantaneous rate in the middle, then check for visible speed discontinuities at the edges.',
    rows:[
      ['speed-ramp-up','Accelerating speed ramp','Starting below normal speed and increasing it linearly saves more viewing time for the beginning. Source time catches up at the end.',
       'The final fast section can rush the catch. A straight speed ramp may also give an abrupt entry or exit.',
       'At frame 72 compare the earlier source number with the output number.','Accelerate linearly through the interval. Keep both endpoint frames fixed and verify that the early action receives more screen time.','speed up linear increasing time remap'],
      ['speed-ramp-down','Decelerating speed ramp','A fast entry advances the action early. Slowing toward the exit leaves more room for the end of the gesture.',
       'Starting too fast can conceal the launch. A sudden return to normal speed can draw attention to the effect.',
       'Compare the source counter at the midpoint and the slow final approach.','Decelerate across the selected interval. Preserve its endpoints and confirm the last gesture remains readable.','linear slowing down speed remap'],
      ['speed-burst','Speed burst','A smooth rise and fall in speed concentrates the fastest motion in the center. The beginning and end receive longer holds.',
       'A fast central passage can remove the instant of contact from a sampled recording.',
       'Watch the gold dot reach the top as the parcel passes the center.','Make the middle of the action faster and slow both sides to compensate. Preserve exact boundary times and inspect the peak-speed frames.','speed bump peak curve fast middle'],
      ['speed-valley','Speed dip','The motion slows around the central beat and speeds up toward the edges. At full strength the speed reaches zero for an instant.',
       'An instantaneous stop is shorter than a freeze. Dramatic slowing can expose interpolation limits in captured footage.',
       'Check the bottom of the speed graph as the parcel reaches the center.','Slow the central action and recover time at the edges. Preserve source endpoints and check the slowest instant against the intended beat.','slow center speed ramp bullet time dip']
    ],
    focus:([,d])=>72-d/4,draw(v,f){
      const r=remap(v,f),motion=action(r.source);
      return {...r,motion,shot:master(120),recipe:v,overlay:v[3]?graph:null,span:[r.start,r.end],rangeName:'Ramp',
        detail:'Speed   '+r.speed.toFixed(2)+'×',trace:'Source '+Number(r.source.toFixed(2)),
        marks:[['Start',r.start],['Middle',72],['End',r.end]]};
    }
  });
  // The recorder B example intentionally exaggerates a constant clock-rate
  // error. The second anchor is always later than the first.
  function syncMotion([mode,offset,drift,anchor],f){
    const raw=t=>t+offset+(t-anchor)*drift/144;
    const one=raw(f)-(raw(anchor)-anchor);
    const scale=(132-anchor)/(raw(132)-raw(anchor));
    const fixed=anchor+(raw(f)-raw(anchor))*scale;
    // Suppress signed zero and spurious end holds on an exact match.
    const adjusted=[raw(f),one,fixed][mode];
    return {unadjusted:raw(f),adjusted:Math.abs(adjusted-f)<1e-8?f:adjusted};
  }
  function twoAngles(kit,s,w,h,draw){
    const {box,word,line,oval}=kit;
    const mid=w*.5,tc=f=>{
      const frame=round(f);
      return '00:00:0'+floor(frame/24)+':'+String(frame%24).padStart(2,'0');
    };
    draw(s,0,0,mid-2,h);
    draw({...s,shot:s.extra,motion:action(s.secondSource,84)},mid+2,0,mid-2,h);
    box(mid-2,0,4,h,'#112733');
    tag(kit,'A   '+tc(s.f),9,9,147);tag(kit,'B   '+tc(s.secondSource),mid+10,9,147);
    const x=mid-149,y=h-63;
    box(x,y,298,55,'#112733e6',6);
    for(const [i,t] of [s.unadjusted,s.adjusted].entries()){
      const a=y+17+22*i,X=x+201;
      word(i?'After':'Before',x+11,a+5,13,'#fff5d5',650);
      line([[X-88,a],[X+88,a]],'#a6babb',1.3);
      line([[X,a-7],[X,a+7]],'#d5e0dc',1.3);
      oval(X+(t-s.f)*2.56,a,5,5,i?'#95e4bf':'#fbb866');
    }
  }
  addReel({
    group:'Synchronizing cameras',selector:'Alignment',question:'Why do two cameras agree on one frame and drift apart later?',
    controls:['Marker error/-14 14 1/ frames/Offset the second camera at the reference marker.',
      'Drift over six seconds/-18 18 2/ frames/Exaggerate the difference between clock rates.',
      'Reference marker/18 72 2/ frames/Choose the event used to measure the initial offset.'],
    defaults:[10,14,32],
    links:[['Sound Devices · Offset, drift and synchronization (PDF)','https://cdn.sounddevices.com/wp-content/uploads/2019/04/PIX-220i-240i-UG-v352.pdf#page=43'],
      ['Adobe · Marking a common event',edit+'set-up-multi-camera-sequences-for-editing/mark-clips-for-synchronization.html'],
      ['RED · Genlock and sensor sync','https://docs.red.com/955-0156/EPICSCARLETOperationGuide/en-us/Content/8_TC_Gen_Multi/Genlock.htm'],timecode],
    heading:'One marker removes a constant offset. Two expose a rate error.',
    evidence:'The two monitors show different angles of the same exchange at 24 fps. Their overlays label the scene instants rounded to frames. Matching timecode labels alone cannot lock the recording clocks. Here one clock has a deliberately large linear drift. The two dots show its error before and after the chosen correction. At the ends the preview holds the closest available frame.',
    experiment:'Set Drift to zero and align one marker. Raise Drift and compare the reference marker with the last one. Use the two-point fit and verify the middle independently.',
    verify:'Compare the same visible event near the beginning, middle and end of both recordings. Measure the residual frame error and diagnose jumps before applying any constant rate correction.',
    rows:[
      ['sync-offset','Camera sync offset','Starting two files together can leave different events at the playhead. A fixed displacement produces the same frame error throughout when the clock rates match.',
       'One disagreement cannot tell you whether the offset is constant. A rate difference changes the error over time.',
       'Set drift to zero. Check the two clocks while the box moves.','Measure the offset between matching events on two angles. Keep clip playback speed unchanged and test the difference at a second event.','multicam misalignment offset late camera take'],
      ['sync-marker','Single-marker sync','Sliding one take until both show a common event removes the timing difference at that event. A remaining rate mismatch accumulates away from the mark.',
       'Clips can agree at the slate and disagree near the end. A one-frame error in placing the marker also shifts the entire edit.',
       'Pause at Marker and compare with Later. Watch the lower dot leave the center.','Align a shared picture or slate marker across cameras. Preserve native rates and check for residual differences well after the mark.','multicam sync by clapper slate synchronize marker'],
      ['sync-drift','Two-point drift correction','Two separated matches determine a start offset and a constant speed adjustment. Correcting both holds the two views together in this linear model.',
       'Dropped frames and varying clock errors break a single linear fit. Real retiming can require new video or audio samples.',
       'Change the drift. The raw error moves while the corrected dot stays centered.','Fit the offset and relative rate from two anchors. Preserve the reference recording and verify a third event that was not used for the fit.','fix multicam drift desync clock rate error sync correction']
    ],
    focus:()=>88,draw(v,f){
      const {unadjusted,adjusted}=syncMotion(v,f),secondSource=wipe(adjusted,144);
      const shot=camera([0,1.38,2.98],[0,1.13,.34],1.92,'A');
      const extra=camera([0,3.54,.59],[0,1.13,.34],1.92,'B');
      const detail='Error   '+(unadjusted-f).toFixed(1)+' f   →   '+(adjusted-f).toFixed(1)+' f';
      const edge=secondSource!==adjusted?' · B held at the media limit':'';
      return {motion:action(f,84),shot,extra,unadjusted,adjusted,secondSource,detail,compose:twoAngles,
        readback:'A '+f+' · B '+secondSource.toFixed(1)+' · '+detail+edge,
        marks:[['Marker',v[3]],['Check',round((v[3]+132)/2)],['Later',132]]};
    }
  });
})();
