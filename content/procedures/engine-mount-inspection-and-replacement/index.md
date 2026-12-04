---
title: Engine mount inspection and replacement
system: engine
summary: Check the engine and transmission mounts for torn rubber, leaks and too much movement, then replace a failed mount with the engine safely supported.
applies_to:
  generic: true
  requires: combustion
difficulty: 3
time_minutes: 120
specs: [torque.engine-mount]
tools:
  - Flashlight and inspection mirror
  - Pry bar
  - Floor jack with a wide block of wood, or an engine support bar
  - Jack stands and wheel chocks
  - Sockets, extensions and a breaker bar
  - Torque wrench
  - Penetrating oil
  - A helper (for the running test)
parts:
  - name: Engine or transmission mount
    notes: Compare the new mount with the old one before fitting it. Left, right, front and rear mounts can look alike.
  - name: Mount bolts and nuts
    notes: Replace any that the service information lists as one-time-use (torque-to-yield).
warnings:
  - Never put a hand or arm between the engine and the body or subframe while a mount is unbolted. The engine can drop or swing without warning.
  - Never work under a vehicle supported only by a jack. Use jack stands on firm, level ground.
  - During the running test, keep everyone out of the vehicle's path, hold the brakes firmly, and keep hands clear of the belts and fan.
  - On a hybrid, the orange high-voltage cables often run close to the transaxle and its mounts. Don't jack, pry or rest tools against them, and switch the system fully off before working; the engine starts by itself whenever the system is on.
steps:
  - title: Find all the mounts
    photo_query: engine mount car
    text: A front-wheel-drive engine mounted sideways usually sits on three or four mounts, an engine mount on one side, a transmission mount on the other and one or two torque struts (dog bones) front and rear. A rear-wheel or four-wheel-drive engine usually has two engine mounts and a transmission mount under the gearbox. Some are only visible from underneath.
    callout:
      type: note
      text: Plain mounts are rubber bonded to steel. Hydraulic mounts are filled with fluid, and active mounts have a vacuum hose or an electrical connector. Both cost more and must be replaced with the same type.
  - title: Inspect the mounts
    photo_query: broken motor mount rubber
    text: With the engine off, look at each mount with a flashlight. Look for cracked or torn rubber, rubber pulled away from its metal plate, a collapsed mount with metal touching metal, fluid or a dark wet film under a hydraulic mount, and cracked brackets or loose bolts.
  - title: Check for movement with a pry bar
    photo_query: pry bar engine
    text: With the engine off, pry gently between a solid part of the engine or transmission and the frame next to each mount while you watch the rubber. A little flex is normal. A gap that opens up, a clunk or a bracket that lifts away means the mount has failed.
    callout:
      type: caution
      text: Pry only against solid castings and frame rails, never against the oil pan, hoses, wiring, cooling fins or the radiator.
  - title: Watch the engine move under load
    photo_query: car engine bay hood open
    text: Chock the wheels and set the parking brake. With the hood open, have a helper hold the brake pedal down firmly, start the engine, and shift from Park to Drive and then Reverse, pausing in each. Watch from the side. The engine should rock slightly; a jump, a clunk or one corner lifting points to the failed mount.
    callout:
      type: warning
      text: Stand beside the vehicle, never in front of or behind it, and keep the test short. If you add throttle in gear, keep it brief and light.
  - title: Decide what to replace
    photo_query: new engine mount
    text: Replace any mount that failed the checks. Parts makers differ on the rest. Some advise replacing all the mounts together because they have aged the same way; others replace only the failed one. At the least, inspect every mount when one has failed.
  - title: Support the engine
    photo_query: engine support bar
    text: Raise and support the vehicle if you need to reach the mount from below. Put a floor jack with a wide block of wood under the oil pan, close to the mount being replaced, or hang the engine from an engine support bar across the fenders. Raise it just enough to take the weight off the mount, watching that hoses, wiring, the exhaust and the axles aren't pulled tight.
    callout:
      type: caution
      text: A thin or cast-aluminum oil pan can crack under a jack, and a pan with a sensor or drain plug in the way can be damaged. Spread the load with wood, or use a support bar where the service information says not to jack on the pan.
  - title: Remove the old mount
    photo_query: engine mount removal
    text: Work on one mount at a time, so the engine is never held only by the jack. Unplug any vacuum hose or connector on an active mount. Soak rusty fasteners in penetrating oil, remove the bolts and nuts, and take the mount out. Note which way round it fits and where any washers, brackets or locating pins go.
  - title: Fit the new mount
    photo_query: engine mount bolts
    text: Fit the new mount the same way round as the old one and start every fastener by hand. Raise or lower the jack slightly to line up the holes rather than forcing the threads.
  - title: Lower and tighten
    photo_query: torque wrench engine mount
    text: Lower the jack so the engine's weight sits on its mounts, then tighten every fastener to the specified torque, in the order the service information gives if it lists one.
    torque: torque.engine-mount
  - title: Check the work
    photo_query: car engine running
    text: Remove the jack or support bar and reconnect anything you unplugged. Check that hoses, the exhaust, shift cables and wiring have clearance and aren't stretched. Repeat the running test and listen for clunks on a short drive.
tips:
  - title: Holding full throttle against the brakes
    avoid: true
    why: >-
      More throttle twists the engine harder on its mounts, so a full-throttle "power brake" makes a bad mount easy to
      see. But with the brakes holding the wheels, the torque converter's turbine can't turn, and the engine's power
      goes into churning the transmission fluid as heat. A converter can sit stalled like that at idle with little
      risk, but at high power the heat can build faster than it is carried away. The fluid overheats and thins, and
      the converter's seals can be damaged.
    text: >-
      Keep the running test short, with light throttle only, and rely on the visual and pry-bar checks. A mount that is
      cracked, torn, leaking or separated from its metal shows up in those without loading the transmission hard.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: How to service engine mounts
    url: https://www.delphiautoparts.com/apac/mom/how-to/article/how-to-service-engine-mounts
    publisher: Delphi (PHINIA)
    type: parts-maker
    accessed: 2026-12-04
    notes: Rubber, hydraulic and active mounts, signs of failure, visual inspection, supporting the engine, comparing parts, torque to spec, checking movement through the gears, advice to replace all mounts together.
  - title: Engine mount replacement
    url: https://www.howacarworks.com/engine/engine-mount-replacement
    publisher: How a Car Works
    type: article
    accessed: 2026-12-04
    notes: Number of mounts on longitudinal and transverse engines, checking with the engine running and by rocking it, supporting the sump with a jack and wood block, one mount at a time.
  - title: How to Replace Engine Mounts
    url: https://www.ebay.com/motors/blog/diy/how-to-replace-engine-mounts
    publisher: eBay Motors Blog
    type: article
    accessed: 2026-12-04
    notes: Replacing only the damaged mount, inspecting all of them, supporting the engine, aligning bolts, torquing before removing the support.
  - title: Torque converter
    url: https://en.wikipedia.org/wiki/Torque_converter
    publisher: Wikipedia
    type: wiki
    locator: "Function: Operational phases; Capacity and failure modes"
    accessed: 2026-12-04
    notes: >-
      At stall the impeller is driven but the turbine can't turn; pumping losses, turned into heat, are greatest at or
      near stall; modern converters tolerate long stalls at idle; continuous high slippage can overwhelm heat
      dissipation, damage the seals and thin the fluid.
tags: [engine mount, motor mount, transmission mount, torque strut, vibration, clunk, hydraulic mount]
---

Engine and transmission mounts hold the powertrain in place and keep its vibration out of the
cabin. Their rubber cracks and sags with age, heat and oil, and hydraulic mounts can leak their
fluid. Signs of a failed mount are a clunk when you pull away or shift between Drive and Reverse,
more vibration at idle, and an engine that visibly rocks or sits lower on one side. A loose engine
can also strain hoses, the exhaust and the shift linkage.

## If something goes wrong

- **The bolt holes won't line up:** raise or lower the engine slightly. If that isn't enough,
  loosen (don't remove) the bolts of the neighboring mounts so the engine can shift, then
  retighten them to spec.
- **More vibration after the job:** the engine may have been tightened while it was held off-center.
  Loosen the mount, let the engine settle on its own weight and tighten it again.
- **A new rattle or buzz:** something the engine used to clear, such as a heat shield, the exhaust
  or a hose, may now be touching the body. Look for shiny contact marks.
