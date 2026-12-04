---
title: Starter replacement
system: engine-electrical
summary: Confirm the starter is at fault, then disconnect the battery, unbolt the old starter, fit a matching one on a clean mounting face and reconnect its cables.
applies_to:
  generic: true
  requires: conventional
difficulty: 3
time_minutes: 120
specs: [torque.starter-mount]
tools:
  - Digital multimeter
  - Sockets, wrenches, long extensions and a universal joint
  - Torque wrench
  - Floor jack, jack stands and wheel chocks
  - Wire brush or abrasive pad (for the mounting face and cable ends)
  - Penetrating oil
  - Flashlight
  - Masking tape and a marker (to label the wires)
parts:
  - name: Starter, new or remanufactured
    notes: Match the mounting holes, nose, terminal layout and, on start-stop vehicles, the heavy-duty rating to the old unit.
  - name: Shims, spacers or heat shield
    notes: Reuse any that were fitted to the old starter, in the same places.
warnings:
  - Disconnect the negative battery cable before you start. The starter's main terminal is wired straight to the battery positive, usually with no fuse, and a wrench touching it and the engine will arc and burn.
  - Never work under a vehicle supported only by a jack. Use jack stands on firm, level ground.
  - Let the engine and exhaust cool first; the starter often sits next to the exhaust pipe or manifold.
  - A starter is heavy for its size. Support it while you remove the last bolt, and never let it hang by its wiring.
steps:
  - title: Confirm the diagnosis
    photo_query: car starter motor
    text: Run the Battery and charging system test, including the voltage-drop test on the cables. Make sure the shifter is fully in Park or Neutral (or the clutch is fully down) and check the starter fuse and relay. A starter that clicks with good battery voltage, spins without turning the engine, or grinds is the usual suspect.
    callout:
      type: tip
      text: With a helper holding the key or button in Start, measure the voltage at the starter's small control terminal. Battery voltage there and at the main terminal, with no cranking, points to the starter or its ground. No voltage at the control terminal points to the relay, the neutral safety or clutch switch, or the wiring.
  - title: Disconnect the battery
    photo_query: car battery negative terminal
    text: Switch everything off and disconnect the negative (−) battery cable. Move it aside so it can't touch the post.
  - title: Get to the starter
    photo_query: starter motor location engine
    text: The starter bolts to the engine or transmission where the two meet. Raise and support the vehicle if you need to reach it from below, and remove any splash shield, heat shield, brace or air duct in the way.
    callout:
      type: note
      text: On a few V engines the starter sits in the valley under the intake manifold, and on some vehicles an exhaust pipe or axle has to come out. Check the service information first.
  - title: Disconnect the wiring
    photo_query: starter solenoid terminal
    text: Label each wire. Remove the nut holding the battery cable on the main terminal and unplug or unbolt the small control wire on the solenoid. Look for corroded cable ends, broken strands and damaged insulation.
  - title: Remove the starter
    photo_query: starter removal
    text: Support the starter and remove the mounting bolts, noting each bolt's length and position, and any ground strap, bracket, shim or spacer behind it. Work the starter out of its opening.
  - title: Inspect the ring gear
    photo_query: flywheel ring gear teeth
    text: Look at the teeth of the flywheel or flexplate through the starter opening, turning the engine by hand at the crankshaft bolt to see the whole ring. Chipped or missing teeth will grind and damage a new starter, so the flywheel or flexplate has to be fixed first.
  - title: Compare old and new
    photo_query: new starter motor
    text: Check the new starter against the old one for the mounting holes, the nose and pinion, the case length and the position of the terminals. Don't fit a unit that differs.
  - title: Clean the mounting face
    photo_query: wire brush metal
    text: Most starters are grounded through their mounting. Clean rust, paint and grime off the mating faces of the engine or transmission and the starter, and clean any ground strap ends.
  - title: Install the starter
    photo_query: starter installation
    text: Fit any shims or spacers where they came from, hold the starter in place and start every bolt by hand. Tighten the bolts to the specified torque.
    torque: torque.starter-mount
  - title: Reconnect the wiring
    photo_query: starter wiring
    text: Fit the control wire and the battery cable, tighten the cable nut firmly without straining the stud, and refit the terminal boot. Route the wires away from the exhaust and moving parts. Refit the shields and lower the vehicle.
  - title: Reconnect and test
    photo_query: car ignition start button
    text: Reconnect the negative battery cable and start the engine several times. It should crank firmly and the starter should disengage cleanly once the engine runs, with no grinding or whine.
    callout:
      type: caution
      text: Starters are built for short bursts, well under 30 seconds at a time. If the engine doesn't start, stop and let the starter cool before trying again.
tips:
  - title: Read the starter's current draw with an amp clamp
    text: >-
      Before you condemn the old starter, or to check the new one, put a Hall-effect DC amp clamp
      around the starter's battery cable (an AC-only clamp can't read DC). Stop the engine from
      starting as the service information describes, then crank for a few seconds and note the
      current and how fast the engine turns. Compare the current with the vehicle's specification.
      As a rough guide, a good starter draws about 130 to 150 A on a four-cylinder engine and up to
      about 200 to 225 A on a large V8.
    why: >-
      A spinning motor also acts as a generator. It makes a counter-voltage that opposes the
      battery, so the faster it turns, the less current it draws, and a stalled motor draws the most.
      So slow cranking with high current means something is holding the motor back, a bind in the
      engine or in the starter itself. Slow cranking with low current means something is limiting
      the current, such as a corroded cable or ground, worn brushes or the solenoid's contacts. Each
      volt lost in the circuit slows cranking, and the longer cranking heats the starter.
    caution: >-
      Keep the clamp and its lead clear of the fan and drive belts, and crank in short bursts.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Starter Removal & Installation
    url: https://densoautoparts.com/starter-removal-installation
    publisher: DENSO Auto Parts
    type: parts-maker
    accessed: 2026-12-04
    notes: Negative cable off first and on last, labeling the wires, supporting the starter, inspecting the ring gear through the mounting port, comparing the replacement, torque to spec, checking operation.
  - title: "Avoiding Common Installer Mistakes: Starters"
    url: https://www.autoserviceworld.com/features/avoiding-common-installer-mistakes-starters
    publisher: CARS Magazine (Auto Service World)
    type: article
    accessed: 2026-12-04
    notes: Voltage drop on cables and grounds, cleaning the mounting surfaces, shims and ring gear clearance. Voltage lost in cables lowers cranking speed, and the longer cranking heats the starter.
  - title: Starter (engine)
    url: https://en.wikipedia.org/wiki/Starter_(engine)
    publisher: Wikipedia
    type: wiki
    locator: Electric; Gear reduction
    accessed: 2026-12-04
    notes: How the solenoid engages the pinion with the ring gear, gear-reduction starters, short duty cycle, starter-generators in hybrids.
  - title: Starter Diagnosis
    url: https://www.aa1car.com/library/1999/cm119948.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Typical draw of 130–150 A on a four-cylinder, about 175 A on a V6 and 200–225 A on a large V8, checked against the vehicle's specs; worn brushes and poor cable or ground connections.
  - title: Brushed DC electric motor
    url: https://en.wikipedia.org/wiki/Brushed_DC_electric_motor
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Counter-EMF opposes the applied voltage, so current falls as speed rises and is largest at start-up.
  - title: Current clamp
    url: https://en.wikipedia.org/wiki/Current_clamp
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Hall-effect clamps read DC; current-transformer clamps read only AC.
tags: [starter, no crank, click no start, solenoid, grinding, flywheel, flexplate]
---

The starter is a high-torque electric motor that turns the engine over. Its solenoid pushes a small
pinion gear into the ring gear on the flywheel or flexplate and switches the heavy battery current to
the motor. Common signs of a failing starter are a single click with a charged battery, slow or
uneven cranking, a whirring sound without the engine turning, or grinding.

Hybrids don't use a conventional 12 V starter; their motor-generators start the engine. Some
start-stop vehicles use a heavy-duty starter or a belt-driven starter-generator, so match the part
to the vehicle.

## If something goes wrong

- **Grinding or a high whine:** the pinion-to-ring-gear clearance is wrong (missing or extra shims)
  or the ring gear is damaged.
- **Still just a click:** do a voltage-drop test on the positive cable and the engine ground strap
  while cranking. More than about 0.5 V across either one is a bad connection.
- **Cranks slowly:** check the battery's charge and the engine-to-body ground strap, which often
  corrodes where nobody looks.
