---
title: Ignition coil replacement
system: engine-electrical
summary: Find the coil behind a misfire with a swap test, replace it (coil-on-plug, coil rail or coil pack) and confirm the misfire is gone.
applies_to:
  generic: true
  requires: combustion
difficulty: 1
time_minutes: 30
specs: [torque.ignition-coil, torque.spark-plug]
tools:
  - OBD-II scan tool
  - Sockets, ratchet and a short extension
  - Small flat screwdriver or pick (for connector locks)
  - Compressed air or a shop vacuum
  - Inch-pound torque wrench
  - Dielectric grease
  - Masking tape and a marker (to label coils and plug wires)
parts:
  - name: Ignition coil or coil pack
    notes: Match the part to the engine. On coil-on-plug engines only the failed coil needs replacing.
  - name: Spark plug for that cylinder
    notes: Only if it is worn, fouled or due (see Spark plug replacement).
  - name: Coil boot
    notes: On coils whose boot is sold separately, if the old one is cracked, burnt or oil-soaked.
warnings:
  - Switch the ignition off before unplugging or handling a coil. A running ignition system produces tens of thousands of volts, enough for a painful shock.
  - Coils and plug wells get very hot. Let the engine cool before you start.
  - On a hybrid, switch the system fully off and keep the key or fob away from the car. The engine can start by itself whenever the system is on.
steps:
  - title: Read the codes
    photo_query: obd2 scan tool
    text: Read the trouble codes. P0301 to P0312 name the misfiring cylinder (P0301 is cylinder 1), P0300 is a random misfire, and codes from P0351 up point to a coil's circuit. Find which cylinder is which on your engine in the service information; on V engines the numbering differs between makers.
  - title: Confirm the coil with a swap test
    photo_query: ignition coils engine
    text: Swap the suspect coil with one from a neighboring cylinder, clear the codes and drive until the misfire returns. If it moves to the other cylinder, the coil is bad. If it stays put, look at that cylinder's spark plug, injector and compression instead.
  - title: Switch off and disconnect the battery
    photo_query: car battery negative terminal
    text: Switch the ignition off and remove the key. Coil makers recommend disconnecting the negative battery cable before working on the ignition.
  - title: Identify the coil layout
    photo_query: coil on plug ignition
    text: Most modern engines have one coil sitting on each spark plug (coil-on-plug), held by a small bolt. Some have a rail of coils over several plugs, or coils mounted nearby with short wires. Older and some truck engines have a coil pack that fires two plugs per coil (wasted spark) through plug wires, or one coil feeding a distributor.
  - title: Unplug the connector
    photo_query: ignition coil connector
    text: Press or slide the lock on the coil's electrical connector and pull the connector off by its body, not the wires. Old plastic gets brittle; if the lock won't release, ease it with a small screwdriver rather than forcing it.
  - title: Remove the coil
    photo_query: removing ignition coil
    text: Remove the hold-down bolt, then twist the coil gently to break the boot's seal and pull it straight up by its body. On a coil pack, label each plug wire and pull it off by its boot, then unbolt the pack.
  - title: Check the plug well
    photo_query: spark plug well oil
    text: Look into the plug well. Oil means a leaking valve cover gasket or tube seal (see Valve cover gasket replacement); water or corrosion means a leaking cowl or seal. Black lines or burn marks on the old boot show where the spark was escaping. Blow out any dirt, and check the spark plug.
    callout:
      type: note
      text: A coil fitted into an oil-filled well will fail again. Fix the leak and clean out the oil first.
  - title: Fit the new coil
    photo_query: new ignition coil
    text: Put a thin film of dielectric grease inside the opening of the boot, if the coil maker allows it. Push the coil straight down until the boot seats on the plug, often with a click. It should go in firmly but without force.
    callout:
      type: caution
      text: Don't pull the boot or spring off the new coil. A lost spring or a boot that isn't fully seated causes misfires.
  - title: Bolt it down and connect it
    photo_query: ignition coil bolt
    text: Tighten the hold-down bolt to the specified torque. Push the connector on until its lock engages, and make sure it is fully seated. On a coil pack, refit each plug wire to its own cylinder.
    torque: torque.ignition-coil
  - title: Clear codes and test
    photo_query: car engine idle
    text: Reconnect the battery, clear the trouble codes and start the engine. It should idle smoothly. Drive the vehicle and check that the misfire codes don't return and the check engine light stays off.
tips:
  - title: Watch the misfire counters, not just the codes
    text: >-
      On a scan tool that shows Mode $06 data, read the misfire counts for each cylinder. They should
      be zero or close to it. During the swap test, drive with the counts on screen and you'll see
      whether the misfire followed the coil without waiting for a code to set.
    why: >-
      The engine computer keeps a running count of misfires for each cylinder, but it sets a code
      only when the misfire rate passes about 2%, or gets high enough to raise emissions to 1.5 times
      the limit or risk damaging the catalytic converter. A light or occasional misfire can stay below
      that, so the counts show it before the check engine light does. The exact thresholds vary
      between manufacturers.
  - title: Pulling a plug wire or coil to check for spark
    avoid: true
    why: >-
      It looks like a quick yes-or-no test: if a spark jumps to the engine, the coil works. But the
      voltage needed to jump a gap rises roughly with gas pressure times gap width, so a spark in
      open air takes far less voltage than one inside a cylinder full of compressed mixture. A weak
      coil can pass in the air and still misfire under load. With the wire or coil left open, the
      coil's output keeps climbing as it looks for a path. Plugs fire at roughly 5,000 to 25,000 V,
      and up to 40,000 V at peak demand, so the spark can burn through the coil's internal
      insulation and leave a permanent leak, or give you a severe shock.
    text: >-
      Use a spark tester that connects between the coil and the plug and flashes when the coil
      fires. To pin a misfire on one coil, use the swap test in the steps and watch the misfire
      counters.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Quick tips for better ignition coil repairs
    url: https://www.delphiautoparts.com/usa/en-US/resource-center/quick-tips-better-ignition-coil-repairs
    publisher: Delphi (PHINIA)
    type: parts-maker
    accessed: 2026-12-04
    notes: Don't remove the boot, keep the boot fully seated, torque the mounting bolt to spec, seat the connector lock, don't hang the system by its wiring.
  - title: "Ignition Coils Replacement Instructions (Technical Information #022)"
    url: https://www.aftermarket.astemo.com/apac/en/resources/assets/docs/IGC_IGNITION_COILS_REPLACEMENT_INSTRUCTIONS.pdf
    publisher: Hitachi Astemo
    type: parts-maker
    accessed: 2026-12-04
    notes: Disconnect the battery, let the coil cool, release the connector without straining the wires, don't force the coil in, dielectric grease on the connector, check the plugs, test for misfires.
  - title: Ignition coil
    url: https://en.wikipedia.org/wiki/Ignition_coil
    publisher: Wikipedia
    type: wiki
    locator: Distributorless systems
    accessed: 2026-12-04
    notes: Coil-on-plug, coil packs and wasted spark, distributor systems, replacing a single coil.
  - title: How to Diagnose and Test an Ignition Coil
    url: https://www.aa1car.com/library/ignition_coils.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Never pull a plug wire or coil output wire to test for spark; an open circuit raises the voltage demand until it can burn through the coil's insulation, with a risk of severe shock; use a spark tester; firing voltage 5,000–25,000 V, up to 40,000 V at peak.
  - title: How To Diagnose & Repair Engine Misfires
    url: https://www.aa1car.com/library/misfire.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Mode $06 raw misfire counts per cylinder should be zero or close to it; a code usually isn't set until misfires pass about 2% for a cylinder.
  - title: Random Misfires
    url: https://www.aa1car.com/random-misfire/index.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Mode 06 misfire counts; codes set above about 2%, at 1.5 times the emissions limit, or at rates that can damage the converter; criteria vary by manufacturer.
  - title: Paschen's law
    url: https://en.wikipedia.org/wiki/Paschen%27s_law
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Breakdown voltage depends on pressure times gap length and is roughly proportional to it at higher pressures; more collisions in a denser gas need more voltage.
tags: [ignition coil, coil pack, coil on plug, misfire, p0300, p0301, check engine light, rough idle]
---

The ignition coil turns the battery's 12 V into the high voltage that fires a spark plug. Most
modern engines have one coil per cylinder, sitting directly on its plug, so one failed coil causes a
misfire on one cylinder. Signs are a rough or shaking idle, hesitation when accelerating, and a check
engine light that may flash while the misfire is bad.

A flashing check engine light means unburned fuel is reaching the catalytic converter and can
overheat it. Drive gently and fix the misfire soon.

Diesel engines have no ignition coils, so this procedure doesn't apply to them.

## If something goes wrong

- **The misfire moved to another cylinder:** two coil connectors or plug wires were swapped.
- **The same cylinder still misfires with a new coil:** check the spark plug, the injector and the
  cylinder's compression (see Engine compression test).
- **New coils keep failing:** worn spark plugs need a higher voltage to fire and overwork the coils.
  Replace plugs that are due, and fix any oil leak into the plug wells.
