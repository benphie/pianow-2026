import { withIds } from "./with-ids"

export const products = withIds([
  // Yamaha Pianos
  {
    name: "Yamaha CP88 Stage Piano",
    brand: "Yamaha",
    price: 2499,
    originalPrice: 2799,
    image: "/PHOTOS FOR THE APP/YAMAHA CP88/Yamaha CP88.avif",
    badge: "Professional",
    category: "Stage Piano",
    mainCategory: "Pianos"
  },
  {
    name: "Yamaha P-125 Digital Piano",
    brand: "Yamaha",
    price: 899,
    originalPrice: 1099,
    image: "/PHOTOS FOR THE APP/P 125/P125a.jpg",
    badge: "Best Seller",
    category: "Digital Piano",
    mainCategory: "Pianos"
  },
  {
    name: "Yamaha NP-32 Portable Piano",
    brand: "Yamaha",
    price: 299,
    image: "/PHOTOS FOR THE APP/YAMAHA NP 32/Yamaha NP-32.avif",
    badge: "Portable",
    category: "Portable Piano"
  },
  {
    name: "Yamaha PSR-E473 Keyboard",
    brand: "Yamaha",
    price: 399,
    image: "/PHOTOS FOR THE APP/YAMAHA PSR E 473/Yamaha PSR-E473.jpg",
    badge: "Beginner",
    category: "Keyboard"
  },
  {
    name: "Yamaha YDP-145 Digital Piano",
    brand: "Yamaha",
    price: 1299,
    image: "/PHOTOS FOR THE APP/YAMAHA YDP 145/Yamaha YDP-145 Arius.avif",
    badge: "Home Piano",
    category: "Digital Piano"
  },

  // Casio Pianos
  {
    name: "Casio Privia PX-870 Digital Piano",
    brand: "Casio",
    price: 899,
    originalPrice: 1099,
    image: "/PHOTOS FOR THE APP/CASIO PRIVIA PX 870/Casio Privia PX-870.avif",
    badge: "Best Seller",
    category: "Digital Piano"
  },
  {
    name: "Casio Privia PX-S1100 Digital Piano",
    brand: "Casio",
    price: 1199,
    image: "/PHOTOS FOR THE APP/CASIO PRIVIA PXS1100/Casio Privia PX-S1100.avif",
    badge: "Slim Design",
    category: "Digital Piano"
  },
  {
    name: "Casio CT-X700 Keyboard",
    brand: "Casio",
    price: 199,
    image: "/PHOTOS FOR THE APP/casio CT x700/Casio CT-X700.avif",
    badge: "Value",
    category: "Keyboard"
  },
  {
    name: "Casio LK-S450 Lighted Keyboard",
    brand: "Casio",
    price: 299,
    image: "/PHOTOS FOR THE APP/CASIO LK S450/Casio LK-S450.avif",
    badge: "Learning",
    category: "Keyboard"
  },

  // Kawai Pianos
  {
    name: "Kawai ES920 Digital Piano",
    brand: "Kawai",
    price: 1899,
    originalPrice: 2199,
    image: "/PHOTOS FOR THE APP/KAWAI ES920/Kawai ES920a.jpg",
    badge: "Premium",
    category: "Digital Piano"
  },
  {
    name: "Kawai ES120 Digital Piano",
    brand: "Kawai",
    price: 999,
    image: "/PHOTOS FOR THE APP/KAWAI ES120/Kawai ES120a.jpg",
    badge: "Compact",
    category: "Digital Piano"
  },
  {
    name: "Kawai KDP-120 Digital Piano",
    brand: "Kawai",
    price: 1299,
    image: "/PHOTOS FOR THE APP/KAWAI KDP 120/Kawai KDP120.jpg",
    badge: "Furniture Style",
    category: "Digital Piano"
  },

  // Roland Pianos
  {
    name: "Roland FP-30X Digital Piano",
    brand: "Roland",
    price: 799,
    image: "/PHOTOS FOR THE APP/ROLAND FP 30X/Roland FP-30X.jpg",
    badge: "Compact",
    category: "Digital Piano"
  },
  {
    name: "Roland RD-2000 Stage Piano",
    brand: "Roland",
    price: 2899,
    image: "/PHOTOS FOR THE APP/ROLAND RD 2000/Roland RD-2000.jpg",
    badge: "Professional",
    category: "Stage Piano"
  },
  {
    name: "Roland RD-88 Stage Piano",
    brand: "Roland",
    price: 1899,
    image: "/PHOTOS FOR THE APP/ROLAND RD 88/Roland RD-88.jpg",
    badge: "Portable Pro",
    category: "Stage Piano"
  },
  {
    name: "Roland RP-107 Digital Piano",
    brand: "Roland",
    price: 999,
    image: "/PHOTOS FOR THE APP/ROLAND RP 107/Roland RP-107.jpg",
    badge: "Home Piano",
    category: "Digital Piano"
  },

  // Korg Pianos
  {
    name: "Korg Grand Stage 88",
    brand: "Korg",
    price: 3299,
    originalPrice: 3599,
    image: "/PHOTOS FOR THE APP/KORG GRAND STAGE 88/Korg Grandstage 88.jpg",
    badge: "Flagship",
    category: "Stage Piano"
  },
  {
    name: "Korg B2 Digital Piano",
    brand: "Korg",
    price: 599,
    image: "/PHOTOS FOR THE APP/KORG B2/Korg B2.png",
    badge: "Entry Level",
    category: "Digital Piano"
  },
  {
    name: "Korg D1 Digital Piano",
    brand: "Korg",
    price: 799,
    image: "/PHOTOS FOR THE APP/KORG D1/Korg D1a.jpg",
    badge: "Slim Design",
    category: "Digital Piano"
  },
  {
    name: "Korg LP-380 Digital Piano",
    brand: "Korg",
    price: 1499,
    image: "/PHOTOS FOR THE APP/KORG LP380/Korg LP-380U.png",
    badge: "Furniture Style",
    category: "Digital Piano"
  },

  // Other Brands
  {
    name: "Kurzweil SP1 Stage Piano",
    brand: "Kurzweil",
    price: 899,
    image: "/PHOTOS FOR THE APP/Kurzweil SP1.jpg",
    badge: "Stage Ready",
    category: "Stage Piano"
  },
  {
    name: "Kurzweil SP6 Stage Piano",
    brand: "Kurzweil",
    price: 1299,
    image: "/PHOTOS FOR THE APP/KURZWEIL SP6/SP6.jpg",
    badge: "Professional",
    category: "Stage Piano",
    mainCategory: "Pianos"
  },
  // Guitars
  {
    name: "Fender Player Stratocaster",
    brand: "Fender",
    price: 799.99,
    image: "/electric-guitar.png",
    badge: "Popular",
    category: "Electric Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Gibson Les Paul Standard '60s",
    brand: "Gibson",
    price: 2499.99,
    image: "/guitar-hero.png",
    badge: "Premium",
    category: "Electric Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Martin D-28 Acoustic Guitar",
    brand: "Martin",
    price: 2999.99,
    image: "/guitar-lesson.png",
    badge: "Classic",
    category: "Acoustic Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Taylor 814ce Acoustic Guitar",
    brand: "Taylor",
    price: 3999.99,
    image: "/guitar-hero.png",
    badge: "Premium",
    category: "Acoustic Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Yamaha FG830 Acoustic Guitar",
    brand: "Yamaha",
    price: 199.99,
    image: "/electric-guitar.png",
    badge: "Best Value",
    category: "Acoustic Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Ibanez RG550 Electric Guitar",
    brand: "Ibanez",
    price: 999.99,
    image: "/electric-guitar.png",
    badge: "Professional",
    category: "Electric Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "Epiphone Les Paul Standard",
    brand: "Epiphone",
    price: 599.99,
    image: "/guitar-hero.png",
    badge: "Best Seller",
    category: "Electric Guitar",
    mainCategory: "Guitars"
  },
  {
    name: "PRS SE Custom 24",
    brand: "PRS",
    price: 899.99,
    image: "/combo.jpg",
    badge: "Popular",
    category: "Electric Guitar",
    mainCategory: "Guitars"
  },
  // Drums
  {
    name: "Roland TD-17KVX Electronic Drum Kit",
    brand: "Roland",
    price: 1699.99,
    image: "/roland-drums.png",
    badge: "Professional",
    category: "Electronic Drums",
    mainCategory: "Drums"
  },
  {
    name: "Alesis Nitro Mesh Electronic Drum Kit",
    brand: "Alesis",
    price: 379.99,
    image: "/drums-hero.png",
    badge: "Best Value",
    category: "Electronic Drums",
    mainCategory: "Drums"
  },
  {
    name: "Pearl Export EXX 5-Piece Drum Set",
    brand: "Pearl",
    price: 699.99,
    image: "/drum-lesson.png",
    badge: "Popular",
    category: "Acoustic Drums",
    mainCategory: "Drums"
  },
  {
    name: "DW Performance Series 4-Piece Shell Pack",
    brand: "DW",
    price: 1999.99,
    image: "/roland-drums.png",
    badge: "Premium",
    category: "Acoustic Drums",
    mainCategory: "Drums"
  },
  {
    name: "Yamaha Stage Custom Birch 5-Piece",
    brand: "Yamaha",
    price: 899.99,
    image: "/drums-hero.png",
    badge: "Professional",
    category: "Acoustic Drums",
    mainCategory: "Drums"
  },
  {
    name: "Roland TD-27KV Electronic Drum Kit",
    brand: "Roland",
    price: 2499.99,
    image: "/roland-drums.png",
    badge: "Flagship",
    category: "Electronic Drums",
    mainCategory: "Drums"
  },
  // Audio Equipment
  {
    name: "Shure SM58 Microphone",
    brand: "Shure",
    price: 99.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Classic",
    category: "Microphone",
    mainCategory: "Audio Equipment"
  },
  {
    name: "Audio-Technica ATH-M50x Headphones",
    brand: "Audio-Technica",
    price: 149.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Best Seller",
    category: "Headphones",
    mainCategory: "Audio Equipment"
  },
  {
    name: "Focusrite Scarlett 2i2 Audio Interface",
    brand: "Focusrite",
    price: 169.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Popular",
    category: "Audio Interface",
    mainCategory: "Audio Equipment"
  },
  {
    name: "Rode NT1-A Condenser Microphone",
    brand: "Rode",
    price: 229.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Professional",
    category: "Microphone",
    mainCategory: "Audio Equipment"
  },
  {
    name: "JBL EON615 Powered Speaker",
    brand: "JBL",
    price: 399.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Portable",
    category: "Speaker",
    mainCategory: "Audio Equipment"
  },
  {
    name: "Yamaha MG10XU Mixing Console",
    brand: "Yamaha",
    price: 199.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Compact",
    category: "Mixer",
    mainCategory: "Audio Equipment"
  },
  {
    name: "Sony WH-1000XM4 Wireless Headphones",
    brand: "Sony",
    price: 349.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Wireless",
    category: "Headphones",
    mainCategory: "Audio Equipment"
  },
  {
    name: "PreSonus AudioBox USB 96",
    brand: "PreSonus",
    price: 99.99,
    image: "/placeholder.svg?height=300&width=300",
    badge: "Entry Level",
    category: "Audio Interface",
    mainCategory: "Audio Equipment"
  },
  // Accessories
  {
    name: "Fender Deluxe Guitar Stand",
    brand: "Fender",
    price: 29.99,
    image: "/accessories1.avif",
    badge: "Essential",
    category: "Guitar Accessories",
    mainCategory: "Accessories"
  },
  {
    name: "D'Addario EXL110 Electric Guitar Strings",
    brand: "D'Addario",
    price: 9.99,
    image: "/accessories2.avif",
    badge: "Best Seller",
    category: "Guitar Accessories",
    mainCategory: "Accessories"
  },
  {
    name: "Boss TU-3 Chromatic Tuner",
    brand: "Boss",
    price: 99.99,
    image: "/accessories3.avif",
    badge: "Professional",
    category: "Guitar Accessories",
    mainCategory: "Accessories"
  },
  {
    name: "On-Stage KS7350 Keyboard Stand",
    brand: "On-Stage",
    price: 39.99,
    image: "/accessories1.avif",
    badge: "Sturdy",
    category: "Piano Accessories",
    mainCategory: "Accessories"
  },
  {
    name: "Vic Firth 5A Drumsticks (Pair)",
    brand: "Vic Firth",
    price: 12.99,
    image: "/accessories2.avif",
    badge: "Popular",
    category: "Drum Accessories",
    mainCategory: "Accessories"
  },
  {
    name: "Zildjian A Custom 14\" Hi-Hat Cymbals",
    brand: "Zildjian",
    price: 299.99,
    image: "/accessories3.avif",
    badge: "Premium",
    category: "Drum Accessories",
    mainCategory: "Accessories"
  }
])
