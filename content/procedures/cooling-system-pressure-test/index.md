---
title: Cooling system pressure test
system: cooling-hvac
summary: Pressurize the cold cooling system with a hand-pump tester to find coolant leaks, test the pressure cap, and tell external leaks from internal ones.
applies_to:
  generic: true
  requires: combustion
difficulty: 2
time_minutes: 45
specs: [coolant.cap-pressure, coolant.type]
tools:
  - Cooling system pressure tester (hand pump and gauge) with adapters for your filler neck and cap
  - Flashlight and inspection mirror
  - Drain pan and rags
  - Eye protection and nitrile gloves
  - UV dye and UV light (optional, for slow leaks)
  - Combustion leak (block) tester (optional, if you suspect a head gasket)
parts:
  - name: Engine coolant
    notes: Type from the specifications table, to fill the system before testing.
warnings:
  - Test only a cold engine. Never open the radiator cap or the coolant tank cap while the engine is warm. Boiling coolant can spray out.
  - Never pump the system above the pressure rating of its cap. Too much pressure can split a radiator tank or burst a hose.
  - Release the pressure with the tester's relief valve before you remove the adapter.
  - Electric cooling fans can start without warning. Keep hands and clothing clear of the fan and belts.
  - On a hybrid, switch the system off and check the READY light is out. Hybrids also have a separate inverter coolant loop with its own reservoir. Make sure you are testing the engine's loop.
steps:
  - title: Let the engine cool
    photo_query: radiator hose
    text: Let the engine sit for at least a couple of hours after driving. Squeeze the upper radiator hose. If it is soft and cool, the system has no pressure left and is safe to open.
  - title: Read the cap rating
    photo_query: radiator cap pressure rating
    text: Remove the radiator cap, or the pressure cap on the coolant tank on cars without one, turning it slowly. Note the pressure stamped on it (psi, kPa or bar) and compare it with the specification. This rating is the most you will pump the system to.
  - title: Fill the system
    photo_query: filling coolant radiator
    text: Top up the coolant to the top of the filler neck, or to the FULL mark on a pressurized coolant tank, with the specified type. A low system gives a misleading result.
  - title: Fit the tester
    photo_query: cooling system pressure tester
    text: Choose the adapter that fits the filler neck and wet its seal with coolant. Fit it the way the cap fits, then connect the pump.
  - title: Pressurize slowly
    photo_query: radiator pressure tester gauge
    text: Pump slowly until the gauge reaches the cap's rating, or just under it. Never go higher.
  - title: Watch the gauge
    photo_query: pressure gauge
    text: Leave the system under pressure for a few minutes. A healthy system holds steady. If the needle falls, first check that the adapter and the pump connection aren't leaking, then go looking for coolant.
  - title: Look for external leaks
    photo_query: coolant leak engine
    text: With the system still under pressure, work around the engine with a flashlight. Check the radiator seams and plastic end tanks, every hose and clamp, the heater hoses at the firewall, the water pump weep hole, the thermostat housing, the coolant tank and the drain petcock. Look underneath for drips.
    callout:
      type: tip
      text: A slow leak may only show as crusty white, green or pink residue at a joint. For leaks you can't find, add UV dye to the coolant, drive for a day and look again with a UV light.
  - title: Check inside the cabin
    photo_query: car passenger footwell carpet
    text: Feel the carpet on the passenger side for dampness and smell for a sweet syrupy odor. A greasy film on the inside of the windshield when the heater runs also points to a leaking heater core.
  - title: Release the pressure
    photo_query: cooling system pressure tester
    text: Press the tester's relief valve until the gauge reads zero. Catch the coolant that comes out, then remove the adapter.
  - title: Test the pressure cap
    photo_query: radiator cap tester adapter
    text: Fit the cap to the tester with the cap adapter, wet its seal, and pump to the rated pressure. It should hold, with at most a slow drop. Replace a cap that won't hold its rated pressure or has a cracked, hard or swollen seal.
  - title: Check for an internal leak
    photo_query: milky oil filler cap
    text: If the pressure dropped but you found no leak, coolant may be going inside the engine. Look for milky residue under the oil filler cap or on the dipstick, white sweet-smelling exhaust, or steady bubbles in the coolant with the engine running. A combustion leak (block) tester checks the coolant for exhaust gas. A compression or leak-down test can confirm which cylinder.
  - title: Refit the cap and top up
    photo_query: coolant reservoir level
    text: Refit the cap and bring the coolant to the FULL mark. Wipe up spilled coolant.
tips:
  - title: Count the pump strokes
    text: >-
      Note how many strokes the tester takes to reach the cap's rating. A full system comes up to pressure in
      a few strokes. If you have to keep pumping for a long time, but the pressure then holds, air is trapped
      in the system. Bleed it as in Coolant drain, fill and bleed, then test again.
    why: >-
      Liquid coolant hardly compresses, so in a completely full system a few strokes of the pump are enough
      to raise the pressure. A pocket of air acts like a spring. It squeezes smaller with every stroke, and
      the pressure only builds once it has been squeezed down.
  - title: Test the cap's vacuum valve, too
    text: >-
      A cap tester checks only the cap's pressure valve. On a system with a radiator cap and an overflow
      bottle, also check the return path. With the cap on and the engine cold, drain a little coolant from
      the radiator petcock and watch the bottle. Coolant should be drawn back from it into the radiator.
      Pulling a vacuum on the neck's overflow port with a hand vacuum pump also tests the cap's upper seal.
    why: >-
      Each psi of cap pressure raises the coolant's boiling point by about 3 °F (roughly 1.7 °C for every
      7 kPa), and a system that loses pressure can run hotter than it should even before it boils over. The
      cap also has a second job. As the engine cools, the coolant shrinks and pulls a slight vacuum, and a
      small valve in the cap opens so coolant can flow back from the bottle. If that valve sticks, or the
      cap's upper seal on the lip of the neck leaks, the radiator draws in air instead and runs low.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: 28-Piece Cooling System Pressure Tester and Vacuum Refill Kit, owner's manual (MMTL-CPT-28)
    url: https://www.mishimoto.com/mwdownloads/download/link/id/2337
    publisher: Mishimoto
    type: parts-maker
    locator: Sections 1 and 2, Cooling system leakage test and Radiator cap leakage test
    accessed: 2026-12-04
    notes: Never open a hot system; pump to just under the cap rating; let it sit a few minutes and watch for a drop; release pressure before removing the adapter; cap test; don't exceed the cap rating.
  - title: "Quick Tech: Cooling System Pressure Check"
    url: https://dsportmag.com/the-tech/how-to/quick-tech-cooling-system-pressure-check/
    publisher: DSPORT Magazine
    type: article
    locator: Bassem Girgis, August 6, 2020
    accessed: 2026-12-04
    notes: Squeeze the upper hose to confirm no pressure; note the cap rating and don't exceed it; check the adapter before blaming a leak; inspect hoses and radiator under pressure; signs of coolant in the cylinders or oil.
  - title: Radiator (engine cooling)
    url: https://en.wikipedia.org/wiki/Radiator_(engine_cooling)
    publisher: Wikipedia
    type: wiki
    locator: "Automobiles and motorcycles: Coolant pressure"
    accessed: 2026-12-04
    notes: The cap holds the system above atmospheric pressure to raise the boiling point; typical pressures 4–30 psi (30–200 kPa).
  - title: Head gasket
    url: https://en.wikipedia.org/wiki/Head_gasket
    publisher: Wikipedia
    type: wiki
    locator: Gasket failure; Diagnosis and repair
    accessed: 2026-12-04
    notes: Symptoms of coolant leaking internally (milky oil, white smoke, bubbles in the coolant) and the chemical test for hydrocarbons in the coolant.
  - title: Cooling System Diagnosis
    url: https://www.motor.com/magazine-summary/cooling-system-diagnosis/
    publisher: MOTOR Magazine
    type: article
    accessed: 2026-12-04
    notes: Each psi raises the boiling point by about 3°; lost pressure makes engines run hotter without overheating; caps must seal the top lip of the neck and hold vacuum (vacuum pump on the recovery port; drain coolant from the sealed system to see whether it is pulled back from the overflow bottle); excessive pumping to pressurize indicates trapped air.
tags: [coolant leak, pressure test, radiator cap, head gasket, heater core, overheating, losing coolant]
---

A cooling system runs under pressure, typically somewhere between 4 and 30 psi (30–200 kPa)
depending on the vehicle. The pressure raises the coolant's boiling point. A small leak may only
seep while the system is pressurized and hot, so it evaporates before you see a drip. The pressure
test recreates that pressure on a cold engine so you can find the leak safely.

Do this test when the coolant level keeps dropping, when you smell coolant, or after a
cooling system repair. Many auto parts stores lend pressure testers.

## If something goes wrong

- **Pressure drops but nothing leaks:** check the adapter seal and the pump hose first. Then look
  at the hidden parts: the heater core, the intake manifold gasket on V engines, and an engine oil
  cooler, if there is one.
- **It only leaks when hot:** some joints open up only as the parts expand. After a drive, park
  over clean cardboard with the engine off and the caps closed, and look for fresh drips. Don't
  open anything until the engine is cold.
