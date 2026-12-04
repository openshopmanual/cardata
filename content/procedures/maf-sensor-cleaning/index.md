---
title: Mass airflow (MAF) sensor cleaning
system: engine-management
summary: Remove the mass airflow sensor from the intake duct, clean its sensing element with MAF sensor cleaner, let it dry and refit it.
applies_to:
  generic: true
  requires: combustion
difficulty: 1
time_minutes: 30
specs: []
tools:
  - MAF sensor cleaner (aerosol)
  - Screwdriver, or Torx or security Torx bits, to fit the sensor's screws
  - Pliers or a nut driver for hose clamps, if the sensor sits in a housing between two hoses
  - Flashlight
  - Clean shop towel or paper towel
  - Safety glasses and nitrile gloves
  - OBD-II scan tool (to clear codes and view MAF readings)
parts:
  - name: Sensor O-ring or seal
    notes: Only if the old one is torn, flattened or hard.
warnings:
  - MAF cleaner is flammable. Work with the engine off and cool, in a ventilated area away from sparks and flames.
  - Use only cleaner made for MAF sensors. Brake cleaner, carburetor cleaner and household solvents can damage the sensing element and its plastic.
  - Never touch the sensing wires or film, wipe them, or blow on them with compressed air. They are fragile and break easily.
steps:
  - title: Find the sensor
    photo_query: mass air flow sensor
    text: The MAF sensor sits in the intake duct between the air filter box and the throttle body, with an electrical connector on it. Most also contain the intake air temperature sensor.
    callout:
      type: note
      text: Not every engine has one. Speed-density engines work out airflow from a manifold pressure (MAP) sensor instead, and many turbocharged engines use both. If there is no sensor in the duct, this job does not apply.
  - title: Switch everything off
    photo_query: car ignition key
    text: Turn the engine off and remove the key, or switch a push-button vehicle fully off. On a hybrid, make sure the READY light is out so the engine cannot start by itself.
  - title: Unplug the connector
    photo_query: mass air flow sensor connector
    text: Press or lift the connector's locking tab and pull the connector off by its body, not by the wires.
  - title: Remove the sensor
    photo_query: removing MAF sensor
    text: Most sensors are a plug-in element held into the duct or the air box by two screws, often Torx or security Torx. Remove the screws and pull the sensor straight out by its plastic body. Where the sensor is a complete tube between two hoses, loosen the clamps and lift the whole housing out. Note which way it faces.
  - title: Inspect the sensor and the air filter
    photo_query: dirty MAF sensor
    text: Look at the sensing wires or plate for dust, oil film or debris, without touching them. Check the air filter while the duct is open. A dirty, torn or poorly seated filter, or an over-oiled reusable filter, is a common reason the sensor got dirty in the first place.
  - title: Spray the sensing element
    photo_query: MAF sensor cleaner spray
    text: Hold the sensor over a towel. From about 4–6 inches (10–15 cm), spray the hot wires or hot plate with 10–15 short bursts, turning the sensor so every side of the element is covered.
    callout:
      type: caution
      text: Do not let the spray straw or anything else touch the element.
  - title: Let it dry completely
    photo_query: mass air flow sensor
    text: Set the sensor on a clean towel and let it air-dry until no cleaner remains. Do not use compressed air, a hair dryer or a cloth to speed it up.
  - title: Refit the sensor
    photo_query: MAF sensor installed
    text: Check the O-ring or seal, then slide the sensor back in, facing the same way as before. Tighten the screws or clamps snugly; the plastic housing cracks if overtightened. Reconnect the connector until it clicks.
    callout:
      type: caution
      text: Make sure every duct joint between the sensor and the throttle body is sealed and its clamps are tight. Air that leaks in after the sensor is not measured and makes the engine run lean.
  - title: Clear codes and test
    photo_query: OBD-II scan tool
    text: Start the engine and check that it idles smoothly. Clear any MAF or lean codes with a scan tool, then drive the vehicle and confirm they stay away. If your tool shows live data, compare the MAF reading at idle, in grams per second, with a known-good figure for the engine.
tips:
  - title: Rule out a vacuum leak with fuel trims at three speeds
    text: >-
      Before you blame the sensor for lean codes, watch short-term and long-term fuel trim on a scan tool,
      for at least 30 seconds each at idle, 1,500 rpm and 2,500 rpm on a warm engine. Added together they
      should stay within about ±10%. Trims that are high at idle and fall toward normal as the rpm rises point
      to a vacuum leak after the sensor. Trims that stay high at every speed point instead to low fuel
      delivery or a sensor that reads low.
    why: >-
      The computer meters fuel by the air the sensor measures. Air that leaks in after the sensor isn't
      measured, so the oxygen sensor reads lean and the computer adds fuel, which shows as positive trim. A
      leak lets in about the same amount of air at any speed. At idle that is a large share of the engine's
      airflow; at 2,500 rpm it is a small one, so the correction shrinks. Engines that meter by manifold
      pressure (MAP) instead of a MAF don't show this pattern, because the pressure sensor already sees the
      extra air.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: "How to Clean a Mass Air Flow Sensor (MAF): A Complete Guide"
    url: https://www.crcindustries.com/blog/how-to-clean-a-mass-air-flow-sensor-guide/
    publisher: CRC Industries
    type: parts-maker
    accessed: 2026-12-04
    notes: Symptoms, removal, 10–15 short bursts from 4–6 inches, air-dry only, no compressed air or other cleaners, do not overtighten, clean about yearly or at air filter changes.
  - title: Mass flow sensor
    url: https://en.wikipedia.org/wiki/Mass_flow_sensor
    publisher: Wikipedia
    type: wiki
    locator: Hot wire sensor (MAF)
    accessed: 2026-12-04
    notes: Hot-wire and hot-film types, intake air temperature sensor built into most OBD-II units, oiled filters coating the sensor, no carburetor or brake cleaner.
  - title: MAP sensor
    url: https://en.wikipedia.org/wiki/MAP_sensor
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Speed-density engines calculate airflow from manifold pressure; forced-induction engines often use both a MAF and a MAP sensor.
  - title: "Fuel Trim: How It Works and How to Make It Work For You"
    url: https://www.vehicleservicepros.com/industry-news/article/53089900/fuel-trim-how-it-works-and-how-to-make-it-work-for-you-2015-02-11
    publisher: Vehicle Service Pros
    type: article
    locator: Jacques Gordon, February 11, 2015
    accessed: 2026-12-04
    notes: Trims within ±10% (total too); check at least 30 seconds each at idle, 1,500 and 2,500 rpm; on MAF engines a vacuum leak gives high trims at idle that decrease as rpm rises because the leak's volume stays constant; no trim effect on MAP engines; positive trims from unmeasured air, low fuel delivery or sensor error; a dirty MAF under-reports and drives trims positive.
tags: [MAF, mass air flow sensor, MAF cleaner, rough idle, hesitation, stalling, lean, P0101, P0171, P0174, intake]
---

The mass airflow (MAF) sensor measures how much air the engine draws in, using a heated wire or
film that the incoming air cools. The engine computer uses that reading to decide how much fuel
to inject. Dust and oil vapor build up on the element over time, so it under-reads and the engine
runs lean.

A dirty sensor can cause rough idle, hesitation, stalling, hard starting and poor fuel economy,
often with MAF or lean codes such as P0101, P0171 or P0174. Those symptoms have other causes too,
but cleaning takes half an hour and a can of cleaner, so it is worth doing before replacing the
sensor. CRC suggests cleaning it about once a year or whenever you change the air filter.

## If something goes wrong

- **Engine runs worse after cleaning:** check that the connector is fully latched, the sensor
  faces the right way and the duct is sealed. A wet sensor can misread; let it dry fully.
- **Codes come back:** look for cracked ducts or loose clamps between the sensor and the throttle
  body, then check the connector and wiring. If the sensor still reads wrong, replace it.
