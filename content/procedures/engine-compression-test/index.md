---
title: Engine compression test
system: engine
summary: Measure the cranking pressure in every cylinder with a gauge, then add oil to any weak cylinder to tell worn rings from a leaking valve or head gasket.
applies_to:
  generic: true
  requires: combustion
difficulty: 2
time_minutes: 60
specs: [engine.compression, torque.spark-plug]
tools:
  - Compression gauge with screw-in hose and adapters for the spark plug threads
  - Spark plug socket, extensions and ratchet
  - Torque wrench
  - Battery charger (to keep cranking speed up)
  - Engine oil in a squirt can or syringe (for the wet test)
  - Compressed air or a shop vacuum (to clear the plug wells)
  - Masking tape and a marker (to label coils or plug wires)
  - OBD-II scan tool (to clear codes afterwards)
  - Safety glasses and gloves
  - A helper
parts:
  - name: Spark plugs
    notes: Only if the old ones are due or damaged. Otherwise refit each one in its own cylinder.
warnings:
  - Disable both the fuel and the ignition before cranking. Fuel blown out of open plug holes is a fire risk, and an ignition coil fired with no plug to discharge into can spark at its connector or be damaged.
  - Keep hands, hair, tools and clothing clear of the belts and fan while the engine cranks.
  - The test is done on a warm engine. The exhaust manifold and turbocharger stay hot enough to burn you; wear gloves and work around them.
  - This procedure is for gasoline engines. A diesel needs a gauge rated for diesel pressures that fits the glow plug or injector hole; a gasoline gauge can be damaged.
steps:
  - title: Warm up the engine
    photo_query: car temperature gauge
    text: Drive the vehicle or let it idle until it reaches normal operating temperature, then switch it off. Manufacturers' figures assume a warm engine; a cold engine reads low.
  - title: Charge the battery
    photo_query: car battery charger
    text: Make sure the battery is fully charged, or connect a charger for the test. Every cylinder must crank at the same speed, and a battery that slows down as you go makes the last cylinders read low.
  - title: Disable fuel and ignition
    photo_query: car fuse box relay
    text: Pull the fuel pump fuse or relay (or the injector fuse), as the owner's manual or fuse box label shows. Unplug the connector on each ignition coil, or disable the ignition as the service information says on a distributor or coil-pack engine.
    callout:
      type: note
      text: Disabling these circuits can set trouble codes. They clear once you put everything back and erase codes with a scan tool.
  - title: Remove all the spark plugs
    photo_query: removing spark plug
    text: Label the coils or plug wires by cylinder and remove them. Blow the dirt out of each plug well before loosening the plug so nothing falls into the cylinder. Remove every plug and keep them in cylinder order; an oily, wet or very sooty plug already says something about its cylinder.
    callout:
      type: caution
      text: Loosen plugs in an aluminum head gently. If one binds, stop and let the head cool rather than forcing it and pulling the threads out.
  - title: Fit the gauge to the first cylinder
    photo_query: compression tester spark plug hole
    text: Thread the gauge adapter into the plug hole by hand until its seal seats. Hand-tight is enough; a wrench can strip the head's threads or damage the adapter. Connect the gauge hose.
  - title: Crank and record
    photo_query: compression gauge reading
    text: Have the helper hold the accelerator pedal to the floor and crank the engine until the needle stops rising, usually after 5 or 6 puffs (compression strokes). Write down the reading, release the gauge pressure and repeat on every cylinder, giving each one the same number of strokes.
    callout:
      type: note
      text: Most hybrids crank their engine with the hybrid system, not a 12 V starter, and won't crank at test speed from the start button. They need the maker's compression test mode, usually through a scan tool.
  - title: Compare the readings
    photo_query: compression test results
    text: Compare each reading with the manufacturer's figures. Just as important is how the cylinders compare with each other. A common rule of thumb is that they should be within about 10% of one another; one cylinder well below the rest is the one to investigate.
    torque: engine.compression
    callout:
      type: tip
      text: Two neighboring cylinders both low by about the same amount often means a head gasket leaking between them. All cylinders evenly low points to a worn engine, or to slow cranking or a closed throttle during the test.
  - title: Wet-test any low cylinder
    photo_query: oil can engine
    text: Squirt a small amount of engine oil, about a teaspoon (5 mL), into the low cylinder through the plug hole. Refit the gauge and crank it the same number of strokes. If the reading rises clearly, the oil is sealing worn piston rings or cylinder walls. If it barely changes, the leak is at a valve or the head gasket.
    callout:
      type: caution
      text: Don't add more oil than that. Extra oil raises the reading on its own and makes the result meaningless.
  - title: Refit the plugs and reconnect
    photo_query: spark plug torque wrench
    text: Thread each plug in by hand, then tighten it to the specified torque. Refit the coils or plug wires to their own cylinders, plug in the connectors and reinstall the fuses or relays.
    torque: torque.spark-plug
  - title: Start the engine and clear codes
    photo_query: obd2 scan tool
    text: Start the engine. Some blue smoke from the wet-test oil is normal for the first minute. Clear any trouble codes the test set, and check that the check engine light stays off.
tips:
  - title: Spot a weak cylinder from the starter current
    text: >-
      With an oscilloscope and a high-current clamp around either battery cable, disable the fuel and crank
      the engine for about 5 seconds with the spark plugs still in. The trace shows one current peak for each
      compression stroke, in firing order. A peak that comes back low on every cycle marks a weak cylinder,
      before you have removed a single plug. Then confirm which cylinder it is with the gauge.
    why: >-
      A starter motor draws more current the harder it has to work. Each time a piston comes up on its
      compression stroke, the trapped air pushes back and the current rises; between strokes it falls. A
      cylinder that leaks pushes back less, so its peak is smaller. All the cylinders are measured in the
      same few seconds, so a battery that fades during the test affects them all alike.
  - title: Watch the pressure with the engine running
    text: >-
      A pressure transducer connected to a scope, screwed into the plug hole in place of the gauge, records
      the pressure in that cylinder through all four strokes at idle. Disable that cylinder's injector and
      coil first. Compare the valve events, measured in crankshaft degrees, with the manufacturer's data. On
      the exhaust stroke the pressure should stay near atmospheric; a rise there points to a restricted
      exhaust.
    why: >-
      A cranking test shows only how well the cylinder seals. At idle the throttle is almost closed, so less
      air gets in and the peak is lower than when cranking with the throttle open. But the trace also shows
      each valve doing its job: the pressure drops well below atmospheric when the intake valve opens, and
      rises toward atmospheric when the exhaust valve opens. Valve timing that is off, or exhaust gas that
      can't get out, shows up as events in the wrong place or pressure where there should be none.
    caution: >-
      The engine runs with the hose in the plug hole, close to hot exhaust parts. Route the hose and scope
      leads away from the manifold, belts and fan.
  - title: In a leak-down test, move the piston to check for taper
    text: >-
      If air from a leak-down tester escapes into the crankcase (you hear it at the oil filler), turn the
      crankshaft until the piston is about halfway down the bore and test again. Less leakage there means
      the bore has worn into a taper. The same leakage means the rings or the piston are at fault. As a rule,
      most engines in good condition leak less than 20% at top dead center.
    why: >-
      A cylinder wears most near the top of the bore. The test is normally done at top dead center on the
      compression stroke for three reasons: both valves are closed, the rings sit in the most worn part of
      the bore, and the air can't push the piston down. Halfway down, the rings sit in less-worn metal. A
      tapered bore seals better there, but worn rings or a damaged piston leak just the same.
    caution: >-
      Away from top dead center the air pushes the piston down and can turn the engine hard. Hold the
      crankshaft with a wrench on the crank bolt, and keep your hands clear before you open the air valve.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: "Compression Test: What It Is, and How to Do One"
    url: https://repairpal.com/compression-test
    publisher: RepairPal
    type: article
    accessed: 2026-12-04
    notes: Disabling fuel and ignition, holding the throttle open, equal cranking per cylinder with a charged battery, the 10% rule of thumb and the wet test.
  - title: How to Do an Engine Compression Test
    url: https://www.ebay.com/motors/blog/how-to-use-an-engine-compression-test-kit
    publisher: eBay Motors Blog
    type: article
    accessed: 2026-12-04
    notes: Readings within about 10% of each other, the wet test, and two neighboring low cylinders pointing to a head gasket.
  - title: Leak-down tester
    url: https://en.wikipedia.org/wiki/Leak-down_tester
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Remove all plugs to keep cranking speed up; what compression and leak-down tests each reveal.
  - title: Relative compression (gasoline)
    url: https://www.picoauto.com/library/automotive-guided-tests/charging-starting/starting/AGT-004-relative-compression-gasoline/
    publisher: Pico Technology
    type: article
    locator: How to perform the test; Further guidance
    accessed: 2026-12-04
    notes: Starter current rises with the load of each compression stroke; peaks follow the firing order; a repeating low peak marks a cylinder with low compression; disable fuel injection, clamp a battery lead and crank for about 5 s.
  - title: In-cylinder pressure (idle)
    url: https://www.picoauto.com/library/automotive-guided-tests/pressure-transducers/wps500x-pressure-transducer/AGT-785-in-cylinder-pressure-idle/
    publisher: Pico Technology
    type: article
    locator: How to perform the test; Further guidance (Waveform features)
    accessed: 2026-12-04
    notes: Disable fuel and ignition on the cylinder under test; idle peak is lower than cranking because the throttle is closed; intake and exhaust valve events on the trace, measured in degrees against manufacturer data; pressure rising on the exhaust stroke indicates a restriction.
  - title: Cylinder-leakage tests reveal clues about compression loss
    url: https://www.vehicleservicepros.com/service-repair/diagnostics-and-drivability/article/10329740/cylinder-leakage-tests-reveal-clues-about-compression-loss
    publisher: Vehicle Service Pros
    type: article
    locator: Dave Cappert, May 10, 2009
    accessed: 2026-12-04
    notes: Why the piston must be at TDC; most good engines leak less than 20%; wear is greatest at the top of the bore; repositioning the piston halfway down separates taper wear from rings or piston; hold the crank with a wrench if it turns.
tags: [compression, misfire, low power, head gasket, piston rings, valves, wet test, used car inspection]
---

A compression test shows how well each cylinder seals: the piston rings, the valves and the head
gasket. Run one when a misfire stays on the same cylinder after you have swapped its coil and
spark plug, when the engine has lost power or burns oil, or before you buy a used car.

The test only says that a cylinder leaks, not where. A leak-down test pressurizes each cylinder
with shop air so you can hear the leak at the intake, the exhaust, the oil filler or the radiator.
That pins down a weak cylinder when the wet test leaves doubt.

Rotary engines need a rotary compression tester, because each plug hole serves all three faces
of a rotor.

## If something goes wrong

- **The needle drops back between puffs:** the check valve in the gauge hose or the adapter's
  seal is leaking. Fix that before trusting any reading.
- **Every cylinder reads low:** recheck with a charged battery and the throttle held fully
  open before blaming the engine.
- **A cylinder reads zero or close to it:** expect a burnt or bent valve or a damaged piston. If
  several cylinders read near zero on an engine that quit suddenly, suspect a broken timing belt or
  a jumped chain, and don't keep cranking it.
