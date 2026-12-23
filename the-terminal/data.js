"use strict";

const diagram = (inner) =>
  '<svg class="diagram" viewBox="70 0 310 220" fill="none" role="img" aria-label="Parts diagram">' + inner + "</svg>";

const DIAGRAMS = {
  headset: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><path d="M90 58 Q150 22 210 58" class="ln" stroke-width="2"/><circle cx="150" cy="40" r="3" class="dot"/><line x1="150" y1="40" x2="228" y2="32" class="ln-thin" stroke-width="1"/><text x="232" y="35" class="lbl">Headband arc</text><circle cx="150" cy="110" r="24" class="ln-hi" stroke-width="2"/><circle cx="150" cy="110" r="9" class="ln-hi" stroke-width="1"/><line x1="174" y1="110" x2="228" y2="102" class="ln-thin" stroke-width="1"/><text x="232" y="105" class="lbl">Bone transducer</text><path d="M128 168 Q150 148 172 168 Q182 182 166 195" class="ln" stroke-width="2"/><line x1="172" y1="180" x2="228" y2="176" class="ln-thin" stroke-width="1"/><text x="232" y="179" class="lbl">Ear retention hook</text>'),
  mic: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><circle cx="150" cy="50" r="26" class="ln" stroke-width="2"/><path d="M132 50h36M150 32v36M138 38l24 24M162 38l-24 24" class="ln-thin" stroke-width="0.75"/><line x1="176" y1="50" x2="228" y2="40" class="ln-thin" stroke-width="1"/><text x="232" y="43" class="lbl">Grille and diaphragm</text><rect x="136" y="98" width="28" height="34" rx="3" class="ln-hi" stroke-width="2"/><line x1="164" y1="112" x2="228" y2="106" class="ln-thin" stroke-width="1"/><text x="232" y="109" class="lbl">Dual capsule</text><path d="M120 195 L180 195 L166 165 L134 165 Z" class="ln" stroke-width="2"/><line x1="180" y1="185" x2="228" y2="182" class="ln-thin" stroke-width="1"/><text x="232" y="185" class="lbl">Stand base</text>'),
  earbuds: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><path d="M112 55 h76 a6 6 0 0 1 6 6 v18 h-88 v-18 a6 6 0 0 1 6 -6 Z" class="ln" stroke-width="2"/><path d="M112 55 q38 -20 76 0" class="ln-thin" stroke-width="1"/><line x1="188" y1="65" x2="230" y2="55" class="ln-thin" stroke-width="1"/><text x="234" y="58" class="lbl">Case and hinge lid</text><ellipse cx="130" cy="118" rx="13" ry="17" class="ln-hi" stroke-width="2"/><ellipse cx="170" cy="118" rx="13" ry="17" class="ln-hi" stroke-width="2"/><line x1="183" y1="118" x2="230" y2="112" class="ln-thin" stroke-width="1"/><text x="234" y="115" class="lbl">Left and right driver pods</text><rect x="136" y="165" width="28" height="16" rx="2" class="ln" stroke-width="2"/><line x1="164" y1="173" x2="230" y2="173" class="ln-thin" stroke-width="1"/><text x="234" y="176" class="lbl">Case battery cell</text>'),
  watch: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><circle cx="150" cy="55" r="28" class="ln" stroke-width="2"/><rect x="176" y="48" width="8" height="14" rx="1" class="ln" stroke-width="1.5"/><line x1="184" y1="55" x2="230" y2="45" class="ln-thin" stroke-width="1"/><text x="234" y="48" class="lbl">Face and crown</text><rect x="126" y="98" width="48" height="26" rx="4" class="ln-hi" stroke-width="2"/><circle cx="138" cy="111" r="3" class="dot-hi"/><circle cx="150" cy="111" r="3" class="dot-hi"/><circle cx="162" cy="111" r="3" class="dot-hi"/><line x1="174" y1="111" x2="230" y2="108" class="ln-thin" stroke-width="1"/><text x="234" y="111" class="lbl">Sensor module</text><path d="M132 158 q18 12 36 0 v14 q-18 12 -36 0 Z" class="ln" stroke-width="2"/><line x1="168" y1="172" x2="230" y2="178" class="ln-thin" stroke-width="1"/><text x="234" y="181" class="lbl">Strap band</text>'),
  ring: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><circle cx="150" cy="90" r="34" class="ln" stroke-width="2"/><circle cx="150" cy="90" r="24" class="ln" stroke-width="1"/><line x1="184" y1="90" x2="230" y2="80" class="ln-thin" stroke-width="1"/><text x="234" y="83" class="lbl">Titanium band</text><rect x="140" y="120" width="20" height="10" rx="2" class="ln-hi" stroke-width="1.5"/><line x1="160" y1="125" x2="230" y2="130" class="ln-thin" stroke-width="1"/><text x="234" y="133" class="lbl">PPG sensor node</text><path d="M124 165 A30 30 0 0 1 176 165" class="ln" stroke-width="3"/><line x1="176" y1="165" x2="230" y2="172" class="ln-thin" stroke-width="1"/><text x="234" y="175" class="lbl">Battery arc cell</text>'),
  glasses: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><ellipse cx="118" cy="70" rx="26" ry="18" class="ln" stroke-width="2"/><ellipse cx="182" cy="70" rx="26" ry="18" class="ln" stroke-width="2"/><path d="M144 70 h12" class="ln" stroke-width="2"/><line x1="208" y1="70" x2="230" y2="55" class="ln-thin" stroke-width="1"/><text x="234" y="58" class="lbl">Waveguide lens pair</text><path d="M208 66 q30 -6 40 10" class="ln-hi" stroke-width="2"/><line x1="230" y1="90" x2="228" y2="112" class="ln-thin" stroke-width="1"/><text x="188" y="126" class="lbl">Temple hinge arm</text><circle cx="128" cy="140" r="3" class="dot-hi"/><line x1="128" y1="140" x2="230" y2="168" class="ln-thin" stroke-width="1"/><text x="234" y="171" class="lbl">Eye-track sensor</text>'),
  keyboard: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><rect x="130" y="34" width="40" height="16" rx="2" class="ln" stroke-width="2"/><line x1="170" y1="42" x2="230" y2="34" class="ln-thin" stroke-width="1"/><text x="234" y="37" class="lbl">Doubleshot keycap</text><path d="M140 80 v20 M160 80 v20 M132 90 h36" class="ln-hi" stroke-width="2"/><rect x="128" y="76" width="44" height="10" rx="1" class="ln-hi" stroke-width="1.5"/><line x1="172" y1="90" x2="230" y2="92" class="ln-thin" stroke-width="1"/><text x="234" y="95" class="lbl">Hot-swap switch</text><rect x="110" y="120" width="80" height="14" rx="1" class="ln" stroke-width="1.5"/><circle cx="122" cy="127" r="1.5" class="ln-thin" stroke-width="1"/><circle cx="178" cy="127" r="1.5" class="ln-thin" stroke-width="1"/><line x1="190" y1="127" x2="230" y2="132" class="ln-thin" stroke-width="1"/><text x="234" y="135" class="lbl">Gasket plate</text><rect x="105" y="150" width="90" height="30" rx="2" class="ln-thin dash" stroke-width="1"/><line x1="195" y1="165" x2="230" y2="172" class="ln-thin" stroke-width="1"/><text x="234" y="175" class="lbl">PCB and stabilizers</text>'),
  mouse: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><path d="M122 40 q28 -14 56 0 q10 30 0 66 q-28 14 -56 0 q-10 -36 0 -66 Z" class="ln" stroke-width="2"/><line x1="150" y1="40" x2="150" y2="75" class="ln-thin" stroke-width="1"/><line x1="178" y1="60" x2="230" y2="50" class="ln-thin" stroke-width="1"/><text x="234" y="53" class="lbl">Perforated shell</text><circle cx="150" cy="130" r="10" class="ln-hi" stroke-width="2"/><line x1="160" y1="130" x2="230" y2="130" class="ln-thin" stroke-width="1"/><text x="234" y="133" class="lbl">26K optical sensor</text><rect x="120" y="160" width="60" height="24" rx="2" class="ln" stroke-width="1.5"/><circle cx="150" cy="172" r="6" class="ln-thin" stroke-width="1"/><line x1="180" y1="172" x2="230" y2="176" class="ln-thin" stroke-width="1"/><text x="234" y="179" class="lbl">Scroll and PCB</text>'),
  monitor: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><rect x="90" y="30" width="120" height="76" rx="2" class="ln" stroke-width="2"/><path d="M100 40 l16 56M120 40 l16 56M140 40 l16 56M160 40 l16 56M180 40 l16 56" class="ln-thin" stroke-width="0.5"/><line x1="210" y1="68" x2="238" y2="58" class="ln-thin" stroke-width="1"/><text x="200" y="20" class="lbl">15.6" IPS panel</text><path d="M110 120 l-14 30 M190 120 l14 30" class="ln-hi" stroke-width="2"/><line x1="176" y1="140" x2="230" y2="140" class="ln-thin" stroke-width="1"/><text x="234" y="143" class="lbl">Fold-out hinge leg</text><ellipse cx="150" cy="185" rx="46" ry="8" class="ln" stroke-width="1.5"/><line x1="196" y1="185" x2="230" y2="188" class="ln-thin" stroke-width="1"/><text x="234" y="191" class="lbl">Weighted base</text>'),
  hub: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><rect x="136" y="30" width="8" height="20" class="ln" stroke-width="2"/><rect x="156" y="30" width="8" height="20" class="ln" stroke-width="2"/><line x1="164" y1="40" x2="230" y2="32" class="ln-thin" stroke-width="1"/><text x="234" y="35" class="lbl">Dual prong plug</text><rect x="112" y="66" width="76" height="60" rx="6" class="ln-hi" stroke-width="2"/><circle cx="150" cy="96" r="4" class="dot-hi"/><line x1="188" y1="96" x2="230" y2="100" class="ln-thin" stroke-width="1"/><text x="234" y="103" class="lbl">Hub body and relay</text><path d="M150 148 v20" class="ln" stroke-width="1.5"/><circle cx="150" cy="170" r="3" class="dot"/><line x1="153" y1="170" x2="230" y2="176" class="ln-thin" stroke-width="1"/><text x="234" y="179" class="lbl">Zigbee antenna</text>'),
  cam: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><circle cx="150" cy="55" r="22" class="ln" stroke-width="2"/><circle cx="150" cy="55" r="12" class="ln" stroke-width="1"/><circle cx="150" cy="55" r="4" class="dot"/><line x1="172" y1="55" x2="230" y2="45" class="ln-thin" stroke-width="1"/><text x="234" y="48" class="lbl">2K IR lens assembly</text><rect x="118" y="90" width="64" height="46" rx="8" class="ln-hi" stroke-width="2"/><line x1="182" y1="113" x2="230" y2="113" class="ln-thin" stroke-width="1"/><text x="234" y="116" class="lbl">Sensor body</text><path d="M140 150 v20 h30" class="ln" stroke-width="2"/><line x1="170" y1="170" x2="230" y2="176" class="ln-thin" stroke-width="1"/><text x="234" y="179" class="lbl">Swivel mount bracket</text>'),
  air: diagram('<line x1="150" y1="18" x2="150" y2="202" class="ln-axis dash" stroke-width="1"/><rect x="118" y="30" width="12" height="12" class="ln" stroke-width="1.5"/><rect x="134" y="30" width="12" height="12" class="ln" stroke-width="1.5"/><rect x="150" y="30" width="12" height="12" class="ln" stroke-width="1.5"/><rect x="166" y="30" width="12" height="12" class="ln" stroke-width="1.5"/><line x1="178" y1="36" x2="230" y2="30" class="ln-thin" stroke-width="1"/><text x="234" y="33" class="lbl">PM and VOC sensor grid</text><rect x="110" y="70" width="80" height="34" rx="2" class="ln-hi" stroke-width="2"/><path d="M120 87 h60" class="ln-thin" stroke-width="1"/><line x1="190" y1="87" x2="230" y2="90" class="ln-thin" stroke-width="1"/><text x="234" y="93" class="lbl">E-ink status panel</text><path d="M115 140 h70 M115 150 h70 M115 160 h70" class="ln" stroke-width="1.5"/><line x1="185" y1="150" x2="230" y2="155" class="ln-thin" stroke-width="1"/><text x="234" y="158" class="lbl">Intake vent slits</text>')
};

/* gate: letter is the department, number is the position in it */
const DEPARTMENTS = [
  { key: "Audio", gate: "A", label: "Audio" },
  { key: "Wearables", gate: "B", label: "Wearables" },
  { key: "Peripherals", gate: "C", label: "Desk" },
  { key: "Home", gate: "D", label: "Home" }
];

/* added: higher is newer. rating bars run 0 to 5, battery 0 means it runs on external power */
const PRODUCTS = [
  { id: "ax7", gate: "A1", name: "AX-7", kind: "Bone conduction headset", category: "Audio", price: 129, added: 12, diagram: DIAGRAMS.headset, photos: ["ax7", "ax7-2"], stock: 14,
    tagline: "Hear your music and the traffic. Titanium transducers sit on the cheekbone and leave your ears open.",
    specs: [["Driver", "Titanium coil bone-conduction"], ["Battery", "9 hr playback, 180 mAh"], ["Connectivity", "Bluetooth 5.3, USB-C"], ["Weight", "29 g"], ["Rating", "IP67 sweatproof"]],
    tags: ["Wireless", "USB-C", "Open-ear", "Sport"], weight: 29,
    metrics: { battery: 3, portability: 5, capability: 3, value: 4 } },
  { id: "vox3", gate: "A2", name: "VOX-3", kind: "Desktop microphone", category: "Audio", price: 89, added: 5, diagram: DIAGRAMS.mic, photos: ["vox3", "vox3-2"], stock: 9,
    tagline: "A dual-capsule condenser in a shock mount. Plug in over USB and sound like you booked a studio.",
    specs: [["Capsule", "Dual electret condenser"], ["Pattern", "Cardioid or omni, switchable"], ["Sample rate", "24-bit / 96 kHz"], ["Mount", "Shock mount, fits desk arms"], ["Weight", "340 g"]],
    tags: ["USB-C", "Studio", "Cardioid"], weight: 340,
    metrics: { battery: 0, portability: 2, capability: 4, value: 4 } },
  { id: "pulse", gate: "A3", name: "Pulse", kind: "Noise cancelling earbuds", category: "Audio", price: 59, added: 9, diagram: DIAGRAMS.earbuds, photos: ["pulse"], stock: 31,
    tagline: "Hybrid noise cancelling for the train, with another 20 hours of battery in the case.",
    specs: [["Driver", "6 mm dynamic"], ["Battery", "5 hr, plus 20 hr in case"], ["Noise cancelling", "Hybrid, -32 dB"], ["Charging", "USB-C or Qi wireless"], ["Weight", "5 g each"]],
    tags: ["Wireless", "ANC", "USB-C", "Qi"], weight: 5,
    metrics: { battery: 4, portability: 5, capability: 4, value: 5 } },
  { id: "chrono9", gate: "B1", name: "Chrono-9", kind: "Smartwatch", category: "Wearables", price: 199, added: 11, diagram: DIAGRAMS.watch, photos: ["chrono9", "chrono9-2"], stock: 11,
    tagline: "An always-on display, GPS and heart tracking that go six days between charges.",
    specs: [["Display", '1.4" AMOLED, always on'], ["Sensors", "Heart rate, SpO2, GPS"], ["Battery", "6 days typical use"], ["Water rating", "5 ATM"], ["Weight", "38 g"]],
    tags: ["Wireless", "GPS", "AMOLED", "5ATM"], weight: 38,
    metrics: { battery: 4, portability: 4, capability: 5, value: 4 } },
  { id: "grip", gate: "B2", name: "Grip", kind: "Fitness ring", category: "Wearables", price: 149, added: 7, diagram: DIAGRAMS.ring, photos: ["grip", "grip-2"], stock: 7,
    tagline: "Sleep and recovery tracking in a 3.4 gram titanium ring. You forget you have it on.",
    specs: [["Sensors", "PPG, skin temperature"], ["Battery", "6 days, 15 min charge"], ["Material", "Titanium shell"], ["Weight", "3.4 g"], ["Sizes", "US 6 to 13"]],
    tags: ["Wireless", "Titanium", "Sleep"], weight: 3.4,
    metrics: { battery: 4, portability: 5, capability: 3, value: 3 } },
  { id: "aura", gate: "B3", name: "Aura", kind: "Smart glasses", category: "Wearables", price: 249, added: 10, diagram: DIAGRAMS.glasses, photos: ["aura"], stock: 5,
    tagline: "Directions and messages in the corner of your eye, inside frames that look like frames.",
    specs: [["Display", "Waveguide micro-LED"], ["Audio", "Open-ear beamforming"], ["Battery", "4 hr continuous"], ["Lens", "UV400"], ["Weight", "48 g"]],
    tags: ["Wireless", "AR", "Open-ear"], weight: 48,
    metrics: { battery: 2, portability: 4, capability: 5, value: 3 } },
  { id: "keyframe84", gate: "C1", name: "Keyframe-84", kind: "Mechanical keyboard", category: "Peripherals", price: 139, added: 6, diagram: DIAGRAMS.keyboard, photos: ["keyframe84", "keyframe84-2"], stock: 22,
    tagline: "A gasket-mounted board with a soft, deep keystroke. Swap the switches without a soldering iron.",
    specs: [["Layout", "84 keys"], ["Switches", "Hot-swap linear, 45 g"], ["Plate", "Aluminum, gasket mount"], ["Connectivity", "Bluetooth, 2.4 GHz, USB-C"], ["Weight", "820 g"]],
    tags: ["Wireless", "Hot-swap", "USB-C", "BT"], weight: 820,
    metrics: { battery: 4, portability: 2, capability: 5, value: 4 } },
  { id: "vector", gate: "C2", name: "Vector", kind: "Wireless mouse", category: "Peripherals", price: 69, added: 4, diagram: DIAGRAMS.mouse, photos: ["vector"], stock: 18,
    tagline: "A perforated 58 gram shell and a 26,000 DPI sensor. Light enough for a very long day.",
    specs: [["Sensor", "26,000 DPI optical"], ["Weight", "58 g"], ["Switches", "Optical, 80M clicks"], ["Battery", "70 hr"], ["Polling", "1,000 Hz, 4 kHz with dongle"]],
    tags: ["Wireless", "Optical", "USB-C"], weight: 58,
    metrics: { battery: 5, portability: 5, capability: 4, value: 5 } },
  { id: "scanline", gate: "C3", name: "Scanline", kind: "Portable monitor", category: "Peripherals", price: 229, added: 8, diagram: DIAGRAMS.monitor, photos: ["scanline", "scanline-2"], stock: 8,
    tagline: "A second screen for the cafe table. One USB-C cable for power and picture, and the cover is the stand.",
    specs: [["Panel", '15.6" IPS, 1080p'], ["Refresh", "60 Hz, 100% sRGB"], ["Input", "USB-C, mini-HDMI"], ["Weight", "780 g"], ["Power", "7 W typical, bus powered"]],
    tags: ["USB-C", "IPS", "Portable"], weight: 780,
    metrics: { battery: 0, portability: 3, capability: 4, value: 3 } },
  { id: "node", gate: "D1", name: "Node", kind: "Smart plug hub", category: "Home", price: 49, added: 2, diagram: DIAGRAMS.hub, photos: ["node", "node-2"], stock: 40,
    tagline: "A smart plug that is also a Zigbee bridge, so the rest of the house has something to talk to.",
    specs: [["Load", "15 A, 1,800 W max"], ["Radio", "WiFi 2.4 GHz, Zigbee hub"], ["Ports", "1 outlet, 2 USB"], ["Control", "App, voice, schedule"], ["Weight", "120 g"]],
    tags: ["WiFi", "Zigbee"], weight: 120,
    metrics: { battery: 0, portability: 4, capability: 4, value: 5 } },
  { id: "sentry", gate: "D2", name: "Sentry", kind: "Security camera", category: "Home", price: 99, added: 3, diagram: DIAGRAMS.cam, photos: ["sentry", "sentry-2"], stock: 12,
    tagline: "2K day and night on a swivel base. Records to a card you own, with no subscription.",
    specs: [["Resolution", "2K QHD, infrared night"], ["Field of view", "130 degrees"], ["Storage", "microSD, cloud optional"], ["Power", "PoE or USB-C"], ["Weight", "210 g"]],
    tags: ["WiFi", "2K", "IR", "PoE"], weight: 210,
    metrics: { battery: 0, portability: 3, capability: 4, value: 4 } },
  { id: "atmos", gate: "D3", name: "Atmos", kind: "Air quality monitor", category: "Home", price: 79, added: 1, diagram: DIAGRAMS.air, photos: ["atmos"], stock: 19,
    tagline: "Know when to open a window. Four sensors, an E-ink readout and a month per charge.",
    specs: [["Sensors", "PM2.5, CO2, VOC, humidity"], ["Display", "E-ink"], ["Connectivity", "WiFi, Bluetooth"], ["Battery", "30 days, USB-C charge"], ["Weight", "180 g"]],
    tags: ["WiFi", "BT", "E-ink"], weight: 180,
    metrics: { battery: 5, portability: 4, capability: 3, value: 4 } }
];

const SEED_REVIEWS = {
  ax7: [["nomad_dev", 5, "Ran a half marathon with these. Heard every car, still got the podcast. The trade-off is bass - there is none."], ["k.reyes", 4, "Vibration on the temple is noticeable at high volume. Fine at 60%."]],
  vox3: [["studioB", 5, "Swapped a $400 interface + mic for this. Nobody on the call noticed a downgrade."], ["podcaster_11", 4, "Omni mode picks up the room. Keep it on cardioid."]],
  pulse: [["transit_daily", 5, "ANC is genuinely -30 on a train. At this price that should not be possible."], ["ml_j", 4, "Case hinge feels cheap but three months in, still fine."], ["quietcar", 5, "The exploded diagram sold me and the real thing lived up to it."]],
  chrono9: [["trailrunner", 5, "Six days is not marketing - I get five and a half with GPS most days."], ["desk_jockey", 3, "AMOLED always-on eats a day. Turn it off and it's a champion."]],
  grip: [["sleep_nerd", 4, "Recovery score tracks how I actually feel about 80% of the time. Good enough to act on."], ["ringsize_L", 3, "Sizing kit is essential - I was between two and guessed wrong first time."]],
  aura: [["ar_curious", 4, "The HUD is legible outdoors, which I did not expect. Four hours is the real limit though."], ["specs_only", 5, "Finally a pair that looks like glasses and not a headset."]],
  keyframe84: [["thock_lord", 5, "Out of the box bottom-out is softer than most boards I've modded. Gasket mount is real."], ["tkl_convert", 4, "2.4GHz dongle is flawless. BT has a wake delay."]],
  vector: [["fps_grind", 5, "58g and it glides. Battery genuinely lasts the week I claimed."], ["big_hands", 3, "Small for a palm grip. Claw and fingertip are happy."]],
  scanline: [["two_screen", 4, "Kickstand cover is the whole product. sRGB coverage checks out on a colorimeter."], ["roadwork", 4, "Bus-powered off a laptop works but dims the laptop battery fast."]],
  node: [["home_assistant", 5, "Bought it as a plug, kept it as a Zigbee coordinator. Onboarded 14 devices."], ["renter", 4, "USB-C ports are a nice bonus by the bed."]],
  sentry: [["driveway_watch", 4, "Night IR is usable to about 8 metres. Local microSD means no subscription, which is the point."], ["privacy_first", 5, "No cloud required. Swivel is smooth and quiet."]],
  atmos: [["allergy_szn", 5, "Watched the PM2.5 spike every time the neighbour lit the fire pit. E-ink lasts weeks."], ["co2_aware", 4, "CO2 in a closed office hit 1400 by noon. Now I crack a window."]]
};

const GUIDES = [
  { slug: "bone-conduction", title: "How bone conduction actually works", section: "Audio", mins: 5, related: ["ax7"],
    synopsis: "Sound without covering the ear canal - the physics, and the trade-offs nobody mentions.",
    body: [
      { h: "How it works", p: "A normal driver pushes air; your eardrum turns that pressure wave into motion in the cochlea. Bone conduction skips the first two steps. A transducer pressed against the skull vibrates the temporal bone directly, and the cochlea picks it up as if the sound had arrived through the ear." },
      { h: "Why it's open-ear", p: "Nothing blocks the canal, so ambient sound arrives normally. That is the entire pitch: you hear traffic, a colleague, a train announcement, and your audio at the same time. For running and cycling this is a safety feature, not a compromise." },
      { h: "The trade-offs", p: "Bass is weak - low frequencies need air displacement the skull can't provide. Above roughly 70% volume you feel a tickle on the cheekbone. And in a loud environment the open design means everyone near you gets a faint version of your podcast." },
      { p: "The AX-7 uses a titanium coil transducer to push the usable frequency floor down a little further than most, but the laws of physics still apply." }
    ] },
  { slug: "hot-swap-keyboards", title: "Hot-swap vs soldered switches", section: "Peripherals", mins: 4, related: ["keyframe84"],
    synopsis: "The socket that lets you change switches without a soldering iron - what it costs you.",
    body: [
      { h: "The socket", p: "A hot-swap PCB has a small spring-loaded contact under each switch position. Push a switch in, the pins seat in the socket, done. Pull it out with a puller and drop in a different one. No heat, no flux, no risk of lifting a pad." },
      { h: "What you give up", p: "Sockets add a fraction of a millimetre of travel and a tiny amount of contact resistance. On a well-built board you will not feel or hear it. On a cheap one, switches can wobble or lose contact over time. The socket brand matters more than the fact that it's hot-swap." },
      { h: "Who it's for", p: "If you know exactly what switch you want forever, soldered is marginally more solid and cheaper. If you want to try tactiles next month, or mix switch weights across the board, hot-swap pays for itself the first time." },
      { p: "The KEYFRAME-84 uses five-pin sockets, so both three- and five-pin switches seat without clipping." }
    ] },
  { slug: "anc-explained", title: "Active noise cancellation, honestly", section: "Audio", mins: 5, related: ["pulse"],
    synopsis: "What the dB figure means, why it only works on some noise, and what 'hybrid' buys you.",
    body: [
      { h: "Feedforward and feedback", p: "A feedforward mic on the outside samples noise before it reaches your ear and generates an inverted wave to cancel it. A feedback mic inside the ear cup checks the result and corrects. 'Hybrid' ANC runs both. Feedforward handles a wider frequency range; feedback fixes what leaked past." },
      { h: "The dB figure", p: "A '-32dB' claim is a peak, usually around 100-200Hz - engine drone, an aircraft cabin, a train. That is the noise ANC is good at: low, constant, predictable. It does very little against a nearby conversation or a barista, because speech is mid-range and irregular." },
      { h: "The cost", p: "ANC needs power - it's why ANC earbuds quote a shorter battery life with it on. It also introduces a faint pressure sensation some people dislike, and a low noise floor (hiss) on cheaper implementations." },
      { p: "PULSE quotes 5 hours with ANC engaged and around 7 with it off. The case carries four more charges." }
    ] },
  { slug: "waveguide-displays", title: "Waveguide micro-LED, in plain terms", section: "Wearables", mins: 6, related: ["aura"],
    synopsis: "How a HUD fits in a normal-looking lens, and why brightness and field of view fight each other.",
    body: [
      { h: "The light path", p: "A micro-LED panel the size of a grain of rice sits in the temple arm. Its light is coupled into the lens - a flat piece of glass etched with microscopic gratings - bounces along by total internal reflection, and is coupled back out toward your eye by a second grating. You see a bright image floating in front of the world." },
      { h: "The constraints", p: "Only a fraction of the panel's light survives the trip, so waveguide HUDs are dim outdoors unless the panel is driven hard, which costs battery. Field of view is limited by the grating geometry - most consumer units show a display roughly the size of a phone held at arm's length. Wider means thicker glass." },
      { h: "Why it's worth it", p: "The alternative - a bird-bath combiner or a bulky prism - looks like a headset. A waveguide can hide in a lens that passes for eyewear. That social acceptability is the reason the format exists." },
      { p: "AURA drives its panel bright enough to read in daylight, at the cost of a 4-hour runtime." }
    ] },
  { slug: "e-ink-sensors", title: "Why sensors are moving to E-ink", section: "Home", mins: 3, related: ["atmos"],
    synopsis: "The display technology that lets a monitoring device run for a month on one charge.",
    body: [
      { h: "It only draws power to change", p: "An E-ink panel holds its image with zero power. Electricity is only used to flip the microcapsules when the reading updates. For a device that shows a number that changes every few minutes, that is the difference between a day of battery and a month." },
      { h: "The limits", p: "Refresh is slow and the panel is monochrome or low-colour, with no backlight. That is fine for a CO2 number or a PM2.5 bar graph, useless for anything animated." },
      { p: "ATMOS pairs four gas sensors with an E-ink readout and quotes 30 days per USB-C charge." }
    ] }
];
