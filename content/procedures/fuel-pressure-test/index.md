---
title: Fuel pressure test
system: fuel-exhaust
summary: Measure fuel pressure with a gauge on return-style and returnless port-injection systems, check that it holds after shut-off, and know why the high-pressure side of direct injection is checked with a scan tool instead.
applies_to:
  generic: true
  requires: combustion
difficulty: 3
time_minutes: 45
specs: [fuel.pressure]
tools:
  - Fuel pressure gauge kit with a bleed hose and the adapters for your vehicle
  - Scan tool that shows live data (fuel trims, and fuel rail pressure where fitted)
  - ABC fire extinguisher within reach
  - Safety glasses and nitrile gloves
  - Shop rags
  - Approved fuel container, and a graduated container for a volume check
parts: []
warnings:
  - Gasoline is extremely flammable and its vapor can ignite from a spark or a hot surface. Work outdoors or in a well-ventilated space, keep a fire extinguisher at hand, and keep away from flames, sparks, smoking and work lights with hot bulbs.
  - The fuel system stays pressurized after the engine stops. Wear safety glasses and wrap a rag around any fitting you open.
  - Never press the valve in a test port with a screwdriver or a fingernail to "see if there's fuel". It sprays fuel at full pressure.
  - Don't open or connect a gauge to the high-pressure side of a gasoline direct-injection or diesel common-rail system. It runs at thousands of psi, enough to inject fuel through skin.
  - On a hybrid, the engine starts and stops on its own while the system is on. Keep hands clear of the engine bay whenever the READY light is on, and leave the orange high-voltage cables alone.
steps:
  - title: Identify the fuel system
    photo_query: fuel injector rail
    text: Port injection puts its injectors in the intake manifold. A return-style system has a pressure regulator on the fuel rail, with a vacuum hose and a return line back to the tank. A returnless system has only a supply line. Its regulator is in the tank, or the computer sets the pressure by varying the pump speed and reading a rail pressure sensor.
  - title: Check for direct injection
    photo_query: direct injection fuel pump
    text: Direct injection (GDI) has injectors in the cylinder head, fed by a high-pressure pump driven by the camshaft, usually mounted on the cylinder head. An electric pump in the tank supplies it through a low-pressure line.
    callout:
      type: warning
      text: The high-pressure side of a direct-injection engine (between the cam-driven pump and the injectors) runs at over 2,000 psi (about 13,800 kPa) on some systems. It is not tested with a gauge. Read the fuel rail pressure on a scan tool instead, and compare desired with actual. A gauge can only check the low-pressure supply, and only where the service information shows a test port.
  - title: Check the basics first
    photo_query: car fuel gauge
    text: Make sure there is plenty of fuel in the tank. Read any trouble codes and look at the fuel trims. Large positive trims mean the computer is adding fuel to make up for a lean mixture, which low fuel pressure can cause. Look up the pressure specification for your system.
  - title: Find the test port
    photo_query: fuel rail schrader valve
    text: Many port-injection fuel rails have a test port with a screw-on cap, similar to a tire valve. If yours has none, the gauge has to be connected inline with an adapter, which means relieving the pressure and opening a fuel line as the service information describes.
  - title: Connect the gauge
    photo_query: fuel pressure gauge
    text: With the engine off and cool, remove the cap, wrap a rag around the port, and screw the gauge hose on by hand until it seals. Route the hose and the bleed line away from the exhaust, belts and fan, with the bleed line in a fuel container.
  - title: Read key-on pressure
    photo_query: fuel pressure gauge reading
    text: Turn the ignition on without starting. The pump runs for a few seconds and the gauge should jump to about the specified pressure. Cycle the key a few times. Check the port and the gauge fittings for leaks before you go on.
  - title: Read pressure at idle
    photo_query: fuel pressure gauge reading
    text: Start the engine and let it idle. Compare the reading with the specification. Snap the throttle open a few times. The pressure should never sag. On a return-style system it rises briefly with each snap.
  - title: Return-style only — test the regulator
    photo_query: fuel pressure regulator vacuum hose
    text: With the engine idling, pull the vacuum hose off the pressure regulator and plug it. The pressure should rise to the unregulated (hose-off) specification, then drop back when you reconnect the hose. Check the hose. Fuel in it means the regulator diaphragm has ruptured.
    callout:
      type: note
      text: Returnless systems aren't vacuum-referenced and have one pressure specification. On a system with a rail pressure sensor, compare the gauge with the scan tool reading and with what the computer is commanding.
  - title: Check that pressure holds
    photo_query: fuel pressure gauge
    text: Switch the engine off and watch the gauge for the time given in the specification, often several minutes. Pressure should fall only slowly. A quick drop points to a leaking injector, a leaking regulator, or a pump check valve that lets fuel flow back to the tank.
  - title: Check volume (low-pressure systems only)
    photo_query: graduated container fuel
    text: Pressure alone can hide a weak pump. Where the service information gives a flow specification and a way to run the pump with the engine off (often a scan tool command), collect fuel from the gauge's bleed line into a graduated container for a timed period, then compare. As a rough guide, the pump on most vehicles should deliver at least 3 US pints (1.4 L) in 30 seconds.
    callout:
      type: warning
      text: Never collect fuel from a high-pressure direct-injection or diesel line. Use a glass or fuel-rated container, keep it upright, and have a helper ready to switch the pump off.
  - title: Relieve pressure and remove the gauge
    photo_query: fuel pressure test port cap
    text: Open the gauge's bleed valve into the fuel container until it reads zero. Unscrew the gauge with a rag around the port, refit the cap, then turn the key on and check for leaks.
  - title: Interpret the results
    photo_query: fuel pump module
    text: Low pressure can come from a clogged fuel filter or in-tank strainer, a weak pump, a faulty regulator, a restricted supply line, or low voltage at the pump. High pressure on a return system usually means a stuck regulator or a restricted return line. Find the cause before you buy a pump; many fuel pumps are returned working.
tips:
  - title: Deadhead the pump to see its reserve (return-style only)
    text: >-
      With the gauge connected and the pump running, pinch the rubber section of the return hose shut for a
      few seconds and watch the gauge. A healthy pump drives the pressure well above the regulated reading.
      If it barely rises, the pump is weak or something is starving it, such as a clogged filter or in-tank
      strainer.
    why: >-
      On a return-style system the pump delivers more fuel than the engine uses, and the regulator sends the
      surplus back to the tank. Pinching the return line closes that escape, so all of the pump's output
      stays in the line and the pressure climbs as high as the pump can push it. It works like a stress
      test: it shows the pump's reserve, which a normal pressure reading can hide.
    caution: >-
      Keep it brief. Use pinch-off pliers made for fuel hose, and only on a flexible rubber section; nylon
      and steel lines can't be pinched. Returnless systems have no return line, so the test doesn't apply.
  - title: Pinch lines to find where the rest pressure goes
    text: >-
      If the pressure falls quickly after shut-off, repeat the hold test with the return hose pinched. If it
      now holds, the regulator is leaking back to the tank. If it still falls, also pinch the supply hose
      near the rail. If the rail now holds, pressure was leaking back through the pump's check valve or a
      fitting; if it still falls, an injector is leaking.
    why: >-
      The system is meant to keep pressure after the engine stops. That rest pressure keeps hot fuel in the
      rail from boiling into vapor and helps both hot and cold starts. It can only escape through a few
      paths: back through the regulator, back through the pump's check valve, out of a fitting, or through
      an injector into the engine. Closing the paths one at a time tells you which one it is without taking
      anything apart.
    caution: >-
      The same limits apply as for the deadhead test: rubber hose only, with pinch-off pliers.
  - title: Read the pump's health from its current
    text: >-
      Fit a fuse extension lead in place of the fuel pump fuse, clamp a low-current probe around it, and view
      the current on a scope with the engine running. Each turn of the pump repeats the same pattern of small
      humps, and the scope can turn that into pump speed. A large drop that repeats every turn, or an
      irregular pattern, means a failing pump. Check its power and ground circuits first, because a poor
      connection causes the same symptoms.
    why: >-
      A brushed pump motor feeds its windings through brushes riding on a commutator, typically with 6 or 8
      segments. Each segment passing the brushes makes one hump in the current, so the humps count the
      motor's rotation. A new pump makes humps of nearly the same size. Wear on a segment or a brush, or a
      shorted winding, changes the hump at the same point every turn. A worn pump can still reach pressure
      at first and then fail to keep up with the engine's demand.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: 4 steps on how to test fuel pressure and flow
    url: https://www.delphiautoparts.com/gbr/en/resource-center/4-steps-how-test-fuel-pressure-and-flow
    publisher: Delphi Technologies
    type: parts-maker
    accessed: 2026-12-04
    notes: Safety around pressurized fuel; compare pressure with the maker's specification; timed volume test into a glass container.
  - title: Fuel Pump Pressure & Volume Testing
    url: https://motor.com/wp-content/uploads/FuelPumpPressureVolumeTesting-May2003-1.pdf
    publisher: MOTOR Magazine
    type: article
    locator: Karl Seyfert, May 2003
    accessed: 2026-12-04
    notes: Test port or tee into the supply line; regulated and unregulated (vacuum hose off) pressure; causes of high and low pressure; residual pressure and what loses it; ruptured regulator diaphragm. Brief deadhead test by pinching the return line to show the pump's reserve; residual pressure prevents percolation and aids hot and cold starts; isolating the regulator, injector rail and pump check valve by pinching lines.
  - title: "Diagnostic Solutions: Fuel System Pressure & Volume Checks"
    url: https://www.brakeandfrontend.com/diagnostic-solutions-fuel-system-pressure-volume-checks/
    publisher: Brake & Front End (Babcox Media)
    type: article
    locator: Gary Goms, May 1, 2007, with a sidebar by Larry Carley
    accessed: 2026-12-04
    notes: Two-line (return) vs single-line (returnless) systems; vacuum hose on and off; residual pressure; volume check through the gauge's release valve, at least three pints in 30 seconds for most applications; scan-tool diagnosis of pulse-modulated pumps; fire extinguisher; inertia switch; most returned fuel pumps work fine.
  - title: "Keeping the pressure on: Proper diagnosis and testing of modern fuel systems"
    url: https://www.vehicleservicepros.com/service-repair/underhood/article/21187467/keeping-the-pressure-on-proper-diagnosis-and-testing-of-modern-fuel-systems
    publisher: Vehicle Service Pros
    type: article
    locator: Vanessa Attwell, April 28, 2015
    accessed: 2026-12-04
    notes: Direct injection runs above 2,000 psi and can't be tested safely with a conventional gauge; use the scan tool's rail pressure data; never depress a test port valve; volume tests only on low-pressure systems.
  - title: Fuel pump motor (brushed)
    url: https://www.picoauto.com/library/automotive-guided-tests/actuators/fuel-pump/AGT-032-fuel-pump-motor-brushed/
    publisher: Pico Technology
    type: article
    locator: How to perform the test; Further guidance
    accessed: 2026-12-04
    notes: Fuse extension lead and low-amps clamp; each peak-and-trough pair is one commutator segment (typically 6 or 8); the pattern repeats each revolution and gives pump speed; large or irregular drops mean worn segments or brushes or a shorted winding; a worn pump may hold pressure at first but not deliver the volume; test the power and ground circuits before condemning the pump.
tags: [fuel pressure, fuel pump, fuel pressure regulator, returnless, direct injection, GDI, lean, no start, hesitation]
---

An engine that cranks but won't start, hesitates under load, loses power or sets lean codes
(P0171, P0174) may not be getting enough fuel. A pressure test with a gauge tells you whether the
pump and regulator are doing their job before you spend money on a fuel pump. Many pumps that are
replaced turn out to be fine.

**Direct-injection engines** have two fuel systems in a row. An electric pump in the tank feeds a
low-pressure line, and a pump driven by the camshaft raises that to the very high pressure the
injectors need. This procedure covers the low-pressure side only. Diagnose the high-pressure side
with a scan tool. Some engines have both port and direct injectors, and the port-injection rail may
have its own test port. Diesel common-rail systems are like direct injection: don't put a gauge on
the high-pressure side.

## If something goes wrong

- **No pressure at all:** check the fuel pump fuse and relay, and whether the pump runs for a few
  seconds at key-on. Some vehicles have an inertia or crash switch that cuts the pump.
- **Gauge leaks at the port:** the adapter is wrong or its seal is damaged. Relieve the pressure
  before you try again.
- **Pressure is fine but the engine still runs lean:** look for vacuum leaks, a dirty MAF sensor,
  clogged injectors, or an exhaust leak ahead of the oxygen sensor.
