---
title: Engine oil and filter change
system: maintenance
summary: Drain the engine oil, replace the filter and refill to the correct level.
applies_to:
  generic: true
  requires: combustion
difficulty: 1
time_minutes: 45
specs: [oil.viscosity, oil.capacity, torque.oil-drain-plug]
tools:
  - Socket or box-end wrench to fit the drain plug
  - Oil filter wrench (cap, band or strap type)
  - Drain pan (at least 2 quarts larger than the oil capacity)
  - Floor jack and jack stands, or drive-on ramps
  - Wheel chocks
  - Funnel
  - Torque wrench
  - Nitrile gloves and rags
parts:
  - name: Engine oil
    notes: Grade and quantity from the specifications table.
  - name: Oil filter
  - name: Drain plug sealing washer (crush washer or gasket)
    notes: Replace every time unless the plug uses a reusable O-ring.
warnings:
  - Never work under a vehicle supported only by a jack. Use jack stands on a solid, level surface, or drive-on ramps with the wheels chocked.
  - Hot oil can cause serious burns. Let a fully warmed-up engine cool for at least 15–20 minutes first.
  - Used motor oil contains contaminants that are harmful to skin. Wear gloves and wash exposed skin.
steps:
  - title: Warm the engine slightly
    photo_query: car engine bay
    text: Run the engine for 2–3 minutes so the oil flows freely, then shut it off. Warm, not hot, oil drains fastest without the burn risk.
  - title: Raise and support the vehicle
    photo_query: jack stand car
    text: Park on level ground, set the parking brake and chock the wheels that stay on the ground. Raise the front with a floor jack at the manufacturer's lift point and lower it onto jack stands, or drive onto ramps.
    callout:
      type: warning
      text: Shake the vehicle firmly before going underneath to make sure it is stable on the stands.
  - title: Open the oil filler cap
    text: Remove the oil filler cap on top of the engine. Letting air in helps the oil drain quickly and completely.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/Cover_of_refill_oil_tank_in_1,2_HTP_engine_in_%C5%A0koda_Fabia_I.jpg?width=1280
    image_alt: Oil filler cap on top of the engine
    image_credit: Frettie / Wikimedia Commons
    image_license: CC-BY-3.0
    image_source: https://commons.wikimedia.org/wiki/File:Cover_of_refill_oil_tank_in_1,2_HTP_engine_in_%C5%A0koda_Fabia_I.jpg
    image_width: 1280
    image_height: 853
  - title: Locate the drain plug
    photo_query: oil drain plug
    text: Find the drain plug at the lowest point of the engine oil pan and place the drain pan under it, slightly to the side the oil will stream toward.
    callout:
      type: caution
      text: Do not confuse the oil pan with the transmission pan. If in doubt, trace the pan up to the engine block. Draining the transmission by mistake and then overfilling the engine can damage both.
  - title: Drain the oil
    photo_query: draining engine oil
    text: Loosen the plug with the wrench, then unscrew the last few threads by hand while pushing it inward. Pull it away quickly. Allow the oil to drain until it slows to an occasional drip — about 10 minutes.
  - title: Refit the drain plug
    photo_query: oil drain plug
    text: Wipe the plug and the pan's sealing surface clean. Fit a new sealing washer, thread the plug in by hand to avoid cross-threading, then tighten it to the specified torque.
    torque: torque.oil-drain-plug
    callout:
      type: caution
      text: Overtightening strips the oil pan threads — an expensive repair. Use a torque wrench.
  - title: Remove the oil filter
    text: Move the drain pan under the oil filter. Turn the filter counterclockwise with a filter wrench, then unscrew it by hand, keeping it upright to limit spills. On engines with a cartridge filter, unscrew the housing cap instead and lift out the element.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG?width=1280
    image_alt: Spin-on oil filter on the engine block, seen from under the car
    image_credit: Dvortygirl / Wikimedia Commons
    image_license: CC-BY-SA-3.0
    image_source: https://commons.wikimedia.org/wiki/File:Engine_oil_filter.JPG
    image_width: 1280
    image_height: 960
  - title: Check the old gasket came off
    photo_query: oil filter gasket
    text: Make sure the old filter's rubber gasket came off with the filter and is not stuck to the engine. Two gaskets stacked together will leak oil quickly. Wipe the mounting surface clean.
  - title: Install the new filter
    photo_query: oil filter
    text: Smear a film of fresh oil on the new filter's gasket. Spin it on by hand until the gasket touches the mounting surface, then tighten it further by hand as directed on the filter (typically 3/4 turn). For cartridge filters, replace the housing O-ring and tighten the cap to its marked torque.
    callout:
      type: note
      text: Do not tighten a spin-on filter with the filter wrench unless the filter maker says to. Hand-tight is correct.
  - title: Refill with oil
    text: Lower the vehicle to level ground. Pour in the specified oil, holding back about half a quart (0.5 L). Wait a minute, check the dipstick and top up to the upper mark. Refit the filler cap.
    callout:
      type: note
      text: Some newer vehicles have no dipstick. Check the level using the electronic procedure in the owner's manual.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/Pouring_engine_oil_to_motor.jpg?width=1280
    image_alt: Pouring fresh oil into the filler opening
    image_credit: Santeri Viinamäki / Wikimedia Commons
    image_license: CC-BY-SA-4.0
    image_source: https://commons.wikimedia.org/wiki/File:Pouring_engine_oil_to_motor.jpg
    image_width: 1280
    image_height: 960
  - title: Check for leaks
    photo_query: oil pan car
    text: Start the engine. The oil pressure warning light should go out within a few seconds — if it does not, shut the engine off immediately and find out why. Let the engine idle for a minute and check underneath for leaks at the drain plug and filter.
  - title: Recheck the level and reset the reminder
    text: Shut the engine off, wait a few minutes for the oil to drain back, and recheck the level. Reset the oil life monitor or maintenance reminder as described in the owner's manual.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_dipstick.JPG?width=1280
    image_alt: Pulling out the engine oil dipstick by its handle
    image_credit: Dvortygirl / Wikimedia Commons
    image_license: CC-BY-SA-3.0
    image_source: https://commons.wikimedia.org/wiki/File:Engine_oil_dipstick.JPG
    image_width: 1280
    image_height: 960
  - title: Recycle the old oil
    photo_query: used motor oil recycling
    text: Pour the used oil into a sealed container. Most auto parts stores and municipal recycling centers accept used oil and filters free of charge. Never pour oil on the ground or down a drain.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-03
tags: [oil change, lube, filter, service]
---

The most common job on any vehicle and the best place to start. Follow the oil grade and
service interval in your owner's manual. Severe use such as towing, short trips or dusty
conditions usually calls for a shorter interval.

## If something goes wrong

- **Drain plug won't budge:** make sure you are turning counterclockwise as seen from the
  plug head. Use a six-point socket and a longer breaker bar rather than a 12-point socket,
  which can round the plug off.
- **Filter is stuck:** use a cap-style wrench that fits the filter's end flats. As a last
  resort, a filter can be driven around with a screwdriver punched through it — expect a mess.
- **Oil level reads too high:** drain the excess. Overfilling can aerate the oil and damage
  seals.
