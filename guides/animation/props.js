// Contacts, overlap and single-frame drawing devices. The ball and ribbon
// use the measured joints and are sampled on the same integer output clock.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,floor,add,sub,times,along,clamp,interval,ease,rot,rad,tau}=g.rig;
  const {sin,cos,abs,round,exp,PI,floor:fl,max,sqrt,hypot}=Math;
  const tossHeight='Toss height/32 80 4/ u/The demonstration keeps flight time fixed when height changes.';
  const flight='Time in air/16 32 2/ frames/Longer flights imply a smaller acceleration for the same height.';
  const palm=(x,y)=>({target:[x-7,y+3],wrist:90});
  function toss({response=1,shape=0,amount=0,height=56,duration=22}){
    const depart=14,touch=depart+duration,apex=depart+duration/2;
    return {n:touch+24,focus:touch+3,name:'Palm height',track:'Ball',
      marks:[[depart,'Release'],[apex,'Top'],[touch,'Catch'],[touch+4,'Follow'],[touch+16,'Rest']],
      sample(f){
        const air=interval(f,depart,touch),rise=4*height*air*(1-air);
        const sink=ease(f,1,7)-ease(f,7,depart);
        const drop=response===0?0:response===1?(ease(f,touch,touch+5)-ease(f,touch+5,touch+16)):
          (ease(f,touch,touch+5)-ease(f,touch+5,touch+13))-.36*(ease(f,touch+8,touch+13)-ease(f,touch+13,touch+20));
        const compress=amount*(ease(f,touch-1,touch+2)-ease(f,touch+2,touch+6));
        const stretch=amount*.48*(ease(f,touch-6,touch-2)-ease(f,touch-2,touch+1));
        const h=1-compress+stretch;
        const w=[1,1/h,1/sqrt(h)][shape];
        const py=166+18*sink+21*drop;
        const actor=rig({x:202,y:216+6*sink+6*drop,tilt:6,neck:-12*rise/height,
          head:{angle:8-32*rise/height,eyeX:1,eyeY:clamp(.65-rise/45,-1,1)},
          arms:[{upper:-21,lower:1},palm(268,py)]});
        const ball={x:268,y:py-14*h-rise,r:14,ratio:w,thickness:h,spin:air*PI};
        const phase=f<depart?'Load':f===depart?'Release':f<apex?'Up':f===apex?'Top':
          f<touch?'Down':f===touch?'Catch':drop<0?'Rebound':drop>0?'Yield':'Rest';
        return {actor,ball,value:floor-py,focus:[ball.x,ball.y],phase,py,
          ratio:w*h,note:'Contact at frame '+touch};
      }};
  }
  g.lesson({
    group:'Catching a prop',selector:'After contact',question:'How can the same ball look harder or softer to catch?',
    controls:[tossHeight,flight],defaults:[60,22],view:0,citations:'impulse gravity weight',
    heading:'The receiving hand changes the stop',
    evidence:'OpenStax compares catching a ball with fixed hands and with hands that give way. A longer stop changes the average net force needed for the same momentum change. Here the ball follows a parabola in flight and is attached to the palm after contact. The shot illustrates the timing cue. It does not compute contact forces.',
    experiment:'Pin the rigid catch. Jump to Catch in each view. Step forward until Follow and compare the ball with the sleeve. The toss and first contact should match exactly.',
    rows:[
      ['rigid-catch','Rigid catch','The ball stops at a fixed hand. An immediate change of speed makes the catch read as a hard interruption.','With no impact response a moving ball can look glued to the hand.','On Catch, keep watching the palm and ball for five more frames.','Catch the prop on a nearly immobile palm. Preserve the flight and hand contact.','Step through the impact and check there is no penetration or unintended rebound.'],
      ['yielding-catch','Yielding catch','The hand travels down with the ball after contact. The extra travel gives the stop visible duration.','Too much downward travel can look like a second throw preparation.','Watch the palm-height graph dip just after Catch.','Let the palm follow the descending prop for a few frames after contact. Preserve its flight.','Check continuous hand contact and a smooth recovery to the holding pose.'],
      ['catch-rebound','Catch and rebound','A small return past the hold height lets the catch reverberate through the arm before settling.','A large second rise can look like another toss.','Find the smaller upward peak after the dip.','Overshoot the resting palm height slightly during recovery. Keep the prop attached.','Check a smaller second excursion and a quiet final hold.']
    ],
    clip([response,height,duration]){return toss({response,height,duration})}
  });
  g.lesson({
    group:'Shape through contact',selector:'Width correction',question:'Why does squash and stretch make my character seem to shrink?',
    controls:['Compression/12 48 3/%/The ball elongates during descent and compresses on the catch.',flight],
    defaults:[39,18],view:0,citations:'squash principles',
    heading:'Preserving a drawing’s area and a solid’s volume differ',
    evidence:'Animation Mentor recommends keeping an eye on apparent volume. For vertical scale h, a flat drawing preserves area with width 1/h. A round 3D prop that expands equally in width and depth needs each horizontal factor to be 1/√h. The graph reports projected area in this simple side view. The solid model assumes the unseen depth.',
    experiment:'Choose 39% compression and jump to Squeeze. Compare projected area. Keep the same vertical deformation as you switch correction. Inspect the contact at the bottom of the ball.',
    rows:[
      ['uncorrected-squash','Uncorrected squeeze','Reducing height alone leaves the width fixed. Less of the frame is occupied at the squeeze.','A soft material can appear to lose mass if the change is too large.','Read the projected area at Squeeze and Rest.','Apply a vertical-only compression on contact as a reference. Preserve the lower boundary.','Compare apparent size on impact with the round pose.'],
      ['area-squash','Preserve drawing area','Expanding width by the reciprocal of height keeps the drawn ellipse at a constant area.','Copying that same expansion into the depth axis of a solid would increase its volume.','Watch the area remain level as the outline changes.','Compensate drawing height with reciprocal width. Keep the contact anchored.','Check that width scale times height scale stays at one.'],
      ['volume-squash','Preserve solid volume','Sharing the expansion equally between width and depth preserves the volume of a rounded solid. The visible area changes a little.','This assumes equal lateral expansion. A rigid shell or a constrained object needs another rule.','Compare the width at Squeeze with the flat area correction.','Scale both lateral axes by the inverse square root of the height factor. Keep the supporting surface fixed.','Verify the product of all three scale factors is one and review projected size.']
    ],
    choices:['No correction','Drawing area','Solid volume'],
    clip([shape,amount,duration]){
      const plan=toss({shape,amount:amount/100,duration}),touch=14+duration,original=plan.sample;
      return {...plan,camera:[1.65,246,158,248,200],focus:touch+2,name:'Visible area',unit:'%',range:[45,132],
        marks:[[touch-2,'Stretch'],[touch,'Catch'],[touch+2,'Squeeze'],[touch+11,'Rest']],
        sample(f){const s=original(f);
          return {...s,value:s.ratio*100,note:'Width ×'+s.ball.ratio.toFixed(2)+'  /  height ×'+s.ball.thickness.toFixed(2),
            phase:s.ball.thickness>1?'Stretch':s.ball.thickness<1?'Squash':'Round'};}};
    }
  });
  g.lesson({
    group:'Speed drawings',selector:'Passing mark',question:'How can I connect two positions when the prop moves too far in a frame?',
    controls:['Horizontal travel/138 218 4/ u','Flight duration/4 10/ frames/One drawing is changed near the middle of the pass.'],
    defaults:[194,6],view:0,citations:'smear speedMarks',
    heading:'Draw the interval on the picture',
    evidence:'Étienne Côté describes using smears between strongly opposed poses. A smear fills the gap with a stretched shape. Multiples draw several positions in one picture. Speed lines can imply the same direction without duplicating the object. This drill changes only the accent drawing. An onion skin is an inspection overlay and would not normally be delivered.',
    experiment:'Pause on Accent and compare its neighboring frames. Play at normal speed to see whether the passing mark connects the action or distracts from it. Leave Inspection on Artwork.',
    rows:[
      ['dry-brush-trail','Dry-brush speed lines','Trailing strokes point toward the fast object while leaving its solid outline intact.','Lines that point away from the actual route suggest another direction.','Find the tapered marks behind the moving ball.','Add short dry-brush strokes following the fast prop. Keep the solid drawing and contact times.','Check the stroke direction against the preceding position at playback speed.'],
      ['smear-frame','Smear frame','A stretched drawing briefly bridges the gap between two distant positions.','Holding the stretched shape can make it look like permanent deformation.','Pause on Accent and trace the stretched edge back to the last position.','Connect a fast pair of poses with a directional smear. Preserve duration and clean extremes.','Check the isolated accent drawing and replay at full speed.'],
      ['multiple-image','Multiple images','Several clear copies on the same picture show intermediate locations along one quick pass.','If the copies remain too long they can read as separate props.','Count the complete copies on the single accent frame.','Place extra drawings along the fast path within one output frame. Keep the main position fixed.','Verify that the duplicates vanish on the following frame and read as one motion.']
    ],
    clip([mode,length,n]){
      const depart=14-fl(n/2),peak=14,end=depart+n;
      const at=t=>[211+length*t,166-34*4*t*(1-t)];
      return {n:34,focus:peak,name:'Ball across',track:'Ball',
        marks:[[depart,'Release'],[peak-1,'Before'],[peak,'Accent'],[peak+1,'After'],[end,'Exit']],
        under(k,s,f,view){
          if(f!==peak)return;
          const {c}=k,[dx,dy]=s.delta;
          if(mode===0){
            c.save();c.translate(...s.focus);c.rotate(Math.atan2(dy,dx));
            const L=hypot(dx,dy);
            for(const [j,h] of [-8,-4,1,5,8].entries()){
              const a=-L*(.8+.4*(j%3)),b=-8-j%2*4;
              k.line([[a,h],[b,h-1],[b,h+1.6],[a,h]],null,0,view===4?'#142d39':j%2?'#a83726':'#ffe38b');
            }
            c.restore();
          }
          if(mode===2){
            for(const step of [1.32,.66]){
              const q=sub(s.focus,times(s.delta,step));
              g.paintBall(k,{x:q[0],y:q[1],r:9,spin:step},view===4?'#142d39':null);
            }
          }
        },
        sample(f){
          const u=interval(f,depart,end),q=at(u),last=at(interval(f-1,depart,end));
          const delta=sub(q,last),arm=ease(f,depart,n+depart)-ease(f,end,end+10);
          const actor=rig({x:149,tilt:7+arm*7,head:{angle:4-12*sin(PI*u),eyeX:1},
            arms:[{upper:-25,lower:-9},{target:[204+arm*27,179-23*arm],wrist:90+28*arm}]});
          const ball={x:q[0],y:q[1],r:10,spin:PI*u};
          if(mode===1&&f===peak){ball.length=hypot(...delta);ball.angle=Math.atan2(delta[1],delta[0])/rad}
          return {actor,ball,focus:q,value:q[0]-211,delta,note:'Accent on frame 14',
            phase:f<depart?'Held':f===peak?'Speed drawing':f<end?'Passing':'End position'};
        }};
    }
  });
  g.lesson({
    group:'Overlapping action',selector:'Scarf timing',question:'Why does the costume look welded to the torso?',
    controls:['Shoulder lean/10 28 2/°','Move duration/8 24 2/ frames'],defaults:[22,16],citations:'pendulum delay overlap',
    heading:'Keep the torso, vary the chain',
    evidence:'Drag describes the delay behind a moving base. Follow-through describes motion that remains after the base slows or stops. Animation Mentor demonstrates offsetting each link in turn. This ribbon uses delayed rotations and a decaying wave designed by hand. It is not a cloth simulation.',
    experiment:'Compare the silk tip against the shoulders on Stop. Step another six frames. Switch on Motion path to see whether the tip travels past its resting direction.',
    rows:[
      ['locked-ribbon','Locked accessory','Keeping the ribbon rigid relative to the body makes all its folds react together.','The result can suit a rigid ornament, but it makes a flexible scarf look stiff.','The last segment stops on the shoulder stop.','Attach the accessory rigidly to its base as a comparison. Keep the underlying pose change.','Check that no independent rotation continues after the parent stops.'],
      ['successive-drag','Successive drag','The first segment turns with the body. The next segments wait their turns, creating a traveling bend.','A fixed delay on every joint can look mechanical in a long chain.','Compare the bend near the neck with the direction at the free tip.','Offset the rotations successively from the anchor toward the free end. Preserve the torso.','Verify increasing delay down the chain and the final rest direction.'],
      ['ribbon-follow-through','Scarf follow-through','The tip catches up, swings past its resting direction and returns in smaller arcs after the shoulders stop.','Large swings can pull attention from the performance or cut through the face.','Follow the tip for a few frames after Stop.','Continue the tip beyond its rest angle, then settle it with shrinking swings. Keep the base motion unchanged.','Check diminishing peaks after the torso stops and inspect cloth clearance.']
    ],
    clip([mode,a,n]){
      const turn=f=>-a*.45+a*ease(f,6,6+n);
      const stop=6+n;
      return {n:stop+41,focus:stop+3,name:'Tip angle',unit:'°',track:'Tip',
        marks:[[6,'Start'],[stop,'Stop'],[stop+6,'Catch up'],[stop+19,'Settle']],
        sample(f){
          const q=turn(f);
          const ribbon=[17,22,12].map((base,j)=>{
            const lag=mode?3*j:0,x=max(0,f-lag-stop);
            return base-turn(f-lag)-(mode===2?sin(x*.46)*exp(-x*.095)*(j+1)*a*.65:0);
          });
          const actor=rig({x:246,y:216,tilt:q,neck:q,head:{angle:q*.7},ribbon,arms:[{upper:-12,lower:2},{upper:24,lower:48}]});
          const focus=ribbon.reduce((p,d)=>add(p,rot([-17,0],-d)),add(actor.upper,[-9,-5]));
          return {actor,focus,value:ribbon[2],phase:f<6?'Ready':f<stop?'Leaning':'Body stopped',note:'Shoulder lean '+q.toFixed(1)+'°'};
        }};
    }
  });
  g.lesson({
    group:'Pendulum spacing',selector:'Swing',question:'How should a hanging prop slow down and come to rest?',
    controls:['Cord length/30 82 2/ cm/One centimeter equals one stage unit in this model.','Release angle/6 16/°/Small swings keep the pendulum approximation close.'],
    defaults:[62,14],citations:'period damping pendulum',
    heading:'Fast through center, slow near the turns',
    evidence:'For a small swing, an ideal pendulum has period 2π√(L/g). The demo uses g = 9.81 m/s². Cosine motion and the underdamped model are released from rest. The straight-segment timing is an artistic comparison. The damping coefficient illustrates a feel, not a material measurement.',
    experiment:'Set the length to 62 cm. Compare the spacing at center with the spacing near the turns. Lengthen the cord and check when the first reversal occurs. Compare peak sizes in the damped version.',
    rows:[
      ['pendulum-linear','Constant-speed swing','Equal angular steps produce a mechanical sweep that snaps from one direction to the other.','The sudden reversal gives no impression of gravity slowing the weight.','Notice the straight slopes running into each corner.','Animate the hanging prop at constant angular speed between endpoints. Keep cord length and period.','Verify equal angle gaps away from the turns and inspect each reversal.'],
      ['pendulum-period','Pendulum timing','A small free swing moves fastest at the bottom and takes more time near each extreme. Lengthening the cord slows the cycle.','The small-angle approximation loses accuracy at large release angles.','Compare the dense dots near each turn with those at the bottom.','Set a small hanging swing using a period derived from its length. Preserve the anchor point.','Check the measured period and the speed change through center.'],
      ['pendulum-decay','Damped swinging prop','Each swing gets smaller as energy dissipates. The prop approaches the hanging rest direction.','Excess damping can hide the reversal entirely. This exercise stays underdamped.','Compare the first three peaks in the angle graph.','Damp the hanging prop from a stationary release while retaining the cord length.','Check successively smaller angle peaks and a stable pivot.']
    ],
    clip([mode,length,angle]){
      const frequency=sqrt(981/length),decay=mode===2?1.32:0;
      const omega=sqrt(frequency*frequency-decay*decay);
      const period=tau/omega;
      return {n:121,focus:round(period*24*.44),name:'Swing angle',unit:'°',track:'Pendant',
        marks:[[0,'Release'],[12*period,'Reverse'],[24*period,'Cycle'],[48*period,'Two cycles']],
        camera:[1.52,248,172,252,205],
        sample(f){
          const t=f/24;
          const q=angle*(mode===0?1-4*abs(t/period-round(t/period)):exp(-decay*t)*(cos(omega*t)+decay/omega*sin(omega*t)));
          const actor=rig({x:192,tilt:6,head:{eyeX:.9,eyeY:.9,angle:14},arms:[{},{target:[263,157],wrist:75,grip:'closed'}]});
          const start=add(actor.hands[1][2],[6,6]),focus=add(start,along(q,length));
          return {actor,start,focus,value:q,phase:'Period '+period.toFixed(2)+' s',
            note:'Length '+length+' cm  /  '+round(period*24)+' frames per swing'};
        },
        over(k,s,f,mode){
          const [x,y]=s.focus;
          k.line([s.start,s.focus],'#4c3441',1.8);
          k.oval(x,y,7.4,8.5,mode===4?'#19233a':'#fed26a','#4c3441',1.6);
          if(mode!==4){k.oval(x,y,4.4,5,'#dc793c');k.oval(x-1,y-2,1.5,1.7,'#fff5ba')}
        }};
    }
  });
})();
