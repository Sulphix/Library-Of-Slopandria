// Side-view contact studies. The track is the path of a foot point unless a
// footprint or collision hull is drawn, in which case its width is explicit.
(() => {
  'use strict';
  const {lab,path,deg,dt,round,at,clamp}=window.guide.movement;
  const speed=['Run speed',2,5,4,.25,' m/s'];

  lab({
    group:'Uphill speed',selector:'Slope velocity',
    question:'Why does walking up a ramp change how fast I cross a room?',
    heading:'Which distance are you keeping constant?',refs:'component body surface',
    evidence:'Epic exposes a choice between maintaining horizontal ground velocity and preserving ground speed along the slope. Godot also documents constant floor speed. The third option here projects a horizontal command onto the tangent without restoring length. On a slope of angle θ that projection has length v cos θ. Gold marks the flat-ground speed. The foot point follows one continuous slope.',
    experiment:'Set Grade to zero and compare all three. At 45°, compare travel up the ramp with the horizontal distance gained in the same time.',
    fields:[['Grade',0,50,32,1,'°'],speed],
    rows:[
      ['horizontal-ground-speed','Preserve horizontal speed','Adding enough vertical travel to follow the ramp keeps the horizontal component unchanged. Measured along the surface, the runner speeds up.','Surface speed grows quickly on steep inclines. Reject slopes that are too steep to walk.','Compare the spacing of dots on the ramp with the flat approach.','Keep the horizontal component fixed while following walkable inclines. Preserve a maximum walkable slope.','At 45° compare horizontal and surface speed. The surface speed should be √2 times the horizontal component.'],
      ['surface-speed','Constant surface speed','Rotating the whole velocity onto the ramp keeps stride speed steady. The horizontal component shrinks on steeper ground.','A time budget based only on plan distance can underestimate travel on a hillside.','The mint speed line stays level while horizontal progress slows.','Rotate movement onto the walkable tangent and restore the original requested length. Preserve platform motion separately.','Check equal travel along flat ground and a ramp over the same time. Horizontal progress should scale with the cosine of the grade.'],
      ['slope-projection','Project onto the slope','Removing the component into the ramp leaves only motion along it. A steeper slope discards more of the original request.','An unscaled projection slows the runner even when constant surface pace was the intent.','The mint speed falls below the flat-ground target as soon as the grade changes.','Project the horizontal movement request onto the ground tangent without renormalizing it. Preserve the contact normal and slope limit.','On a 45° ramp check surface speed is about 71% of input speed and horizontal progress is half the flat value.']
    ]
  },(m,angle,s)=>{
    const a=angle*deg,cos=Math.cos(a),flat=.5*s,along=s*[1/cos,1,cos][m],dx=along*cos;
    const r=path({duration:2,focus:1.55,range:[0,8],
      bounds:[-.5,10.8,-.4,Math.max(3,1.5*s*Math.tan(a)+1.55)],
      terrain:[[-4,0],[flat,0],[13,(13-flat)*Math.tan(a)]]},(t,d,i,mark)=>{
      const u=Math.max(0,t-.5),ramp=i>=60;
      if(i===60)mark('Ramp',t);
      return {x:s*Math.min(.5,t)+dx*u,y:along*Math.sin(a)*u,vx:ramp?dx:s,out:ramp?along:s,raw:s,
        state:ramp?'Climbing '+angle+'°':'Flat ground'};
    });
    r.summary='Across '+round(1.5*dx)+' m · Along '+round(1.5*along)+' m';
    return r;
  });

  lab({
    group:'Walkable slopes',selector:'Steep surface',
    question:'What should happen when the hill gets too steep to walk up?',
    heading:'Blocked climbing and forced sliding are separate choices',refs:'rapier physx body',
    evidence:'Rapier separates the highest climbable grade and the lowest grade that makes a character slide. PhysX distinguishes blocking ascent from enforcing a slide. This drill starts partway up a slope. A two-threshold example permits climbing to the first limit, holds on an intermediate grade, then slides above the second. Its extra band is ten degrees.',
    experiment:'Set Climb limit to 30° and move Grade through 29°, 34° and 41°. Inspect the direction of motion under all policies.',
    fields:[['Grade',5,60,37,1,'°'],['Climb limit',10,55,30,1,'°']],
    rows:[
      ['walkable-limit','Walkable slope limit','A ground normal within the walkable angle permits an uphill request. A steeper contact blocks further ascent.','Blocking uphill input alone can let the player stand on an implausibly steep surface.','The courier stops climbing above the limit, but does not slide.','Classify a contact from its angle to local up. Stop uphill movement above the walkable limit while keeping downhill escape available.','Test grades just below, at and above the limit, with both uphill and downhill commands.'],
      ['forced-slide','Forced steep slide','Letting gravity act down an unwalkable surface returns the player toward a reachable area.','A tiny change in the collision normal can switch a climb into an involuntary slide. Uneven meshes need attention.','Cross the angle limit and follow the downward acceleration.','When a surface is too steep, block uphill movement and apply downhill acceleration along its tangent. Preserve ordinary floor behavior.','Cross the boundary by one degree in each direction. Verify the downhill component and test a seam between neighboring triangles.'],
      ['separate-slide-limit','Separate slide threshold','A second angle beyond the climbing limit creates a range where the character cannot climb but can stay still.','The intermediate range can leave a player stranded if there is no way to descend or turn away.','Raise Grade ten degrees above the climbing limit before watching for the slide.','Separate the maximum climb angle from the minimum sliding angle. Preserve an intentional rest band between them.','Test a grade below both limits, inside the band and above both. Check climb, rest and slide with identical input.']
    ]
  },(m,angle,limit)=>{
    const a=angle*deg,allowed=angle<=limit,slide=!allowed&&(m===1||m===2&&angle>limit+10);
    const k=2.2*Math.sin(a);
    return path({duration:2,focus:1.3,range:[-4.1,2.4],label:'On slope',
      terrain:[[-8,-8*Math.tan(a)],[8,8*Math.tan(a)]],bounds:[-5,5,-4,5],
      angleGauge:[angle,limit,m===2?limit+10:null]},(t,d,i,mark)=>{
      const u=Math.max(0,t-.25);
      if(i===30)mark('Push',t);
      const v=allowed?2:slide?-k*u:0,l=allowed?u*v:.5*v*u;
      return {x:l*Math.cos(a),y:l*Math.sin(a),vx:u?v*Math.cos(a):0,out:u?v:0,raw:u?2:0,
        state:!u?'Ready':allowed?'Climbing':slide?'Sliding':'Blocked'};
    });
  });

  lab({
    group:'Climbing steps',selector:'Step test',
    inactive:v=>v[0]===2?{3:'The continuous proxy uses no individual step limit.'}:{},
    question:'Why can my character climb a curb but get stuck on stairs?',
    heading:'A usable step needs space on top',refs:'stairs rapier physx surface',
    evidence:'PhysX describes a height limit for box controllers. Rapier adds a minimum clear depth on top and requires support before an automatic step. Catlike Coding shows a separate ramp collider for stairs. Here four treads share one rise and depth. The continuous proxy ignores individual risers while the two discrete tests require ground contact.',
    experiment:'Set rise to 0.3 m and the limit to 0.4 m. Lower tread depth below 0.55 m. Compare the blocked foot, the stepped trace and the smooth proxy.',
    fields:[['Riser',.1,.65,.3,.05,' m'],['Tread',.3,1.2,.65,.05,' m'],['Step limit',.15,.65,.4,.05,' m']],
    rows:[
      ['step-offset','Automatic step height','The controller lifts over a short vertical face when another floor is within its allowed rise. A taller face remains a wall.','Height alone can let a foot perch on a razor-thin edge. This example leaves headroom unrestricted.','Raise Riser just above the limit. The courier stops at the first face.','Allow grounded movement over small risers after checking rise and overhead clearance. Preserve the blocking height for walls.','Compare risers at and just above the limit. Attempt the same step while airborne and with a low ceiling.'],
      ['step-depth','Minimum step depth','Testing clear space beyond the riser rejects surfaces that are tall enough to notice but too narrow to support a step.','A large required depth can block visually ordinary stairs. Use the actual controller footprint.','Increase Tread past 0.55 m. Check when all four steps become traversable.','Require a minimum clear horizontal landing depth as well as an allowed rise. Keep elevated ledges blocked.','Cross short and long treads at the same height. Test insufficient depth, exact fit, a step too high and loss of ground before contact.'],
      ['stair-ramp','Ramp collision proxy','A continuous invisible slope beneath visible treads replaces repeated vertical bumps with one climb.','The feet may float over or clip the art. A separate slope test still needs to reject inaccessible grades.','Compare the dashed diagonal support line with the angular stair edges.','Provide a smooth walkable collision proxy for the stair while preserving visible treads and landing heights.','Inspect slow movement up and down the stair. Check endpoint alignment, foot clearance and the absence of per-riser vertical jumps.']
    ]
  },(m,h,w,limit)=>{
    const start=1.5,end=start+4*w,ok=m===2||h<=limit+1e-8&&(m===0||w>=.55);
    const terrain=[[-1,0]];
    for(let i=0;i<4;i++)terrain.push([start+i*w,i*h],[start+i*w,(i+1)*h]);
    terrain.push([11,4*h]);
    return path({duration:2.4,focus:1.23,terrain,bounds:[-.5,9,-.35,4.2],label:'Elevation',unit:'m',
      proxy:m===2?[[start,0],[end,4*h]]:null,treadTest:m===1?[start,h,w,.55]:null,range:[0,3]},(t,d,i,mark)=>{
      const x=Math.min(t*3.5,ok?Infinity:start),z=clamp((x-start)/w,0,4);
      const y=ok&&x>=start?h*(m===2?z:Math.min(4,Math.floor(z+1e-9)+1)):0;
      if(x>=start)mark('First face',t);
      if(x>=end)mark('Top',t);
      return {x,y,vx:!ok&&x>=start?0:3.5,out:y,state:x<start?'Approach':!ok?h>limit?'Too high':'Too narrow':m===2?'Proxy ramp':'Step accepted'};
    });
  });

  lab({
    group:'Ground adhesion',selector:'Follow ground',
    inactive:v=>v[0]!==1?{2:'Only bounded snapping uses a length limit.'}:{},
    question:'How do I keep a runner from floating over little drops?',
    heading:'Snap only to valid support',refs:'body rapier surface',
    evidence:'Godot can keep a character attached using a downward snap vector and avoids automatic snapping on upward travel. Rapier checks whether movement began grounded and the predicted destination has a floor within range. This step-down experiment compares free fall, a bounded downward search and an illustrative unsafe search that always takes the next lower floor.',
    experiment:'Set the drop just above the snap range, then just below it. Compare the gap under the feet and the time without support.',
    fields:[['Drop',.1,1.5,.65,.05,' m'],['Snap reach',0,1.2,.75,.05,' m'],speed],
    rows:[
      ['ballistic-step','Free step off a ledge','Leaving the last support with horizontal momentum starts a ballistic fall. This preserves separation from the ground over genuine gaps.','Even a shallow descent produces a brief airborne state, which can disable grounded actions or interrupt a stride.','Pause at the ledge. Follow the short arc and its horizontal travel.','Let the character fall naturally after losing support. Preserve horizontal velocity and detect the lower floor during the same physics update.','Measure the time from ledge to lower floor and test that vertical motion starts from the intended speed.'],
      ['floor-snap','Bounded floor snap','A short downward probe connects a previously grounded foot to a nearby lower surface. Tiny drops can stay part of a stride.','An overlong probe can pull the player across intended gaps. A real jump must be allowed to break contact.','At the edge, compare the cyan probe with the vertical drop.','Snap a previously grounded controller to valid lower support within a limited distance. Exclude rising jumps and steep walls.','Test just inside and outside the snap limit, while launching upward and while falling past an unrelated lower floor.'],
      ['unbounded-snap','Unrestricted ground following','Projecting onto the next lower floor guarantees continuous contact in a height-field model. This illustrates what an unlimited search sacrifices.','The player can teleport down a cliff instead of falling. It is a poor default for platform traversal.','Increase Drop well beyond the probe limit and watch the instant change of height.','Audit ground projection by exposing the selected support and distance. Keep an unrestricted preview for diagnosis and add a finite gameplay limit.','Test a curb and a large drop. Confirm the unrestricted preview exposes the teleport and the bounded controller rejects it.']
    ]
  },(m,drop,snap,s)=>{
    const edge=s*.65,attached=m===2||m===1&&drop<=snap+1e-8;
    const r=path({duration:1.8,focus:.75,terrain:[[-1,drop],[edge,drop],[edge,0],[12,0]],
      label:'Clearance',unit:'m',range:[0,1.6],bounds:[-.6,9.5,-.4,3.8]},(t,d,i,mark)=>{
      const u=Math.max(0,t-.65),x=t*s,air=i>=78&&!attached;
      const y=i<78?drop:air?Math.max(0,drop-9*u*u):0;
      if(i===78)mark('Edge',t);
      if(i>=78&&y===0)mark('Support',t);
      return {x,y,out:air?y:0,vx:s,vy:air&&y?-18*u:0,probe:m===1&&Math.abs(t-.65)<.12?[edge+.05,drop,snap]:null,
        state:i<78?'Supported':!y?attached?'Snapped':'Grounded':'Airborne'};
    });
    r.summary='Airborne '+round(r.points.filter(p=>p.out>0).length*dt)+' s';
    return r;
  });

  lab({
    group:'Ledge support',selector:'Foot test',
    question:'How much of a foot can hang over an edge before the player falls?',
    heading:'Change the support test, keep the same feet',refs:'component surface',
    evidence:'Epic’s perch radius threshold controls whether a contact near a capsule edge can support it. This flat ledge uses a simpler rectangular footprint. One test requires the whole foot on top, one checks its midpoint and one permits any remaining overlap. The drawn ruler uses the full foot width. No time-based grace period is applied.',
    experiment:'Change Foot width. Pause at loss of support, compare the tracked center with the edge and measure how far the body has traveled.',
    fields:[['Foot width',.25,1.4,.85,.05,' m'],['Approach',1.5,3.5,2,.25,' m/s']],
    rows:[
      ['whole-foot','Whole-foot support','Requiring both ends of a footprint to stay on top removes support as soon as the leading end crosses the ledge.','A visible foot can still overlap the floor when its grounded flag switches off. Here only the support state is tested.','The first contact point leaves the ledge while the center is still on top.','Classify sturdy support only when the full footprint is covered. Preserve independent collision resolution for partial overlap.','Approach a straight edge slowly. The state should change one half-width before the center crosses.'],
      ['center-probe','Center ground probe','A single test under the middle keeps the place where support ends independent of footprint width.','The probe can miss thin beams and gaps bridged by a wider body. A separate collision shape may still touch.','Change foot width. The crosshair loses support exactly at the ledge.','Use a center support probe for the grounded decision. Preserve body collision and make the probe visible in diagnostics.','Repeat at several widths and on a narrow beam. Check the center transition and any discrepancy with physical contacts.'],
      ['perch-overlap','Edge perching','As long as any of the footprint overlaps the top, the character can keep support with its center beyond the ledge.','A tiny sliver of support can look implausible. Consider a minimum overlap or an inset probe.','The last point of the foot leaves before the tracked flag changes.','Permit an explicit overlap margin for ledge support. Preserve body width and distinguish this spatial rule from a timed grace window.','Check full, partial and zero overlap. Vary approach speed and confirm that the transition occurs at the same position.']
    ]
  },(m,w,s)=>{
    const edge=3,threshold=edge+(m-1)*w/2;
    const r=path({duration:2.8,focus:threshold/s+.01,bounds:[-.5,7.8,-1.15,2.2],label:'Overlap',unit:'%',range:[0,100],
      terrain:[[-1,0],[edge,0],[edge,-2],[11,-2]]},(t,d,i,mark)=>{
      const x=Math.min(edge+1.4,s*t),on=x<threshold;
      if(!on)mark('Support lost',t);
      return {x,y:0,out:100*clamp((edge+w/2-x)/w),raw:on?100:0,vx:0,foot:w,held:on,state:on?'Supported':'Unsupported'};
    });
    r.summary='Probe test · no gravity';
    return r;
  });
})();
