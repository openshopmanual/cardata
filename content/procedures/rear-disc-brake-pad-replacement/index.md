---
title: Rear disc brake pad replacement
system: brakes
summary: Replace the rear disc brake pads, retracting the piston the way your caliper needs. That means pushing it back, screwing it in (integral parking brake) or using the electric parking brake's service mode.
applies_to:
  generic: true
difficulty: 3
time_minutes: 90
specs: [torque.caliper-guide-pin-rear, torque.caliper-bracket-rear, torque.lug-nut, brake-fluid.type]
diagrams: [disc-brake-floating-caliper]
tools:
  - Floor jack, jack stands and wheel chocks
  - Lug wrench and torque wrench
  - Sockets, Torx bits and open-end wrenches for the caliper bolts
  - "Piston tool for your caliper: C-clamp or piston spreader (push-back pistons), or a caliper wind-back tool with the matching adapter (screw-in pistons)"
  - Scan tool with an electric parking brake service function (EPB vehicles, unless the service information gives a switch-and-pedal method)
  - Battery maintainer (EPB vehicles)
  - Wire brush, brake parts cleaner and a bungee cord
  - Turkey baster or syringe (to lower the fluid level)
parts:
  - name: Rear brake pad set (one axle)
  - name: Pad hardware kit (abutment clips)
    notes: Often included with the pads.
  - name: High-temperature silicone brake grease
  - name: Brake fluid
    notes: Only if topping up is needed. Use the type in the specifications table.
warnings:
  - Brake work affects your safety and others'. If you are not confident, have the work checked by a professional before driving.
  - Never blow brake dust off with compressed air. Wet it down with brake cleaner and wipe it up.
  - On a vehicle with an electric parking brake (EPB), enter service mode before removing anything. The motor can apply the caliper without warning and trap fingers, and forcing the piston back with a clamp can damage the caliper or motor.
  - With the rear brakes apart, or the EPB in service mode, the parking brake will not hold the vehicle. Chock the front wheels and leave an automatic in Park.
  - Never press the brake pedal or apply the parking brake while a caliper is off its rotor.
steps:
  - title: Identify the rear caliper type
    photo_query: rear brake caliper parking brake
    text: Look behind the rear wheel. A parking brake cable running to a lever on the caliper means an integral parking brake and a screw-in piston. An electric motor bolted to the back of the caliper means an EPB caliper. With neither, the parking brake is usually a small drum brake inside the rotor's hat, and the piston pushes straight back like a front one.
    callout:
      type: note
      text: Some vehicles with a parking brake button use a single motor that pulls ordinary cables to the rear brakes. Check the service information. These systems may also need a service or release procedure before brake work.
  - title: Enter EPB service mode (EPB calipers only)
    photo_query: electric parking brake switch
    text: Connect a battery maintainer. Park on level ground, chock the front wheels, select Park and keep your foot off the brake pedal. Run the scan tool's parking brake pad-replacement function, or the switch-and-pedal sequence in the service information, and wait until the motors have fully retracted. The parking brake switch stays inactive until you exit the mode.
    callout:
      type: warning
      text: Don't unplug the motor or clamp the piston to skip this step. Do the service mode first, before any other rear brake work.
  - title: Lower the brake fluid level
    photo_query: brake fluid reservoir
    text: If the fluid in the reservoir is at or near MAX, remove some with a clean syringe. Pushing the pistons back raises the level and can overflow the reservoir.
  - title: Raise the rear and remove the wheels
    photo_query: car rear wheel removed
    text: With the front wheels chocked, release a mechanical parking brake. Loosen the rear lug nuts, raise the rear of the vehicle, support it on jack stands and remove the wheels.
  - title: Inspect the pads and rotors
    photo_query: rear brake rotor
    text: Compare inner and outer pad wear, and check the rotor for scoring, cracks, heat spots or a lip at the edge. Measure the rotor against the minimum thickness stamped on it.
    callout:
      type: note
      text: Much more wear on the inner pad than the outer usually means a sticking piston. Much more on the outer pad usually means seized guide pins. Fix the cause, or the new pads will wear the same way.
  - title: Remove the caliper
    photo_query: rear caliper guide pin bolt
    text: Hold each guide pin's flats with an open-end wrench and remove the guide pin bolts. Lift the caliper off the pads and hang it from the suspension with a bungee cord.
    callout:
      type: caution
      text: Don't let the caliper hang by its brake hose, parking brake cable or EPB wiring.
  - title: Remove the pads and service the bracket
    photo_query: brake caliper bracket
    text: Lift out the pads, noting which side any wear indicator is on, and remove the clips. Wire-brush the bracket's abutments and clean them. Clean the guide pins, check their boots and regrease them with silicone brake grease, as in Front brake pad replacement.
  - title: Retract the piston
    photo_query: caliper wind back tool
    text: "Push-back piston (drum-in-hat parking brake, or an EPB caliper in service mode): press it straight back with a clamp or spreader and an old pad until it is flush. Screw-in piston (cable to the caliper): fit the wind-back tool's matching adapter into the piston's slots and turn while pressing in. Most turn clockwise; some turn counterclockwise. Leave the slots lined up with the pin on the back of the inner pad, if it has one."
    callout:
      type: caution
      text: Never push a screw-in piston straight in with a clamp, and don't turn an EPB piston unless the service information says to. Either can break the parking brake mechanism inside. If a screw-in piston doesn't move after a turn or two, check the direction instead of forcing it, and don't tear the dust boot.
  - title: Fit the hardware and pads
    photo_query: rear brake pads
    text: Snap the new clips into the bracket. Put a thin film of brake grease where the pad ears touch the clips, never on the friction material. Fit the pads the same way round as the old ones. If the pads have an electrical wear sensor, plug it in and route the wire as before.
  - title: Refit the caliper
    photo_query: rear brake caliper installed
    text: Lower the caliper over the pads without twisting the hose. Install the guide pin bolts, with threadlocker if the manufacturer specifies it, and torque them. If you removed the bracket, torque its bolts too.
    torque: torque.caliper-guide-pin-rear
  - title: Repeat on the other side
    photo_query: car disc brake caliper
    text: Always replace the pads on both sides of an axle at the same time.
  - title: Reset the brakes and parking brake
    photo_query: car brake pedal
    text: Pump the brake pedal until it is firm and high. On an EPB vehicle, then run the scan tool's exit function or the switch sequence that ends service mode. The motors re-apply and set the pad clearance, and the parking brake warning light should go out. On cable-operated calipers, apply and release the parking brake a few times and check that the lever or pedal travel is normal.
    callout:
      type: warning
      text: Do not move the vehicle until the pedal is firm and, on an EPB vehicle, service mode has been ended.
  - title: Refit the wheels
    photo_query: torque wrench lug nuts
    text: Install the wheels, lower the vehicle and torque the lug nuts in a star pattern (see Wheel removal and installation).
    torque: torque.lug-nut
  - title: Check and bed in
    photo_query: car parked on hill
    text: Check the fluid level and top up to MAX with the specified fluid if needed. Check that the parking brake holds the vehicle on a gentle slope. Bed in the new pads as described in Front brake pad replacement.
tips:
  - title: Tell the EPB module about the new pads
    text: >-
      After an EPB pad job, look in the scan tool's parking brake menu for a step that enters the new pad thickness or
      resets pad wear, and run it if the system has one. Some systems need the new thickness
      entered as the last step, after the motors have been run back out to the pistons.
    why: >-
      The module can't see the pads. A Hall sensor counts the motor's revolutions, and from that count the module
      works out how far the piston has traveled. Some systems use that travel to estimate how worn the pads are. New,
      thicker pads change the starting point, so the module needs the new figure to keep its wear estimate right.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Maintenance information for brake caliper - Pushing the brake pistons back
    url: https://hella.com/techworld/us/ti/maintenance-information-for-brake-caliper-pushing-the-brake-pistons-back
    publisher: HELLA Tech World
    type: parts-maker
    notes: Pistons in calipers with a parking brake mechanism must be turned while pushed back, clockwise or counterclockwise depending on the caliper. Levers and pliers can damage the caliper, piston or boot.
    accessed: 2026-12-04
  - title: "Quick Tip: Electric Vehicle Parking Brake Maintenance Mode"
    url: https://www.snapon.com/Diagnostics/US/KB/EV-Parking-Brake-Maintenance-Mode.htm
    publisher: Snap-on Diagnostics
    type: article
    notes: Scan-tool release to service position before pad replacement, with the wheels chocked and the battery at about 12.5 V. The switch is inactive until the exit procedure is run, which must be done before anything else.
    accessed: 2026-12-04
  - title: There's No Stopping the Electric Parking Brake
    url: https://www.vehicleservicepros.com/industry-news/article/53089883/theres-no-stopping-the-electric-parking-brake-2018-02-16
    publisher: Vehicle Service Pros
    type: article
    notes: >-
      Caliper-mounted and cable-puller EPB designs; scan-tool and switch-and-pedal service modes vary by maker. A C-clamp
      can damage the caliper or motor, and on Mazda rotating the piston can damage the caliper's internal parts.
    accessed: 2026-12-04
  - title: Bronco Raptor Half Shaft Kit, instruction sheet M-3429-WU
    url: https://performanceparts.ford.com/download/instructionsheets/IS_M-3429-WU_061324.PDF
    publisher: Ford Performance Parts
    type: other
    locator: "Step 1: Activate the brake service mode"
    notes: EPB service actions can cause unexpected parking brake application and hand injury. In service mode the piston is compressed and does not have to be rotated.
    accessed: 2026-12-04
  - title: Electric parking brake
    url: https://www.hella.com/techworld/en/technical/brakes/electric-parking-brake/
    publisher: HELLA Tech World
    type: parts-maker
    locator: "Design for Audi; Workshop tip: Maintenance and repairs"
    accessed: 2026-12-04
    notes: >-
      A Hall generator counts the motor's revolutions so the control unit can calculate piston travel and pad
      thickness. Audi A8 pad change: retract with "basic setting", run it again after fitting the pads, then enter
      the new pad thickness with "adjustment".
tags: [brakes, rear brakes, pads, caliper, parking brake, electric parking brake, epb, wind-back, screw-in piston, service mode]
---

Rear disc brakes look like front ones, but the rear caliper often holds the parking brake too,
and that decides how its piston goes back. A caliper with a parking brake cable has a screw-in
piston that must be turned in. A caliper with an electric parking brake motor needs a service
mode first, usually with a scan tool. Calipers on cars whose parking brake is a small drum inside
the rotor push back like front ones. Identify yours before you buy tools.

Squealing at light braking is often the wear indicator. Grinding means the pads are worn to metal.
The parking brake shoes inside a drum-in-hat rotor are a separate job, and fixed multi-piston
calipers on some performance models are not covered here.
