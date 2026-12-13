const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Product = require('../models/Product');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const CURATED_PRODUCTS = [
  {
    name: 'Monolith ANC Studio Headphones',
    description:
      'Engineered with custom 40mm planar-inspired drivers housed in bead-blasted anodized aluminum. Designed for studio-grade clarity and all-day ergonomic balance with memory-foam lambskin earcups.',
    price: 289,
    category: 'Audio & Tech',
    images: ['/images/prod-headphones.jpg', '/images/cat-audio.jpg'],
    stock: 14,
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Vespera Architectural Leather Tote',
    description:
      'Hand-finished from thick Tuscan hides that develop a rich patina with age. Features a structured reinforced base, suspended 16-inch laptop sleeve, and solid brushed brass rivets.',
    price: 340,
    category: 'Carry & Leather',
    images: ['/images/prod-tote.jpg', '/images/cat-carry.jpg'],
    stock: 7,
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Solis Alabaster & Bronze Lamp',
    description:
      'A sculptural study in warm ambient illumination. Each alabaster dome carries unique natural mineral veining, paired with a weighted patinated bronze base and stepless rotary dimmer.',
    price: 245,
    category: 'Home Objects',
    images: ['/images/prod-lamp.jpg', '/images/cat-home.jpg'],
    stock: 4,
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Chronos Field Mechanical Watch',
    description:
      'Minimalist dial geometry paired with an exhibition sapphire caseback and Japanese automatic movement. Water-resistant to 100m and fitted with quick-release cognac leather straps.',
    price: 420,
    category: 'Carry & Leather',
    images: ['/images/prod-watch.jpg', '/images/cat-carry.jpg'],
    stock: 9,
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Pulse 360 Anodized Desktop Speaker',
    description:
      'Milled from a solid 6063 aluminum cylinder for warm omnidirectional room acoustics. Features a weighted stepless rotary encoder, AirPlay 2 & Bluetooth 5.3 streaming, and USB-C DAC input.',
    price: 215,
    category: 'Audio & Tech',
    images: ['/images/cat-audio.jpg', '/images/hero-campaign.jpg'],
    stock: 11,
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Kuro & Clay Stoneware Pour-Over Set',
    description:
      'Small-batch ceramic brewware glazed in satin obsidian with an unglazed raw terracotta collar for tactile heat grip. Designed to retain thermal stability throughout extraction.',
    price: 98,
    category: 'Home Objects',
    images: ['/images/prod-ceramic.jpg', '/images/cat-home.jpg'],
    stock: 19,
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Vanguard Acetate Frame Sunglasses',
    description:
      'Architectural rectangular proportions crafted from 8mm cured cellulose acetate with custom five-barrel German hinges and 100% UVA/UVB anti-reflective mineral lenses.',
    price: 165,
    category: 'Apparel & Footwear',
    images: ['/images/prod-sunglasses.jpg', '/images/cat-apparel.jpg'],
    stock: 3,
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Forma Low-Top Calfskin Court Sneakers',
    description:
      'Hand-stitched minimalist court silhouette built on a durable natural rubber Margom outsole with breathable vegetable-tanned leather lining and tonal waxed cotton laces.',
    price: 230,
    category: 'Apparel & Footwear',
    images: ['/images/prod-sneakers.jpg', '/images/cat-apparel.jpg'],
    stock: 6,
    isFeatured: false,
    isActive: true,
  },
];

async function seedProducts() {
  const dbResult = await connectDB();
  if (!dbResult.connected) {
    console.error('Seed error: Unable to connect to MongoDB.');
    process.exitCode = 1;
    return;
  }

  try {
    const names = CURATED_PRODUCTS.map((p) => p.name);
    const existingDocs = await Product.find({ name: { $in: names } }).select('name');
    const existingNames = new Set(existingDocs.map((doc) => doc.name));

    const toInsert = CURATED_PRODUCTS.filter((p) => !existingNames.has(p.name));

    if (toInsert.length === 0) {
      console.log('Product seed skipped: all 8 curated products already exist.');
      return;
    }

    const created = await Product.insertMany(toInsert);
    console.log(
      `Product seed complete: inserted ${created.length} product(s), skipped ${existingNames.size} existing.`
    );
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts().catch(async (err) => {
  console.error(`Product seed failed: ${err.message}`);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
