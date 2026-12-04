---
title: Wheel hub bearing replacement
system: driveline
summary: Find a worn wheel bearing and replace it. A bolt-on hub assembly can be done in a driveway, while a press-in bearing needs a press or an on-car hub tool.
applies_to:
  generic: true
difficulty: 3
time_minutes: 120
specs: [torque.axle-nut, torque.hub-bearing-bolts, torque.caliper-bracket-front, torque.caliper-bracket-rear, torque.lug-nut]
tools:
  - Floor jack, jack stands and wheel chocks
  - Axle nut socket and a long breaker bar (driven wheels)
  - Torque wrench
  - Sockets and long extensions for the hub mounting bolts
  - Penetrating oil, hammer, and a hub puller or slide hammer with a hub adapter
  - Wire brush or abrasive pad
  - "Press-in bearings only: a hydraulic press with bearing adapters, or an on-car hub service tool"
  - Bungee cord (to hang the caliper)
parts:
  - name: Hub bearing assembly or bearing
    notes: Match the stud count and any built-in ABS sensor or encoder ring to the original.
  - name: Axle nut
    notes: Always new. Most axle nuts are single-use.
  - name: Hub mounting bolts
    notes: Only if the manufacturer says they are torque-to-yield.
  - name: Bearing snap ring
    notes: Press-in bearings only.
warnings:
  - Never work under a vehicle supported only by a jack.
  - Never loosen or tighten the axle nut with the vehicle on jack stands and the wheel in the air. The force can pull the vehicle off the stands.
  - Use a torque wrench, not an impact wrench, on the axle nut and hub bolts. A wrongly torqued axle nut is a leading cause of early bearing failure.
  - Never carry a hub assembly by its ABS sensor wire, drop it, or put it near a strong magnet. The ABS encoder ring in many bearings is magnetic.
  - On a hybrid or EV, switch the vehicle off (READY light out) before starting, and keep tools away from orange high-voltage cables.
steps:
  - title: Confirm which bearing is worn
    photo_query: wheel bearing play check
    text: A worn bearing usually hums, rumbles or growls, louder as speed rises. If the noise gets louder when you steer gently to one side at speed, the worn bearing is usually on the other side, the one taking the load. Raise the wheel, grab the tire at 12 and 6 o'clock and rock it, then spin it. More than slight play, or roughness you can feel, points to the bearing.
    callout:
      type: note
      text: Cupped tires and worn CV joints are often mistaken for bearings. Check the tread, and watch the ball joints while you rock the wheel.
  - title: Identify the bearing type
    photo_query: wheel hub bearing assembly
    text: "Most modern vehicles use a hub assembly: a sealed unit held to the knuckle by three or four bolts from the back, sometimes with the ABS sensor built in. Some use a press-in bearing: a cartridge pressed into the knuckle and held by a snap ring, with the hub pressed into it. Many non-driven rear wheels use a hub that slides onto a spindle and is held by one nut under a dust cap."
    callout:
      type: note
      text: Older rear-wheel-drive cars and some 2WD trucks have two tapered roller bearings in each front hub. Those are cleaned, repacked with grease and adjusted rather than replaced as a unit. That job is not covered here.
  - title: Loosen the axle nut (driven wheels)
    photo_query: axle nut breaker bar
    text: With the vehicle on the ground and the parking brake set, remove any cap, cotter pin or retainer on the axle nut and lift any staked collar out of its slot with a punch. Have a helper hold the brake pedal and loosen the nut with a breaker bar. Break the lug nuts loose.
  - title: Remove the wheel and brake parts
    photo_query: brake rotor removed hub
    text: Raise the vehicle, support it on jack stands and remove the wheel. Remove the caliper and hang it with a bungee cord, then remove the caliper bracket and the rotor or drum. Remove the axle nut or spindle nut.
    callout:
      type: caution
      text: Don't let the caliper hang by its brake hose.
  - title: Disconnect the ABS sensor
    photo_query: abs wheel speed sensor
    text: Unplug the wheel speed sensor's connector, or unbolt the sensor from the knuckle if it is separate from the hub. Unclip its wire from the brackets so it can't be stretched.
  - title: Remove the old hub
    photo_query: hub bearing removal
    text: On a driven wheel, push the axle's splined end back out of the hub and support the axle. Remove the hub mounting bolts. Soak the joint between hub and knuckle with penetrating oil, then free the hub with a hub puller or slide hammer. On some vehicles the axle or the knuckle has to come off to reach the bolts.
    callout:
      type: caution
      text: Many knuckles are aluminum. Don't pry against the knuckle or strike near the ABS sensor bore.
  - title: Replace a press-in bearing (press-in designs only)
    photo_query: hydraulic press wheel bearing
    text: Remove the knuckle, marking the strut bolts first, and take it to a press, or use an on-car hub tool. Press the hub out, remove the snap ring and press the old bearing out. Press the new bearing in by its outer race only, square to the bore, until it seats. Fit the new snap ring, then press the hub in while supporting the bearing's inner race from the back.
    callout:
      type: caution
      text: Pressing on the wrong race or starting the bearing crooked ruins it. If the bearing has a magnetic encoder in one seal, that side must face the ABS sensor. A paper clip or test card sticks to the encoder side.
  - title: Clean the mounting surfaces
    photo_query: steering knuckle hub bore
    text: Wire-brush rust and scale off the knuckle's mounting face and bore, the hub's center pilot and the back of the rotor. Rust trapped under the new flange can tilt it and make the rotor run out of true.
  - title: Install the new hub
    photo_query: new wheel hub bearing
    text: Fit the new hub with its sensor or connector facing the same way as the old one. Install the bolts, using new ones if they are torque-to-yield, and tighten them evenly to the specified torque.
    torque: torque.hub-bearing-bolts
  - title: Refit the axle and ABS sensor
    photo_query: abs sensor connector
    text: Slide the axle splines into the hub, dry, with no grease, and thread on the new axle nut. Reconnect the wheel speed sensor and clip its wire back where it was.
  - title: Refit the brakes
    photo_query: brake caliper bracket bolts
    text: Refit the rotor or drum and the caliper bracket, torqued to spec, then the caliper (see Front brake pad replacement or Rear disc brake pad replacement for its bolts). Refit the wheel and lug nuts.
    torque: torque.caliper-bracket-front
  - title: Torque the axle nut
    photo_query: torque wrench axle nut
    text: Lower the vehicle onto its wheels, or have a helper hold the brake pedal, and tighten the axle nut to the specified torque with a torque wrench. Lock it the way the original was locked, by staking the collar, fitting a new cotter pin or fitting the retainer cap.
    torque: torque.axle-nut
  - title: Torque the lug nuts
    photo_query: torque wrench lug nuts
    text: Torque the lug nuts in a star pattern (see Wheel removal and installation).
    torque: torque.lug-nut
  - title: Pump the brakes and test drive
    photo_query: abs warning light
    text: Pump the brake pedal until it is firm. Test drive and check that the noise is gone and no ABS, traction or stability warning light is on. If you removed the knuckle or strut bolts, have the wheel alignment checked.
    callout:
      type: warning
      text: Do not drive until the brake pedal is firm and high.
tips:
  - title: Check hub runout when rotors keep pulsing
    text: >-
      If new rotors keep developing a pulse, take the rotor off, put a dial indicator on the hub's flange face and turn
      the hub slowly through several revolutions. A common limit is 0.0012 in (0.03 mm), but use the vehicle's
      specification where there is one. A hub over the limit is replaced, not the rotor again.
    why: >-
      A hub flange bent by hitting a curb, or a bearing with play, tilts the rotor so it wobbles through the pads.
      Runout at the hub is about doubled at the rotor's outer edge, so a small error at the flange becomes a larger one
      at the friction surface. Over time a wobbling rotor wears into thick and thin spots, and that thickness
      variation is what you feel as a pulsing pedal. That is why a failing bearing or a damaged hub can show up as one
      "warped" rotor after another.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Wheel Bearing Tech From TRB to Gen I, Gen 2 and Gen 3
    url: https://www.vehicleservicepros.com/industry-news/article/53089780/wheel-bearing-tech-from-trb-to-gen-i-gen-2-and-gen-3-2017-06-13
    publisher: Vehicle Service Pros
    type: article
    notes: >-
      Tapered roller, press-in (Gen 1), spindle-mounted (Gen 2) and bolt-on hub (Gen 3) designs. Press Gen 1 bearings
      on the outer ring with the encoder facing the sensor; clean mating surfaces; torque a new axle nut with a torque
      wrench, never an impact gun. Improper axle nut torque is a leading cause of early failure.
    accessed: 2026-12-04
  - title: "What You Need to Know: Wheel Bearings and Hub Assemblies"
    url: https://mevotech.com/flyers/what-you-need-to-know-wheel-bearings-and-hub-assemblies
    publisher: Mevotech
    type: parts-maker
    notes: Don't reuse axle nuts or hardware; clean all mating surfaces; never handle a hub by its ABS wire or expose it to magnets or shock; check Gen 1 encoder orientation before pressing.
    accessed: 2026-12-04
  - title: How to replace a Wheel Bearing with magnetic encoder for ABS cars
    url: https://nsk.com/eu-en/products/automotive/automotive-aftermarket/wheel-bearing-replacement/how-to-replace-a-wheel-bearing-with-magnetic-encoder-for-abs-cars
    publisher: NSK
    type: parts-maker
    notes: Encoder side faces the sensor; press only on the outer ring, square to the bore; no impact wrench on the drive shaft; pump the brake pedal before driving; check the steering geometry.
    accessed: 2026-12-04
  - title: Symptoms of a Worn Wheel Hub Bearing
    url: https://www.knowyourparts.com/technical-resources/hubs-bearings/symptoms-of-a-worn-wheel-hub-bearing/
    publisher: KnowYourParts (Timken)
    type: parts-maker
    notes: A bearing hum appears in straight-line driving and gets louder with slight steering input; the worn side is usually opposite the noise. Clicking is more often a CV joint.
    accessed: 2026-12-04
  - title: Checking the brakes
    url: https://www.hella.com/techworld/en/technical/brakes/checking-the-brakes/
    publisher: HELLA Tech World
    type: parts-maker
    locator: "Checking concentricity and non-uniform thickness: Checking the concentricity of the wheel hub"
    accessed: 2026-12-04
    notes: Hub runout measured over several revolutions should not exceed 0.03 mm, or the hub is replaced; hub eccentricity doubles the runout at the disc's outer edge.
tags: [wheel bearing, hub assembly, hub bearing, humming noise, growling noise, abs light, axle nut, press-in bearing]
---

A wheel bearing lets the hub spin with almost no friction while carrying the vehicle's weight and
cornering loads. Modern bearings are sealed and greased for life, so they are replaced, not
serviced. On many vehicles the bearing also carries the magnetic ring or sensor that tells the
ABS, traction and stability control how fast the wheel is turning.

A failing bearing usually starts as a hum or growl that rises with road speed. It is often
mistaken for tire or exhaust noise. Later signs are play in the wheel, rotor wear or vibration, and
an ABS or traction control light. A bearing with noticeable play is a safety problem. Replace it
promptly.
