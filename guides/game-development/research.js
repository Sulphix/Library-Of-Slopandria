// Read by both the offline guide and the master skill. Source links live on each lesson.
window.lessonNotes = {
  "collision": {
    note: "Unity describes sweep-based continuous collision detection as a search for the first time of impact along a trajectory. This straight track uses an equivalent one-dimensional test. At 8 m/s and 3 Hz, the box moves about 2.67 m between samples, enough to skip the thin gate entirely.",
    experiment: "Keep Box speed at 8 and Physics ticks at 3. Pause one second in. Compare Path test zero with one. Check the marks on either side of the gate.",
    verify: "Replay a crossing that starts and ends clear of a thin wall. The sweep should stop at the first contact. Check a parallel near miss and record the cost per tick."
  },
  "collision-fixed-physics-timestep": {
    note: "Fiedler separates a fixed simulation step from a variable display interval. This throw adds gravity to velocity before moving. At half a second the exact height is 1.75 m with the default launch. At 8 Hz the four updates reach only 1.4375 m.",
    experiment: "Scrub to 0.50 seconds. Compare 8 Hz with 40 Hz and read the difference from the continuous height. Leave gravity and launch unchanged.",
    verify: "Record simulation positions at the same tick numbers under two rendering rates. Then halve the simulation step and compare the error against the analytic path."
  },
  "collision-physics-substeps": {
    note: "Box2D uses substeps to improve the accuracy of constraints. Here each division also performs a fresh overlap check. With the default speed and frequency, four checks per tick leave about 0.67 m between samples. These evenly spaced checks still differ from testing the whole swept path.",
    experiment: "Pause after the box reaches the gate. Compare one and four Checks per tick at the same speed. Look at which position first overlaps the gate.",
    verify: "For speed v, tick rate f and n substeps, verify v/(f × n) distance between samples. Test fast crossings and measure the extra collision work."
  },
  "collision-coefficient-of-restitution": {
    note: "Box2D treats restitution as a contact property that controls bounce. The predicted height here follows from a separate idealization. A vertical rebound at half the incoming speed carries one quarter the kinetic energy and rises to one quarter the original height.",
    experiment: "Drop from 3 m with Restitution set to 0.50. Verify a predicted first peak of 0.75 m. Increase it to 1.00 and check the return to 3 m.",
    verify: "For a vertical drop onto a fixed floor without drag, check that first rebound height equals drop height times restitution squared. Verify zero and unity as well."
  },
  "collision-sliding-friction": {
    note: "Box2D distinguishes friction at contacts from damping during free motion. On this level track the friction model removes 2.5 m/s of speed each second at the default settings. A launch at 3.5 m/s stops after 1.4 seconds and travels 2.45 m.",
    experiment: "Check the default stop distance, then double Sliding coefficient while leaving gravity fixed. The predicted stopping distance should halve.",
    verify: "On a level surface check stopping distance against speed squared divided by twice the frictional acceleration. Verify that zero friction preserves speed."
  },
  "collision-linear-damping": {
    note: "Box2D documents velocity decay and the numerical approximation used for damping. This lesson evaluates the continuous exponential directly. With a decay rate of one per second, each second of damping leaves about 37% of the previous speed.",
    experiment: "Use Decay rate 1 and Coast before damping 0. At one second compare the displayed speed with 3.5 divided by the mathematical constant e, about 1.29 m/s.",
    verify: "With unit decay rate and no contact, speed after one second should be about 36.8% of its initial value. Compare two tick rates and record approximation error."
  },
  "collision-force-and-impulse": {
    note: "Box2D distinguishes a single impulse from a force applied through time. For a 2 kg body at rest, an impulse of 5 N·s adds 2.5 m/s. Spreading it across a second makes the average speed during that second only 1.25 m/s.",
    experiment: "At one second compare Push duration zero with one. Check equal final speeds and the 1.25 m gap between positions.",
    verify: "Check velocity gain against impulse divided by mass. With no drag, equal total impulses produce the same final speed. Compare travel during the push."
  },
  "collision-spring-damping-ratio": {
    note: "OpenStax distinguishes underdamped, critically damped and overdamped oscillation. The demonstration uses their continuous solutions, starting at rest away from equilibrium. Critical damping gives the fastest approach without crossing the center for those initial conditions.",
    experiment: "Hold frequency and displacement fixed. Compare ratios of 0.2, 1 and 2. Watch for a crossing, then compare how close the last two are to rest after one second.",
    verify: "Release from rest at the same displacement. Compare first crossing and settling time below, at and above critical damping."
  },
  "collision-torque-and-lever-arm": {
    note: "For a fixed axis, OpenStax relates net torque to moment of inertia times angular acceleration. With the force always tangential, 2 N applied at 1.4 m gives 2.8 N·m. Dividing by 2 kg·m² gives 1.4 radians per second squared.",
    experiment: "Halve Lever arm from 1.4 to 0.7 m. The torque and angular acceleration should both halve. Move the force to the pivot to test zero torque.",
    verify: "Double the perpendicular arm while keeping force and inertia fixed. Angular acceleration should double. Check zero torque for a force through the pivot."
  },
  "collision-semi-implicit-euler-integration": {
    note: "Fiedler compares explicit and semi-implicit Euler updates on oscillators. This variation tracks pendulum energy relative to its starting value. The exact frictionless swing would stay at 100%. A numerical method can add energy even with no motor or external push.",
    experiment: "Pause near the end. At 10 Hz compare Update order zero with one. Increase Physics ticks and check the energy at the same elapsed time.",
    verify: "Log energy and phase against a fine-step reference over several oscillations. Reduce the timestep and quantify how the drift changes for each update order."
  },
  "collision-trigger-volumes-and-sensors": {
    note: "Godot separates areas used for overlap detection from solid physics bodies. This example calculates the first and last overlaps of a moving box directly. The box has width, so it remains inside the sensor longer than a point traveling at the same speed.",
    experiment: "Use Response one and follow the enter and exit counters. Widen the zone and check that entry comes earlier and exit later. Contrast with a solid stop.",
    verify: "Test one pass through a sensor, a stationary overlap and a clear miss. Count enter and exit events and verify that the sensor does not alter velocity."
  },
  "collision-collision-categories-and-masks": {
    note: "For ordinary Box2D shapes without a group override, both category and mask tests must pass. The two switches here expose those tests as yes or no decisions. Other rules such as disabled contacts are outside this model.",
    experiment: "Run all four switch combinations. Check that the gate blocks the crate only when both sides agree, regardless of which permission you turned on first.",
    verify: "Test all four combinations of the two permissions. When using symmetric masks without overrides, only mutual permission should block the pass."
  },
  "collision-physics-interpolation": {
    note: "Godot describes interpolation using the two most recent physics states. With four ticks a second, their spacing is 250 ms. Blending between them trades one tick of presentation delay for smoother movement without calculating another physics step.",
    experiment: "Pause between two ticks and compare Interpolate zero with one. The two stored positions should stay put while the visible box moves between them.",
    verify: "Compare stored physics poses with the visible pose between ticks. Verify the one-tick delay, unchanged collision timing and immediate reset on teleport."
  }
};
