---
title: Throttle body cleaning
system: fuel-exhaust
summary: Clean carbon from the throttle plate and bore of a cable or electronic throttle body without damaging coatings or the motor, then let the engine relearn its idle.
applies_to:
  generic: true
  requires: combustion
difficulty: 2
time_minutes: 60
specs: [torque.throttle-body]
tools:
  - Screwdrivers or nut drivers for the intake duct clamps
  - Socket set and a torque wrench that reads low values (if removing the throttle body)
  - Throttle body cleaner labeled for your type of throttle body
  - Lint-free rags and a soft nylon brush or cotton swabs
  - Flashlight
  - Scan tool (recommended, for codes and a throttle relearn)
  - Nitrile gloves and eye protection
parts:
  - name: Throttle body gasket or O-ring
    notes: Only if you remove the throttle body. Replace it if it is torn, flattened or contaminated.
warnings:
  - Throttle body cleaner is extremely flammable. Work with the engine off and cool, outdoors or in a ventilated space, away from sparks and flames.
  - An electronic throttle plate is moved by a motor and a strong spring and can snap shut. Keep your fingers out of the bore unless its electrical connector is unplugged and the ignition is off.
  - Never pour or spray large amounts of cleaner into a running engine. Liquid can hydro-lock a cylinder, and burning solvent can overheat the catalytic converter or damage a turbocharger.
  - On a hybrid, switch the system off and check the READY light is out. While the system is on, the engine can start by itself.
steps:
  - title: Identify your throttle body
    photo_query: electronic throttle body
    text: Follow the large intake duct from the air filter to the engine. A throttle body with an accelerator cable has a mechanical linkage and usually a separate idle air control valve. An electronic (drive-by-wire) throttle body has an electrical connector and no cable. It controls the idle itself with a motor.
  - title: Check the symptoms and codes
    photo_query: OBD2 scan tool
    text: A dirty throttle body causes a low or rough idle, stalling as you come to a stop, and on cable throttles a sticky pedal. Read any trouble codes first. If you have a scan tool, note the throttle angle at idle so you can compare it after cleaning.
  - title: Switch everything off
    photo_query: car ignition off
    text: Turn the ignition off and remove the key, or switch a push-button car fully off. Let the engine cool. On an electronic throttle body, unplug its electrical connector before you touch the plate.
  - title: Remove the intake duct
    photo_query: air intake duct clamp
    text: Loosen the clamp at the throttle body and any breather or crankcase vent hoses on the duct. Unplug the mass airflow or intake air temperature sensor if it is in the duct, then lift the duct away.
    callout:
      type: caution
      text: Don't spray throttle body cleaner on the mass airflow sensor. It needs its own MAF cleaner.
  - title: Decide on or off the engine
    photo_query: throttle body removed
    text: Light deposits can be wiped off with the throttle body in place. Most vehicle makers recommend removing an electronic throttle body to clean it. If you remove it, unbolt it and lift it off the intake. Heated throttle bodies have coolant hoses, which can often stay attached while you set the unit aside.
  - title: Read the cleaner label
    photo_query: throttle body cleaner spray
    text: Use a cleaner made for throttle bodies, not carburetor or brake cleaner. Many throttle bores have a slippery coating that repels carbon. Harsh solvents, and on some makes any solvent containing MEK, can strip it and damage the shaft seals.
  - title: Clean the plate and bore
    photo_query: cleaning throttle body
    text: Spray the cleaner onto a rag or soft brush, not directly into the throttle body, and wipe the carbon off the plate edges and the bore around them. Let it soak a minute on heavy deposits and wipe again. Clean both sides of the plate. Deposits are often heaviest on the engine side.
    callout:
      type: caution
      text: Never scrape the bore or plate, and don't use abrasive pads. Keep cleaner out of the motor and sensor housing on the side of an electronic throttle body.
  - title: Open the plate carefully
    photo_query: throttle plate open
    text: On a cable throttle, open the plate with the linkage to reach behind it. On an electronic throttle, don't force the plate. Some makers allow it to be eased open gently with the connector unplugged, and some scan tools can command it open for cleaning. Check the service information. If it resists, clean what you can reach.
  - title: Clean the idle air control valve (cable throttles)
    photo_query: idle air control valve
    text: If the engine has an idle air control valve and idle trouble, remove it and clean its passages and plunger with throttle body cleaner. Don't soak its electrical parts. Fit a new gasket.
  - title: Let it dry and reinstall
    photo_query: throttle body gasket
    text: Let all the solvent evaporate. If you removed the throttle body, fit it with a new gasket if needed, start the bolts by hand and tighten them evenly to the specified torque. Refit the duct and hoses and plug in every connector.
    torque: torque.throttle-body
  - title: Let it relearn the idle
    photo_query: car idling
    text: Clear the trouble codes. Some vehicles relearn the closed-throttle position by themselves after a key cycle, others need a key or pedal sequence or a scan tool relearn, which the service information describes. Start the engine and let it idle until it is fully warm. The idle may be high or uneven at first.
  - title: Check the result
    photo_query: car tachometer idle
    text: Drive the vehicle and check that the idle is smooth and it no longer stalls. If you noted the throttle angle before, it should now be smaller at idle.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: Idle and Throttle-By-Wire Systems
    url: https://www.autosuccessonline.com/idle-and-throttle-by-wire-systems/
    publisher: AutoSuccess (Babcox Media)
    type: article
    locator: Andrew Markel, April 10, 2019
    accessed: 2026-12-04
    notes: How an electronic throttle compensates for carbon by opening further; relearn methods; coated bores and solvents with MEK; don't force the plate open; makers recommend cleaning off the vehicle because of hydro-lock and catalyst or turbo damage.
  - title: CRC Throttle Body & Air-Intake Cleaner (05078)
    url: https://www.crcindustries.com/throttle-body-air-intake-cleaner-12-wt-oz/
    publisher: CRC Industries
    type: parts-maker
    accessed: 2026-12-04
    notes: Directions start with the engine off and the intake duct removed; extremely flammable; not plastic safe.
  - title: Electronic throttle control
    url: https://en.wikipedia.org/wiki/Electronic_throttle_control
    publisher: Wikipedia
    type: wiki
    locator: Operation; Failure modes
    accessed: 2026-12-04
    notes: Motor, throttle position sensors and the control module; springs hold the throttle at a fast idle in limp-home mode.
tags: [throttle body, idle, rough idle, stalling, drive-by-wire, carbon, idle relearn]
---

Crankcase vapors and exhaust gas leave a ring of carbon around the throttle plate. It narrows the
gap that lets air in at idle, so the engine idles low or rough, or stalls as you stop. An
electronic throttle hides the problem for a long time by opening the plate a little further. When
it reaches the end of its adjustment it sets a code. Cleaning the throttle body is a
cheap first step before you replace parts for an idle problem.

Most current vehicles have an electronic (drive-by-wire) throttle. Treat it more carefully than
the older cable-operated kind: the plate is driven by a motor, the bore is often
coated, and the computer has to relearn the throttle afterward.

## If something goes wrong

- **Idle is high or surging after cleaning:** the computer is still using its old correction. Do
  the relearn for your vehicle, or let the engine idle warm and drive it a few times.
- **Throttle code or reduced-power mode:** check that the connector is fully plugged in, then
  clear the codes and do the relearn. A plate forced open by hand can damage the motor gears.
