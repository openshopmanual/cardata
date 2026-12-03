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
tags: [check engine light, CEL, MIL, scanner, diagnostics, OBD2, DTC]
---

A code tells you which circuit or self-test failed, not which part to replace. P0171 (system too
lean), for example, is more often caused by a vacuum leak or a dirty air-flow sensor than by
anything the code's name mentions. Use the code as the starting point for diagnosis.

Many auto parts stores will read codes for free. A basic Bluetooth adapter and a free app will
also show live data, which is far more useful than codes alone.
