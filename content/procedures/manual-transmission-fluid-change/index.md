---
title: Manual transmission fluid change
system: transmission
summary: Drain a manual gearbox or transaxle through its drain plug and refill it through the fill plug with the specified fluid until it reaches the bottom of the fill hole.
applies_to:
  generic: true
  requires: manual
difficulty: 2
time_minutes: 60
specs: [mtf.type, mtf.capacity, torque.mtf-drain-plug, torque.mtf-fill-plug]
tools:
  - Sockets, wrenches, hex bits or a square-drive extension to fit the drain and fill plugs
  - Breaker bar
  - Torque wrench
  - Fluid transfer pump (hand pump that fits the bottle) or a squeeze bottle with a hose
  - Drain pan
  - Floor jack and four jack stands, or a lift, and wheel chocks
  - Wire brush and rags
  - Safety glasses and nitrile gloves
parts:
  - name: Manual transmission fluid
    notes: Only the type in the specifications table. Quantity from the drain and refill figure.
  - name: Drain and fill plug sealing washers
    notes: Replace crush washers every time. Some plugs use thread sealant instead; follow the manufacturer.
warnings:
  - Never work under a vehicle supported only by a jack. Use jack stands or a lift on a solid, level surface.
  - Gear oil and fluid can be hot after a drive. Let the transmission cool until it is warm, not hot.
  - Use only the fluid the manufacturer specifies. Manual gearboxes take very different fluids, and the wrong one can make shifting stiff or wear the synchronizers.
steps:
  - title: Find the right plugs
    photo_query: manual transmission drain plug
    text: On a front-wheel-drive car the transaxle sits at one end of the engine; on a rear-wheel-drive vehicle the gearbox is behind the engine. Find the fill (check) plug on the side of the case, at the height the fluid should reach, and the drain plug at the bottom. Some transmissions have a separate filler bolt above the check bolt.
    callout:
      type: caution
      text: Do not confuse the transmission plugs with the engine oil drain plug, a separate differential or a transfer case on four-wheel-drive vehicles. Those hold their own fluids.
  - title: Warm the fluid
    photo_query: car driving road
    text: Drive a few miles so the fluid flows freely, then park and let it cool until it is warm rather than hot.
  - title: Raise the vehicle level
    photo_query: car on four jack stands
    text: Set the parking brake and chock the wheels. Raise the vehicle onto four jack stands, or a lift, so it sits level front to rear and side to side. The fill hole sets the fluid level, so a tilted vehicle gives the wrong amount.
  - title: Remove the fill plug first
    photo_query: transmission fill plug removal
    text: Clean around the fill plug with a wire brush, then loosen and remove it.
    callout:
      type: warning
      text: Always open the fill plug before the drain plug. If the fill plug is seized and you have already drained the fluid, the vehicle cannot be driven until you get it out.
  - title: Drain the fluid
    photo_query: draining gear oil
    text: Place the drain pan and remove the drain plug. Let the fluid drain until it drips; thick gear oil drains slowly, especially when cool.
    callout:
      type: note
      text: If there is no drain plug, the fluid is usually extracted through the fill hole with a suction pump and hose.
  - title: Check the drain plug magnet
    photo_query: magnetic drain plug metal
    text: Wipe the magnet on the drain plug clean and look at what was on it. Chips or flakes of metal, rather than a fine paste, point to worn or broken parts inside.
  - title: Refit the drain plug
    photo_query: torque wrench drain plug
    text: Clean the plug and the sealing face on the case, fit a new washer and thread the plug in by hand. Tighten it to the specified torque.
    torque: torque.mtf-drain-plug
  - title: Fill to the bottom of the fill hole
    photo_query: transmission fluid pump
    text: Push the pump hose into the fill hole and pump in the specified fluid slowly until it starts to run out of the hole. Let the excess run out until it stops; the fluid should then sit level with the bottom edge of the hole. The amount should be close to the drain and refill figure in the specifications table.
    callout:
      type: tip
      text: On a transmission with a separate filler bolt, add fluid through the filler bolt hole until it runs out of the check bolt hole.
  - title: Refit the fill plug
    photo_query: transmission fill plug
    text: Fit a new washer on the fill plug, thread it in by hand and tighten it to the specified torque. Wipe the case clean so you can spot any leak later.
    torque: torque.mtf-fill-plug
  - title: Test drive and check for leaks
    photo_query: car gear shift manual
    text: Lower the vehicle and drive it through all the gears, including reverse. Then check both plugs for leaks.
  - title: Recycle the old fluid
    photo_query: used oil recycling
    text: Pour the used fluid into a sealed container and take it to an auto parts store or recycling center that accepts used oil. Never pour it on the ground or down a drain.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: 2003 CL Online Reference Owner's Manual
    url: https://techinfo.honda.com/rjanisis/pubs/om/CL0303/CL0303O00250A.pdf
    publisher: American Honda Motor Co. (Acura)
    type: owners-manual
    locator: "Transmission Fluid: 6-speed Manual Transmission, Maintenance p. 251"
    accessed: 2026-12-04
    notes: Level checked at operating temperature on level ground at the check bolt; add Honda MTF through the filler bolt until it runs out of the check bolt hole; motor oil only as a temporary substitute; drain and refill on the maintenance schedule.
  - title: Gear oil
    url: https://en.wikipedia.org/wiki/Gear_oil
    publisher: Wikipedia
    type: wiki
    locator: API ratings
    accessed: 2026-12-04
    notes: Most modern gearboxes take GL-4 and separate differentials GL-5; sulfur and phosphorus additives can corrode yellow-metal synchronizers, and GL-5 is not necessarily a substitute for GL-4.
  - title: Borg-Warner T-5 transmission
    url: https://en.wikipedia.org/wiki/Borg-Warner_T-5_transmission
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: World Class T-5 units are filled with automatic transmission fluid, earlier standard units with 50W gear oil. An example of how fluids differ.
tags: [manual transmission fluid, MTF, gear oil, gearbox oil, transaxle, fill plug, drain plug, GL-4, GL-5, hard shifting, service]
---

A manual gearbox needs fresh fluid now and then because the gears and synchronizers shed fine
metal into it and its additives wear out. Change it at the interval in the maintenance schedule,
or the severe-service interval if you tow or drive hard. Stiff or notchy shifting when cold can be a sign of old or
wrong fluid, though fresh fluid will not fix worn synchronizers.

Manual gearboxes take very different fluids. Many use an API GL-4 gear oil, some use a maker's
own manual transmission fluid, and some use automatic transmission fluid. A GL-5 oil meant for
differentials is not a safe substitute for GL-4: its additives can attack the brass parts of the
synchronizers, and its lower friction can change how they grip. Check the specifications table and use exactly that fluid. On many front-drive
transaxles the same fluid also lubricates the differential.

The clutch hydraulics have their own fluid, usually brake fluid in a reservoir under the hood.
This job does not touch them.

## If something goes wrong

- **Fill plug won't come out:** use a six-point socket or the correct square drive and a breaker
  bar. Do not drain until it is out.
- **Fluid keeps dribbling out of the fill hole:** it may be overfilled, or the vehicle may not be
  level. Level the vehicle and let the excess drain.
- **Hard shifting after the change:** check that the fluid type matches the specification and the
  level is at the bottom of the fill hole.
