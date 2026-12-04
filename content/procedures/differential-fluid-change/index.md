---
title: Differential fluid change
system: driveline
summary: Drain and refill the gear oil in a rear or front axle differential, or an all-wheel-drive rear drive unit, through its plugs or by removing the cover.
applies_to:
  generic: true
difficulty: 2
time_minutes: 60
specs: [differential-fluid.type, differential-fluid.capacity, torque.differential-drain-plug, torque.differential-fill-plug]
tools:
  - Floor jack and four jack stands (the vehicle must sit level), or a lift
  - Socket set; many fill plugs take the square drive of a 3/8 in or 1/2 in ratchet directly
  - Drain pan
  - Gear oil pump, or squeeze bottles with a length of hose
  - Torque wrench
  - Gasket scraper and brake parts cleaner (axles drained by removing the cover)
  - Nitrile gloves and old clothes
parts:
  - name: Differential gear oil
    notes: Grade, specification and quantity from the specifications table.
  - name: Limited-slip friction modifier
    notes: Only if the vehicle maker calls for it and the gear oil does not already contain it.
  - name: Drain and fill plug washers or thread sealant
    notes: Whatever the plugs used originally.
  - name: Cover gasket or silicone gasket maker
    notes: Only for axles with no drain plug.
warnings:
  - Never work under a vehicle supported only by a jack.
  - Gear oil can be hot after a drive. Let it cool enough to handle before you open the plugs.
  - Used gear oil smells strongly of sulfur and stains clothing. Wear gloves and old clothes.
  - Use only the gear oil the manufacturer specifies. Clutch-type limited-slip differentials chatter and wear on oil without the right friction modifier.
steps:
  - title: Find the differentials and their fluids
    photo_query: rear differential
    text: "Rear-wheel-drive vehicles have a differential in the rear axle. 4WD trucks have a second one in the front axle. All-wheel-drive vehicles usually have a rear drive unit and a power transfer unit at the front, each with its own oil. Each may need a different fluid: check the specifications table."
    callout:
      type: note
      text: On most front-wheel-drive cars the differential sits inside the transaxle and shares the transmission's fluid. Service it with the transmission fluid, not here.
  - title: Warm the oil and level the vehicle
    photo_query: car on jack stands
    text: Drive a few miles so the oil flows and drains more completely. Park on level ground, then raise the vehicle and support it level on four jack stands. The fill level is set by the fill hole, so a tilted vehicle gives a wrong level.
  - title: Remove the fill plug first
    photo_query: differential fill plug
    text: Clean around the fill plug, usually on the front or side of the housing about halfway up, and remove it.
    callout:
      type: caution
      text: Always make sure the fill plug comes out before you drain anything. If you drain first and the fill plug is seized, the vehicle can't be driven until you free it.
  - title: Drain the oil
    photo_query: differential cover removal
    text: "With a drain plug: put the pan underneath, remove the plug and let the oil drain. With no drain plug: remove all the cover bolts except two at the top, loosen those, and carefully pry the bottom of the cover away to let the oil out. Then remove the cover."
  - title: Inspect the oil and the magnet
    photo_query: magnetic drain plug metal
    text: A thin gray paste on the drain plug's or cover's magnet is normal wear. Metal chips, chunks, or oil full of glitter mean gear or bearing damage. Have the differential inspected. Milky oil means water got in.
  - title: Refit the drain plug or cover
    photo_query: differential cover gasket
    text: Clean the drain plug, fit a new washer or sealant as originally used and tighten it to the specified torque. For a cover, scrape every trace of old gasket and sealant off the cover and the housing and clean both with brake parts cleaner. Fit a new gasket, or run an unbroken bead of silicone gasket maker inside the bolt holes. Tighten the bolts in a criss-cross pattern in stages to the specified torque.
    torque: torque.differential-drain-plug
    callout:
      type: note
      text: If you used silicone gasket maker, let it cure for the time on its label before filling.
  - title: Add friction modifier if needed
    photo_query: limited slip additive
    text: On a clutch-type limited-slip differential, add the friction modifier the manufacturer specifies through the fill hole, unless the gear oil already contains it.
    callout:
      type: note
      text: Some trucks with a locking differential behave like an ordinary open differential until a wheel slips. Go by the axle code or the owner's manual, not by how the wheels turn.
  - title: Fill to the correct level
    photo_query: filling differential gear oil
    text: Pump the specified gear oil into the fill hole until it starts to dribble out. On most axles the correct level is the bottom edge of the fill hole. If the service information gives a different level or a set quantity, follow it.
  - title: Refit the fill plug
    photo_query: differential fill plug
    text: Clean the fill plug, fit a new washer or sealant and tighten it to the specified torque.
    torque: torque.differential-fill-plug
  - title: Check for leaks and recycle the oil
    photo_query: used oil recycling
    text: Lower the vehicle, drive a short distance and check the plugs and cover for leaks. Pour the old oil into a sealed container and take it to a recycling center.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Six steps to changing rear differential fluid
    url: https://www.mobil.com/en/lubricants/for-personal-vehicles/auto-care/vehicle-maintenance/six-steps-to-changing-rear-differential-fuid
    publisher: Mobil
    type: parts-maker
    notes: Use only the gear oil specified for the differential; limited-slip units need the correct friction modifiers; fill until oil starts to dribble from the fill hole; intervals from the owner's or service manual.
    accessed: 2026-12-04
  - title: "Know-How Notes: How To Service Your Differential"
    url: https://knowhow.napaonline.com/know-how-notes-how-to-service-your-differential/
    publisher: NAPA Know How (NAPA Auto Parts)
    type: article
    notes: >-
      Most axles drain by removing the cover; check the magnet for metal; clean off all old gasket material; tighten
      the cover bolts criss-cross; fill until fluid trickles from the fill port. Clutch-type limited-slip units need an
      additive that some gear oils already contain. Towing shortens the change interval sharply.
    accessed: 2026-12-04
  - title: Gear oil
    url: https://en.wikipedia.org/wiki/Gear_oil
    publisher: Wikipedia
    type: wiki
    locator: API ratings
    notes: Hypoid axle gears need extreme-pressure additives; API GL-5 is the usual axle rating; GL-5 is not a safe substitute where GL-4 is specified.
    accessed: 2026-12-04
tags: [differential, gear oil, rear axle, front axle, limited slip, awd, 4wd, rear drive unit, fluid change]
---

A differential lets the wheels on one axle turn at different speeds through a turn. Its hypoid
gears run in thick gear oil with extreme-pressure additives, which breaks down with heat and
mileage. There is no filter, so changing the oil is the only maintenance it gets.

Change it at the interval in the owner's manual. Use the severe-service interval if you tow, haul
heavy loads or drive off-road, because heat is what wears the oil out. A clutch-type limited-slip
differential that chatters or shudders in tight turns often needs fresh oil with the right friction
modifier. A whine that changes between accelerating and coasting usually means worn gears, which new
oil won't fix.
