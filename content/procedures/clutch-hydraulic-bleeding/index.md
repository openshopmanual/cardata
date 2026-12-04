---
title: Clutch hydraulic bleeding
system: driveline
summary: Bleed air and old fluid out of a hydraulic clutch through the slave cylinder's bleeder, then check that the pedal returns and the clutch releases fully.
applies_to:
  generic: true
  requires: manual
difficulty: 2
time_minutes: 45
specs: [brake-fluid.type]
tools:
  - Six-point wrench for the bleeder screw
  - Clear vinyl hose that fits tightly over the bleeder, and a catch bottle
  - A helper, or a pressure bleeder with the right reservoir adapter
  - Clean turkey baster or syringe
  - Jack stands or drive-on ramps, if the bleeder is only reachable from underneath
  - Lint-free rags, safety glasses and nitrile gloves
parts:
  - name: Brake fluid
    notes: New, sealed containers of the type specified for the clutch. This is almost always the same fluid as the brakes. Check the owner's manual or the reservoir cap.
warnings:
  - Never work under a vehicle supported only by a jack.
  - Never let the reservoir run low. Where the clutch shares the brake fluid reservoir, air can get into the brake system too.
  - Don't press the clutch pedal while the slave cylinder is unbolted, or while the transmission is out on a car with a concentric slave cylinder. The piston can travel too far and leak or come out of its bore.
  - Never add DOT 5 (silicone) fluid to a system that uses DOT 3, DOT 4 or DOT 5.1. The fluids don't mix and can damage the seals.
  - Brake fluid irritates eyes and skin and damages paint. Wear safety glasses and gloves, and rinse spills off paint with water right away.
steps:
  - title: Identify the system
    photo_query: clutch master cylinder reservoir
    text: Find the clutch master cylinder on the firewall above the clutch pedal and follow its line to the slave cylinder. On many cars it draws fluid from the brake reservoir; others have a small reservoir of their own. An external slave cylinder bolts to the outside of the transmission, with the bleeder on it. A concentric slave cylinder sits inside the bellhousing around the input shaft, and its bleeder is on a fitting or short line outside the bellhousing.
    callout:
      type: note
      text: Some systems have no bleeder screw, or come as a sealed, pre-filled assembly. Follow the service information for those. A cable-operated clutch has nothing to bleed.
  - title: Replace the fluid in the reservoir
    photo_query: brake fluid reservoir
    text: Clean around the reservoir cap and remove it. Draw the old fluid out with a clean syringe, leaving the bottom covered, and fill to MAX with fresh fluid of the specified type.
  - title: Connect the bleed hose
    photo_query: clutch slave cylinder bleeder
    text: Raise and support the vehicle if you need to. Clean the bleeder screw, loosen it slightly with a six-point wrench and snug it again. Push the clear hose onto the bleeder and run it into the catch bottle, with a little fresh fluid in the bottle to cover the hose end.
  - title: Bleed with a pressure bleeder or by gravity
    photo_query: pressure bleeder brake
    text: Fit the pressure bleeder to the reservoir and set it to low pressure, no more than 29 psi (2 bar) and lower if the bleeder allows. Open the bleeder screw and let fluid run slowly until it is clean and free of bubbles. Without a pressure bleeder, open the bleeder and let fluid drip out under gravity, topping up the reservoir as it drops.
    callout:
      type: caution
      text: Don't touch the clutch pedal while pressure or gravity bleeding. A slow flow carries more air out than a fast one.
  - title: Or bleed with a helper
    photo_query: clutch pedal car
    text: Have the helper press the clutch pedal slowly and hold it down. Open the bleeder, close it before the pedal is released, then let the helper release the pedal slowly. Repeat until the fluid is clean and free of bubbles, topping up the reservoir every few strokes.
    callout:
      type: caution
      text: On a concentric slave cylinder, check the service information before pumping the pedal. Some makers forbid it, because extra travel can damage the cylinder.
  - title: Close the bleeder and top up
    photo_query: brake fluid reservoir max
    text: Close the bleeder snugly without forcing it, remove the hose and wipe the area clean. Top up the reservoir to MAX and refit the cap.
  - title: Check the pedal and the clutch
    photo_query: car gear shifter
    text: Press the clutch pedal several times. It should feel the same each time and always return to the top by itself. With the engine running, the parking brake on and the pedal down, select reverse. It should go in without grinding.
    callout:
      type: warning
      text: Don't drive the vehicle if the pedal doesn't return on its own or the clutch doesn't release fully.
  - title: If the pedal is still soft
    photo_query: clutch slave cylinder
    text: A pedal that stays soft or sinks to the floor usually means air is still trapped. Some slave cylinders trap air at the top. The service information may have you unbolt the slave, with its line connected, so the bleeder is the highest point, or push its piston in slowly by hand with the bleeder open. A new master cylinder may need bench bleeding first.
    callout:
      type: note
      text: If the reservoir level keeps falling with no leak in sight, look for fluid under the carpet at the pedal (master cylinder) or dripping from the bellhousing (concentric slave cylinder).
tips:
  - title: Push trapped air up from the bottom (reverse bleeding)
    text: >-
      If a slave cylinder won't give up its air, fill a clean syringe or bleeder pump with fresh fluid and connect it
      to the bleeder with clear hose. Open the bleeder and push the fluid slowly up the line to the reservoir, drawing
      fluid off the top of the reservoir as it rises.
    why: >-
      Air is lighter than the fluid and wants to rise. Normal bleeding pushes fluid down from the reservoir to the slave
      cylinder, so a bubble caught at a high point in the slave or the line has to be dragged downhill against its own
      buoyancy. Pushing fluid up from the bleeder carries the air the way it already wants to go, out through the
      master cylinder and the reservoir.
    caution: >-
      Push only new fluid from a clean syringe, because everything you push in ends up in the master cylinder and the
      reservoir. The reservoir fills quickly. Don't let it overflow, because brake fluid damages paint.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Brake bleeding
    url: https://en.wikipedia.org/wiki/Brake_bleeding
    publisher: Wikipedia
    type: wiki
    locator: Methods; Bench bleeding; Clutch bleeding
    notes: >-
      The reverse method pumps fluid in through the bleeder up to the master cylinder, because air rises in liquid. The
      same techniques are used for hydraulic clutches, through a bleed nipple on the slave cylinder; new master
      cylinders are bench bled.
    accessed: 2026-12-04
  - title: Bleeding the Hydraulic Clutch Actuation System
    url: https://aftermarket.zf.com/en/aftermarket-portal/knowledge-hub/bleeding-clutch-actuations/
    publisher: ZF Aftermarket
    type: parts-maker
    notes: >-
      Follow the vehicle maker's instructions; pressure bleeder at no more than 2 bar and as low as possible; don't
      operate the pedal while bleeding (excess travel can cause leaks); slow flow removes more air; afterwards the
      pedal must return to its starting point by itself.
    accessed: 2026-12-04
  - title: How to Replace Clutch Fluid
    url: https://www.ebay.com/motors/diy/how-to-replace-clutch-fluid
    publisher: eBay Motors Blog
    type: article
    notes: Nearly all hydraulic clutches use DOT 3 or DOT 4; DOT 5 is not compatible with them; manual, pressure and vacuum bleeding; some slave cylinders trap air.
    accessed: 2026-12-04
tags: [clutch, hydraulic clutch, slave cylinder, master cylinder, bleeding, soft clutch pedal, grinding gears, manual transmission]
---

Most manual-transmission vehicles release the clutch hydraulically. A master cylinder at the pedal
pushes fluid to a slave cylinder at the transmission. Air in that system is compressible, so the
pedal goes soft and the clutch may not release fully. The result is grinding into gear, hard
shifting or a car that creeps with the pedal down. The fluid also absorbs moisture over time, like
brake fluid.

Bleed the clutch after replacing the master or slave cylinder or a line, when the pedal feels soft
or inconsistent, or when the fluid has turned dark. If the clutch shares the brake fluid
reservoir, Brake fluid bleeding covers the brakes.
