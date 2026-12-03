---
title: Battery and charging system test
system: engine-electrical
summary: Use a digital multimeter to check battery state of charge, cranking voltage, alternator output and cable voltage drop.
applies_to:
  generic: true
difficulty: 1
time_minutes: 20
specs: [battery.group]
tools:
  - Digital multimeter (DC volts; AC volts optional)
  - Safety glasses
  - Battery terminal brush (if terminals are corroded)
parts: []
warnings:
  - Keep hands, tools, hair and clothing away from the cooling fan and drive belts while the engine runs.
  - Batteries can give off explosive hydrogen gas. No sparks or flames near the battery, and wear eye protection.
  - Never disconnect the battery with the engine running to "test the alternator." The voltage spike can damage electronic modules.
steps:
  - title: Remove surface charge
    text: If the vehicle has been driven recently, switch the headlights on for one minute with the engine off, then switch them off and wait two minutes. This removes surface charge, which makes a battery read higher than its real state of charge.
  - title: Measure resting voltage
    text: Set the meter to DC volts and touch the red lead to the positive (+) battery post and the black lead to the negative (−) post — on the posts themselves, not the cable clamps.
    callout:
      type: note
      text: "Approximate state of charge for a typical 12 V flooded or AGM battery at about 70 °F (21 °C): 12.6 V or more ≈ 100%, 12.4 V ≈ 75%, 12.2 V ≈ 50%, 12.0 V ≈ 25%, 11.9 V or less is discharged. Charge a low battery fully before judging it."
  - title: Check cranking voltage
    text: Have a helper crank the engine for a few seconds (or disable the fuel pump fuse to prevent starting) while you watch the meter on the battery posts. Voltage should not drop below about 9.6 V while cranking. Lower readings point to a weak battery or a high-resistance connection.
  - title: Measure charging voltage
    text: Start the engine and let it idle. Measure across the battery posts again. Most systems charge at roughly 13.5–14.8 V.
    callout:
      type: note
      text: Many newer vehicles use "smart" charging, which deliberately varies the voltage (sometimes down near 12.8 V or up past 15 V) depending on battery state and temperature. Check the manufacturer's specification before condemning the alternator.
  - title: Test under load
    text: With the engine idling, switch on the headlights, heater blower on high and rear defroster. Raise the engine speed to about 2,000 rpm. Voltage should stay above about 13 V. If it falls toward battery voltage, the alternator is not keeping up.
  - title: Check for diode ripple (optional)
    text: Set the meter to AC volts and measure across the battery posts with the engine running and loads on. A reading above about 0.5 V AC suggests a failed alternator diode — a common cause of dim, flickering lights and a battery that won't stay charged.
  - title: Voltage-drop test the cables
    text: To find bad connections, measure across each cable while cranking — one meter lead on the battery post and the other on the far end of the cable (starter terminal for positive, engine block for ground). More than about 0.5 V across either cable means a corroded or loose connection that needs cleaning or replacing.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-03
sources:
  - title: How to Measure Battery Voltage with a Multimeter
    url: https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-a-battery-with-a-multimeter
    publisher: Fluke
    type: article
    accessed: 2026-12-03
tags: [battery, alternator, charging, no start, multimeter, voltage]
---

When a vehicle won't start or the battery keeps dying, check the battery, the alternator and the
cables before you buy parts. These tests take about 20 minutes with an inexpensive multimeter.

Many auto parts stores will load-test a battery for free. A conductance tester gives a more
reliable health reading than voltage alone.
