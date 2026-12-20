// Follow a group of live particles as their source and surroundings change.
(() => {
  const {chapter}=window.guide.fx;
  const travel=['Carriage travel/40 160 2/ px/Distance to either side of center.','Lifetime/0.6 2 0.1/ s'];
  chapter({
    key:'space',group:'Reference frames',question:'How can smoke stay inside a moving vehicle without following every turn of its nozzle?',start:'custom-space',
    selector:'Coordinates',controls:travel,defaults:[112,1.4],focus:1.55,
    marks:[['Fast',.4],['Turn',1.5],['Cross',3]],links:'main',
    heading:'Two separate motions reveal the reference frame',
    evidence:'The carriage moves along a track while a nozzle slides across the carriage. Unity documents world, local and custom simulation space. This example isolates translation. Each particle rises the same vertical distance over its life. The dashed curve follows the center of the plume and omits the decorative jitter.',
    experiment:'Pause while the carriage turns. Trace the center from the newest spark to the oldest. Switch coordinates with the same travel and lifetime. Watch which horizontal motion survives.',
    rows:[
      ['world-space','World-space particles','After birth a spark keeps its horizontal position in the scene. The moving nozzle leaves a record of where it was.','A cloud meant to stay inside a moving carriage will fall behind. Origin shifts and teleports need handling.','Compare old gold sparks with the current nozzle position.','Store released sparks in world coordinates. Keep the vertical rise. Move the nozzle and its parent separately and check that old particles do not follow either.'],
      ['local-space','Local-space particles','Every spark is carried with the nozzle. Even after a change of direction, the center of the plume stays directly overhead.','An exhaust trail attached this way can snap sideways with its source.','Read the half-life offset while the carriage reverses. It stays at zero.','Simulate the attached aura relative to its emitter. Preserve age and vertical travel. Verify that shifting the nozzle shifts all live particles by the same amount.'],
      ['custom-space','Custom simulation space','Store each position relative to the carriage. Old sparks ride along with it while the nozzle draws a trail inside that moving frame.','Choosing the wrong parent can add a second transform or leave the effect following a missing reference.','The trail bends with the sliding nozzle but stays over the carriage.','Simulate the interior smoke in the vehicle frame. Preserve movement of the nozzle inside it. Test a stationary nozzle on a moving vehicle, then slide the nozzle independently.']
    ]
  });
  chapter({
    key:'inheritance',group:'Velocity inheritance',question:'How do I keep sparks moving forward after a fast emitter turns around?',start:'initial-inheritance',
    selector:'Transfer',controls:[...travel,'Share inherited/10 100 5/%'],defaults:[104,1.2,75],focus:2.5,
    marks:[['Launch',.4],['Turn',1.5],['Return',2.5]],links:'inherit main',
    heading:'An attached position and a borrowed velocity behave differently',
    evidence:'Unity distinguishes a snapshot of velocity at birth from one updated with the moving source. These sparks live in world space. The current mode integrates a share of the nozzle velocity through the entire particle age. The decaying mode is an extra illustration that fades the initial contribution exponentially. This straight track has no rotation.',
    experiment:'Set Share inherited to 100%. Pause after the nozzle reverses. The current mode follows the nozzle horizontally. The initial mode retains the old heading. Compare the offset halfway up the plume.',
    rows:[
      ['initial-inheritance','Inherit initial velocity','Each spark borrows the nozzle speed and direction once. A spark already in flight can continue past a reversal.','A long life or a teleport can turn a large sampled velocity into an unwanted streak.','Find the old gold sparks that still travel toward the previous direction.','At birth add a fraction of the emitter velocity to the initial world velocity. Preserve the vertical rise. Reverse the emitter and confirm existing particles keep their prior momentum.'],
      ['current-inheritance','Inherit current velocity','Updating the borrowed component every frame pulls old particles along when the nozzle changes direction.','Repeatedly adding the whole velocity can cause runaway acceleration. The example integrates the borrowed velocity once per time step.','At full share the horizontal offset halfway up stays near zero.','Apply a share of the current emitter velocity to motion on each update. Preserve independent drift. Compare half and full share through a reversal and check frame-rate independence.'],
      ['decaying-inheritance','Fading inherited motion','The nozzle hands off its initial motion, then that extra speed fades. Early particles follow the launch while older ones drift less far.','A short decay can make a fast burst look disconnected. The vertical component has its own separate rule here.','Compare the old end of the dashed curve with initial inheritance at the same share.','Apply exponential decay to the inherited velocity only. Keep the upward motion unchanged. Compare horizontal travel immediately after release and one lifetime later.']
    ]
  });
  chapter({
    key:'resistance',group:'Forces and speed limits',question:'Why does a spark keep its launch shape with a cap but curl downward under drag?',start:'linear-drag',
    selector:'Motion',controls:['Launch speed/132 270 6/ px per s','Modifier strength/40 150 5/%/Full strength means 1 per second of drag, an 80 px per second cap or 120 px per second squared of wind.'],defaults:[216,90],
    links:'gravity drag velocity',focus:1.15,
    heading:'A maximum, a loss and an acceleration have different signatures',
    evidence:'NASA describes ideal projectile motion under uniform gravity. Here the downward acceleration is 124 stage pixels per second squared. The linear drag case solves a force proportional to velocity. The cap clamps launch speed once, distinct from Unity’s ongoing damped limit. The wind example applies constant horizontal acceleration. These are separate teaching models.',
    experiment:'Pin Free flight. Pick a modifier and track the marked point one second down the middle ray. Compare horizontal travel and the height reached at exactly the same launch speed.',
    rows:[
      ['ballistic-sparks','Ballistic particle arc','A constant pull downward slows the rise and then accelerates the fall. The horizontal speed stays unchanged.','Air resistance, collisions and moving emitters need additional terms.','Watch the sparks fan out along the three dashed arcs.','Give the particles an initial velocity and uniform gravity. Preserve launch angles. Check equal horizontal steps at equal times and a turning point on the vertical path.'],
      ['linear-drag','Linear particle drag','A force opposite velocity slows the quickest sparks most at first. The fan folds down earlier and travels less far.','This linear model does not describe every kind of resistance. Fixed per-frame damping can change with frame rate.','Raise strength and compare the distance to the one-second marker.','Use time-based linear drag with gravity. Keep initial velocity and heading. Compare one-second positions across two simulation rates and check for reduced travel.'],
      ['launch-speed-cap','Launch speed cap','Clamping only the speed at birth preserves the direction while putting a ceiling on the initial reach.','Once gravity accelerates the spark, its total speed can exceed this initial cap.','Change launch speed above the cap. The paths stay fixed until the cap changes.','Cap initial velocity magnitude while preserving the launch direction. Leave later forces alone. Test an input below the cap and two above it.'],
      ['wind-acceleration','Wind acceleration','A steady sideways acceleration bends the route progressively. An older particle has had more time to pick up lateral speed.','An endless push can move long-lived particles too far. A target wind speed with drag produces another shape.','Pin the free arc and inspect the growing lateral gap along the dashed path.','Apply a constant sideways acceleration. Preserve gravity and launch velocity. Check that the added displacement after two seconds is four times that after one second.']
    ]
  });
  chapter({
    key:'fields',group:'Flow around a point',question:'How can motes circle the target while spiraling in?',start:'spiral-flow',selector:'Velocity field',
    controls:['Field speed/24 122 2/ px per s','Tracers/36 180 6'],defaults:[78,126],
    links:'velocity material',focus:1.5,heading:'Read each arrow as a local velocity',
    evidence:'An orbital component turns around a center. A radial component moves along the line through it. Here the particle follows the vector at its current position with a midpoint integration step. The spiral combines a full tangential component with 53% inward speed. The field weakens within six pixels of the center to keep the direction finite.',
    experiment:'Compare the arrows directly to the right of the gem. A pure orbit points downward there. The inward spiral tilts toward the gem. Follow a tracer through the turn.',
    rows:[
      ['radial-inflow','Radial attraction','Point the flow straight in. Every tracer shortens its distance to the center without taking a lap.','A constant direction into a mathematical point can overshoot at large time steps.','Watch the growing concentration near the gem.','Set an inward radial velocity around the target. Preserve spawn radius. Ease the field near zero and check that sampled distances decrease without crossing the center.'],
      ['radial-outflow','Radial repulsion','Outward velocity expands a compact source in every direction. Neighboring paths diverge as they travel.','The growing ring spreads the same particle count over more space and can look sparse.','Start at the gem and trace any outgoing ray to the edge of the cloud.','Emit near the center and advect outward along radial directions. Preserve lifetime. Check increasing distance, especially for particles starting almost at the center.'],
      ['tangential-flow','Orbital particle flow','A velocity perpendicular to the radius continually turns the particle without pulling it inward. At equal linear speed, inner tracers turn faster.','A crude time step can push an orbit outward over repeated turns.','Find the opening around the gem that the tracers leave unfilled.','Move particles in a tangential field at constant linear speed. Preserve the starting radii. Measure radial drift at the normal and doubled update rates.'],
      ['spiral-flow','Spiral particle flow','Combining an inward and a sideways component shrinks each orbit as it turns.','Too much inward speed consumes the orbit before a turn becomes visible.','Follow the arrows into the center. Their tilt distinguishes this from a circular orbit.','Combine tangential flow with a smaller radial pull. Keep lifetime fixed. Verify that a tracked mote changes angle while its distance shrinks.']
    ]
  });
  chapter({
    key:'turbulence',group:'Turbulent motion',question:'How do I make smoke swirl without collapsing into pinpoints?',start:'curl-flow',
    selector:'Field construction',controls:['Field scale/56 248 8/ px','Strength/30 150 5/ px per s'],defaults:[168,100],
    links:'curl noise',focus:1.6,
    heading:'Nearby particles can share a direction without collapsing together',
    evidence:'Bridson and colleagues construct velocity from the curl of a potential. In two dimensions the perpendicular gradient of a smooth scalar field gives zero continuous divergence. The example uses a periodic sine potential to make the eddies readable. The layered version combines three frequencies with decreasing strength. Sampling, integration, births and deaths can still change visible density.',
    experiment:'Pause at a moderate field scale. Compare changes in neighboring arrows, then unpause and watch the cloud between them. Lower Field scale to fit more cells into the same window.',
    rows:[
      ['cell-noise','Random vector cells','A single direction fills each square. A particle that crosses the boundary can immediately turn toward a completely different heading.','Hard boundaries can trap particles against a cell edge or create a visible grid.','Look for adjacent arrows sharing a heading and a sudden change at the next cell.','Assign a stable random vector to each field cell. Preserve the particle count. Verify constant direction inside a cell and observe the change at its boundary.'],
      ['smooth-noise','Interpolated vector noise','Smooth interpolation blends neighboring cell values. Nearby tracers share broad changes in direction.','Independently generated horizontal and vertical speeds can form sinks and compress the cloud.','Watch for broad gaps opening as particles drift into common paths.','Interpolate neighboring velocity samples smoothly. Keep launch positions constant. Inspect cell boundaries for jumps and check for excessive local clustering after advection.'],
      ['curl-flow','Curl-noise principle','Turn the slope of a smooth height pattern sideways. The resulting arrows follow its contours and form circulating cells with no continuous source or sink.','A finite simulation step can still change density. The repeating mathematical pattern here is intentionally easy to see.','Find a turning cell and follow the arrows all the way around it.','Derive velocity from a smooth stream function using its perpendicular gradient. Keep the field scale and sample count. Inspect divergence and density at two integration steps.'],
      ['octave-flow','Layered curl fields','Superimpose smaller, weaker turns on broad circulation. Multiple sizes of motion appear within the same cloud.','Very small eddies can be missed by the simulation step or look like shimmer. Extra evaluations add work.','Compare the small kinks inside the broad cells with the single curl field.','Layer successively finer curl fields with falling amplitudes. Preserve the large circulation. Inspect small turns in slow motion and measure update time.']
    ]
  });
  chapter({
    key:'collision',group:'Contact responses',question:'Why do some sparks bounce while others stick to the ground?',start:'particle-bounce',
    selector:'On first contact',controls:['Horizontal speed/80 220 5/ px per s','Sparks/8 56 2'],defaults:[180,34],
    focus:1.75,marks:[['Flight',.75],['Contact',1.45],['After',2.25]],links:'collision gravity',
    heading:'First solve the contact, then choose the response',
    evidence:'The ballistic paths share gravity and a flat floor. The stage solves the first crossing of that plane and applies one response there. Bounce returns 57% of downward speed and settles at the second contact. Slide removes vertical velocity and decays horizontal speed. Unity exposes bounce, damping and lifetime loss as separate controls.',
    experiment:'Pause after contact at 2.25 seconds. Compare the height and horizontal position of survivors. Switch to removal and check how many remain.',
    rows:[
      ['particle-bounce','Particle bounce','Reversing part of the downward velocity sends the spark upward on a smaller arc. Its sideways travel continues.','A high return ratio can cause repeated hopping. Here the second landing is forced to rest.','Watch the dashed path rise above the surface a second time.','Reflect the incoming normal component with partial energy loss. Preserve tangential motion. Inspect the first upward speed and test the final resting condition.'],
      ['particle-slide','Particle slide','Cancel vertical travel and gradually reduce sideways speed. The particle spreads along the surface after contact.','A long glide can move dust far from its impact. Abrupt stops can look glued in place.','Find the horizontal tail of the dashed path after the first contact.','Cancel normal motion at contact and damp the remaining tangent over time. Preserve the incoming arc. Check final travel at two frame rates.'],
      ['particle-stick','Particle adhesion','Stopping both velocity components leaves a visible record of where each spark landed.','A world coordinate will leave marks behind on a moving object. The surface here stays fixed.','Look for a short line of points directly under the incoming arcs.','Freeze motion at the first contact. Preserve remaining lifetime. Move the hit surface in a separate test and decide whether the mark should follow it.'],
      ['kill-on-contact','Remove on contact','Ending a particle at contact prevents the spark from drawing beneath the ground or piling up on it.','An immediate disappearance can make the collision hard to see. A separate dust puff can supply the missing cue.','Compare contacts with retained sparks as the last particles reach the floor.','Remove the particle on its first surface crossing. Preserve its path until then. Check for no survivors below the floor and exactly one contact per spark.']
    ]
  });
  chapter({
    key:'trigger',group:'Crossing a zone',question:'How can sparks react only when they enter a zone?',start:'enter-trigger',
    selector:'Change color',controls:['Zone width/84 336 6/ px','Speed/64 280 6/ px per s'],defaults:[240,172],
    links:'triggers',focus:1.4,heading:'Separate a condition from a change of condition',
    evidence:'Inside and outside remain true across a span of frames. Enter and exit are transitions at a boundary. This straight-line example checks the center of the spark. A crossing starts a 0.16-second gold response so it can be seen. The width of that response in pixels therefore depends on speed.',
    experiment:'Hold the zone width constant and double speed. Compare the width of the gold strip in Enter and Inside. The strip from a timed reaction grows with speed.',
    rows:[
      ['inside-trigger','Inside a particle trigger','Testing membership every frame keeps the spark gold throughout its passage through the zone.','Spawning a new burst on every matching frame can greatly increase the count.','Watch the whole interior stay gold between the two vertical edges.','Tint sparks while their centers are inside the region. Preserve their motion. Test a slow crossing and verify both color boundaries stay fixed.'],
      ['outside-trigger','Outside a particle trigger','Checking the complement of the zone gives the incoming and departing particles the same treatment.','Particles born outside already satisfy this condition without crossing a boundary.','Find gold sparks on both sides of the zone at the same time.','Apply the effect whenever the center is outside the volume. Preserve velocities. Test particles born on each side and one born inside.'],
      ['enter-trigger','Particle enter event','An outside-to-inside transition starts one timed reaction. It can finish long before the particle leaves the zone.','A large time step can skip a narrow zone. Test the crossing along the traveled segment when necessary.','Look immediately to the right of the first edge. The gold strip has a short fixed duration.','Trigger one brief change on entry. Keep zone size and velocity independent. Test slow and fast passages and count one trigger per entry.'],
      ['exit-trigger','Particle exit event','An inside-to-outside transition starts a response after the particle clears the zone.','A particle removed inside the volume may never produce an exit. A separate end-of-life cue may be needed.','Follow the strip just beyond the second edge.','Start one short response when a live particle exits. Keep the motion uninterrupted. Test a normal exit and a particle that ends while still inside.']
    ]
  });
  chapter({
    key:'events',group:'Chained emitters',question:'How can a flying ember throw off a second burst right when it lands?',start:'collision-child',
    selector:'Release children',controls:['Children per parent/4 32 2','Spread speed/40 218 2/ px per s'],defaults:[16,152],
    focus:[.65,1.65,2.25],marks:[['Launch',.65],['Landing',1.65],['Expiry',2.25]],links:'children collision',
    heading:'The parent particle is the event source',
    evidence:'Sub-emitters can be triggered by a parent’s birth, collision or death. The scene uses a single child burst for each selected event. Five gold parents start 0.15 seconds apart, live for 1.75 seconds and bounce once. Each teal child lasts 0.58 seconds. The ruler marks the child releases, including those still to come.',
    experiment:'Step to launch, landing and expiry in each mode. Locate the first teal spark relative to the parent. Reduce the child count and check when the first burst appears again.',
    rows:[
      ['birth-child','Sub-emitter at birth','Launch the child burst at the same place and time as each parent. A small secondary spray marks the beginning of the motion.','A high parent rate multiplies the number of child releases. Short bursts can overlap into a continuous plume.','Jump to Launch. The teal sparks remain near the origin while the gold parents move on.','Emit one child burst on parent creation. Preserve each parent’s route. Count the bursts and verify each starts at its parent’s initial position.'],
      ['collision-child','Sub-emitter on collision','Use the contact point as a fresh source. Secondary sparks stay tied to where the moving parent actually landed.','Repeated contacts can produce unwanted bursts. Gate the first hit if a bounce should stay quiet.','Jump to Landing. Follow the teal fans rising from the floor.','Trigger a child spray on first contact. Preserve parent bounce. Test that a miss emits nothing and that the second landing does not repeat the burst.'],
      ['death-child','Sub-emitter on death','The child inherits the final location. The parent can vanish as a second effect takes its place.','An offscreen cleanup or forced removal may follow a different event path. Check those cases in the target engine.','Jump to Expiry and step through the change from gold to teal.','Release a final child burst at the parent’s last position. Preserve lifespan. Verify one release on natural expiration and define the behavior on early removal.']
    ]
  });
})();
