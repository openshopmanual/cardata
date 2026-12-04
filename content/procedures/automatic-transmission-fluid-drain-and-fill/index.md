---
title: Automatic transmission fluid drain and fill
system: transmission
summary: Drain the automatic or CVT fluid through the drain plug or by removing the pan, replace the filter where it is serviceable, refill with the same amount of the specified fluid and set the level at the correct temperature.
applies_to:
  generic: true
  requires: automatic
difficulty: 3
time_minutes: 120
specs: [atf.type, atf.capacity, atf.check-temperature, torque.atf-drain-plug, torque.atf-fill-plug]
tools:
  - Vehicle lift, or a floor jack and four jack stands, and wheel chocks
  - Large drain pan and a marked container to measure what drains out
  - Sockets, hex or Torx bits for the drain, fill and check plugs and the pan bolts
  - Torque wrench (an inch-pound wrench for pan bolts)
  - Fluid pump, or a long funnel for a dipstick tube
  - OBD-II scan tool that shows transmission fluid temperature
  - Plastic gasket scraper and lint-free rags (pan removal only)
  - Safety glasses and nitrile gloves
parts:
  - name: Automatic transmission or CVT fluid
    notes: The type in the specifications table. Buy a quart or liter more than the drain and refill amount.
  - name: Drain plug gasket or crush washer
  - name: Fill and check plug gaskets or O-rings
    notes: Sealed units without a dipstick.
  - name: Filter and pan gasket, or a pan with an integrated filter
    notes: Only if you remove the pan. Some makers also call for new pan bolts.
warnings:
  - Never work under a vehicle supported only by a jack. Use a lift or jack stands on a solid, level surface.
  - Hot fluid can cause serious burns. Let a fully warmed transmission cool until it is warm, not hot, before opening it.
  - Never start the engine, or tow the vehicle, with the fluid drained. Refill before starting.
  - Use only the fluid in the specifications table, and no additives or cleaners. Automatic, CVT and dual-clutch fluids are not interchangeable.
  - Work on hybrid transaxles should be left to someone trained on high-voltage systems. Never touch or pry against the orange high-voltage cables.
steps:
  - title: Check the schedule and the level first
    photo_query: transmission dipstick
    text: Look up the fluid service interval in the owner's manual; towing, heavy loads and hot climates often call for a shorter one. Check the fluid level and condition before you start (see Automatic transmission fluid level check). If the old fluid is low, find the leak as well.
    callout:
      type: note
      text: Dual-clutch gearboxes, some CVTs and hybrid transaxles have their own drain, fill and level procedures, and some need a scan tool. Follow the manufacturer's procedure for these.
  - title: Warm the fluid and raise the vehicle level
    photo_query: car on jack stands
    text: Drive a few miles so the fluid flows freely, then let it cool until it is warm rather than hot. Raise the vehicle so it sits level, on a lift or four jack stands, with the parking brake set.
  - title: Work out how it drains and fills
    photo_query: automatic transmission pan
    text: Find the drain plug in the pan or case. Some pans have no drain plug and must be removed to drain. Units without a dipstick also have a fill plug, higher on the case, and a check plug. On some, the check opening is an overflow tube in the drain hole; the manufacturer's procedure says whether it comes out for draining.
    callout:
      type: caution
      text: Make sure you are draining the transmission, not the engine oil pan. On a sealed unit, loosen the fill plug before you drain anything, so you know you can refill.
  - title: Drain the fluid
    photo_query: draining transmission fluid
    text: Place the drain pan and remove the drain plug, and the overflow tube if the procedure calls for it. Let the fluid drain until it drips, then pour it into the measuring container and note how much came out.
  - title: Inspect the old fluid
    photo_query: transmission drain plug magnet
    text: Smell the fluid and look at it, and at any magnet on the drain plug or in the pan. A burnt smell, chips or metal fragments mean the transmission is damaged and should be checked by a transmission shop.
  - title: Replace the filter (pan removal only)
    photo_query: automatic transmission filter pan
    text: If the filter is in the pan, remove the pan bolts in the order the manufacturer gives, lower the pan carefully and replace the filter and its seal. Clean the pan and its magnet. A plastic pan with a built-in filter is replaced as a unit. Many sealed units have an internal filter that is not changed in a routine service.
  - title: Refit the pan and the drain plug
    photo_query: transmission pan bolts torque
    text: Clean the sealing faces and fit the pan with a new gasket, starting every bolt by hand and tightening them in sequence to the specified torque. Refit the overflow tube if you removed it, then the drain plug with a new gasket.
    torque: torque.atf-drain-plug
    callout:
      type: caution
      text: Pan bolts take a low torque and strip easily. Use an inch-pound torque wrench.
  - title: Refill
    photo_query: filling transmission fluid
    text: Add the same amount of the specified fluid that came out, through the dipstick tube or the fill hole. Compare it with the drain and refill figure in the specifications table; the total capacity is larger because fluid stays inside.
  - title: Set the level
    photo_query: scan tool transmission temperature
    text: Start the engine and let it idle. Hold the brake and move the shifter slowly through every position, pausing in each, then return to Park. When the fluid is in the specified temperature range, set the level by the dipstick or at the check plug as described in Automatic transmission fluid level check. Refit the fill and check plugs with new seals.
    torque: torque.atf-fill-plug
  - title: Test drive and recheck
    photo_query: transmission fluid leak
    text: Check for leaks at the drain plug and pan, then road-test the vehicle. Recheck the level at the correct temperature after the drive and correct it if needed.
  - title: Repeat for a fuller change
    photo_query: automatic transmission fluid
    text: A drain and refill replaces only part of the fluid; the rest stays in the torque converter, cooler and valve body. To replace most of it, repeat the drain and refill after a short drive. Some makers call for several in a row; the vehicle's service information says how many.
  - title: Recycle the old fluid
    photo_query: used oil recycling
    text: Pour the used fluid into a sealed container and take it to an auto parts store or a recycling center that accepts used oil. Never pour it on the ground or down a drain.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: How to Change the Transmission Oil on a Passenger Car
    url: https://aftermarket.zf.com/sg/aftermarket-portal/for-workshops/useful-tips/transmission-oil-change-pc/
    publisher: ZF Aftermarket
    type: parts-maker
    locator: "1. Before changing the oil to 10. Switching off the engine"
    accessed: 2026-12-04
    notes: Never run the engine or tow without oil; burnt smell, chips or metal fragments mean damage; metal pans take a new filter and seal, plastic pans with integrated filters are replaced as a unit; new pan screws tightened in sequence; no additives; fill at the specified oil temperature; shorter intervals for towing and hard driving.
  - title: 2003 CL Online Reference Owner's Manual
    url: https://techinfo.honda.com/rjanisis/pubs/om/CL0303/CL0303O00250A.pdf
    publisher: American Honda Motor Co. (Acura)
    type: owners-manual
    locator: "Transmission Fluid: Automatic Transmission, Maintenance p. 250"
    accessed: 2026-12-04
    notes: To flush the transmission thoroughly, drain and refill, drive a short distance, three times, then drain and refill a final time.
  - title: Where is the dipstick?
    url: https://www.fenderbender.com/running-a-shop/operations/article/33027603/where-is-the-dipstick
    publisher: FenderBender (Wayne Colonna)
    type: article
    accessed: 2026-12-04
    notes: October 2015. Drain plug with an overflow (check-level) pipe in the pan; fill plug on the case; vehicle kept level; fluid temperature on a scan tool; refill amount after a pan drain well below that after a converter replacement.
  - title: Automatic Transmission Servicing
    url: https://www.vehicleservicepros.com/service-repair/the-garage/article/21182881/automatic-transmission-servicing
    publisher: Vehicle Service Pros (John Kelly)
    type: article
    accessed: 2026-12-04
    notes: January 2020. Sealed units still need the level set correctly after any service; fluid temperature with a scan tool; check-plug method.
tags: [transmission fluid change, ATF, automatic transmission, CVT, drain and fill, transmission filter, transmission pan, sealed transmission, service]
---

Automatic transmission fluid breaks down with heat and use, and towing, heavy loads, hot weather
and hard driving age it faster. Changing it at the interval in the maintenance schedule helps the
transmission shift properly and last. Many newer transmissions are described as filled for life,
but some makers still list a fluid change for severe service.

A drain and fill needs no special equipment, but it replaces only part of the fluid, so a full
change takes two or three rounds. Fresh fluid will not repair worn clutches or a damaged
transmission: if it already slips or the old fluid is burnt and full of debris, have it diagnosed
first.

## If something goes wrong

- **Fluid level is wrong after refilling:** set it again at the correct temperature. Reading it
  too hot or too cold gives a false level.
- **Pan leaks after refitting:** the gasket may be pinched or the bolts uneven. Drain, clean the
  faces and refit with a new gasket, tightening in sequence.
- **Shifting is worse after the change:** confirm the fluid type and the level first. If both
  are right, have the transmission checked.
