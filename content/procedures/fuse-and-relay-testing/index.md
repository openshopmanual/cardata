---
title: Fuse and relay testing
system: chassis-electrical
summary: Find the fault in a fused, relay-switched circuit. Voltage-drop test the fuse and its socket under load, check the relay socket, then swap-test and bench-test the relay.
applies_to:
  generic: true
difficulty: 2
time_minutes: 45
tools:
  - Digital multimeter with DC volts (including a millivolt or 2 V range), ohms and continuity
  - Fused jumper wires, with inline fuses no larger than the circuit's fuse
  - Fine test probes or back-probe pins
  - Fuse puller, and a relay puller or pliers
  - A small 12 V bulb in a socket, to load the relay on the bench
  - A 12 V supply for the bench test, such as a jump pack or the vehicle's battery
  - The fuse and relay charts in the owner's manual, and a wiring diagram if you can get one
parts:
  - name: Replacement fuse or relay
    notes: A fuse must have the same type and rating. A relay must have the same part number and terminal layout.
warnings:
  - Never fit a fuse with a higher rating, and never bridge a fuse with wire or foil. The wiring can overheat and start a fire.
  - Use fused jumper wires. An unfused jumper on the wrong terminal can short the battery, melt wiring or damage a control module.
  - On circuits controlled by a computer module, use a digital meter, not a test light. A test light draws enough current to damage some module circuits.
  - Bypassing a relay runs its load at once. Keep hands, tools and clothing clear of cooling fans and drive belts.
  - If a new fuse blows again straight away, the circuit has a short. Stop and find the short rather than fitting more fuses.
steps:
  - title: Identify the circuit
    photo_query: fuse box lid diagram
    text: Using the charts in the owner's manual or on the fuse box lid, find every fuse and relay that feeds the part that isn't working. A wiring diagram shows how they connect, including which fuse feeds the relay's coil, which fuse feeds its contacts, and whether a switch or a computer module turns the relay on.
    callout:
      type: note
      text: This procedure continues where the beginner guide How to check and replace a fuse stops. If you haven't checked the fuse and tried a new one yet, do that first.
  - title: Check for power on both sides of the fuse
    photo_query: multimeter fuse test
    text: Switch the circuit on. With the meter on DC volts and the black lead on battery negative or a clean ground, touch the red lead to each test point on top of the fuse. Both should read close to battery voltage. Power on one side only means the fuse is open. No power on either side means the fault is further back, in a main fuse, fusible link or relay that feeds that fuse box.
  - title: Voltage-drop test the fuse under load
    photo_query: fuse test points multimeter
    text: With the circuit switched on and working, or trying to, set the meter to millivolts and put one probe on each test point of the fuse. A good fuse carrying current drops only a few millivolts, more as the current rises. A reading of zero means no current is flowing through it. A reading near battery voltage means the fuse is open. A fuse that is hot to the touch, or that reads much higher than an identical fuse carrying a similar load, should be replaced.
    callout:
      type: tip
      text: The same millivolt reading shows roughly how much current a circuit draws. As an example, 1 mV across a 10 A standard blade fuse is about 130 mA. That's how you find a battery drain without pulling fuses (see Parasitic battery drain test).
  - title: Check the fuse socket
    photo_query: melted fuse box terminal
    text: With the circuit on, watch the voltage at the fuse's output test point while you gently wiggle the fuse. If the reading flickers, or the fuse is loose in its socket, the terminal has lost its grip. Look for plastic around a fuse or relay that is browned, distorted or melted. That shows heat from a poor connection or an overload, and the terminal or fuse box needs repairing.
  - title: Voltage-drop test the feed and the ground
    photo_query: voltage drop test multimeter
    text: If the circuit works but weakly, for example dim lights or a slow motor, run it and measure the drop on each side. For the feed side, put one probe on the battery positive post and the other on the load's power terminal, back-probing the connector. For the ground side, measure from the load's ground terminal to the battery negative post. Move the probes closer together, one connection or part at a time, to find where the voltage is lost.
    callout:
      type: note
      text: As a guide, a single connection should drop almost nothing. A wire or cable should drop no more than about 0.2 V, a switch or relay contact about 0.3 V, and a ground about 0.1 V. Voltage drop shows up only while current is flowing. With the circuit off, a bad connection reads zero and looks fine.
  - title: Listen and feel for the relay
    photo_query: car relay fuse box
    text: Rest a finger on the relay while a helper switches the circuit on and off. Most relays click each time. No click means a failed relay coil or no power or ground reaching the coil. A click with nothing working points to burnt contacts or a fault after the relay.
    callout:
      type: note
      text: Solid-state relays make no sound, and some relays are built into the fuse box or a module and can't be removed. Those need the wiring diagram, and often a shop.
  - title: Swap in an identical relay
    photo_query: automotive relays
    text: Find a relay with the same part number and terminal diagram that runs something you can easily test, such as the horn. Confirm that circuit works, then swap the two relays. If the fault moves with the relay, replace the relay. Put the borrowed relay back afterwards.
    callout:
      type: caution
      text: Swap only identical relays. A relay with a different layout, or one with a built-in diode or resistor, can blow a fuse or damage a module when it's in the wrong socket.
  - title: Check the relay socket
    photo_query: relay socket terminals
    text: Pull the relay and identify the socket terminals from the diagram on the relay case or the wiring diagram. On a standard relay, 30 is the contact feed, 87 the output, and 85 and 86 the coil. With the circuit switched on, check for battery voltage at 30 (often live all the time) and at the coil feed, with the meter's black lead on ground. Then put the red lead on battery positive and the black lead on the coil's ground terminal. Battery voltage there means the coil has its ground.
    callout:
      type: note
      text: When a module controls the relay, the coil's ground or feed may appear only when the module commands the relay on. A cooling fan relay, for example, may wait until the engine is hot.
  - title: Bypass the relay with a fused jumper
    photo_query: fused jumper wire
    text: To prove the load and its wiring, connect a fused jumper between the 30 and 87 sockets with the ignition on. If the load now runs, the load and its wiring are good, and the fault is the relay or whatever controls its coil. If it still doesn't run, the fault is in the load or the wiring after the relay.
    callout:
      type: warning
      text: Be certain which sockets are 30 and 87 before you jumper them, and keep clear of the load, which can start without warning. Never jumper power to a coil terminal. That can damage the module that controls it.
  - title: Bench-test the relay
    photo_query: relay multimeter test
    text: Measure the coil resistance across 85 and 86. Most automotive relay coils read about 50 to 120 ohms. An open reading (OL) means a broken coil, and a very low one means a shorted coil that can blow its fuse. With the coil unpowered, 30 to 87 should be open. Then apply 12 V to the coil through fused jumpers, positive to 86 and negative to 85. The relay should click, and 30 to 87 should now show continuity. On a five-pin relay, 30 to 87a works the other way round.
    callout:
      type: caution
      text: Connect the coil with positive to 86 if the case shows a diode across the coil. Reversed, the diode conducts and can blow the jumper's fuse or damage the relay.
  - title: Test the contacts under load
    photo_query: automotive relay terminals
    text: A continuity beeper can pass a relay with burnt contacts. With the coil energized, feed 12 V to 30, connect the bulb from 87 to ground, and measure the voltage across 30 and 87. A good relay reads close to zero. More than about 0.3 V means worn contacts. The bulb should go out the moment you remove power from the coil.
  - title: Replace and verify
    photo_query: replacing car relay
    text: Fit a new relay with the same part number, the same way round as the old one, and press it fully home. Refit any covers and check that the circuit works in all its modes.
tips:
  - title: Note when the fuse blows
    text: >-
      A fuse that blows the instant the circuit is switched on points to a short to ground. One that
      lasts for seconds or minutes, often while a motor is working hard, points to an overload, such
      as a wiper motor jammed with ice or a motor that's dragging. To find a short, look first where
      the harness passes through the body or rubs on a metal edge. An intermittent short can often
      be brought out by wiggling the harness or warming it with a heat gun.
    why: >-
      A fuse is a thin metal strip heated by its own resistance, and the heat rises with the square
      of the current. The more current, the sooner it melts. A short to ground
      bypasses the load, so the current is many times the fuse's rating and the strip melts almost at
      once. A dragging motor draws only somewhat more than normal, so the strip takes a while to
      reach its melting point.
    caution: >-
      Keep a heat gun moving so it doesn't melt the insulation, and keep clear of fans and belts
      that the circuit may start.
  - title: Check the relay before you replace a module that drives it
    text: >-
      If a module's relay output has failed, especially after a relay was swapped, check that the
      relay in the socket is the correct part before fitting a new module. Look on the case for a
      diode or resistor drawn across the coil (85 and 86). A plain relay in a socket meant for one
      with a diode can kill the new module the same way.
    why: >-
      A relay coil is an electromagnet. When the module's transistor switches it off, the collapsing
      magnetic field keeps the current moving, and the coil's voltage jumps far above battery
      voltage. In one test, a 24 V solenoid spiked to about 300 V. A spike like that can destroy the
      transistor. A diode across the coil gives the current a path and holds the spike to about a
      volt. It also makes the relay release a little more slowly.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: How to test a relay using a multi-meter
    url: https://ricksfreeautorepairadvice.com/how-to-test-a-relay/
    publisher: Rick's Free Auto Repair Advice (Rick Muscoplat)
    type: article
    accessed: 2026-12-04
    notes: Terminal numbers 85/86 coil and 30/87 contacts. Coil usually 50-120 ohms; OL is open, very low is shorted. 30-87 open at rest. 12 V to 86 and ground to 85 should click. Battery voltage at 87 with 30 fed and coil energized. Swap with a relay of the same terminal layout. Inspect and clean socket terminals.
  - title: How to Test an Automotive Relay
    url: https://2carpros.com/articles/how-to-check-an-electrical-relay-and-wiring-control-circuit/
    publisher: 2CarPros
    type: article
    accessed: 2026-12-04
    notes: Feel for the click. Check coil power and ground in the socket. Jumper 30 to 87 to run the load. Overheated or melted relay terminals. Contacts that fail when hot. Computer-controlled fans wait for operating temperature. Fit the relay the right way round.
  - title: "Diagnosing Voltage Drops: Electrical Automotive Troubleshooting"
    url: https://www.fluke.com/en-us/learn/blog/automotive/electrical-automotive-troubleshooting
    publisher: Fluke
    type: article
    accessed: 2026-12-04
    notes: The circuit must be operating to measure voltage drop. Maximum drops when no manual value is given are 0.00 V for a connection, 0.20 V for a wire or cable, 0.30 V for a switch and 0.10 V for a ground. Test lights can damage computer circuits.
  - title: Voltage drop across fuses
    url: https://www.mvwautomotive.com/voltage-drop-across-fuses/
    publisher: MVWautomotive (Marco van Wijk)
    type: article
    accessed: 2026-12-04
    notes: 1 mV across a red 10 A ATO fuse is about 130 mA.
  - title: Fuse (electrical)
    url: https://en.wikipedia.org/wiki/Fuse_(electrical)
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: The element's resistance heats it with current until it melts; the I²t rating; operating time decreases as current increases.
  - title: Basics of Automotive Electrical Circuits
    url: https://www.aa1car.com/library/automotive_electrical_circuits.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: A short bypasses the load and usually blows the fuse; an overload such as an ice-jammed wiper motor can blow it too; shorts occur where wiring rubs on sharp metal edges such as bulkheads; wiggle the wires or warm them with a hot air gun to find an intermittent short.
  - title: Flyback diode
    url: https://en.wikipedia.org/wiki/Flyback_diode
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Switching off an inductor produces a large reverse voltage (about −300 V in a 24 V solenoid test) that can destroy a switching transistor; the diode limits it to about 0.7–1.5 V and delays relay drop-out.
tags: [fuse, relay, voltage drop, multimeter, fuse box, relay click, electrical, no power, cooling fan, fuel pump relay, horn]
---

When something electrical stops working, or works only weakly, and a new fuse hasn't fixed it,
the fault is usually in a fuse socket, a relay, whatever switches the relay, or the wiring. These
tests tell them apart with a multimeter, before you spend money on parts.

A relay lets a small current from a switch or a computer module turn on a large load, such as a
cooling fan, fuel pump, horn, headlights or the A/C compressor clutch. Inside are two separate
circuits. A coil (terminals 85 and 86) becomes a magnet when it's powered and pulls a set of
contacts (30 and 87) closed. Either side can fail, so test both.

## If something goes wrong

- **The new fuse blows at once:** something after the fuse is shorted to ground, such as a chafed
  wire or a failed motor. Unplug the loads on that circuit one at a time to find it, or have a
  shop trace it. Never fit a bigger fuse.
- **The relay tests good, but its coil gets no power or ground:** the fault is on the control
  side, in the switch, the module or one of the sensors the module reads. That usually needs the
  wiring diagram and a scan tool.
- **It works on the bench but fails on the road:** relay contacts can fail only when they're
  hot. Replace a relay that's suspected of intermittent faults with one of the same part number.
