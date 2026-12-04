---
title: Thermostat replacement
system: cooling-hvac
summary: Confirm a stuck thermostat, replace it with the air bleed at the top and the correct gasket, then refill and bleed the cooling system.
applies_to:
  generic: true
  requires: combustion
difficulty: 2
time_minutes: 150
specs: [coolant.type, coolant.capacity, torque.thermostat-housing]
tools:
  - Scan tool that shows coolant temperature (recommended)
  - Infrared thermometer (optional, for checking hose temperatures)
  - Socket set with extensions, and a torque wrench that reads low values
  - Hose clamp pliers and a hose pick or blunt screwdriver
  - Plastic gasket scraper and lint-free rags
  - Drain pan and a clean container if you will reuse the coolant
  - Spill-free coolant funnel kit
  - Nitrile gloves and eye protection
parts:
  - name: Thermostat
    notes: Same temperature rating and design as the original. On many engines it comes only as an assembly with its housing.
  - name: Thermostat gasket or O-ring
    notes: Usually included with the thermostat. Never reuse the old one.
  - name: Engine coolant
    notes: Type from the specifications table, to replace what is lost.
warnings:
  - Work only on a cold engine. Opening the cooling system while it is warm can spray boiling coolant.
  - Coolant is poisonous to people and pets. Catch it in a pan and clean up spills.
  - Electric cooling fans can start without warning. Keep hands and clothing clear of the fan and belts.
  - On a hybrid, switch the system off and check the READY light is out before you start, and leave the orange high-voltage cables alone.
steps:
  - title: Recognize the symptoms
    photo_query: car temperature gauge
    text: A thermostat stuck open makes the engine warm up slowly, the heater weak and the gauge read low, and often sets P0128. One stuck closed makes the engine overheat quickly while the upper radiator hose stays cool.
  - title: Confirm on the car
    photo_query: infrared thermometer radiator hose
    text: Check the coolant level first. Then start the cold engine and watch coolant temperature on a scan tool, and the upper hose with an infrared thermometer. The hose should stay cool until the engine reaches operating temperature, then heat up quickly as the thermostat opens.
    callout:
      type: note
      text: Codes for the coolant temperature sensor circuit (P0117, P0118) point to the sensor or its wiring, not the thermostat. Air trapped in the system can also cause overheating.
  - title: Find the thermostat
    photo_query: engine thermostat housing
    text: Follow the radiator hoses to the engine. On many engines the thermostat sits where the upper hose joins the engine (outlet side); on others it sits at the lower hose (inlet side). On some V engines it is buried under the intake manifold or other parts. Many newer engines use a plastic housing with the thermostat built in, sometimes with the temperature sensor or a heater element ("mapped" thermostat), and it is replaced as one unit.
  - title: Drain coolant below the thermostat
    photo_query: radiator drain petcock
    text: With the engine cold, open the radiator cap and drain coolant from the petcock until the level is below the thermostat housing. Use a clean pan if you plan to reuse coolant that isn't due for replacement.
  - title: Disconnect the hose and wiring
    photo_query: radiator hose removal
    text: Unplug any electrical connector on the housing. Release the hose clamp, then break the hose free by twisting it, or with a hose pick between the hose and the neck. Don't pry hard on a plastic neck. It snaps off.
  - title: Remove the housing and thermostat
    photo_query: thermostat housing bolts
    text: Remove the housing bolts and lift the housing off. Before you remove the thermostat, note which way it faces and where its air bleed hole or jiggle pin sits. The jiggle pin is usually at the top (12 o'clock).
  - title: Clean the sealing surfaces
    photo_query: thermostat housing gasket
    text: Remove all of the old gasket, O-ring and any sealant. Use a plastic scraper and a rag; metal scrapers and abrasive discs gouge aluminum and leave grit in the coolant. Check the housing for cracks and corroded sealing faces, and replace it if it is damaged.
  - title: Compare the new thermostat
    photo_query: car thermostat
    text: Check the new thermostat against the old one. The flange size, the opening temperature stamped on it, any bypass valve and the jiggle pin should all match. A thermostat with a different rating can cause a check-engine light or overheating.
  - title: Install the thermostat
    photo_query: thermostat jiggle valve
    text: Fit the thermostat facing the same way as the old one, normally with the wax pellet (sensing end) toward the engine, and with the air bleed or jiggle pin at the top. Seat it squarely in its recess with a new gasket or O-ring. Use sealant only where the vehicle maker calls for it, and then a thin bead.
    callout:
      type: caution
      text: A thermostat installed backward won't open properly and the engine will overheat. If it has a locating tab or a notch, make sure it engages.
  - title: Refit the housing
    photo_query: torque wrench engine
    text: Start the bolts by hand, making sure the thermostat stays seated. Tighten them evenly in several passes to the specified torque.
    torque: torque.thermostat-housing
    callout:
      type: caution
      text: Housing bolts take little torque. Overtightening cracks plastic housings and distorts aluminum ones, which then leak.
  - title: Reconnect the hose and wiring
    photo_query: radiator hose clamp
    text: Push the hose fully onto the neck, position the clamp behind the bead and plug in any connector. Close the radiator petcock.
  - title: Refill and bleed
    photo_query: spill free coolant funnel
    text: Refill with the specified coolant and bleed the air out as described in Coolant drain, fill and bleed, with the heater on full hot.
  - title: Check the repair
    photo_query: car temperature gauge
    text: Warm the engine up. The temperature should climb steadily and settle at normal, and the upper hose should get hot once the thermostat opens. Check the housing for leaks hot and again cold, since some only show at one temperature. Clear any trouble codes and recheck the coolant level after the engine has cooled.
tips:
  - title: Know what the computer is timing when it sets P0128
    text: >-
      P0128 doesn't test the thermostat directly. If it comes back after a new thermostat, log the coolant
      temperature on a scan tool from a cold start and check the sensor's reading against an infrared
      thermometer or thermocouple at the housing or upper hose. Then look for service bulletins and
      software updates before you replace more parts.
    why: >-
      During warm-up the engine computer watches both the clock and the coolant temperature, and compares
      them with what it expects for the outside temperature. If the coolant takes too long to reach the
      thermostat's regulating temperature, it sets the code. So anything that slows the warm-up can set it:
      a thermostat that opens too early, a temperature sensor or circuit that reads low, or even a new
      thermostat that opens a little faster than the original.
  - title: Test a mapped thermostat with an ohmmeter and a scan tool
    text: >-
      If the thermostat housing has an electrical connector, measure across its pins with the ignition off
      and the engine cold. A temperature sensor reads several thousand ohms; a thermostat heater reads only a
      few. To check the heater, warm the engine and switch it on with a bidirectional scan tool. The coolant
      temperature should drop as the thermostat opens.
    why: >-
      A mapped thermostat has an electric heater that helps it open. Powering the heater opens the valve
      before the coolant alone would, so the computer can run the engine cooler at full throttle and hotter
      the rest of the time. A heater has to pass current to make heat, so its resistance is low. A
      temperature sensor only signals, so its resistance is far higher.
    caution: >-
      Power the heater only with the scan tool, or the jumper method the service information gives. A
      jumper to the wrong pin can damage the wiring or the sensor.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: How to Install Thermostats in 10 Easy Steps
    url: https://pmmonline.co.uk/technical/install-thermostats-10-easy-steps/
    publisher: Professional Motor Mechanic (with Gates)
    type: article
    accessed: 2026-12-04
    notes: Cool engine; note orientation and jiggle pin position; clean the surfaces; inspect hoses, pump and cap; sensing element toward the coolant flow; sealant only if specified; torque evenly; check for leaks hot and cold.
  - title: How to work on computerized cooling systems in vehicles
    url: https://www.vehicleservicepros.com/service-repair/diagnostics-and-drivability/article/21260235/how-to-navigate-computerized-cooling-systems-in-vehicles
    publisher: Vehicle Service Pros (Motor Age)
    type: article
    locator: Dave Hobbs, March 31, 2022
    accessed: 2026-12-04
    notes: Bypass valves; jiggle pin at 12 o'clock; mapped (electrically heated) thermostats and housings with a built-in temperature sensor; many modern thermostats open above 220 °F (104 °C), so test them on the car. P0128 logic (the ECM compares warm-up time and coolant temperature with ambient temperature; slow warm-up from an ECT or cooling system fault; a thermostat's opening rate; calibration updates); ohmmeter check (sensor several thousand ohms, heater a few ohms); energizing the heater with a scan tool or jumpers; cooler running at wide-open throttle, hotter otherwise.
  - title: Radiator (engine cooling)
    url: https://en.wikipedia.org/wiki/Radiator_(engine_cooling)
    publisher: Wikipedia
    type: wiki
    locator: "Automobiles and motorcycles: Temperature control"
    accessed: 2026-12-04
    notes: How the wax-pellet thermostat routes coolant past the radiator until the engine is warm.
tags: [thermostat, overheating, no heat, slow warm-up, P0128, coolant, temperature gauge]
---

The thermostat is a valve between the engine and the radiator. A wax pellet inside it keeps the
valve closed while the engine is cold so it warms up quickly, then opens it to let coolant reach the
radiator. Thermostats fail in two ways:

- **Stuck open:** the engine takes a long time to warm up, the heater blows lukewarm air, the
  engine runs less efficiently and the check-engine light may come on with P0128.
- **Stuck closed:** the engine overheats, often within minutes. Stop driving at once, because
  overheating can damage the cylinder head and the head gasket.

Many late-model thermostats open above the boiling point of water at normal pressure. The old
"boil it in a pan" test can't prove them good, so judge the thermostat by how the engine warms up.

## If something goes wrong

- **Leak at the housing:** the gasket is pinched or the housing is warped or cracked. Don't keep
  tightening the bolts. Take it apart and fix the cause.
- **Still runs cold or overheats:** check that the thermostat isn't in backward, then look for air
  in the system, a slipping fan or a weak water pump.
