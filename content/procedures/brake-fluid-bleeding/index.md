---
title: Brake fluid bleeding and flush
system: brakes
summary: Replace the old brake fluid and purge air from the lines by bleeding each wheel in the vehicle's specified order. Some vehicles also need a scan-tool ABS bleed.
applies_to:
  generic: true
difficulty: 2
time_minutes: 60
specs: [brake-fluid.type, torque.lug-nut]
diagrams: [disc-brake-floating-caliper]
tools:
  - Floor jack, jack stands and wheel chocks
  - Lug wrench and torque wrench
  - Six-point box-end wrench or socket for the bleeder screws
  - Clear vinyl hose that fits tightly over the bleeder, and a catch bottle
  - A helper (two-person method), or a vacuum or pressure bleeder with the right reservoir adapter
  - Clean turkey baster or syringe (to empty the reservoir)
  - Penetrating oil and lint-free rags
  - Battery maintainer (if the ignition will be on for a long time)
  - Bidirectional scan tool with an ABS bleed or brake service function (only on vehicles that need one)
parts:
  - name: Brake fluid
    notes: New, sealed containers of the type in the specifications table. A flush takes much more fluid than the reservoir holds, so buy extra.
warnings:
  - Brake work affects your safety and others'. If the pedal is not firm and high when you finish, do not drive the vehicle.
  - Never let the reservoir run low while bleeding. Air drawn into the master cylinder or the ABS unit is much harder to get out and may need a scan tool.
  - Many vehicles with an electronic brake booster or an electric parking brake (including many hybrids and EVs) must be put into brake service mode before the hydraulic system is opened. Without it the system can apply the brakes on its own or log a leak fault. Check the service information.
  - Brake fluid irritates eyes and skin and damages paint. Wear safety glasses and gloves, and rinse spills off paint with water right away.
  - Don't reuse fluid you have bled out. It is dirty and has absorbed moisture.
steps:
  - title: Look up the vehicle's bleeding procedure
    photo_query: brake bleeding car
    text: Find the bleed order and any special steps in the service information before you start. The order depends on how the hydraulic circuits are split (front/rear or diagonal) and on the ABS unit. Many vehicles start at the wheel farthest from the master cylinder, but not all of them do.
    callout:
      type: note
      text: A scan-tool bleed runs the ABS pump and valves to push out air that bleeding at the wheels can't reach. It's usually needed only when air got into the ABS unit, for example after the reservoir ran dry or the master cylinder or ABS unit was replaced. Vehicles with an electronic brake booster may need the scan tool or a service mode for any bleed.
  - title: Prepare the vehicle
    photo_query: car on jack stands
    text: Park on level ground and chock the wheels. If the vehicle needs brake service mode, switch it on now as the service information describes. Raise the vehicle, support it on jack stands and remove the wheels if they block the bleeder screws.
  - title: Free the bleeder screws
    photo_query: brake bleeder screw
    text: Clean each bleeder screw, soak it with penetrating oil and loosen it about a quarter turn with a six-point wrench, then snug it closed again. Do this at every wheel before you open the system.
    callout:
      type: caution
      text: Bleeder screws are hollow and snap easily when seized. If one won't turn, let the oil soak longer rather than forcing it. A broken bleeder usually means a new caliper or wheel cylinder.
  - title: Replace the fluid in the reservoir
    photo_query: brake fluid reservoir
    text: Clean around the reservoir cap and remove it. For a fluid change, draw most of the old fluid out with a clean syringe, leaving the bottom covered, then fill to MAX with fresh fluid of the specified type.
  - title: Connect the bleed hose
    photo_query: brake bleeder hose bottle
    text: At the first wheel in the order, push the clear hose onto the bleeder screw and run it into the catch bottle. Put about 1 inch (2–3 cm) of fresh fluid in the bottle so the hose end stays under the surface and can't draw air back in.
  - title: Bleed the first wheel
    photo_query: bleeding brakes pedal
    text: "Two-person method: have the helper press the pedal slowly and hold it down. Open the bleeder a quarter to half a turn, close it while the pedal is still down, then tell the helper to release. Repeat. With a vacuum or pressure bleeder, follow its instructions and keep the pressure low."
    callout:
      type: caution
      text: On an older master cylinder, don't let the pedal go far past its normal travel. Pushing it to the floor drives the seals over corrosion in the part of the bore they never reach and can tear them. A block of wood under the pedal limits the stroke.
  - title: Watch the fluid and the reservoir
    photo_query: brake fluid reservoir level
    text: Keep going until the fluid in the hose is clean, looks like the new fluid and has no bubbles. Check the reservoir every few strokes and top it up before it falls to MIN.
  - title: Close the bleeder and move on
    photo_query: brake caliper bleeder
    text: Close the bleeder snugly without forcing it, remove the hose and wipe the area clean. Repeat at each wheel in the specified order.
  - title: Run the ABS bleed if the vehicle needs it
    photo_query: automotive scan tool
    text: If the vehicle's procedure calls for it, connect the scan tool, run the ABS or automated bleed function and follow its prompts. Then bleed the wheels again in order to flush out the air the routine released.
    callout:
      type: tip
      text: Keep a battery maintainer connected while the scan tool runs. The ABS pump draws a lot of current.
  - title: Top up and check the pedal
    photo_query: car brake pedal
    text: Fill the reservoir to MAX and refit the cap. With the engine off, the pedal should be firm and high and should not sink under steady pressure. Start the engine. The pedal will drop slightly as the booster works, then should stay firm.
    callout:
      type: warning
      text: A soft or sinking pedal means there is still air in the system or a leak. Do not drive the vehicle. Check the bleeders and lines for leaks and bleed again.
  - title: Finish up
    photo_query: torque wrench lug nuts
    text: If you used brake service mode, switch it off as the service information describes and clear any stored codes. Refit the wheels and torque the lug nuts in a star pattern (see Wheel removal and installation).
    torque: torque.lug-nut
  - title: Test the brakes
    photo_query: car braking road
    text: Make a few gentle stops at low speed in a safe place before driving in traffic. Check the bleeders once more for leaks, and take the old fluid to a recycling center.
tips:
  - title: Judging brake fluid by its color
    avoid: true
    why: >-
      Fresh fluid is clear to light amber and old fluid often turns dark, so color looks like a quick test. Dark or
      cloudy fluid does need changing, but clear fluid can still be bad. Glycol fluid soaks up water through the hoses,
      seals and reservoir, and its color doesn't show how much it holds. Water lowers the boiling point a long way:
      DOT 4 boils at 446 °F (230 °C) new but at 311 °F (155 °C) with 3.7% water. In hard braking that fluid can boil,
      and the vapor bubbles compress, so braking is delayed and the vehicle takes longer to stop.
    text: >-
      Test the fluid instead. An electronic tester dipped in the reservoir reads the water content from the fluid's
      electrical conductivity or capacitance. Change the fluid when the water content is over 3% or a boiling-point
      tester reads below 302 °F (150 °C), or at the vehicle maker's interval.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Brake bleeding
    url: https://en.wikipedia.org/wiki/Brake_bleeding
    publisher: Wikipedia
    type: wiki
    locator: Methods; Pros and cons of different methods
    notes: Pump-and-hold, vacuum, pressure, gravity and reverse bleeding; air is compressible and reduces the pressure the system can build.
    accessed: 2026-12-04
  - title: "Brake fluid: important information and maintenance advice on changing the brake fluid"
    url: https://www.hella.com/techworld/en/technical/brakes/changing-the-brake-fluid/
    publisher: HELLA Tech World
    type: parts-maker
    notes: >-
      Change every two years unless the vehicle maker says otherwise, or when water content is over 3% or the measured
      boiling point is below 150 °C. The bleed order varies by vehicle and brake system. Some ABS/ESP valves can only be
      opened with a diagnostic tool. Color alone is not a reliable guide; testers measure conductivity or capacitance
      in the reservoir; moisture enters through hoses, seals and the reservoir and causes vapor bubbles in heavy braking.
    accessed: 2026-12-04
  - title: 7 Common Mistakes When Bleeding Brakes
    url: https://www.ebay.com/motors/blog/7-common-mistakes-when-bleeding-brakes
    publisher: eBay Motors Blog
    type: article
    notes: Pushing the pedal beyond its normal travel can damage the master cylinder seals; overtightened bleeders can snap; check the order in the service manual.
    accessed: 2026-12-04
  - title: Bronco Raptor Half Shaft Kit, instruction sheet M-3429-WU
    url: https://performanceparts.ford.com/download/instructionsheets/IS_M-3429-WU_061324.PDF
    publisher: Ford Performance Parts
    type: other
    locator: "Step 1: Activate the brake service mode"
    notes: With an electronic brake booster, service mode is needed before brake work and to bleed the system manually; without it the brakes can apply unexpectedly.
    accessed: 2026-12-04
  - title: Brake fluid
    url: https://en.wikipedia.org/wiki/Brake_fluid
    publisher: Wikipedia
    type: wiki
    locator: Characteristics; Boiling point
    accessed: 2026-12-04
    notes: Glycol fluids are hygroscopic; dry and wet (3.7% water) boiling points for DOT 3, 4 and 5.1; vapor is highly compressible.
tags: [brakes, brake fluid, bleeding, flush, spongy pedal, soft pedal, abs, air in brake lines]
---

Brake fluid (the glycol-based DOT 3, DOT 4 and DOT 5.1 types) slowly absorbs moisture. That lowers
its boiling point and corrodes calipers, wheel cylinders and the ABS unit from the inside. Bleeding
pushes fresh fluid through each line and out of a bleeder screw at the wheel, carrying old fluid and
any trapped air with it.

Bleed the brakes when the pedal feels soft or spongy, after any repair that opens the hydraulic
system, and at the interval in the owner's manual. Where the manufacturer gives none, every two
years is a common rule. On many manual-transmission cars the clutch shares this reservoir. See
Clutch hydraulic bleeding.

## If something goes wrong

- **Pedal still spongy after a full bleed:** check for leaks first. If there are none, air may be
  trapped in the ABS unit and need a scan-tool bleed. A caliper fitted on the wrong side puts its
  bleeder at the bottom, where air can't escape.
- **Pedal sinks slowly with no visible leak:** the master cylinder is probably leaking internally.
- **No fluid comes out at one wheel:** the bleeder may be clogged, or a brake hose may be
  collapsed inside. Have it checked before driving.
