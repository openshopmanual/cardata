---
title: Headlight bulb replacement
system: chassis-electrical
summary: Work out what kind of headlamp the vehicle has, replace a halogen or HID bulb from behind the headlamp, and check that everything works. Sealed LED headlamps are replaced as a unit.
applies_to:
  generic: true
difficulty: 1
time_minutes: 20
specs: [bulb.headlight-low, bulb.headlight-high]
tools:
  - Clean nitrile or cotton gloves
  - Flashlight
  - Safety glasses
  - Screwdrivers, a trim-clip tool and small sockets, only if parts must come off to reach the bulb
  - Isopropyl alcohol and a lint-free cloth, in case the glass gets touched
parts:
  - name: Headlight bulb
    notes: Type from the specifications table, the owner's manual or the old bulb's base. The other side is the same age, so many people replace both.
warnings:
  - Halogen bulbs run very hot and contain gas under pressure. Let a bulb cool before you handle it, and wear eye protection, because a damaged bulb can shatter.
  - HID (xenon) headlamps strike their arc with a high-voltage pulse. Switch the lights and the vehicle off first, never probe an HID socket or ballast, and never switch the lights on with the bulb out. If your owner's manual says to have a dealer replace HID bulbs, do that.
  - Fit only the bulb type and wattage specified. A higher-wattage bulb can overheat the wiring and the headlamp. An HID or LED conversion bulb in a halogen headlamp scatters light into other drivers' eyes, and in the US such a lamp no longer meets the federal lighting standard (FMVSS 108).
  - On a hybrid or EV, follow the owner's manual, which may tell you to disconnect the 12 V battery first. Never touch the orange high-voltage cables.
steps:
  - title: Identify the headlight type
    photo_query: car headlight assembly
    text: Check the owner's manual and the specifications table. Halogen bulbs are the most common, and an owner can replace them. HID (xenon) lamps give a bright bluish-white light from a D-type bulb, D1S to D4R, driven by a ballast. On most LED headlamps the light source is built into the headlamp or a sealed module, with no bulb to change. A few older trucks and vans use sealed-beam lamps, where the whole lamp is the bulb.
    torque: bulb.headlight-low
  - title: Find which bulb has failed
    photo_query: car low beam high beam
    text: Switch on the low beams, then the high beams, and walk around the front. Many vehicles use separate bulbs for low and high beam. Others use one dual-filament bulb that does both, such as an H4/9003 or 9007.
    torque: bulb.headlight-high
  - title: Switch everything off and let it cool
    photo_query: car headlight switch off
    text: Turn off the headlights and the vehicle and set the parking brake. Wait several minutes for the bulb to cool.
    callout:
      type: note
      text: On some vehicles, unplugging a lamp while it's lit stores a trouble code in the body control module.
  - title: Get to the back of the headlamp
    photo_query: back of headlight housing
    text: Open the hood and find the bulb socket or dust cap on the back of the headlamp. On some vehicles there's room to reach it directly. On others you must first move the air filter box, the battery or a reservoir, open an access panel in the inner fender liner, or remove the headlamp, sometimes after the bumper cover. The owner's manual shows the way for yours.
    callout:
      type: caution
      text: If the headlamp comes out, refit it carefully and have the aim checked afterwards. Removing and refitting a headlamp can also damage it or its mounts.
  - title: Remove the old bulb
    photo_query: removing headlight bulb
    text: Press the tab and unplug the connector. Turn the bulb, or the socket it plugs into, counterclockwise about a quarter turn and pull it straight out. Some older designs hold the bulb with a wire spring clip or a retaining ring instead. Note how the tabs on the base line up so the new bulb goes in the same way.
    callout:
      type: tip
      text: Heat makes old connectors brittle. Press the release tab fully rather than levering. Replace a connector that is browned or melted, because it's the likely cause of the failure.
  - title: Match the new bulb
    photo_query: headlight bulb base
    text: Compare the new bulb with the old one. The type number on the base, the base shape and the number of terminals must all match. A bulb that only nearly fits sits in the wrong place in the reflector and gives a poor beam.
  - title: Fit the new bulb
    photo_query: installing headlight bulb gloves
    text: Hold the bulb only by its base, or wear clean gloves, and leave any protective sleeve on until the last moment. Insert it straight in with the tabs aligned, turn it clockwise until it locks, and plug the connector in until it clicks. Make sure the bulb, its seal and any dust cap are fully seated. A loose one lets water into the headlamp and can cause heat damage.
    callout:
      type: caution
      text: Don't touch the glass. Skin oil left on a halogen bulb can make it overheat and burst when it's lit. If you touch it, clean it with isopropyl alcohol on a lint-free cloth and let it dry before fitting it.
  - title: HID bulbs
    photo_query: xenon hid bulb
    text: An HID bulb plugs into an igniter. On D1 and D3 bulbs the igniter is built into the base. On D2 and D4 it's a separate unit or part of the ballast. With everything off, unplug the igniter or ballast connector before you touch the bulb, then release the bulb as the owner's manual shows. Handle the new bulb by its base only.
    callout:
      type: warning
      text: The igniter makes a high-voltage pulse every time the lamp starts. Never run the lamp with the bulb out or a connector open. Older D1 and D2 bulbs contain mercury, so take the old bulb to a recycling point rather than the trash.
  - title: LED headlamps
    photo_query: led headlight car
    text: If the beam that has failed is LED, with no bulb socket behind it, the LED is part of the headlamp or a sealed module. It's replaced as a unit, and many manufacturers recommend having a dealer do it. Check the owner's manual before you buy anything.
  - title: Test every function
    photo_query: car headlights on
    text: Switch the vehicle and lights on and check the low beam, high beam and daytime running lights on both sides. A brief flicker at switch-on can be normal on vehicles that monitor their lamps. A lamp that keeps flickering or goes out needs checking, starting with the connector and the fuse.
  - title: Check the beam
    photo_query: headlight beam pattern wall
    text: A correctly seated bulb doesn't change the aim. If you removed the headlamp, or the beam now looks wrong, have the aim checked and adjusted. Signs are a beam that dazzles oncoming drivers, lights the road too short, or sits higher on one side than the other.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Headlamp
    url: https://en.wikipedia.org/wiki/Headlamp
    publisher: Wikipedia
    type: wiki
    locator: "Light sources: Tungsten-halogen; High-intensity discharge (Retrofitment, Operation, Bulb types, Mercury content); Care"
    accessed: 2026-12-04
  - title: Bulb replacement precaution
    url: https://ownersmanual.kia.com/full_webhelp/SG2/2024/en_US/topics/t00800.html
    publisher: Kia (owner's manual, 2024 US hybrid model)
    type: owners-manual
    locator: Maintenance, Light bulbs
    accessed: 2026-12-04
    notes: Vehicle off, parking brake on, 12 V battery disconnected on hybrids. Same wattage only. Bulbs and retaining parts fully installed or water and heat damage follow. Unplugging a lit lamp can store a DTC. Brief flicker is normal. Have aim adjusted after the headlamp assembly is refitted. Removing the headlamp can damage the vehicle.
  - title: Headlamp bulb
    url: https://ownersmanual.kia.com/full_webhelp/SP2/2025/en_US/topics/chapter8_17_1.html
    publisher: Kia (owner's manual, 2025 US model)
    type: owners-manual
    locator: Maintenance, Light bulbs, Headlamp bulb (warning box)
    accessed: 2026-12-04
    notes: Halogen bulbs contain pressurized gas. Never touch the glass, because residual oil can make the bulb overheat and burst. Wear eye protection, and let the bulb cool first.
  - title: Replacing Exterior Light Bulbs (2018 CX-3 Owner's Manual)
    url: https://www.mazdausa.com/static/manuals/2018/cx3/contents/07031501.html
    publisher: Mazda North American Operations
    type: owners-manual
    accessed: 2026-12-04
    notes: The LED headlight can't be replaced alone because it's an integrated unit, so Mazda recommends a dealer. For halogen bulbs, switch off the ignition and lights, unplug the connector by its tab, turn the socket and bulb assembly to remove it, and pull the bulb straight back.
tags: [headlight, headlamp, bulb, halogen, hid, xenon, led, low beam, high beam, burned out]
---

A headlight that's out is unsafe and can get you pulled over. On most cars and light trucks built
since the late 1980s, the headlamp stays on the car and only the bulb is replaced, usually from
under the hood in a few minutes. Some vehicles hide the bulb behind the air box, the battery or
the bumper cover, and that can turn a five-minute job into an hour.

Three kinds of light source are in use. Halogen bulbs are the most common. HID (xenon) lamps
need high voltage to start. LED headlamps usually have no separate bulb at all. Check which kind
you have before you buy parts. If a new bulb doesn't light, check the fuse and connector (see
Fuse and relay testing).

## If something goes wrong

- **The new bulb doesn't light:** make sure the connector is fully home and the bulb is the right
  type. Then check the fuse, and the headlight relay if there is one.
- **The bulbs keep failing:** the cause is usually oil on the glass, a loose or corroded connector,
  or a cracked headlamp letting in water. Charging voltage that runs too high can also shorten
  bulb life (see Battery and charging system test).
- **The headlamp fogs up inside after the job:** a seal or dust cap isn't seated. Light
  condensation that clears with the lights on can be normal. Large drops of water mean a leak.
