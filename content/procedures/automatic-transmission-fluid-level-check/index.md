---
title: Automatic transmission fluid level check
system: transmission
summary: Check the automatic or CVT fluid level at the temperature the manufacturer specifies, with the dipstick or, on sealed units with no dipstick, at the check plug, and top up with the specified fluid.
applies_to:
  generic: true
  requires: automatic
difficulty: 2
time_minutes: 45
specs: [atf.type, atf.check-temperature, torque.atf-fill-plug]
tools:
  - Clean, lint-free rag
  - Long, narrow funnel (for a dipstick tube)
  - OBD-II scan tool that shows transmission fluid temperature (essential for sealed units)
  - Sockets, hex or Torx bits to fit the fill and check plugs (sealed units)
  - Fluid pump or squeeze bottle with a hose (sealed units)
  - Drain pan
  - Vehicle lift, or a floor jack and four jack stands, and wheel chocks (sealed units)
  - Torque wrench
  - Safety glasses and nitrile gloves
parts:
  - name: Automatic transmission or CVT fluid
    notes: Only the type in the specifications table.
  - name: Fill and check plug gaskets or O-rings
    notes: Sealed units. Replace if the plugs use crush washers or the seals are damaged.
warnings:
  - Use only the fluid in the specifications table. Automatic, CVT and dual-clutch fluids are not interchangeable, and the wrong one can damage the transmission.
  - A level that is too high or too low, or a level set at the wrong fluid temperature, can damage the transmission.
  - The check on a sealed unit is done underneath with the engine running. Support the vehicle level on a lift or four jack stands, set the parking brake, keep clear of the exhaust and cooling fan, and never get under a vehicle held only by a jack.
  - Hot fluid can burn. Wear gloves and eye protection when you open a check plug.
  - On a hybrid, do not touch or pry against the orange high-voltage cables, which often run along the transaxle.
steps:
  - title: Find out which kind you have
    photo_query: transmission dipstick
    text: Look in the owner's manual and under the hood. Many automatics have a dipstick, often with a brightly colored handle, toward the back of the engine bay. Many newer ones have none; their level is checked at a plug on the side or bottom of the case. Some have a dipstick tube with a cap but no dipstick, and need the manufacturer's gauge.
    callout:
      type: note
      text: Dual-clutch gearboxes and hybrid transaxles often have their own fluids and check procedures, sometimes needing a scan tool. Follow the manufacturer's procedure for these.
  - title: Bring the fluid to the check temperature
    photo_query: scan tool transmission temperature
    text: The level must be read with the fluid in the temperature range the manufacturer gives (see the specifications table). Fluid expands as it warms, so the same amount reads higher when hot. Read the transmission fluid temperature on a scan tool; some vehicles can also show it on the dash in a service mode. Dipstick units are usually checked at normal operating temperature after a drive of several miles. Sealed units often use a cooler window, so drive briefly or let the vehicle cool until it is in range.
    callout:
      type: note
      text: Engine coolant temperature and the cooling fan do not tell you the transmission fluid temperature. Measure it.
  - title: Park level and cycle the shifter
    photo_query: automatic shifter park
    text: Park on level ground, or raise the vehicle so it sits level. Set the parking brake. Unless the manufacturer says otherwise, leave the engine idling, hold the brake and move the shifter slowly through every position, pausing in each, then return to Park.
    callout:
      type: note
      text: Some makers check with the engine off. Many Hondas and Acuras, for example, are checked with the engine fully warmed up and then switched off. Use the conditions in your owner's manual.
  - title: Dipstick units — read the level
    photo_query: transmission dipstick fluid level
    text: Pull the dipstick, wipe it clean, push it fully back in and pull it again. Read the level against the band for the fluid's temperature (HOT or COLD where both are marked). Look at the fluid on the rag as well.
    callout:
      type: caution
      text: A burnt smell, very dark fluid, or metal flakes and chips mean the transmission needs to be checked. Adding fluid will not fix it.
  - title: Dipstick units — top up if needed
    photo_query: adding transmission fluid funnel
    text: If the level is low, add the specified fluid through the dipstick tube with a funnel, a little at a time. Wait, cycle the shifter again and recheck after each addition. Stop at the top of the correct band.
  - title: Sealed units — find the check and fill plugs
    photo_query: transmission fill plug
    text: With the vehicle level and supported, find the check plug, also called the level or overflow plug, low on the case or in the pan, and the fill plug, higher up on the case. On some designs the check opening is a standpipe inside the drain plug, opened by removing a smaller plug from its center.
    callout:
      type: caution
      text: Line-pressure test plugs, band adjusters and other bolts can look just like fill and check plugs. Opening the wrong one can lose fluid or knock the transmission out of adjustment. Confirm the locations for your vehicle before loosening anything.
  - title: Sealed units — loosen the fill plug first
    photo_query: transmission fill plug
    text: Loosen and remove the fill plug before opening the check plug, so you know you can add fluid if the level turns out to be low.
  - title: Sealed units — open the check plug
    photo_query: transmission check plug
    text: With the engine idling in Park and the fluid temperature inside the specified window, remove the check plug with a drain pan underneath. If fluid runs out in a thin stream that slows to a drip, the level is correct. If nothing comes out, pump the specified fluid into the fill hole until it begins to run out of the check hole, then let it slow to a drip.
    callout:
      type: caution
      text: Watch the temperature. Fluid above the window has expanded and runs out freely, making a correct level look high; letting it drain then leaves the transmission low once it cools.
  - title: Sealed units — refit the plugs
    photo_query: torque wrench transmission plug
    text: Refit the check plug and the fill plug with new gaskets or O-rings where required and tighten them to the specified torque. Switch off the engine, wipe the case clean and lower the vehicle.
    torque: torque.atf-fill-plug
  - title: Find out where the fluid went
    photo_query: transmission fluid leak
    text: A transmission does not use up fluid. If you had to add more than a little, look for a leak at the pan gasket, the cooler lines, the axle or driveshaft seals and the plugs, and fix it.
tips:
  - title: Idling in the driveway to warm the fluid
    avoid: true
    why: >-
      The engine warms up quickly, so it seems the transmission must be warm too. Its fluid heats far more slowly at
      idle. In one test, a front-wheel-drive car needed about 40 minutes of idling to bring its fluid to 180 °F
      (82 °C), and a rear-wheel-drive vehicle had only reached 150 °F (66 °C) after an hour. Cool fluid has shrunk, so
      it reads low against a HOT mark, and topping it up to that mark overfills the transmission once the fluid
      reaches temperature.
    text: >-
      Drive the vehicle for several miles to heat the fluid, then confirm its temperature with a scan tool or a
      multimeter's temperature probe before you read the level.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Automatic Transmission Servicing
    url: https://www.vehicleservicepros.com/service-repair/the-garage/article/21182881/automatic-transmission-servicing
    publisher: Vehicle Service Pros (John Kelly)
    type: article
    accessed: 2026-12-04
    notes: >-
      January 2020. Many makers omit the dipstick but the level still needs checking after leaks or repairs; some tubes
      need a dealer gauge; check plugs vs look-alike line-pressure plugs; measure fluid temperature with a scan tool,
      not coolant temperature; hot fluid makes a check-plug level look high. Idling heats the fluid slowly (about
      40 minutes to 180 °F in one FWD car, only 150 °F after 60 minutes in a RWD vehicle); drive several miles, then
      confirm with a scan tool or a multimeter temperature probe.
  - title: Where is the dipstick?
    url: https://www.fenderbender.com/running-a-shop/operations/article/33027603/where-is-the-dipstick
    publisher: FenderBender (Wayne Colonna)
    type: article
    accessed: 2026-12-04
    notes: October 2015. Overflow (check-level) pipe in the pan, fill plug higher on the case, vehicle raised level, scan tool for fluid temperature, CVT fill and check windows, look-alike band anchor bolts.
  - title: How to Change the Transmission Oil on a Passenger Car
    url: https://aftermarket.zf.com/sg/aftermarket-portal/for-workshops/useful-tips/transmission-oil-change-pc/
    publisher: ZF Aftermarket
    type: parts-maker
    locator: "8. Checking the oil temperature; 9. Checking the fill level"
    accessed: 2026-12-04
    notes: Level checked at a set oil temperature (40 °C max. for the 8HP); fill until it runs out of the hole; over- or underfilling, or checking at the wrong temperature, can damage the transmission.
  - title: 2003 CL Online Reference Owner's Manual
    url: https://techinfo.honda.com/rjanisis/pubs/om/CL0303/CL0303O00250A.pdf
    publisher: American Honda Motor Co. (Acura)
    type: owners-manual
    locator: "Transmission Fluid: Automatic Transmission, Maintenance pp. 250–251"
    accessed: 2026-12-04
    notes: Example of a dipstick check made with the engine at operating temperature and then shut off.
tags: [transmission fluid, ATF, automatic transmission, CVT, fluid level, dipstick, sealed transmission, check plug, overflow plug, slipping, P0715, P0741]
---

Automatic transmission fluid (ATF) does three jobs at once: it lubricates the gears, carries the
heat away and supplies the hydraulic pressure that applies the clutches. A low level can cause
slipping, delayed or harsh shifts and overheating. Too much fluid can foam or be pushed out of the
vent. Both can damage the transmission.

Many newer automatics and CVTs have no dipstick and are described as filled for life. The level
still needs checking after a leak, a shifting problem or any repair that opens the transmission,
and it only reads correctly at the right fluid temperature. CVTs are checked the same way as
other automatics but need their own CVT fluid. Some, such as certain Nissan CVTs, use a fill
procedure with a special charging tool.

## If something goes wrong

- **Level reads differently every time:** the fluid temperature is probably changing. Recheck
  inside the specified window with the engine idling and the vehicle level.
- **Fluid pours out of the check hole:** the fluid may be too hot, or the transmission
  overfilled. Let it cool into the window and check again before draining any.
- **You cannot tell which plug is which:** stop and confirm the locations for your vehicle. A
  transmission shop can do the check on a lift with the right tools.
