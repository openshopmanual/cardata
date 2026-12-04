---
title: EVAP system leak check (gas cap and smoke test)
system: engine-management
summary: Track down an evaporative emissions leak. Record the codes, inspect the fuel cap and filler neck, check the hoses and valves, then find smaller leaks with an EVAP smoke machine at low pressure.
applies_to:
  generic: true
  requires: combustion
difficulty: 3
time_minutes: 90
specs: []
tools:
  - OBD-II scan tool, ideally one with bidirectional controls to command the EVAP vent valve closed
  - Bright flashlight or the smoke machine's inspection light
  - Smoke machine made for EVAP testing, with a service-port adapter or a filler-neck adapter (tool rental or a shop)
  - Schrader valve core tool (for the EVAP service port)
  - Floor jack and jack stands, or drive-on ramps, and wheel chocks
  - Safety glasses and gloves
parts:
  - name: Fuel cap
    notes: Only if the old one fails. Use a cap made for the vehicle.
  - name: EVAP hoses, seals or valves
    notes: As found by the test.
warnings:
  - Gasoline vapor is explosive. Test with the engine off, outdoors or in a well-ventilated area, with no smoking, sparks or flames nearby.
  - Never pressurize the fuel system with shop air, a tire inflator or a homemade smoke generator. Use only a machine built for EVAP testing, which limits pressure to about 0.5 psi (3.4 kPa, or 13 in. H₂O), and follow its maker's instructions on the gas that carries the smoke. Some tool makers call for nitrogen, not compressed air, because air and fuel vapor can ignite.
  - Plug-in hybrids and some hybrids have a sealed fuel tank that holds pressure. Use the refuel button or switch before opening the filler, and follow the manufacturer's procedure before opening any EVAP line or connecting a tester.
steps:
  - title: Record the codes before touching anything
    photo_query: OBD-II scan tool
    text: Read and write down every code and its freeze-frame data (see Reading OBD-II trouble codes). P0455 is a large leak, P0442 a small one, P0456 a very small one and P0440 a general EVAP fault. P0457, where used, points to a loose or missing cap. Purge and vent valve codes such as P0441, P0446 and P0496 are about flow or a circuit, not a leak.
    callout:
      type: tip
      text: Do not tighten the cap before you test. If you tighten it and the leak is gone, you will never know whether the cap was the cause.
  - title: Inspect the fuel cap
    photo_query: gas cap seal
    text: Remove the cap and look at its rubber seal. Replace the cap if the seal is cracked, torn, flattened or missing, if the cap does not click when tightened, or if it is not the right cap for the vehicle.
    callout:
      type: note
      text: A cap can look fine and still leak. Some parts stores and emissions inspection stations can test it on a cap tester.
  - title: Inspect the filler neck
    photo_query: fuel filler neck
    text: Check the lip of the filler neck where the cap seals for rust, dents and dirt. On a capless filler, check that the inner flap snaps shut and that nothing is stuck in its seal.
  - title: Look over the hoses and valves
    photo_query: EVAP canister
    text: Under the hood, follow the purge hose from the purge valve to the intake. Then raise and support the vehicle and follow the EVAP lines along the frame to the charcoal canister, usually near the fuel tank. Look for cracked, chafed or disconnected hoses, broken connectors, a damaged canister and a vent valve or vent filter that is cracked or blocked with debris.
  - title: Connect the smoke machine
    photo_query: EVAP smoke machine
    text: With the engine off, connect the machine as its instructions describe. Many vehicles have an EVAP service port, often with a green cap, under the hood or along the EVAP lines. Remove the cap and the Schrader valve core (many have a left-hand thread) and fit the port adapter. If there is no port, or it is hard to reach, seal an adapter into the filler neck instead.
  - title: Close the vent valve
    photo_query: EVAP vent valve
    text: The system breathes to the atmosphere through a vent valve, usually at or near the canister, which stays open until the computer closes it. Command it closed with the scan tool's bidirectional controls. With the vent open, smoke simply flows out of it and looks like a leak.
    callout:
      type: note
      text: If the valve will not close when commanded, it or its circuit may have failed. Diagnose that before hunting for leaks.
  - title: Fill the system and watch the gauge
    photo_query: smoke machine flow meter
    text: Start the machine. A fuel tank takes several minutes to fill. If you are testing at the service port, take the fuel cap off until thick smoke comes out of the filler, then refit it. Watch the machine's flow gauge. If the flow drops to near zero as the pressure builds, the system is sealed. Flow that stays high means a leak.
  - title: Find the smoke
    photo_query: EVAP smoke test leak
    text: Shine the light along the whole system, under the hood and underneath, from the filler neck and cap to the tank, lines, canister, vent valve and purge valve. A small leak shows as a thin wisp of smoke, so look slowly and in still air.
  - title: Repair and retest
    photo_query: EVAP hose
    text: Replace the leaking cap, hose, seal or valve and run the test again until the system holds. Refit the Schrader valve core and the service-port cap, and restore the vent valve control.
  - title: Clear the codes and confirm
    photo_query: check engine light
    text: Clear the codes. The vehicle reruns its EVAP test only under certain conditions, so it can take several days of normal driving. Check with the scan tool that the EVAP readiness monitor has completed and that no code has returned.
tips:
  - title: Prove purge flow with the fuel trims
    text: >-
      With the engine warm and idling, command the purge valve open with a bidirectional scan tool and watch
      short-term fuel trim. It should move, usually toward negative. If it doesn't move at all, nothing is
      flowing: look for a stuck valve or a blocked or pinched line. A click from the valve when you command
      it shows that the computer, the wiring and the valve's coil all work.
    why: >-
      Opening the purge valve lets engine vacuum draw fuel vapor from the canister into the intake. That
      vapor is extra fuel, so the oxygen sensor reads rich and the computer cuts the fuel it injects, which
      shows as negative trim. If the canister holds mostly air, the opposite happens: the mixture goes lean
      and the trim goes positive. Either change proves that flow is reaching the engine.
  - title: Watch tank pressure while the computer seals the system
    text: >-
      On a vehicle with a fuel tank pressure sensor, display its reading while the scan tool commands the
      vent valve closed and the purge valve open, with the engine running. The reading should fall into a
      slight vacuum. Then close the purge valve and keep watching. If the reading creeps back toward zero,
      air is leaking in; the faster it creeps, the bigger the leak.
    why: >-
      This is the check the computer runs on itself. With the vent closed and the purge valve open, engine
      vacuum pulls on the tank and canister, and the computer expects the tank pressure reading to fall. A
      sealed system then holds that vacuum. Air leaking in through a crack or a loose cap brings it back up.
      If the reading won't fall at all, look for a large leak or a blocked purge path.
  - title: Read a leak-detection pump by its current
    text: >-
      Some vehicles test the EVAP system with a small electric pump instead of engine
      vacuum. A scan tool that can run the pump test shows the pump's current. Compare the current
      with the system sealed against the reference value the pump set at the start of the test.
    why: >-
      The pump first blows air through a built-in reference restrictor, and the current it draws becomes the
      reference. Then a valve seals the system and the pump pressurizes it. In a sealed system the pressure
      builds, the pump works harder and its current climbs above the reference. If the current only reaches
      about the reference, there is a small leak. If it never reaches it, the leak is large.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: "RepairCare: EVAP (excerpt from \"Vapor Trails: Finding & Fixing Evaporative System Faults\", MOTOR, February 2006)"
    url: https://mde.maryland.gov/programs/air/MobileSources/Documents/RepairCare_Evap.pdf
    publisher: Maryland Department of the Environment, Vehicle Emissions Inspection Program
    type: other
    accessed: 2026-12-04
    notes: August 2006. Leak thresholds of 0.040 in. and 0.020 in. (0.020 in. for 2002 and later vehicles); do not tighten the cap before testing; record codes and freeze frame first; purge flow and circuit faults are separate from leaks. Commanding the purge solenoid to check the PCM, wiring and solenoid by its click; purge flow shown by O2 sensor and short-term fuel trim (usually rich and negative, lean and positive when the system holds mostly air); the PCM closes the vent and opens purge to draw a slight vacuum and expects the tank pressure reading to fall.
  - title: "EVAP System Leak Diagnosis: Mastering the DMTL Pump Run Test"
    url: https://www.snapon.com/EN/UK/Diagnostics/News-Centre/technical-focus/EVAP-system-leak-diagnosis
    publisher: Snap-on Diagnostics UK
    type: article
    accessed: 2026-12-04
    notes: Confirm a leak with the self-test, keep the vent commanded closed, EVAP-safe smoke with nitrogen only and never compressed air, common leak points (tank seams, line connectors, canister and vent filter path). BMW DMTL pump test (reference current through a restrictor, then the sealed system; current above the reference means no leak, reaching it a small leak, not reaching it a large leak); ECUs monitor pressure decay or pump current.
  - title: ReadySmoke Operation Manual
    url: https://cdn.shopify.com/s/files/1/0149/0803/files/2018_ReadySmoke_Op_Manual.pdf
    publisher: Redline Detection
    type: parts-maker
    locator: How to diagnose EVAP leaks; Specifications
    accessed: 2026-12-04
    notes: Engine off; green-capped service port with a left-hand-thread Schrader valve; close the vent solenoid with a scan tool; 0.5 psi (13 in. H₂O) output, 12–14 in. H₂O when full; remove the fuel cap until dense smoke exits the filler, then refit it.
  - title: Fuel tank depressurization before refueling a plug-in hybrid vehicle (US 9,802,478 B2)
    url: https://patents.google.com/patent/US9802478
    publisher: Ford Global Technologies (via Google Patents)
    type: other
    accessed: 2026-12-04
    notes: Plug-in hybrid fuel tanks are sealed and can reach high pressure; a refueling button vents the tank before the filler unlocks.
tags: [EVAP, evaporative emissions, gas cap, fuel cap, smoke test, smoke machine, purge valve, vent valve, charcoal canister, check engine light, P0440, P0442, P0455, P0456, P0457]
---

The evaporative emissions (EVAP) system stores fuel vapor from the tank in a charcoal canister and
burns it in the engine later, instead of letting it escape. Every so often the engine computer
seals the system and tests it for leaks. Vehicles from 2002 on are required to detect a leak as
small as 0.020 inch (0.5 mm), about the size of a pinhole, so a worn cap seal or a hairline crack
in a hose is enough to turn on the check engine light.

An EVAP leak rarely affects how the vehicle drives, but the check engine light can fail an
emissions inspection, and the leak lets fuel vapor escape. The cap is the most common cause and
costs nothing to check. If the code comes back after that, a smoke test finds the leak.

## If something goes wrong

- **Machine shows a leak but no smoke is visible:** the leak may be on top of the tank or inside
  a hidden section of line. Check the vent valve is really closed, then look again in a dark spot.
- **System holds but the code returns:** the leak may be intermittent, or the fault may be a
  purge or vent valve that sticks only when hot or cold. A shop can test these with a scan tool.
- **Cannot reach the vent valve or service port:** test from the filler neck with an adapter, or
  have a shop do it.
