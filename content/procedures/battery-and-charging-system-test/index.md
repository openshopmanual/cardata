---
title: Battery and charging system test
system: engine-electrical
summary: Use a digital multimeter to check battery state of charge, cranking voltage, alternator output and cable voltage drop.
applies_to:
  generic: true
  requires: conventional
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
    photo_query: car headlights on
    text: If the vehicle has been driven recently, switch the headlights on for one minute with the engine off, then switch them off and wait two minutes. This removes surface charge, which makes a battery read higher than its real state of charge.
  - title: Measure resting voltage
    text: Set the meter to DC volts and touch the red lead to the positive (+) battery post and the black lead to the negative (−) post — on the posts themselves, not the cable clamps.
    callout:
      type: note
      text: "Approximate state of charge for a typical 12 V flooded or AGM battery at about 70 °F (21 °C): 12.6 V or more ≈ 100%, 12.4 V ≈ 75%, 12.2 V ≈ 50%, 12.0 V ≈ 25%, 11.9 V or less is discharged. Charge a low battery fully before judging it."
    image: https://live.staticflickr.com/65535/50189009628_c6bb801991_b.jpg
    image_alt: Multimeter on a car battery's terminals reading its voltage
    image_credit: techmsg / Flickr
    image_license: CC-BY-2.0
    image_source: https://www.flickr.com/photos/17966142@N08/50189009628
    image_width: 1024
    image_height: 768
  - title: Check cranking voltage
    photo_query: multimeter car battery
    text: Have a helper crank the engine for a few seconds (or disable the fuel pump fuse to prevent starting) while you watch the meter on the battery posts. Voltage should not drop below about 9.6 V while cranking. Lower readings point to a weak battery or a high-resistance connection.
  - title: Measure charging voltage
    photo_query: car alternator
    text: Start the engine and let it idle. Measure across the battery posts again. Most systems charge at roughly 13.5–14.8 V.
    callout:
      type: note
      text: Many newer vehicles use "smart" charging, which deliberately varies the voltage (sometimes down near 12.8 V or up past 15 V) depending on battery state and temperature. Check the manufacturer's specification before condemning the alternator.
  - title: Test under load
    photo_query: battery load tester
    text: With the engine idling, switch on the headlights, heater blower on high and rear defroster. Raise the engine speed to about 2,000 rpm. Voltage should stay above about 13 V. If it falls toward battery voltage, the alternator is not keeping up.
  - title: Check for diode ripple (optional)
    photo_query: car alternator
    text: Set the meter to AC volts and measure across the battery posts with the engine running and loads on. A reading above about 0.5 V AC suggests a failed alternator diode — a common cause of dim, flickering lights and a battery that won't stay charged.
  - title: Voltage-drop test the cables
    photo_query: car battery terminal
    text: To find bad connections, measure across each cable while cranking — one meter lead on the battery post and the other on the far end of the cable (starter terminal for positive, engine block for ground). More than about 0.5 V across either cable means a corroded or loose connection that needs cleaning or replacing.
tips:
  - title: Pulling a battery cable with the engine running
    avoid: true
    why: >-
      The trick dates from cars with DC generators and regulators that switched with magnetic
      contacts, before alternators took over in the 1960s and long before engine computers. An engine
      that kept running with the cable off showed the generator was working, and there were no
      modules for a spike to damage. On a modern vehicle it causes a load dump. With no battery to
      absorb the alternator's output, the rotor's field winding keeps its current for a moment, the
      regulator can't cut it fast enough, and the system voltage surges. Unclamped, the surge can
      reach about 120 V and take up to 400 ms to die away (protection on 12 V vehicles typically
      holds it near 40 V), enough to damage the regulator, the rectifier diodes and other modules. It
      also proves little: with nothing else switched on, a healthy alternator makes typically under
      10 A at idle, so a unit that can't carry a real load can still keep the engine running.
    text: >-
      Leave the battery connected and use the meter: charging voltage with heavy loads on and the AC
      ripple check (steps 5 and 6), and the voltage-drop test of the charging cables (in the tips
      above). Measure the output current with a DC amp clamp or a carbon-pile load tester, and on a computer-controlled system read the
      trouble codes with a scan tool.
  - title: Voltage-drop test the charging cables with the engine running
    text: >-
      With the engine running and heavy loads on, put one meter lead on the battery positive post
      and the other on the alternator's output (B+) terminal. Then measure from the alternator's case
      to the battery negative post, on the post itself, not the clamp. Each should read under about
      0.2 V. Some makers allow up to 0.5 V on the positive side; use the vehicle's figure where there is one.
    why: >-
      Voltage drop is current times resistance, so a corroded terminal that reads fine with nothing
      flowing can waste real voltage when the alternator pushes tens of amps through it: 0.01 ohm at
      50 A drops 0.5 V. A drop on the positive side means the battery gets less than the alternator
      makes, so it stays undercharged. A drop on the ground side lifts the alternator's own ground,
      so its regulator sees less voltage than the battery really has and can overcharge. The
      cranking test in the steps covers the starter cables; this one covers the alternator's output
      cable and ground.
  - title: On smart charging, judge the alternator by current under load
    text: >-
      If the engine computer controls the alternator, don't condemn it on the voltage at idle. Put a
      Hall-effect DC amp clamp around the alternator's output cable (an AC-only clamp can't read DC),
      switch on the headlights, blower and rear defroster, and raise the engine speed. The current
      should rise to meet the load while the voltage holds steady. Read the trouble codes as well,
      looking for charging codes such as P0620 to P0626.
    why: >-
      On these systems the engine computer sets the alternator's field current with a pulse-width
      signal, using things like battery temperature and its own estimate of the battery's charge and
      health. It can switch the alternator off when it isn't needed, to cut the load on the engine and
      save fuel, and some systems raise it as high as 18 V after a cold start. So the
      voltage at any moment shows what the computer chose, not what the alternator can do. A heavy
      load makes the computer ask for output, and the clamp shows whether the alternator delivers it.
  - title: Read a failed diode in the ripple
    text: >-
      For a closer look than the AC volts check, put an oscilloscope across the battery with loads on
      and the engine speed raised. A healthy alternator shows an even row of small humps, like the
      top of a picket fence. Humps that go missing in a repeating pattern, or sharp downward spikes
      between them, point to a failed diode. Ripple above about 500 mV peak to peak can upset other
      electronics.
    why: >-
      The stator makes three-phase AC, and a rectifier of six diodes lets each phase's pulses through
      in one direction only. The overlapping pulses add up to DC with a small, even ripple. When a
      diode fails open, its share of the pulses is missing, so the output dips in a regular pattern.
      A leaking diode lets AC into the system, which can disrupt modules, and it can also drain the
      battery with the engine off. Loads and engine speed matter because they bring out faults that
      don't show at low load.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-03
sources:
  - title: How to Measure Battery Voltage with a Multimeter
    url: https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-a-battery-with-a-multimeter
    publisher: Fluke
    type: article
    accessed: 2026-12-03
  - title: Load dump
    url: https://en.wikipedia.org/wiki/Load_dump
    publisher: Wikipedia
    type: wiki
    locator: Lead section
    accessed: 2026-12-04
    notes: Disconnecting the battery while it charges; the field winding's inductance keeps current flowing; surge up to about 120 V for up to 400 ms, typically clamped to 40 V on 12 V vehicles; damages semiconductor devices such as ECUs.
  - title: Alternator (automotive)
    url: https://en.wikipedia.org/wiki/Alternator_(automotive)
    publisher: Wikipedia
    type: wiki
    locator: Lead section; Operation; Field regulation
    accessed: 2026-12-04
    notes: DC dynamos until the 1960s; three-phase stator and rectifier; regulation moving into the engine computer.
  - title: How To Test an Alternator
    url: https://www.aa1car.com/library/charging_checks.htm
    publisher: AA1Car
    type: article
    locator: Voltage drop tests on the positive and ground circuits
    accessed: 2026-12-04
    notes: Never disconnect a battery cable with the engine running; older electro-mechanical regulators with magnetic contacts; six-diode rectifier; B+ and ground drop under 0.2 V with the engine running and loaded, up to 0.5 V positive on some GM; positive-side drop undercharges, ground-side drop fools the regulator into overcharging.
  - title: Diagnose Starter & Alternator Problems
    url: https://www.aa1car.com/library/2002/cm10220.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Output typically under 10 A at idle with lights and accessories off; carbon-pile output test; ripple pattern like a picket fence; disconnecting a cable with the engine running causes damaging spikes.
  - title: Alternator Failure Causes
    url: https://www.aa1car.com/library/alternator_failure_causes.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: A bad diode leaks AC ripple that can disrupt modules, and a leaking diode can drain the battery with the engine off.
  - title: Alternator AC ripple (without ECM control)
    url: https://www.picoauto.com/library/automotive-guided-tests/charging-starting/charging/AGT-002-alternator-ripple-without-ecm-control/
    publisher: Pico Technology
    type: article
    accessed: 2026-12-04
    notes: Missing pulses or sharp downward spikes in the ripple indicate diode failure; above 500 mV peak to peak can disrupt other systems; loads and engine speed bring out faults not seen at low load.
  - title: Alternator voltage and current (12 V system)
    url: https://www.picoauto.com/library/automotive-guided-tests/charging-starting/charging/AGT-001-alternator-voltage-and-current-12-v/
    publisher: Pico Technology
    type: article
    accessed: 2026-12-04
    notes: High-amps clamp on the cable; ECM-controlled output depends on battery temperature and estimated charge and health, and the alternator can be de-energized when not required to save fuel.
  - title: Ford smart alternator
    url: https://www.picoauto.com/library/automotive-guided-tests/charging-starting/charging/AGT-141-ford-smart-alternator/
    publisher: Pico Technology
    type: article
    accessed: 2026-12-04
    notes: The ECM varies rotor current with a PWM signal and can raise output to 18 V after a cold start; test with a high-amps clamp on B+ under load; codes P0620 to P0626.
  - title: Current clamp
    url: https://en.wikipedia.org/wiki/Current_clamp
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Hall-effect clamps read DC; current-transformer clamps read only AC.
tags: [battery, alternator, charging, no start, multimeter, voltage]
---

When a vehicle won't start or the battery keeps dying, check the battery, the alternator and the
cables before you buy parts. These tests take about 20 minutes with an inexpensive multimeter.

Many auto parts stores will load-test a battery for free. A conductance tester gives a more
reliable health reading than voltage alone.
