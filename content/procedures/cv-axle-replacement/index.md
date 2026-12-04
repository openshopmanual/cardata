---
title: CV axle (half shaft) replacement
system: driveline
summary: Replace a complete CV axle on a front-wheel-drive, all-wheel-drive or independent-rear-suspension vehicle, and fit a new axle nut torqued to spec.
applies_to:
  generic: true
difficulty: 3
time_minutes: 150
specs: [torque.axle-nut, torque.ball-joint-nut, torque.tie-rod-end-nut, torque.caliper-bracket-front, torque.lug-nut, atf.type, mtf.type]
tools:
  - Floor jack, jack stands and wheel chocks
  - Axle nut socket and a long breaker bar
  - Torque wrench that reaches the axle nut torque
  - Ball joint separator (puller type), pry bar and soft-faced hammer
  - Axle puller or slide hammer with a CV adapter (for stubborn inner joints)
  - Hub (axle) press, if the outer splines are seized in the hub
  - Punch (to lift a staked axle nut)
  - Drain pan, wire brush and penetrating oil
parts:
  - name: CV axle assembly
    notes: Compare it with the old one before fitting. Check the length, the spline counts and the ABS tone ring if there is one.
  - name: Axle nut
    notes: Always new. Prevailing-torque and staked nuts are single-use. One usually comes with the axle.
  - name: Inner joint circlip
    notes: Usually fitted to the new axle.
  - name: Cotter pins
    notes: For any castle nuts you remove.
  - name: Transmission or differential output seal
    notes: If the old one leaks or is damaged.
  - name: Transmission fluid
    notes: To top up afterward. Use the type in the specifications table.
warnings:
  - Never work under a vehicle supported only by a jack.
  - Never loosen or tighten the axle nut with the vehicle on jack stands and the wheel in the air. The force can pull the vehicle off the stands.
  - Use a torque wrench, not an impact wrench, to tighten the axle nut. Power tools can damage the threads and the joint.
  - Don't let a disconnected axle hang by its joints. Support the loose end.
  - Don't run the engine in gear with the wheels hanging and the suspension unsupported. The joints run at extreme angles and can be damaged.
  - On a hybrid or EV, switch the vehicle off (READY light out) before starting, and keep tools away from the orange high-voltage cables near the drive unit.
steps:
  - title: Break the axle nut loose
    photo_query: axle nut breaker bar
    text: With the vehicle on the ground and the parking brake set, remove the wheel's center cap and any cotter pin, retainer or lock cap on the axle nut. If the nut is staked into a slot in the axle, lift the stake out with a punch. Have a helper hold the brake pedal and loosen the nut with a breaker bar. Break the lug nuts loose too.
  - title: Raise the vehicle and remove the wheel
    photo_query: car front wheel removed
    text: Raise the vehicle, support it on jack stands under the body or subframe and remove the wheel. Remove the axle nut.
  - title: Free the steering knuckle
    photo_query: lower ball joint separator
    text: Unclip the ABS sensor wire and brake hose from their brackets so nothing gets stretched. Disconnect the lower ball joint from the knuckle, and the outer tie rod end or sway bar link if they stop the knuckle from swinging out. On some vehicles the strut-to-knuckle bolts come out instead. If the caliper and rotor are in the way, remove them and hang the caliper.
    callout:
      type: caution
      text: A pickle fork usually tears the ball joint boot. Use a puller-type separator. If you remove strut-to-knuckle bolts, mark their position first and have the alignment checked afterward.
  - title: Push the axle out of the hub
    photo_query: cv axle hub splines
    text: Swing the knuckle outward and push the axle's splined end out of the hub by hand. If it is seized, bolt an axle press to the hub and press it out.
    callout:
      type: caution
      text: Don't hammer on the threaded end of the axle. It damages the threads and the joint inside.
  - title: Pull the inner joint out
    photo_query: cv axle transmission removal
    text: Support the axle's outer end and put a drain pan under the transmission. If the inner joint is held by a circlip, pry between the joint housing and the transmission case, or use a slide-hammer axle puller, until it pops free. If it bolts to a flange, remove the bolts instead. Some vehicles have an intermediate shaft on one side, and the axle comes off that shaft the same way. Draw the axle out straight, keeping the splines off the seal.
    callout:
      type: caution
      text: Pry or pull only on the inner joint's housing, never on the shaft or the boot. Pulling the shaft can pull the inner joint apart.
  - title: Keep the transmission side closed
    photo_query: transaxle output seal
    text: Remove only one axle at a time. With both out, the differential's side gears can move out of line, which makes the axles hard to refit. Cover the opening to keep dirt out.
  - title: Compare the new axle and check the seal
    photo_query: new cv axle
    text: Lay the new axle beside the old one. Check that the length, the spline counts and any ABS tone ring match. Check the transmission output seal and replace it if it leaks or is damaged. Check the wheel bearing and the engine and transmission mounts while you're there. Worn ones shorten the new axle's life.
  - title: Clean the splines
    photo_query: wheel hub splines
    text: Wire-brush rust and debris out of the hub's splines and off the axle's outer splines. Lightly coat the transmission seal's lip with clean transmission fluid.
    callout:
      type: caution
      text: Don't grease or anti-seize the splines where the axle meets the hub. Lubricant trapped there can stop the axle from seating fully even at the correct nut torque.
  - title: Install the inner joint
    photo_query: cv axle circlip
    text: Make sure the circlip is in its groove. Guide the inner end into the transmission without dragging it across the seal, line up the splines and push the joint housing in firmly until the circlip snaps into place. Tug the housing outward. It should not come out. For a bolted flange, torque the bolts to the manufacturer's value.
  - title: Reconnect the knuckle
    photo_query: steering knuckle ball joint
    text: Feed the outer splines into the hub and swing the knuckle back into place. Reconnect the ball joint and torque its fastener, fitting a new cotter pin to a castle nut. Refit the tie rod end, sway bar link, strut bolts and brake parts you removed, each torqued to spec, and clip the ABS wire and brake hose back into their brackets.
    torque: torque.ball-joint-nut
  - title: Fit the new axle nut
    photo_query: new axle nut
    text: Thread the new axle nut on by hand and snug it so it draws the axle fully into the hub. Refit the wheel and the lug nuts.
  - title: Torque the axle nut
    photo_query: torque wrench axle nut
    text: Lower the vehicle onto its wheels, or have a helper hold the brake pedal, and tighten the axle nut to the specified torque with a torque wrench. Lock it the way the original was locked, by staking the collar into the slot, fitting a new cotter pin or fitting the retainer cap.
    torque: torque.axle-nut
  - title: Torque the lug nuts
    photo_query: torque wrench lug nuts
    text: Torque the lug nuts in a star pattern (see Wheel removal and installation) and refit the center cap.
    torque: torque.lug-nut
  - title: Top up the transmission and test drive
    photo_query: transmission fluid check
    text: Check the transmission fluid level and top it up with the specified fluid (see Automatic transmission fluid level check or Manual transmission fluid change). Some fluid leaks out when the inner joint comes out. Drive the vehicle and listen for clicking in turns or vibration when accelerating. Check that no ABS or traction control warning light is on.
tips:
  - title: Rule out a loose hub before you buy an axle for a click
    text: >-
      A click or pop in turns usually means a worn outer joint, but a hub bearing with too much end play can make the
      same noise. Before you replace the axle, check the hub for play (see Wheel hub bearing replacement). With the
      vehicle on the ground, check the axle nut with a torque wrench set to the specification, and replace it if it
      has been reused.
    why: >-
      On many driven wheels, the axle nut's clamp is what sets the hub bearing's end play and preload. End play is free
      movement along the axle. Without the clamp, from a nut that was never torqued or a reused nut that has lost its
      grip, the cornering load pushes the hub to one end of that gap and then the other, and the parts click as they
      meet. A reused nut also lets the axle's stub shaft move in and out, which clunks and damages the outer joint.
      Left alone, the extra play can also damage the ABS wheel speed sensor.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Constant-velocity joint
    url: https://en.wikipedia.org/wiki/Constant-velocity_joint
    publisher: Wikipedia
    type: wiki
    locator: Rzeppa joints; Tripod joints; CV boots and lubrication
    notes: Ball-type (Rzeppa) joints at the wheel end, plunging tripod joints at the inboard end; a split boot lets dirt in and the joint wears quickly.
    accessed: 2026-12-04
  - title: CV Do's and Don'ts (ProTech PT60-0004)
    url: https://www.cardone.com/content/Products/PT60-0004.pdf
    publisher: Cardone
    type: parts-maker
    notes: >-
      No pneumatic tools on drive axle parts; torque wrench on axle nuts; don't remove both axles at once; don't hammer
      the threaded end or frozen axles; support the disconnected axle; protect the ABS ring; don't run in gear with the
      suspension unsupported; check wheel bearings and mounts.
    accessed: 2026-12-04
  - title: Don't Reuse Torque-type CV Axle Nuts (ProTech PT60-0002)
    url: https://www.cardone.com/content/Products/PT60-0002.pdf
    publisher: Cardone
    type: parts-maker
    notes: Reusing a prevailing-torque axle nut lets the outer stub shaft move, causing clunks and damage to the outer joint.
    accessed: 2026-12-04
  - title: Best Practices - CV Axle Shaft and Axle Nut Fastening (MI-21-198)
    url: https://www.mevotech.com/tips-practices/best-practices-cv-axle-shaft-and-axle-nut-fastening
    publisher: Mevotech
    type: parts-maker
    notes: No grease or anti-seize between the axle splines and the hub; clean off corrosion; replace circlips and axle nuts; final-tighten with a calibrated torque wrench.
    accessed: 2026-12-04
  - title: Symptoms of a Worn Wheel Hub Bearing
    url: https://www.knowyourparts.com/technical-resources/hubs-bearings/symptoms-of-a-worn-wheel-hub-bearing/
    publisher: KnowYourParts (Timken)
    type: parts-maker
    accessed: 2026-12-04
    notes: Clicking or popping in turns points to a worn outer CV joint or to excessive bearing end play from inadequate clamping; excessive end play can damage the wheel speed sensors.
  - title: Wheel Bearing Tech From TRB to Gen I, Gen 2 and Gen 3
    url: https://www.vehicleservicepros.com/industry-news/article/53089780/wheel-bearing-tech-from-trb-to-gen-i-gen-2-and-gen-3-2017-06-13
    publisher: Vehicle Service Pros
    type: article
    accessed: 2026-12-04
    notes: Torquing the axle nut with a torque wrench gives the bearing its proper end play and preload.
tags: [cv axle, half shaft, cv joint, drive axle, clicking when turning, torn cv boot, axle nut, front-wheel drive, awd]
---

A CV (constant-velocity) axle, or half shaft, carries power from the transmission or differential
to a wheel that moves with the suspension and, at the front, with the steering. Front-wheel-drive
and all-wheel-drive vehicles have them, and so do rear-wheel-drive vehicles with independent rear
suspension. Each has a ball-type joint at the wheel end and a plunging joint at the inner end, both
sealed in rubber boots full of grease.

A worn outer joint usually clicks or pops in tight turns. A worn inner joint more often causes
vibration or a clunk when accelerating. A torn boot slinging grease means the joint will soon fail.
Replacing the whole axle is usually more practical than rebooting the old one. Trucks with a solid
rear axle have axle shafts inside the axle housing instead, a different job.
