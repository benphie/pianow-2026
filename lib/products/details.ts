// Longer descriptions, by product name. Products without one show only their basic details.
export const productDetails: Record<string, { description: string; features: string[]; specifications: Record<string, string> }> = {
  "Yamaha P-125 Digital Piano": {
    description: "The Yamaha P-125 is a compact digital piano that combines incredible piano performance with user-friendly functionality that makes it ideal for aspiring pianists. The P-125 features the authentic sound and feel you need to grow as a player, from the very first lesson to your most advanced performances.",
    features: [
      "88 weighted keys with Graded Hammer Standard (GHS) action",
      "Pure CF Sound Engine delivers authentic acoustic piano sound",
      "192-note polyphony for complex pieces and performances",
      "Built-in metronome and recording function",
      "Sustain pedal included",
      "Compact and portable design perfect for home or stage",
      "USB connectivity for music software integration",
      "Dual and split voice modes for enhanced playing"
    ],
    specifications: {
      "Keyboard": "88 keys, Graded Hammer Standard (GHS) weighted action",
      "Sound Engine": "Pure CF Sound Engine",
      "Voices": "24 voices including acoustic piano, electric piano, organ, harpsichord and others",
      "Polyphony": "192 notes",
      "Pedals": "Sustain pedal (included), compatible with FC3A, FC4A or FC5 footswitches",
      "Dimensions": '52.2" x 11.6" x 6.4" (1326 x 295 x 164 mm)',
      "Weight": "25.8 lbs (11.7 kg)",
      "Power": "16W (8W + 8W) amplifier system",
      "Connectivity": "USB to Host, Headphone jack, Sustain pedal jack",
      "Warranty": "2 years manufacturer warranty"
    },
  },
  "Roland FP-30X Digital Piano": {
    description: "The Roland FP-30X combines authentic piano sound with modern connectivity. Features Roland's PHA-4 Standard keyboard and SuperNATURAL piano sound engine.",
    features: [
      "88 keys with PHA-4 Standard keyboard",
      "SuperNATURAL piano sound engine",
      "256-note polyphony",
      "56 voices including acoustic and electric pianos",
      "Bluetooth audio and MIDI connectivity",
      "Reverb, chorus, and brilliance effects",
      "Dual and split voice modes",
      "Built-in metronome and recording"
    ],
    specifications: {
      "Keyboard": "88 keys, PHA-4 Standard keyboard",
      "Sound Engine": "SuperNATURAL piano sound engine",
      "Voices": "56 voices",
      "Polyphony": "256 notes",
      "Pedals": "Sustain pedal (included)",
      "Dimensions": "52.2\" x 11.6\" x 6.4\" (1326 x 295 x 164 mm)",
      "Weight": "26.5 lbs (12.0 kg)",
      "Power": "11W (5.5W + 5.5W) amplifier system",
      "Connectivity": "Bluetooth Audio/MIDI, USB to Host, Headphone jack",
      "Warranty": "2 years manufacturer warranty"
    },
  },
  "Fender Player Stratocaster": {
    description: "The Fender Player Stratocaster delivers the classic Strat sound and feel that has defined popular music for decades. Perfect for players of all levels.",
    features: [
      "Alder body with modern C-shaped maple neck",
      "3 single-coil Player Series pickups",
      "5-way pickup selector switch",
      "Synchronized tremolo bridge",
      "22 medium jumbo frets",
      "Chrome hardware",
      "Available in multiple colors",
      "Includes gig bag"
    ],
    specifications: {
      "Body": "Alder",
      "Neck": "Maple, Modern C-shaped",
      "Fingerboard": "Maple or Pau Ferro",
      "Frets": "22 medium jumbo",
      "Pickups": "3 Player Series single-coil",
      "Controls": "Master volume, tone 1, tone 2",
      "Bridge": "Synchronized tremolo",
      "Scale Length": "25.5 inches",
      "Nut Width": "1.685 inches",
      "Warranty": "2 years manufacturer warranty"
    },
  },
  "Audio-Technica ATH-M50x Headphones": {
    description: "The Audio-Technica ATH-M50x are critically acclaimed professional monitor headphones that deliver exceptional clarity and accuracy for mixing and mastering.",
    features: [
      "45mm large-aperture drivers with rare earth magnets",
      "Circumaural design for excellent sound isolation",
      "Detachable cable (1.2m - 3.0m coiled cable included)",
      "Professional-grade earpads and headband material",
      "Collapsible design for easy transport",
      "Exceptional clarity throughout an extended frequency range",
      "Perfect for studio monitoring and critical listening",
      "Used by professionals worldwide"
    ],
    specifications: {
      "Driver": "45mm large-aperture drivers",
      "Frequency Response": "15 - 28,000 Hz",
      "Impedance": "38 ohms",
      "Sensitivity": "99 dB",
      "Cable": "Detachable 1.2m - 3.0m coiled",
      "Connector": "3.5mm (1/8\") gold-plated",
      "Weight": "285g (without cable)",
      "Type": "Closed-back dynamic",
      "Warranty": "2 years manufacturer warranty"
    },
  },
  "Focusrite Scarlett 2i2 Audio Interface": {
    description: "The Focusrite Scarlett 2i2 is the world's best-selling audio interface, perfect for home recording and music production. Delivers professional-quality sound.",
    features: [
      "2 Focusrite preamps with 48V phantom power",
      "24-bit/192kHz AD/DA conversion",
      "USB 2.0 connectivity",
      "2 balanced outputs with monitor control",
      "Direct monitoring for zero-latency recording",
      "Includes Pro Tools First and Ableton Live Lite",
      "Perfect for vocals, instruments, and podcasting",
      "Plug-and-play operation"
    ],
    specifications: {
      "Inputs": "2 XLR/TRS combo inputs",
      "Outputs": "2 balanced TRS outputs",
      "Phantom Power": "48V",
      "Sample Rate": "Up to 192kHz",
      "Bit Depth": "Up to 24-bit",
      "Connectivity": "USB 2.0",
      "Latency": "2.74ms (buffer size 32 samples)",
      "Software": "Pro Tools First, Ableton Live Lite",
      "Warranty": "3 years manufacturer warranty"
    },
  },
}
