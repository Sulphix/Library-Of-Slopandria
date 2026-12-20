// Original extension. Keep the 17 chapters taken from the post in source order.
;(()=>{
 const physics='Physics & collisions'
 const box='https://box2d.org/documentation/md_simulation.html'
 const refs={
   sweep:['Unity · Sweep-based continuous collision detection','https://docs.unity3d.com/Manual/sweep-based-ccd.html'],
   step:['Glenn Fiedler · Fix Your Timestep!','https://gafferongames.com/post/fix_your_timestep/'],
   contacts:['Box2D · Simulation, contact and material rules',box],
   forces:['Box2D · Forces and impulses',box],
   attitude:['OpenStax · Newton’s second law for rotation','https://openstax.org/books/university-physics-volume-1/pages/10-7-newtons-second-law-for-rotation'],
   springs:['OpenStax · Oscillations and damping','https://openstax.org/books/university-physics-volume-1/pages/15-summary'],
   integration:['Glenn Fiedler · Integration Basics','https://gafferongames.com/post/integration_basics/'],
   smooth:['Godot · Physics interpolation','https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_introduction.html'],
   triggers:['Godot · Detection areas and physical bodies','https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html']
 }
 const example={
   area:physics,id:'collision',term:'Collision tunneling and sweeps',question:'Why does a fast object go through a wall?',
   why:'An object can be entirely on one side at one physics tick and on the other at the next. A swept test checks the path between the two positions and finds the first contact.',
   limit:'This straight-line sweep expands a stationary wall by the moving box’s half-width. A rotating blade or a moving obstacle needs a different motion test. Continuous checks also cost time.',
   vague:'Fix collisions.',
   prompt:'Stop fast boxes tunneling through thin walls. Preserve speed, wall thickness and tick rate. Compare endpoint tests with a swept first contact, including a glancing pass and a clear miss.',
   source:refs.sweep
 }
 const rows=[
  ['Fixed physics timestep',
   'Equal steps make a simulated throw repeatable at different display rates. In this example velocity changes first, so a large step places the ball below the continuous gravity arc.',
   'A smaller step costs more simulation work. Fixed ticks alone do not ensure identical arithmetic, input timing or determinism across machines.',
   'Decouple the physics clock from drawing. Replay one launch at two display rates, preserve the launch velocity and compare each tick against the gravity arc.','step'],
  ['Physics substeps',
   'Dividing each tick into several smaller updates gives a fast box more opportunities to overlap a thin wall. The markers show where the discrete checks actually occur.',
   'An obstacle can still lie between two samples. This is a simplified repeated overlap test. Real engines may substep constraints without detecting new contacts every substep.',
   'Compare repeated overlap checks inside each fixed tick. Hold speed, wall size and tick rate constant. Log the first registered contact and compare against a swept test.','contacts'],
  ['Coefficient of restitution',
   'Restitution sets the ratio of separating to approaching speed along the contact normal. For a vertical bounce without air resistance, half the speed gives one quarter the rebound height.',
   'The floor here cannot move. Real solvers can suppress small bounces and combine the two materials using engine-specific rules.',
   'Set normal restitution for a drop onto a fixed floor. Preserve release height and gravity and verify the first rebound height against the squared coefficient.','contacts'],
  ['Sliding friction',
   'A sliding block on a level surface slows by the kinetic friction coefficient times gravity. The same coefficient gives a longer stopping distance when the starting speed is higher.',
   'This example ends the slide at zero speed. Static friction, rolling and slope forces require their own checks. The right edge is the end of the measuring track.',
   'Tune sliding friction on a level test lane. With starting speed held fixed, measure stopping distance and ensure friction never accelerates the resting body backward.','contacts'],
  ['Linear damping',
   'When deceleration follows speed, a fast body sheds speed quickly and a slower one coasts. The continuous model here multiplies velocity by an exponential decay over time.',
   'This decay also acts without ground contact. Engines may approximate it at discrete steps, so large damping settings can depend on tick rate.',
   'Model velocity-proportional damping independently of contact friction. Compare speed after equal elapsed time at two tick rates and preserve the launch speed.','contacts'],
  ['Force and impulse',
   'A single impulse changes velocity immediately. Spreading the same momentum change over time builds speed gradually, so the object covers less ground during the push.',
   'The equal final speeds assume no drag or other forces. Reapplying a one-shot impulse every frame would change the total momentum.',
   'Match the momentum of a sustained push to one impulse. Keep mass and drag fixed. Compare distance and final speed at the instant the push ends.','forces'],
  ['Spring damping ratio',
   'A spring pulls toward rest. Damping removes motion. With zero initial velocity a ratio of one approaches the target without the repeated overshoot of a lightly damped spring.',
   'This is a linear spring with no load changes or travel stops. Large discrete steps can make a real spring behave differently.',
   'Adjust a spring’s damping ratio independently of its natural frequency. Hold initial displacement fixed and check overshoot, settling and rest position.','springs'],
  ['Torque and lever arm',
   'An off-center force can spin an object. For the same perpendicular force, a longer lever arm produces more torque. Greater rotational inertia reduces angular acceleration.',
   'The axis is fixed here and the force stays perpendicular to the arm. A free object could translate as well as rotate.',
   'Drive a pivot with a constant tangential force. Preserve rotational inertia and compare angular acceleration at two lever lengths. Verify zero torque at the pivot.','attitude'],
  ['Semi-implicit Euler integration',
   'Updating velocity before position changes the energy behavior of a numerical oscillator. Compare it with explicit Euler, which advances position from the old velocity and adds energy to this undamped swing.',
   'Semi-implicit Euler can still drift in phase or become unstable at large steps. This is a gravity pendulum with an ideal pivot and fixed length.',
   'Compare both Euler update orders on the same pendulum. Keep gravity and launch angle fixed. Log energy drift for several periods, then reduce the step.','integration'],
  ['Trigger volumes and sensors',
   'A sensor reports that an object entered or left a region while letting it continue. A solid collider can stop the same object at the boundary.',
   'Here the moving box travels along one axis and the readout uses exact intervals. Engine callbacks can arrive on ticks, and thin triggers may miss a fast crossing.',
   'Separate pickup overlap from wall response. Keep the path unchanged and verify one enter and one exit for a pass, plus no exit while stopped.','triggers'],
  ['Collision categories and masks',
   'A category says what a body is. A filter mask lists which categories it accepts. This example requires permission from both sides before blocking a crossing.',
   'The symmetric rule here follows Box2D category and mask checks without group overrides. Other engines and detection queries can use different rules.',
   'Define an explicit collision matrix for player, crate and gate. Test each side’s permission independently and verify that an excluded contact leaves velocity unchanged.','contacts'],
  ['Physics interpolation',
   'Drawing between the previous and current physics snapshots smooths a low-rate simulation. The blended box follows the same samples with one tick of presentation delay.',
   'Interpolation cannot predict a sudden change. Reset the stored poses on teleports or the image can streak across the level. It does not improve the collision solver.',
   'Interpolate visual poses without changing the fixed collision simulation. Compare high and low tick rates, measure presentation delay and reset both poses on teleport.','smooth']
 ]
 chapters.push({area:physics,extension:true,terms:rows.map(r=>r[0]),example,entries:[],drawings:[]})
 register(18,refs,rows)
 for(const [pos,preset] of physicsPairs.entries()){
   const spec=labs.get('18-'+pos)
   compare(18,[pos],['physics-'+pos+'-a','physics-'+pos+'-b'],preset.labels,spec.cue)
 }
})()
