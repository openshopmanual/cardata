---
title: Alternator replacement
system: engine-electrical
summary: Confirm the alternator is at fault, charge the battery, then swap in a matching alternator, refit the drive belt and check that the system charges.
applies_to:
  generic: true
  requires: conventional
difficulty: 3
time_minutes: 120
specs: [torque.alternator-mount]
tools:
  - Digital multimeter
  - Battery charger
  - Sockets, wrenches and extensions
  - Serpentine belt tool or a long breaker bar (for the belt tensioner)
  - Torque wrench
  - Floor jack, jack stands and wheel chocks (if the alternator comes out from below)
  - Phone camera, or the belt routing label under the hood
parts:
  - name: Alternator, new or remanufactured
    notes: Match the amp rating, the pulley (solid or one-way clutch) and the connector layout to the old unit.
  - name: Drive belt
    notes: Replace it now if it is cracked, glazed or frayed; it has to come off anyway.
warnings:
  - Disconnect the negative battery cable before you start. The alternator's main output terminal is wired to the battery positive at all times, and a wrench touching it and the engine will arc and burn.
  - A belt tensioner is strongly spring-loaded. Keep your fingers out from between the belt and the pulleys, and release the tensioner slowly.
  - Never disconnect the battery with the engine running to "test the alternator." The voltage spike can damage the alternator's regulator and other electronic modules.
steps:
  - title: Confirm the diagnosis
    photo_query: car battery warning light
    text: Run the Battery and charging system test first. Check the belt, the alternator's main fuse or fusible link, and the battery cables and grounds. A worn battery or a bad connection is often blamed on the alternator.
  - title: Charge the battery
    photo_query: car battery charger
    text: Charge the battery fully with a charger before fitting the new alternator, or replace it if it fails a test. An alternator is built to keep a charged battery topped up, not to recharge a flat one, and the strain can shorten the new unit's life.
  - title: Disconnect the battery
    photo_query: car battery negative terminal
    text: Switch everything off and disconnect the negative (−) battery cable. Move it aside so it can't touch the post.
  - title: Note the belt routing
    photo_query: serpentine belt routing diagram
    text: Photograph the drive belt's path around every pulley, or find the routing label under the hood. Getting it wrong can turn a pulley backwards or make the belt jump off.
  - title: Remove the belt from the alternator
    photo_query: serpentine belt tensioner
    text: On an automatic tensioner, turn it against its spring with a belt tool or breaker bar, slip the belt off the alternator pulley and release the tensioner slowly. On an older mount with a pivot and adjuster bolt, loosen both and swing the alternator in to slacken the belt.
  - title: Disconnect the wiring
    photo_query: alternator wiring connector
    text: Pull back the protective boot, remove the nut on the main output (B+) terminal and lift off the cable. Release the lock on the regulator connector and unplug it. Look for frayed wires, green corrosion or a melted connector, and repair them now.
  - title: Remove the alternator
    photo_query: alternator removal
    text: Remove the mounting bolts while supporting the alternator, then work it out of its bracket. On some vehicles an air duct, a splash shield or another bracket has to come off first. Keep track of which bolt goes where.
  - title: Compare old and new
    photo_query: new alternator
    text: Hold the new alternator next to the old one. Check the mounting holes and their offsets, the pulley size and type, the connector and the terminal position. Don't fit a unit that differs.
  - title: Install the new alternator
    photo_query: alternator installation
    text: Fit the alternator into its bracket and start every bolt by hand, then tighten them to the specified torque. On a pivot-and-adjuster mount, set the belt tension first and then tighten.
    torque: torque.alternator-mount
    callout:
      type: caution
      text: Don't pry on or hit the alternator's housing to set belt tension. Pry on the bracket or use the adjuster.
  - title: Reconnect the wiring
    photo_query: alternator b+ terminal
    text: Fit the main output cable and tighten its nut firmly without straining the stud, then refit the boot. Push the regulator connector on until its lock clicks.
  - title: Refit the belt
    photo_query: serpentine belt pulley
    text: Route the belt as photographed, release the tensioner slowly and check that the belt sits squarely in every grooved pulley (see Serpentine (drive) belt replacement).
  - title: Reconnect and test
    photo_query: multimeter car battery
    text: Reconnect the negative battery cable and start the engine. The battery warning light should go out. Measure across the battery posts; most systems charge at roughly 13.5–14.8 V, and the voltage should hold with the lights, blower and rear defroster on. Recheck the bolts and belt after a short run.
    callout:
      type: note
      text: Vehicles with smart charging vary the voltage on purpose, sometimes below 13 V. Check the manufacturer's figure before condemning the new unit.
tips:
  - title: Put a load on a new alternator before you condemn it
    text: >-
      If the new alternator doesn't seem to charge just after start-up, switch on the headlights and
      the blower and measure again before you send it back. If the battery was run down, charge it
      and try again.
    why: >-
      Some regulators have a soft start. The alternator doesn't
      begin charging until it sees a load on the system, so with everything off a good new unit can
      look dead. Some also check the battery's condition and won't start charging a
      dead one, to protect the alternator. Regulators without that protection run the alternator at full output into a low battery, which can burn out its stator
      windings within 10 to 15 minutes.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Alternator Removal & Installation
    url: https://densoautoparts.com/alternator-removal-installation
    publisher: DENSO Auto Parts
    type: parts-maker
    accessed: 2026-12-04
    notes: Negative cable off first, releasing the tensioner, comparing the replacement, inspecting the wiring, not prying on the housing, torque to spec and retesting the charging system.
  - title: Alternator 911
    url: https://www.autoserviceworld.com/carsmagazine/alternator-911/
    publisher: CARS Magazine (Auto Service World)
    type: article
    accessed: 2026-12-04
    notes: Don't use an alternator to recharge a discharged battery; voltage-drop test the cables; many failures happen at start-up; soft start on GM and Honda units (no charge until a load is applied); GM CS 130 low-voltage protection; Ford IAR units can burn out their stator in 10–15 minutes on a low battery.
  - title: Alternator (automotive)
    url: https://en.wikipedia.org/wiki/Alternator_(automotive)
    publisher: Wikipedia
    type: wiki
    locator: Operation; Field regulation; Hybrid vehicles
    accessed: 2026-12-04
    notes: Belt drive, voltage regulation moving into the engine computer, the exciter wire and warning lamp.
tags: [alternator, charging, battery light, dead battery, generator, serpentine belt]
---

The alternator is driven by the engine's accessory belt and keeps the battery charged and the
electrical system powered while the engine runs. A failing alternator shows as a battery warning
light, lights that dim at idle, a battery that keeps going flat, or a whine or grinding from the
front of the engine.

Hybrids and electric cars have no belt-driven alternator. A DC-DC converter charges their 12 V
battery from the high-voltage battery, so this procedure doesn't apply to them.

## If something goes wrong

- **Still no charge:** check the main fuse or fusible link in the output cable, the regulator
  connector, and on older designs the warning lamp circuit, which can stop the alternator charging.
- **Belt squeal or chirp:** the belt is off one groove, the tensioner is weak, or the new
  alternator has a different pulley.
- **The new unit fails quickly:** look for a high-resistance cable or ground (a voltage-drop test
  across each cable), or a battery that was flat or failing when the alternator went in.
