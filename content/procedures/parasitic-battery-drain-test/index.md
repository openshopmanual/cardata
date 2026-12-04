---
title: Parasitic battery drain test
system: chassis-electrical
summary: Measure how much current the parked vehicle draws from its 12 V battery once every module is asleep, then track the excess down to one circuit.
applies_to:
  generic: true
difficulty: 3
time_minutes: 120
specs: [battery.parasitic-draw-max]
tools:
  - Digital multimeter with a 10 A DC current range
  - A second multimeter that reads DC millivolts (for checking fuses without pulling them)
  - Jumper wire with an alligator clip on each end
  - Wrench to fit the negative battery clamp
  - Fuse puller and the fuse charts from the owner's manual
  - Small screwdriver (to close the hood, trunk and door latches)
  - Timer and notepad
  - Optional low-amp DC clamp meter, which measures without disconnecting anything
  - Safety glasses
parts: []
warnings:
  - Batteries give off explosive hydrogen gas. Keep sparks and flames away from the battery and wear eye protection.
  - While the meter is connected in series, never crank the engine or switch on headlights, the blower or other heavy loads. The current will blow the meter's fuse or damage the meter.
  - On a hybrid or EV, test only the 12 V battery, with the vehicle fully off and the READY light out. Never touch or disconnect the orange high-voltage cables or the parts they connect to.
  - Breaking the battery circuit can reset the clock, radio presets and one-touch windows, and some older radios then ask for an anti-theft code. The jumper method below keeps the circuit unbroken.
steps:
  - title: Check the battery and charging system first
    photo_query: car battery terminals
    text: Charge the battery fully and make sure it passes a load test and the checks in Battery and charging system test. A failing battery or alternator looks just like a drain from the driver's seat. Look at the top of the battery too. Corrosion or a wet, dirty case can leak enough current to flatten it overnight.
  - title: Look for the obvious
    photo_query: car glovebox light
    text: Lock the vehicle in a dim garage and look for anything that stays lit, such as the glovebox, trunk, vanity mirror or under-hood lights, a touchscreen, USB port or switch backlighting. List any aftermarket equipment, such as an alarm, remote starter, dash camera or amplifier. Add-ons like these are a common cause.
  - title: Prepare the vehicle
    photo_query: car hood latch
    text: Switch everything off, unplug anything in the power outlets and take the key well away from the vehicle. Lower a front window so you can reach inside later without opening a door. Open the hood and the trunk or liftgate.
    callout:
      type: tip
      text: Close the hood and trunk latches with a screwdriver while the lids stay open, and tape down any pin switches, so the vehicle thinks they are shut. Where the door-ajar switch is built into the latch, closing the latch on an open door the same way lets you reach an interior fuse box.
  - title: Connect the ammeter without breaking the circuit
    photo_query: multimeter battery current test
    text: Set the meter to DC amps with the red lead in its 10 A jack. Loosen the negative battery clamp and bridge the clamp to the post with the jumper wire. Lift the clamp off, connect the meter between the post and the clamp, then remove the jumper. All the vehicle's current now flows through the meter. A minus sign on the reading only means the leads are the other way round.
    callout:
      type: caution
      text: Start on the 10 A range, not the milliamp jack. The jumper takes the surge while you connect. Without it, a module waking up or the lights flashing can blow the meter's fuse.
  - title: Wait for the modules to sleep
    photo_query: locked car parked garage
    text: Note the reading and start the timer. It may be an amp or more at first, then step down as modules shut off. Leave the vehicle alone until the reading settles. Depending on the vehicle, this takes from about 10 minutes to more than an hour. The service information gives the time for yours.
    callout:
      type: caution
      text: Don't open a door, press a key fob button or touch any switch during the wait. Each of these wakes the vehicle's network and restarts the clock.
  - title: Read the draw
    photo_query: multimeter milliamps reading
    text: Once the reading is steady, compare it with the specification. On the 10 A range, 0.05 A is 50 mA. Most vehicles draw about 50 mA or less when asleep. More than about 100 mA means something is staying awake. Watch for a few minutes. A brief spike of a few amps about once an hour, from the tire pressure system or a module checking for the key, is usually normal.
    torque: battery.parasitic-draw-max
    callout:
      type: note
      text: As a rough guide, a draw of more than 1 A usually flattens a battery overnight, and a smaller excess takes a couple of days.
  - title: Check each fuse without pulling it
    photo_query: fuse box test points
    text: Leave the ammeter in place. Set the second meter to DC millivolts and touch its probes to the two test points on top of each fuse, in the under-hood box and every interior box. Zero means no current is flowing in that circuit. Any reading means current is flowing, and a larger reading on the same size of fuse means more current. As an example, 1 mV across a 10 A standard blade fuse is roughly 130 mA.
    callout:
      type: tip
      text: This check doesn't disturb the circuit, so it won't wake modules or restart the wait. Expect small readings on circuits that keep module memories alive. Look for the one that stands out.
  - title: Confirm by pulling the suspect fuse
    photo_query: pulling car fuse
    text: Watch the ammeter while you pull the fuse with the largest reading. If the draw drops to normal, that's the circuit. If not, work through the other fuses one at a time and refit each one before you pull the next. Note any fuse that lowers the draw without bringing it to normal, because there may be more than one cause.
    callout:
      type: note
      text: Pulling a fuse can wake other modules. If the draw jumps after you refit a fuse, wait for it to settle again before you go on.
  - title: Check circuits that bypass the fuse boxes
    photo_query: alternator output terminal
    text: If no fuse accounts for the draw, check the circuits fed straight from the battery. Start with the alternator. Clamp a low-amp DC clamp meter around its output wire. Any steady current there with the engine off points to a leaking diode in the alternator. Then look at the power distribution diagram for other direct feeds and high-current fuses. On some vehicles, pulling one high-current fuse cuts power to a whole fuse box or the body control module.
  - title: Trace the circuit
    photo_query: car wiring connector
    text: Use the fuse chart and a wiring diagram to list everything on the circuit you found. Unplug its parts one at a time, letting the reading settle each time, until the draw drops. Common causes are a stuck relay, a glovebox, trunk or under-hood light that stays on, an aftermarket accessory and a module that never goes to sleep.
    callout:
      type: note
      text: One module can keep another awake over the network. If a module won't sleep, the real cause may be a different module waking it. A shop with a scan tool can see which one is doing the waking.
  - title: Reconnect the battery
    photo_query: car battery negative terminal
    text: Bridge the meter with the jumper again, remove the meter, refit the clamp and tighten it, then remove the jumper. Refit any fuses you pulled and release the latches you closed. Check that the clock, radio and power windows work, and reset anything that was lost.
tips:
  - title: Log the draw overnight with a low-amp clamp
    text: >-
      For a drain that comes and goes, put a low-amp DC clamp around the negative battery cable, or
      around a fused jumper if the cable won't fit the jaws, and record the current overnight on a
      scope or a logging meter. Let the clamp warm up for about 10 minutes and zero it before you
      clamp on. For a stronger reading, loop the jumper through the jaws a few times and divide the
      reading by the number of turns.
    why: >-
      A DC clamp has a Hall-effect sensor that reads the magnetic field around the wire, so it
      measures current without breaking the circuit and nothing in the vehicle notices. Some modules
      wake on their own, sometimes hours apart, and a few minutes with a meter can miss them. Each
      loop of wire through the jaws adds its field to the others, so the reading multiplies, at some
      cost in accuracy.
    caution: >-
      Don't crank the engine or switch on heavy loads while the current runs through a fused jumper.
  - title: Work out how long the battery should last
    text: >-
      Multiply the battery's capacity in amp-hours (Ah) by 0.2 and divide by the draw in amps. The
      answer is roughly how many hours the vehicle can sit before the draw has used a fifth of the
      battery. A 75 Ah battery at 45 mA works out to about 333 hours, or 14 days. If the battery goes
      flat much sooner than that, the draw you measured isn't the whole story. Something wakes up
      later, or the battery has lost capacity.
    why: >-
      An amp-hour is one amp for one hour, so even a small draw adds up over days. Pico's guide
      budgets only a fifth of the capacity for parked draw, because running a lead-acid battery down
      further can damage it, and a battery left partly discharged sulfates. The same math explains
      why a draw over 1 A can flatten a battery overnight, while 50 mA takes about 12 days to use a fifth of that
      75 Ah battery.
  - title: Find out which module keeps the network awake
    text: >-
      If one module won't go to sleep, use the wiring diagram to find its network wires, release one
      from the module's connector with a terminal tool, and watch whether the module still wakes.
      If it does, the fault is in that module or its own inputs. If it now stays asleep, another
      module was waking it, so check the modules it talks to.
    why: >-
      Modules on a network wake each other with messages, so a module can stay awake simply because
      another one keeps telling it to. Taking a module off the network stops it hearing those
      messages. That separates a module that won't sleep from one that's being woken from elsewhere.
    caution: >-
      Releasing a terminal can damage it, and a module off the network sets communication codes.
      Seat the pin fully afterwards and clear the codes, or leave this test to a shop.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Diagnosing a Battery Drain
    url: https://www.motor.com/2021/06/diagnosing-a-battery-drain/
    publisher: MOTOR (Roy Dennis Ripple)
    type: article
    accessed: 2026-12-04
    notes: Test the battery first. Modules should sleep within about 75 minutes and draw no more than 50 mA. A drain over 1 A kills a battery overnight. Latch the hood and trunk, close the doors with the windows down. Use a jumper wire to take the hook-up surge. Check unfused circuits and the alternator first. Pulling fuses can wake the network. Hourly spikes of up to 4 A are usually harmless. Networked modules wake each other; pull one of a module's network wires from its connector to see if it still wakes.
  - title: How to Find Parasitic Battery Drain with a Multimeter
    url: https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-find-parasitic-battery-drain-with-a-multimeter
    publisher: Fluke
    type: article
    accessed: 2026-12-04
    notes: Start on the 10 A input. Wait 10-45 minutes for modules to sleep. Under 50 mA is normal, over 100 mA is suspect. Don't crank or run heavy loads with the meter in series. Voltage drop across fuses finds the circuit without pulling them. Aftermarket devices are common causes.
  - title: Voltage drop across fuses
    url: https://www.mvwautomotive.com/voltage-drop-across-fuses/
    publisher: MVWautomotive (Marco van Wijk)
    type: article
    accessed: 2026-12-04
    notes: A fuse acts as a small resistor, so the millivolt drop across it shows the current through it. Example of 1 mV across a red 10 A ATO fuse as about 130 mA. Charts per fuse type and rating.
  - title: Parasitic battery drain (clamp method)
    url: https://www.picoauto.com/library/automotive-guided-tests/charging-starting/charging/AGT-783-parasitic-battery-drain-clamp-method/
    publisher: Pico Technology
    type: article
    accessed: 2026-12-04
    notes: Low-amps clamp around the negative lead or a 10 A fused jumper; let the clamp stabilize 10 minutes and zero it; record unattended for intermittent wake-ups hours apart; no cranking on the jumper. Sleep duration (h) = capacity (Ah) x 20 / 100 / average draw (A), with the 75 Ah, 45 mA, 333-hour example; don't discharge below 80%.
  - title: Current clamp
    url: https://en.wikipedia.org/wiki/Current_clamp
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Hall-effect clamps read DC without contact with the conductor; low currents down to about 1 mA; winding the conductor through the jaws several times helps, with some loss of accuracy.
  - title: Lead–acid battery
    url: https://en.wikipedia.org/wiki/Lead%E2%80%93acid_battery
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Batteries left unused with incomplete charge sulfate.
tags: [battery drain, parasitic draw, dead battery, key-off current, multimeter, ammeter, fuse, module sleep]
---

A parasitic drain is current the vehicle keeps drawing from its 12 V battery after it has been
switched off and locked. A small draw is normal, because the clock, radio presets, alarm, keyless
entry receiver and module memories all need a few milliamps. When something stays awake, such as
a light that doesn't switch off, a stuck relay, a module that never goes to sleep or an aftermarket
accessory, the battery goes flat after the vehicle has sat for a night or a few days.

Suspect a drain when a battery that tests good keeps going flat, especially after the vehicle
sits. Test the battery and charging system first, because a weak battery or a failing alternator
causes the same symptom.

## If something goes wrong

- **The meter reads zero:** its fuse has probably blown, usually from cranking, switching on a
  load or a surge at hook-up. Check or replace the meter's 10 A fuse.
- **The reading never settles:** something keeps waking the vehicle, such as a hood, trunk or door
  switch that reads open or a key fob left nearby. Or the drain comes and goes. Leave it longer and
  watch for a pattern.
- **The draw is normal, but the battery still goes flat:** the drain may only happen on some
  nights. Recheck the battery and the charging system. Repeated short trips can also leave a
  battery undercharged.
