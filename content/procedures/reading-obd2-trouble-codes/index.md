---
title: Reading OBD-II trouble codes
system: engine-management
summary: Plug a scan tool into the diagnostic connector, read stored and pending codes and freeze-frame data, and know when (not) to clear them.
applies_to:
  generic: true
difficulty: 1
time_minutes: 10
specs: []
diagrams: [obd2-connector-pinout]
tools:
  - OBD-II code reader, scan tool or Bluetooth OBD-II adapter with a phone app
parts: []
warnings:
  - Do not drive while operating a scan tool. Have a passenger read data, or pull over.
steps:
  - title: Find the diagnostic connector
    text: Every car and light truck sold in the US since the 1996 model year has a 16-pin OBD-II connector, usually under the dashboard on the driver's side within about two feet of the steering column. Look near the knee bolster, above the pedals, or behind a small cover.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/Obd_classe_a.jpg
    image_alt: 16-pin OBD-II diagnostic connector under the dash, cover open
    image_credit: Brunocip / Wikimedia Commons
    image_license: PD
    image_source: https://commons.wikimedia.org/wiki/File:Obd_classe_a.jpg
    image_width: 500
    image_height: 378
  - title: Connect the scan tool
    text: With the ignition off, plug the scan tool into the connector. It only fits one way — the wider row of pins goes on top.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/OBD-II_Connector_09911-01.jpg
    image_alt: Scan tool side of the 16-pin OBD-II plug, pins numbered 9 to 16 on the lower row
    image_credit: SparkFun Electronics / Wikimedia Commons
    image_license: CC-BY-2.0
    image_source: https://commons.wikimedia.org/wiki/File:OBD-II_Connector_09911-01.jpg
    image_width: 600
    image_height: 600
  - title: Switch the ignition on
    photo_query: car ignition key
    text: Turn the ignition on with the engine off (on push-button vehicles, press the start button twice without your foot on the brake). Most tools power up from pin 16 of the connector. Let the tool establish communication.
  - title: Read the codes
    text: Choose "Read codes" or "DTCs". Write down every code, including **pending** codes — they show a fault the computer has seen once but not yet confirmed. Note which codes are flagged as stored, pending or permanent.
    image: https://commons.wikimedia.org/wiki/Special:FilePath/MaxScan_OE509_img06.jpg?width=1280
    image_alt: Handheld OBD-II code reader with its cable and connector
    image_credit: Arp / Wikimedia Commons
    image_license: PD
    image_source: https://commons.wikimedia.org/wiki/File:MaxScan_OE509_img06.jpg
    image_width: 1280
    image_height: 960
  - title: Record the freeze-frame data
    photo_query: OBD-II scan tool
    text: If the tool supports it, view the **freeze frame**. It is a snapshot of engine speed, load, coolant temperature, fuel trims and vehicle speed taken the moment the code set, and it is often the best clue to the cause.
  - title: Check readiness monitors
    photo_query: OBD-II scan tool
    text: View the readiness or I/M monitor status. Monitors that read "incomplete" mean the self-tests have not run since codes were last cleared or the battery was disconnected — the vehicle will usually fail an emissions inspection until they complete.
  - title: Decode what each code means
    photo_query: check engine light
    text: Look up each code in the trouble code section. The first letter is the system — **P** powertrain, **B** body, **C** chassis, **U** network. A **0** in the second position means a generic code with the same meaning on every vehicle; a **1** means a manufacturer-specific code.
  - title: Diagnose before clearing
    photo_query: check engine light
    text: Do not clear codes just to turn the light off. Clearing erases freeze-frame data, resets the readiness monitors and the fault comes back anyway. Fix the cause, then clear the codes and confirm they stay away after a few drive cycles.
    callout:
      type: warning
      text: A **flashing** check engine light means a severe misfire that can overheat and destroy the catalytic converter. Reduce speed and get the vehicle checked as soon as possible.
tips:
  - title: Read the fuel trims along with the codes
    text: >-
      With the engine warm, view short-term and long-term fuel trim in live data. Added together they should
      normally stay within about ±10%. A large positive total means the computer is adding fuel; a large
      negative one means it is taking fuel away. That tells you which way to look, often before a lean or
      rich code sets.
    why: >-
      Once warm, the computer adjusts the fuel by the oxygen sensor's reading. Short-term trim is the quick
      correction it makes from moment to moment. When short-term trim stays off in one direction, the
      computer learns that as long-term trim and keeps it after the engine is switched off. Positive trim
      comes from air the engine didn't measure (a vacuum leak), too little fuel, or a sensor error. Negative
      trim comes from extra fuel, such as a leaking injector or fuel vapor from the crankcase or the EVAP
      canister. On many vehicles a lean or rich code sets when long-term trim reaches about ±25%.
  - title: Look at the monitor test results (Mode 6)
    text: >-
      Many scan tools and apps can show the on-board monitor test results, often labeled Mode 6 or $06. For
      each test they list the measured value with its minimum and maximum limits. A value close to a limit
      shows a part that is nearing failure, or one that only just passed, before any code sets. After a
      repair, the same numbers show whether it made a difference.
    why: >-
      Each self-test measures something and compares it with limits the manufacturer set. A code only sets
      when the result falls outside the limits, so the code alone says nothing about a result that is
      getting worse but still passing. The test results show the actual numbers.
  - title: Disconnecting the battery to clear the light
    avoid: true
    why: >-
      Cutting the power does turn the light off, because it erases the stored codes and freeze frame, just
      as a scan tool's clear command does. But the fault is still there, so the light comes back once the
      self-test runs again. Meanwhile you have lost the freeze frame that recorded the conditions when the
      fault set, and the readiness monitors read incomplete. Newer vehicles also store a permanent code in
      memory that survives a power cut. It is erased only when the vehicle's own self-test runs and finds the
      fault gone, so a scan tool can still read it.
    text: >-
      Read and write down the codes and freeze frame first, fix the cause, then clear the codes with the
      scan tool and drive until the readiness monitors complete.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-03
sources:
  - title: On-board diagnostics
    url: https://en.wikipedia.org/wiki/On-board_diagnostics
    publisher: Wikipedia
    type: wiki
    locator: OBD-II diagnostic connector
    accessed: 2026-12-03
    notes: Mode $06 requests on-board monitoring test results, and each non-continuous monitor typically reports minimum, maximum and current values; Mode $0A reads permanent codes (rechecked 2026-12-04).
  - title: "Fuel Trim: How It Works and How to Make It Work For You"
    url: https://www.vehicleservicepros.com/industry-news/article/53089900/fuel-trim-how-it-works-and-how-to-make-it-work-for-you-2015-02-11
    publisher: Vehicle Service Pros
    type: article
    locator: Jacques Gordon, February 11, 2015
    accessed: 2026-12-04
    notes: Short-term trim follows the oxygen sensor in closed loop; long-term trim stores a consistent trend and is kept after shutdown; trims and total trim within ±10%; codes at ±25% long-term trim; causes of positive and negative trims.
  - title: "Cal. Code Regs. Tit. 13, § 1968.2: Malfunction and Diagnostic System Requirements, 2004 and Subsequent Model-Year Passenger Cars, Light-Duty Trucks, and Medium-Duty Vehicles and Engines"
    url: https://www.law.cornell.edu/regulations/california/13-CCR-1968.2
    publisher: Legal Information Institute (Cornell Law School)
    type: other
    locator: "(c) definitions of permanent fault code and NVRAM; (d)(2.2.5), (d)(2.2.7), (d)(2.5)"
    accessed: 2026-12-04
    notes: Confirmed codes that light the MIL are stored as permanent codes in memory that survives loss of power; a permanent code is erased only when the OBD system itself finds the fault no longer present, even after other fault information is cleared by a scan tool or battery disconnect; freeze frame is erased along with codes.
tags: [check engine light, CEL, MIL, scanner, diagnostics, OBD2, DTC]
---

A code tells you which circuit or self-test failed, not which part to replace. P0171 (system too
lean), for example, is more often caused by a vacuum leak or a dirty air-flow sensor than by
anything the code's name mentions. Use the code as the starting point for diagnosis.

Many auto parts stores will read codes for free. A basic Bluetooth adapter and a free app will
also show live data, which is far more useful than codes alone.
