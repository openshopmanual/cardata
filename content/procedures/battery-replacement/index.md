---
title: 12 V battery replacement
system: engine-electrical
summary: Replace the 12 V battery with the right size and type, keep the vehicle's memory powered, connect the terminals in the right order, secure the hold-down and register the new battery where the vehicle needs it.
applies_to:
  generic: true
difficulty: 1
time_minutes: 30
specs: [battery.group, battery.type]
tools:
  - Wrenches or sockets for the terminal clamps and hold-down, with an extension
  - Battery terminal puller (for clamps stuck to the posts)
  - Battery post and terminal brush
  - Memory saver that plugs into the OBD-II port, or a jump pack with an OBD-II lead
  - Baking soda, water and an old brush (for corrosion)
  - Battery carrying strap
  - Safety glasses and chemical-resistant gloves
  - Scan tool with a battery registration function (vehicles that need it)
parts:
  - name: 12 V battery
    notes: Same group size and type (flooded, EFB or AGM) as the original, with at least its cold cranking amps (CCA).
  - name: Anti-corrosion spray or felt terminal washers
    notes: Optional.
warnings:
  - Batteries give off explosive hydrogen gas. No sparks, flames or smoking near the battery, and wear eye protection.
  - Battery acid burns skin and eyes and eats through clothing. Keep the battery upright and rinse any splash with plenty of water.
  - Never let a wrench touch the positive terminal and any metal part of the vehicle at the same time while the negative cable is connected. Disconnecting the negative cable first prevents this short.
  - On hybrids and electric cars, work only on the 12 V battery. Never touch orange high-voltage cables or the parts they connect to, and switch the vehicle fully off as its owner's manual describes before starting.
  - A battery is heavy. Lift it with a strap or by its handle, with your legs, and keep it level.
steps:
  - title: Make sure the battery is the problem
    photo_query: multimeter car battery
    text: Before buying a battery, charge and test the old one and check the cables (see Battery and charging system test). A slow or clicking start can also come from a corroded clamp, a loose ground cable or a failing alternator.
  - title: Get the right battery
    photo_query: car battery label
    text: Match the old battery's group size, which sets the case size and the side the positive post is on, and its type, printed on the label. Choose at least the original's cold cranking amps.
    torque: battery.group
    callout:
      type: caution
      text: If the vehicle came with an AGM battery, as many start-stop and hybrid vehicles do, replace it with AGM. A cheaper flooded battery won't last in that system.
  - title: Prepare the vehicle
    photo_query: car battery location
    text: Find the battery. It may be under the hood, under a seat, in the trunk or behind a fender liner. Write down the radio presets and, if the radio has an anti-theft code, find the code. Switch everything off, close the doors you don't need and take the key or fob out of range.
    callout:
      type: note
      text: Some electric cars must be powered off from the touchscreen, or need extra steps such as unplugging a first-responder loop. Follow the owner's manual.
  - title: Connect a memory saver
    photo_query: obd2 port car
    text: Plug a memory saver or jump pack into the OBD-II port under the dash. It keeps the engine computer's learned settings, the clock and the radio presets alive while the battery is out.
    callout:
      type: caution
      text: With a memory saver connected, the positive cable stays live after you remove it. Wrap its clamp in a dry rag or a rubber glove so it can't touch metal.
  - title: Disconnect the negative cable first
    photo_query: car battery negative terminal
    text: Loosen the clamp nut on the negative (−) post, twist the clamp and lift it off. Use a terminal puller if it is stuck rather than prying against the battery. Move the cable aside so it can't spring back onto the post.
    callout:
      type: note
      text: Many newer vehicles have a battery sensor, a small box with its own wiring connector, built into the negative clamp. Leave it on the cable and don't pry against it.
  - title: Disconnect the positive cable
    photo_query: car battery positive terminal
    text: Lift the red cover, loosen the positive (+) clamp and lift it off the post. Cover the clamp.
  - title: Remove the hold-down and the battery
    photo_query: battery hold down clamp
    text: Remove the hold-down, which may be a bar across the top, a strap or a wedge clamp at the base. If a vent tube is attached, as on batteries inside the cabin or trunk, unplug it. Lift the battery straight out, keeping it upright.
  - title: Clean the tray and cable clamps
    photo_query: corroded battery terminal
    text: Neutralize any white or green corrosion with a solution of baking soda and water, scrub, rinse and dry. Brush the inside of each clamp until it is bright metal. Replace a cable that is swollen, cracked or corroded under its insulation.
  - title: Install the new battery
    photo_query: installing car battery
    text: Check that the posts are on the same sides as the old battery's before you lower it in. Refit the vent tube to the battery's vent port if the vehicle has one, and close the other vent with the plug supplied. Fit the hold-down so the battery can't move, without overtightening it and cracking the case.
    callout:
      type: caution
      text: An unsecured battery can shift and short its positive post against the hood or body, and its vibration shortens its life.
  - title: Connect the positive cable, then the negative
    photo_query: tightening battery terminal
    text: Push the positive clamp fully down onto the post and tighten it until you can't twist it by hand, then do the same with the negative clamp. Spray the terminals with anti-corrosion spray or fit felt washers if you have them. Refit the terminal covers.
    callout:
      type: caution
      text: Don't hammer a clamp onto a post. Spread a tight clamp slightly instead; hammering can break the battery's internal connections.
  - title: Register the new battery if required
    photo_query: obd2 scan tool
    text: Many vehicles adjust their charging to the battery's age and must be told a new one is fitted. They include BMW, Mini, Volkswagen, Audi, Mercedes-Benz, Porsche and Volvo, and a growing number of others, especially with start-stop or a battery sensor. Use a scan tool with a battery registration function, or have a shop do it. A basic code reader can't. If the new battery has a different capacity or type, the scan tool may also need to code that.
    torque: battery.type
    callout:
      type: caution
      text: An unregistered battery can be overcharged or undercharged and fail early, start-stop may stop working, and some vehicles show warning lights.
  - title: Remove the saver, start and reset
    photo_query: car dashboard warning lights
    text: Unplug the memory saver and start the vehicle. Check that the warning lights go out. Set the clock and radio presets, enter the radio code if asked, and follow the owner's manual to reset one-touch windows or a sunroof that stopped working. The engine may idle a little unevenly for a few drives while its computer relearns.
  - title: Recycle the old battery
    photo_query: used car battery recycling
    text: Take the old battery back to the store, which usually refunds a core charge, or to a recycling center. Keep it upright while you carry it. Never put a battery in the trash.
tips:
  - title: Charge a new battery that isn't full before you fit it
    text: >-
      Measure the new battery's resting voltage across its posts before it goes in. A fully charged
      12 V battery reads about 12.6 V. If it reads lower, charge it fully with a battery charger
      first instead of counting on the alternator to finish the job.
    why: >-
      A lead-acid battery slowly discharges itself on the shelf, by roughly 3% to 20% a month, so one
      that sat in stock can be part-flat when you buy it. While it sits short of a full charge, the
      soft lead sulfate on its negative plates turns into hard crystals that no longer take part in
      the reaction, and after weeks or months that loss of capacity is permanent. An engine at idle or
      low speed can't charge a battery fully, so short trips won't make up the difference.
status: draft
contributors: [cardata-maintainers]
last_reviewed: 2026-12-04
sources:
  - title: How to Replace Your Car Battery the Right Way
    url: https://www.aa1car.com/library/battery_replace.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: Matching group size and CCA, AGM for AGM, memory savers, negative off first and on last, the hold-down, clean terminals, registration on late-model vehicles, relearning after a disconnect.
  - title: "Battery Registration: What, Why and How To Do It?"
    url: https://www.midtronics.com/blog/battery-registration-what-why-and-how-to-do-it/
    publisher: Midtronics
    type: article
    accessed: 2026-12-04
    notes: Which makes need registration, battery sensors, coding a different battery, what happens when registration is skipped, scan tools versus basic code readers.
  - title: Replacing the Low Voltage Lead-Acid Battery (Model 3 Do It Yourself)
    url: https://service.tesla.com/docs/Public/diy/model3/en_us/GUID-2588F809-41E3-43F1-84E5-6745C7C18DBE.html
    publisher: Tesla
    type: oem-website
    accessed: 2026-12-04
    notes: An electric car's 12 V battery. Power off from the touchscreen, first-responder loop, negative off first and positive on first, covering the positive clamp, vent tube, high-voltage areas to avoid, lithium-ion low-voltage batteries on later cars.
  - title: Car Battery FAQs
    url: https://www.aa1car.com/library/battery_faqs.htm
    publisher: AA1Car
    type: article
    accessed: 2026-12-04
    notes: A fully charged 12 V battery reads about 12.65 V; batteries degrade if left discharged and must be kept at or near full charge.
  - title: Lead–acid battery
    url: https://en.wikipedia.org/wiki/Lead%E2%80%93acid_battery
    publisher: Wikipedia
    type: wiki
    accessed: 2026-12-04
    notes: Self-discharge of 3–20% a month; sulfation when left unused with incomplete charge.
  - title: "BU-804b: Sulfation and How to Prevent it"
    url: https://batteryuniversity.com/article/bu-804b-sulfation-and-how-to-prevent-it
    publisher: Battery University (Cadex Electronics)
    type: article
    accessed: 2026-12-04
    notes: Sulfation when a battery is deprived of a full charge; lead sulfate crystallizes on the negative plates; permanent after weeks or months at low charge; an engine at idle or low speed can't charge a battery fully.
tags: [battery, 12 volt, dead battery, no start, agm, battery registration, memory saver, hybrid, ev]
---

The 12 V battery starts the engine and powers the vehicle's computers, lights and locks. Hybrids
and electric cars have one too. It runs their computers and switches the high-voltage system on,
so a flat 12 V battery leaves them dead even with a charged traction battery. Signs of a failing
battery are slow cranking, a click and no start after the car sits, dim lights at start-up and a
battery warning light.

Some newer electric cars, such as the Tesla Model 3 built from late 2021, use a lithium-ion
low-voltage battery instead of a lead-acid one. Follow the maker's instructions for those.

## If something goes wrong

- **Nothing happens, or just a click, with the new battery:** a clamp isn't fully seated or tight.
  Also check that the new battery is charged: about 12.6 V across the posts.
- **Warning lights stay on:** many clear after a short drive. Some vehicles need a relearn
  described in the owner's manual, or a scan tool to clear them.
- **The new battery goes flat again:** look for a charging fault or something drawing current
  with the vehicle off (see Parasitic battery drain test).
- **The radio asks for a code:** look for the code card in the owner's manual wallet, or ask a
  dealer with the vehicle's VIN.
