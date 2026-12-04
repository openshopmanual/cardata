---
title: Spark plug replacement
system: maintenance
summary: Remove the ignition coils or plug wires, replace the spark plugs one cylinder at a time, set the gap and torque the new plugs to spec.
applies_to:
  generic: true
  requires: combustion
difficulty: 2
time_minutes: 60
specs: [spark-plug.type, spark-plug.gap, torque.spark-plug]
tools:
  - Ratchet, extensions and a universal joint
  - Spark plug socket (with a rubber insert or magnet) to fit the plugs
  - Torque wrench that reads accurately in the spark plug range
  - Wire-type or pin-type spark plug gap gauge
  - Compressed air or a shop vacuum, and safety glasses
  - Spark plug wire boot pliers (engines with plug wires)
  - Short piece of rubber hose that fits over the plug's insulator (for starting plugs by hand)
  - Masking tape and a marker
parts:
  - name: Spark plugs
    notes: One per cylinder (two on some engines). Use the type in the specifications table.
  - name: Coil boots or spark plug wires
    notes: Only if cracked, burnt, oil-soaked or showing carbon tracks.
warnings:
  - Work only on a cold engine. Hot metal expands, and threads in an aluminum cylinder head are easily damaged when a plug is turned hot. Exhaust parts near the plugs can also burn you.
  - "On a hybrid, switch the vehicle fully off so the power switch and READY indicators are out. With READY on, the gasoline engine can start by itself at any moment."
  - The ignition system makes very high voltage. Never touch coils, boots or plug wires with the engine running.
  - A plug that is too loose overheats and can cause pre-ignition, and one that is too tight can stretch or crack. Both can seriously damage the engine. Torque every plug to spec.
steps:
  - title: Prepare the engine
    photo_query: car engine cover
    text: Park, switch the engine off and let it cool completely. Remove the plastic engine cover if one hides the coils or wires. Look up the plug type and gap in the specifications table and check that the new plugs match.
  - title: Find the plugs
    photo_query: ignition coil on plug
    text: Most newer engines have a coil sitting on top of each plug (coil-on-plug), held by one small bolt. Older designs have a distributor or coil pack with a wire running to each plug. On a V6 or V8, there is a row of plugs on each side of the engine.
    callout:
      type: note
      text: On many transverse V6 engines the rear plugs sit under the intake plenum, which has to come off first. That's a bigger job with its own gaskets, so look up the procedure for your engine before you start.
  - title: Mark each coil or wire
    photo_query: spark plug wires labeled
    text: Number each coil connector or plug wire with tape so it goes back on the same cylinder. Work on one cylinder at a time from here on, and you can't mix them up.
  - title: Remove the coil or wire
    photo_query: removing ignition coil
    text: For a coil, press the lock tab and unplug the electrical connector, remove the hold-down bolt, then twist the coil slightly and pull it straight up. For a plug wire, grip the boot with boot pliers, twist it to break it free and pull.
    callout:
      type: caution
      text: Never pull a plug wire by the wire itself. It can separate inside the boot and cause a misfire.
  - title: Clean out the plug well
    photo_query: spark plug well
    text: Wearing safety glasses, blow the dirt and grit out of the plug well with compressed air, or vacuum it out. Anything left there falls into the cylinder when the plug comes out.
  - title: Remove the old plug
    photo_query: spark plug socket extension
    text: Fit the spark plug socket and an extension squarely on the plug and turn it counterclockwise. Once loose, unscrew it and lift it out.
    callout:
      type: caution
      text: If a plug gets hard to turn after it has broken loose, don't force it. Turn it back in a little, apply penetrating oil and work it out slowly. Forcing it can pull the threads out of an aluminum head.
  - title: Read the old plug
    photo_query: used spark plug electrode
    text: Compare the firing ends of the old plugs. A light tan or grayish-brown tip is normal. Heavy black soot, wet oil, or a blistered white insulator points to a problem in that cylinder, such as a misfire, oil burning or overheating, that a new plug won't cure.
  - title: Check the new plug's gap
    photo_query: spark plug gap gauge
    text: Most new plugs come pre-gapped, but check the gap with a wire or pin gauge against the specification. Flat feeler gauges read wrong on rounded electrodes. If it needs adjusting, bend only the ground (side) electrode with a gapping tool. NGK advises moving it no more than 0.008 in (0.2 mm) from the factory gap.
    torque: spark-plug.gap
    callout:
      type: caution
      text: On platinum and iridium plugs, never pry against or touch the fine center electrode. It breaks easily. If the gap is far off, you probably have the wrong plug.
  - title: Start the new plug by hand
    photo_query: installing spark plug by hand
    text: Fit the plug into the socket, or push a short rubber hose over its insulator, and thread it in by hand until it seats. If it stops turning before it seats, back it out and start again. It is cross-threaded.
    callout:
      type: note
      text: NGK installs its plated plugs dry and says not to use anti-seize, which acts as a lubricant and can change the torque by up to 20%, enough to over-stretch the plug. Follow your plug maker's instructions on anti-seize and torque.
  - title: Torque the plug
    photo_query: torque wrench spark plug
    text: Tighten the plug to the specified torque. Plugs with a crush washer (gasket) and tapered-seat plugs without one take different torques, so check that the value matches the plugs you have.
    torque: torque.spark-plug
  - title: Refit the coil or wire
    photo_query: ignition coil boot
    text: Check the coil boot or plug wire boot for cracks and black carbon tracks, and replace it if damaged. Push it fully onto the plug until it seats, refit the hold-down bolt and plug in the connector until it clicks.
  - title: Repeat on each cylinder
    photo_query: engine ignition coils
    text: Do the remaining cylinders one at a time the same way. When all are done, refit the engine cover.
  - title: Start and check
    photo_query: car engine idling
    text: Start the engine and let it idle. It should run smoothly. A shake, a misfire or a flashing check engine light usually means a connector left unplugged or a boot not fully seated. Switch off and check them.
tips:
  - title: A misfire only under load points to the ignition
    text: >-
      If the engine misfires on hard acceleration or climbing a hill but idles smoothly, look at the plugs
      and coils first. Check the old plugs' gap and wear against the specification, and the boots for carbon
      tracks.
    why: >-
      Before a spark can jump, the voltage has to break down the gas between the electrodes. That takes more
      voltage when the gap is wide or the electrodes are worn, when the mixture is lean, and when the
      mixture is dense. The mixture is densest under load, when the throttle is open and the cylinder fills
      with air. A plug typically needs 12,000 to 25,000 volts, sometimes much more, and a coil can only
      deliver so much, typically 15,000 to 40,000 volts. A worn plug that fires at idle can ask for more than
      the coil can give under load.
  - title: Checking for spark with a plug laid on the engine
    avoid: true
    why: >-
      A spark you can see does prove that the coil and its trigger work at all, so the check looks
      convincing. But it proves little about a misfire. The voltage needed to jump a gap rises with the
      pressure of the gas in it, so in open air the plug fires at a fraction of the voltage it needs under
      compression. A weak coil or a cracked boot can spark nicely in the open and still miss in the
      cylinder. It also puts your hands close to tens of thousands of volts.
    text: >-
      Find the misfiring cylinder from the trouble code (P0301 is cylinder 1, and so on), then swap its coil
      with a neighbor's as in Ignition coil replacement and see whether the misfire follows the coil. A shop
      can also read each cylinder's firing voltage with a scope while the engine runs.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Spark Plug Installation
    url: https://ngksparkplugs.com/en/resources/spark-plug-installation
    publisher: NGK Spark Plugs
    type: parts-maker
    notes: Under- and over-torque effects, clean plug holes, remove and install only in a cool engine, gasket and taper seat torque ranges.
    accessed: 2026-12-04
  - title: 5 Things You Should Know About Spark Plugs
    url: https://ngksparkplugs.com/en/resources/5-things-you-should-know-about-spark-plugs
    publisher: NGK Spark Plugs
    type: parts-maker
    notes: Plated threads installed dry; anti-seize changes torque by up to 20%; wire or pin gauge; bend only the ground electrode; no more than ±0.008 in from the factory gap.
    accessed: 2026-12-04
  - title: Spark plug
    url: https://en.wikipedia.org/wiki/Spark_plug
    publisher: Wikipedia
    type: wiki
    locator: Spark plug gap; Sealing to the cylinder head; Reading spark plugs
    accessed: 2026-12-04
    notes: Plugs usually need 12,000–25,000 volts or more to fire, up to 45,000.
  - title: Secondary (plug lead)
    url: https://www.picoauto.com/library/automotive-guided-tests/ignition/distributor-/AGT-047-secondary-plug-lead/
    publisher: Pico Technology
    type: article
    locator: Further guidance (Spark generation; Spark diagnostics); Warning
    accessed: 2026-12-04
    notes: Firing voltage is the voltage at which the mixture ionizes across the gap; it rises with mixture density (higher compression pressure), a lean mixture, and a large gap or worn electrodes; the high-tension system carries a risk of shock, injury or death.
  - title: Paschen's law
    url: https://en.wikipedia.org/wiki/Paschen%27s_law
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Breakdown voltage across a gas gap depends on the product of pressure and gap length, roughly proportional to it at higher values.
  - title: Ignition coil
    url: https://en.wikipedia.org/wiki/Ignition_coil
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Typical outputs of modern ignition coils range from 15 kV to 40 kV.
  - title: Prius Owner's Manual (OM47A29U)
    url: https://assets.sia.toyota.com/publications/en/om-s/OM47A29U/pdf/OM47A29U.pdf
    publisher: Toyota
    type: owners-manual
    locator: "p. 225 (Starting the hybrid system); p. 586 (Do-it-yourself service precautions)"
    notes: The gasoline engine starts and stops automatically while READY is on; switch the power switch and READY indicators off before working in the engine compartment.
    accessed: 2026-12-04
tags: [spark plugs, ignition, tune-up, misfire, coil, plug wires, service]
---

Spark plugs fire the fuel and air mixture in each cylinder. Their electrodes wear slowly, so the
gap grows and the plug needs more voltage to fire. Worn plugs cause hard starting, a rough idle,
hesitation, poor fuel economy and misfire codes (P0300 to P0306). Replace them at the interval in
your maintenance schedule. Long-life platinum and iridium plugs last much longer than plain nickel
ones, so the interval depends on what your engine came with.

Diesel engines have no spark plugs. They use glow plugs, and this procedure does not apply to them.

## If something goes wrong

- **A cylinder misfires after the job:** check that its coil connector is plugged in and the boot
  is pushed fully onto the plug. With plug wires, check each wire went back on the right cylinder.
  If the misfire stays, see Ignition coil replacement.
- **A plug won't come out, or the threads come out with it:** stop. Damaged threads in the head
  can be repaired with a thread insert, but it is a job to do carefully or have done.
- **You dropped a new plug:** a drop can crack the insulator or close the gap. Check it closely and
  recheck the gap; if in doubt, use another plug.
