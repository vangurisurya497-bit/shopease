const PRODUCTS = [
  {
    id: "aura-headphones",
    name: "Aura Pro Headphones",
    category: "Electronics",
    price: 14999,
    image: "/assets/headphones.png",
    description: "Experience sound in its purest form. The Aura Pro offers industry-leading Active Noise Cancellation (ANC), custom-engineered 40mm dynamic drivers, and a luxurious memory foam design. With up to 40 hours of battery life and rapid charge capabilities, your music never has to stop.",
    specs: [
      "Driver Size: 40mm Dynamic",
      "Battery Life: Up to 40 hours (ANC On)",
      "Connectivity: Bluetooth 5.2 & 3.5mm Jack",
      "Charging: USB-C Quick Charge (10 min = 5 hrs)"
    ],
    rating: 4.8,
    reviewsCount: 182,
    reviews: [
      { author: "Sarah K.", rating: 5, comment: "The ANC is absolutely incredible! Perfect for long flights.", date: "2026-05-10" },
      { author: "Michael D.", rating: 4, comment: "Crisp highs and warm bass. Extremely comfortable to wear all day.", date: "2026-05-18" }
    ],
    stock: 12
  },
  {
    id: "volt-smartwatch",
    name: "VoltFit Smartwatch",
    category: "Electronics",
    price: 9999,
    image: "/assets/smartwatch.png",
    description: "Unleash your potential with the VoltFit Smartwatch. Featuring a vibrant Always-On AMOLED screen, advanced heart-rate tracking, multi-sport tracking modes, and sleep analysis. Stay connected with smart notifications and enjoy up to 7 days of power on a single charge.",
    specs: [
      "Display: 1.43\" AMOLED, Always-On",
      "Sensors: Heart Rate, SpO2, Accelerometer, GPS",
      "Water Resistance: 5 ATM (up to 50m)",
      "Battery: Up to 7 days normal usage"
    ],
    rating: 4.6,
    reviewsCount: 143,
    reviews: [
      { author: "Alex G.", rating: 5, comment: "Best fitness tracker I have owned. Sleep tracking is highly accurate.", date: "2026-05-12" },
      { author: "Emma L.", rating: 4, comment: "Sleek look and interface is very snappy. Wish the app had a dark mode though.", date: "2026-05-20" }
    ],
    stock: 25
  },
  {
    id: "urban-backpack",
    name: "Urban Nomad Backpack",
    category: "Fashion",
    price: 6999,
    image: "/assets/backpack.png",
    description: "Crafted for the modern commuter. The Urban Nomad features a water-resistant rolltop closure, dedicated 16\" laptop sleeve, and ergonomic padded shoulder straps. Handmade from premium top-grain leather trim and durable wax-canvas backing to withstand any urban adventure.",
    specs: [
      "Material: Waxed Canvas & Top-Grain Leather",
      "Laptop Pocket: Fits up to 16\" MacBook Pro",
      "Capacity: 22L (expandable to 26L)",
      "Pockets: 2 external zip, 1 hidden security pocket"
    ],
    rating: 4.9,
    reviewsCount: 96,
    reviews: [
      { author: "James P.", rating: 5, comment: "Exceeded my expectations. The leather smells great and canvas is very tough.", date: "2026-04-28" },
      { author: "Clara R.", rating: 5, comment: "Stylish and highly functional. Fits all my work gear perfectly.", date: "2026-05-15" }
    ],
    stock: 8
  },
  {
    id: "retro-jacket",
    name: "Retro-Denim Overshirt",
    category: "Fashion",
    price: 4999,
    image: "/assets/denim_jacket.png",
    description: "Timeless style meets modern tailoring. The Retro-Denim Overshirt is cut from heavy-duty 12oz organic cotton denim. Features flat-felled seams, custom vintage copper buttons, and a relaxed fit perfect for layering over hoodies or tees.",
    specs: [
      "Fabric: 12oz Organic Cotton Denim",
      "Fit: Relaxed / Overshirt style",
      "Pockets: Double chest flap pockets, dual hand pockets",
      "Care: Machine wash cold, tumble dry low"
    ],
    rating: 4.5,
    reviewsCount: 81,
    reviews: [
      { author: "David M.", rating: 4, comment: "Great quality denim. It is thick and feels like it will last a decade.", date: "2026-05-02" },
      { author: "Sophia W.", rating: 5, comment: "I love the oversized look! Got many compliments already.", date: "2026-05-19" }
    ],
    stock: 18
  },
  {
    id: "lumina-lamp",
    name: "Lumina Arc Desk Lamp",
    category: "Home & Kitchen",
    price: 3999,
    image: "/assets/desk_lamp.png",
    description: "Transform your workspace with elegant light. The Lumina Arc features a sweeping brushed steel structure with an adjustable shade. Uses energy-efficient LED technology, offering dimmable brightness levels and three color temperature modes (Warm, Neutral, Cool White).",
    specs: [
      "Materials: Brushed Stainless Steel, Oak Wood Base",
      "Light Source: Integrated Dimmable LED (10W)",
      "Color Temp: 2700K - 5000K (3 Modes)",
      "Controls: Touch-sensitive base slider"
    ],
    rating: 4.7,
    reviewsCount: 74,
    reviews: [
      { author: "Liam T.", rating: 5, comment: "The touch controls are so smooth and it looks like a piece of art.", date: "2026-05-05" },
      { author: "Oliver J.", rating: 4, comment: "Puts out excellent warm light. The steel arc is taller than expected.", date: "2026-05-14" }
    ],
    stock: 14
  },
  {
    id: "terra-brew",
    name: "Terra Ceramic Brew Set",
    category: "Home & Kitchen",
    price: 3499,
    image: "/assets/coffee_set.png",
    description: "The ultimate pour-over experience. Individually hand-thrown by local artisans, this terracotta ceramic dripper and serving carafe set features a speckled matte glaze. Retains heat exceptionally well, ensuring a balanced, delicious extraction every single morning.",
    specs: [
      "Includes: V60-Style Ceramic Dripper, 600ml Carafe, Wood Base",
      "Material: Double-fired Terracotta clay",
      "Finish: Food-safe Speckled Matte Glaze",
      "Capacity: 2-4 Cups (600ml)"
    ],
    rating: 4.9,
    reviewsCount: 52,
    reviews: [
      { author: "Grace H.", rating: 5, comment: "Beautiful craftsmanship. Rinses clean very easily. Makes a fantastic cup.", date: "2026-05-09" },
      { author: "Nate S.", rating: 5, comment: "An elegant addition to my morning ritual. Highly recommended for coffee enthusiasts.", date: "2026-05-22" }
    ],
    stock: 5
  },
  {
    id: "hydro-bottle",
    name: "HydroCore Gym Bottle",
    category: "Sports",
    price: 1999,
    image: "/assets/water_bottle.png",
    description: "Stay hydrated in style. The HydroCore is vacuum-insulated with double-walled 18/8 food-grade stainless steel, keeping your drinks ice-cold for up to 24 hours or steaming hot for 12 hours. Features a leak-proof straw cap and a tough powder-coated finish.",
    specs: [
      "Material: 18/8 Food-Grade Stainless Steel, BPA-Free",
      "Insulation: Double-wall Vacuum Insulated",
      "Temp Rating: Cold 24h, Hot 12h",
      "Volume: 32 oz (946 ml)"
    ],
    rating: 4.8,
    reviewsCount: 215,
    reviews: [
      { author: "Ryan F.", rating: 5, comment: "Doesn't leak at all, and ice stays frozen even in my hot car for 12 hours.", date: "2026-05-11" },
      { author: "Jessica P.", rating: 4, comment: "A bit heavy when full, but the handle makes it easy to carry around.", date: "2026-05-17" }
    ],
    stock: 45
  },
  {
    id: "zen-yoga-mat",
    name: "ZenFlex Grip Yoga Mat",
    category: "Sports",
    price: 2499,
    image: "/assets/yoga_mat.png",
    description: "Root your practice in nature. The ZenFlex is constructed from premium, sustainably harvested natural tree rubber. Boasts a textured non-slip grip that becomes even stickier when wet, providing absolute stability for your hot yoga or high-intensity training sessions.",
    specs: [
      "Material: Sustainably Harvested Tree Rubber (Eco-Friendly)",
      "Dimensions: 71\" x 26\" (180cm x 66cm)",
      "Thickness: 4.5mm high-density cushioning",
      "Weight: 5.5 lbs"
    ],
    rating: 4.7,
    reviewsCount: 110,
    reviews: [
      { author: "Maya B.", rating: 5, comment: "No slipping at all during hot vinyasa. Incredible grip!", date: "2026-05-04" },
      { author: "Chloe W.", rating: 4, comment: "Great support for joints, but has a slight rubber smell initially (fades in a week).", date: "2026-05-16" }
    ],
    stock: 20
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = PRODUCTS;
}
