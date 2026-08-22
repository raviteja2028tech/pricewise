/**
 * Seed script — populates the database with realistic DEMO product data.
 * CLEARLY LABELLED: isDemoData: true
 * These are representative products with plausible-but-fictional prices/ratings
 * for development and demonstration purposes only.
 * 
 * Run: npm run seed
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import PriceHistory from '../models/PriceHistory.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pricewise');
logger.info('Connected to MongoDB');

// Clear existing demo data only
await Product.deleteMany({ isDemoData: true });
await PriceHistory.deleteMany({});
logger.info('Cleared existing demo data');

// Puma product image placeholders (use Unsplash static images for demo)
const SHOE_IMAGES = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400&h=400&fit=crop',
];
const LAPTOP_IMAGES = [
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
];
const PHONE_IMAGES = [
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&h=400&fit=crop',
];
const HEADPHONE_IMAGES = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop',
];

function makeSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

function priceHistory(productId, source, basePrice, days = 90) {
  const entries = [];
  const now = Date.now();
  for (let i = days; i >= 0; i -= 3) {
    const variance = (Math.random() - 0.4) * basePrice * 0.15;
    entries.push({
      product: productId,
      source,
      price: Math.round(basePrice + variance),
      mrp: Math.round(basePrice * 1.4),
      discount: Math.round(((basePrice * 1.4 - (basePrice + variance)) / (basePrice * 1.4)) * 100),
      availability: 'in_stock',
      recordedAt: new Date(now - i * 24 * 60 * 60 * 1000),
    });
  }
  return entries;
}

const products = [
  // ===== PUMA SHOES =====
  {
    title: 'Puma Velocity Nitro 2 Running Shoes',
    brand: 'Puma', category: 'shoes', subcategory: 'running',
    description: 'Lightweight running shoe with NITRO foam midsole for superior energy return. Ideal for daily training runs.',
    images: [SHOE_IMAGES[0], SHOE_IMAGES[1]],
    tags: ['running', 'nitro', 'puma', 'lightweight', 'training'],
    specifications: new Map([['Material', 'Mesh upper'], ['Sole', 'NITROFOAM'], ['Closure', 'Lace-up'], ['Weight', '270g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PVN2-AMZ', url: 'https://www.amazon.in', price: 4999, mrp: 7999, discount: 37, rating: 4.4, reviewCount: 1842, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-PVN2-FK', url: 'https://www.flipkart.com', price: 5199, mrp: 7999, discount: 35, rating: 4.3, reviewCount: 1124, availability: 'in_stock', isDemoData: true },
      { source: 'puma', sourceProductId: 'DEMO-PVN2-PUM', url: 'https://in.puma.com', price: 7999, mrp: 7999, discount: 0, rating: 4.5, reviewCount: 623, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Puma Softride Enzo Evo Running Shoes',
    brand: 'Puma', category: 'shoes', subcategory: 'running',
    description: 'Comfortable everyday running shoe featuring SOFTRIDE foam cushioning for a plush, comfortable ride.',
    images: [SHOE_IMAGES[2], SHOE_IMAGES[0]],
    tags: ['running', 'softride', 'puma', 'comfortable', 'everyday'],
    specifications: new Map([['Material', 'Knit upper'], ['Sole', 'SOFTRIDE foam'], ['Closure', 'Lace-up'], ['Weight', '290g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PSE-AMZ', url: 'https://www.amazon.in', price: 2799, mrp: 4999, discount: 44, rating: 4.2, reviewCount: 3214, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-PSE-FK', url: 'https://www.flipkart.com', price: 2999, mrp: 4999, discount: 40, rating: 4.1, reviewCount: 2103, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-PSE-MYN', url: 'https://www.myntra.com', price: 2849, mrp: 4999, discount: 43, rating: 4.2, reviewCount: 1876, availability: 'in_stock', isDemoData: true },
      { source: 'puma', sourceProductId: 'DEMO-PSE-PUM', url: 'https://in.puma.com', price: 4999, mrp: 4999, discount: 0, rating: 4.4, reviewCount: 412, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Puma Flyer Runner Training Shoes',
    brand: 'Puma', category: 'shoes', subcategory: 'training',
    description: 'Versatile training shoe designed for gym workouts and light runs. Features durable rubber outsole.',
    images: [SHOE_IMAGES[1], SHOE_IMAGES[3]],
    tags: ['training', 'gym', 'puma', 'versatile', 'workout'],
    specifications: new Map([['Material', 'Synthetic mesh'], ['Sole', 'Rubber'], ['Closure', 'Lace-up'], ['Weight', '310g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PFR-AMZ', url: 'https://www.amazon.in', price: 1899, mrp: 3499, discount: 45, rating: 4.0, reviewCount: 5621, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-PFR-FK', url: 'https://www.flipkart.com', price: 1799, mrp: 3499, discount: 48, rating: 3.9, reviewCount: 4102, availability: 'in_stock', isDemoData: true },
      { source: 'ajio', sourceProductId: 'DEMO-PFR-AJ', url: 'https://www.ajio.com', price: 1999, mrp: 3499, discount: 42, rating: 4.0, reviewCount: 1203, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-PFR-MYN', url: 'https://www.myntra.com', price: 1849, mrp: 3499, discount: 47, rating: 4.0, reviewCount: 2340, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Puma RS-X Bold Sneakers',
    brand: 'Puma', category: 'shoes', subcategory: 'casual',
    description: 'Retro-inspired chunky sneaker with RS cushioning system. A fashion-forward lifestyle shoe.',
    images: [SHOE_IMAGES[3], SHOE_IMAGES[0]],
    tags: ['casual', 'lifestyle', 'puma', 'retro', 'chunky', 'sneakers'],
    specifications: new Map([['Material', 'Leather + Mesh'], ['Sole', 'RS cushioning'], ['Closure', 'Lace-up'], ['Weight', '390g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PRSX-AMZ', url: 'https://www.amazon.in', price: 4499, mrp: 7499, discount: 40, rating: 4.3, reviewCount: 2156, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-PRSX-FK', url: 'https://www.flipkart.com', price: 4699, mrp: 7499, discount: 37, rating: 4.2, reviewCount: 1342, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-PRSX-MYN', url: 'https://www.myntra.com', price: 4299, mrp: 7499, discount: 42, rating: 4.3, reviewCount: 1987, availability: 'in_stock', isDemoData: true },
      { source: 'puma', sourceProductId: 'DEMO-PRSX-PUM', url: 'https://in.puma.com', price: 7499, mrp: 7499, discount: 0, rating: 4.5, reviewCount: 534, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Puma Mirage Sport Running Shoes',
    brand: 'Puma', category: 'shoes', subcategory: 'running',
    description: 'Vintage-inspired running shoe that blends retro design with modern comfort technology.',
    images: [SHOE_IMAGES[2], SHOE_IMAGES[1]],
    tags: ['running', 'puma', 'retro', 'sport', 'mirage'],
    specifications: new Map([['Material', 'Suede + Mesh'], ['Sole', 'OrthoLite insole'], ['Closure', 'Lace-up'], ['Weight', '340g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PMS-AMZ', url: 'https://www.amazon.in', price: 3499, mrp: 5999, discount: 41, rating: 4.1, reviewCount: 876, availability: 'in_stock', isDemoData: true },
      { source: 'ajio', sourceProductId: 'DEMO-PMS-AJ', url: 'https://www.ajio.com', price: 3299, mrp: 5999, discount: 44, rating: 4.2, reviewCount: 634, availability: 'limited', isDemoData: true },
    ],
  },

  // ===== NIKE SHOES =====
  {
    title: 'Nike Air Max 270 Lifestyle Shoes',
    brand: 'Nike', category: 'shoes', subcategory: 'casual',
    description: 'Iconic Nike Air Max 270 with tallest Air unit yet. Exceptional all-day comfort and bold style.',
    images: [SHOE_IMAGES[0], SHOE_IMAGES[2]],
    tags: ['casual', 'nike', 'air max', 'lifestyle', 'comfortable'],
    specifications: new Map([['Material', 'Mesh + Synthetic'], ['Sole', 'Air Max unit'], ['Closure', 'Lace-up'], ['Weight', '330g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-NAM270-AMZ', url: 'https://www.amazon.in', price: 7495, mrp: 10795, discount: 30, rating: 4.5, reviewCount: 4312, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-NAM270-FK', url: 'https://www.flipkart.com', price: 7699, mrp: 10795, discount: 28, rating: 4.4, reviewCount: 2876, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-NAM270-MYN', url: 'https://www.myntra.com', price: 7295, mrp: 10795, discount: 32, rating: 4.5, reviewCount: 3401, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Nike Revolution 6 Running Shoes',
    brand: 'Nike', category: 'shoes', subcategory: 'running',
    description: 'Lightweight and responsive running shoe built for everyday miles. Features foam midsole for cushioning.',
    images: [SHOE_IMAGES[1], SHOE_IMAGES[3]],
    tags: ['running', 'nike', 'revolution', 'lightweight', 'everyday'],
    specifications: new Map([['Material', 'Knit upper'], ['Sole', 'Foam midsole'], ['Closure', 'Lace-up'], ['Weight', '265g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-NR6-AMZ', url: 'https://www.amazon.in', price: 3995, mrp: 5595, discount: 28, rating: 4.3, reviewCount: 6234, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-NR6-FK', url: 'https://www.flipkart.com', price: 3795, mrp: 5595, discount: 32, rating: 4.2, reviewCount: 4123, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-NR6-MYN', url: 'https://www.myntra.com', price: 3899, mrp: 5595, discount: 30, rating: 4.3, reviewCount: 3891, availability: 'in_stock', isDemoData: true },
      { source: 'ajio', sourceProductId: 'DEMO-NR6-AJ', url: 'https://www.ajio.com', price: 3699, mrp: 5595, discount: 33, rating: 4.2, reviewCount: 1123, availability: 'in_stock', isDemoData: true },
    ],
  },

  // ===== ADIDAS SHOES =====
  {
    title: 'Adidas Ultraboost 22 Running Shoes',
    brand: 'Adidas', category: 'shoes', subcategory: 'running',
    description: 'Premium running shoe with Boost midsole technology. The most responsive shoe in the adidas lineup.',
    images: [SHOE_IMAGES[2], SHOE_IMAGES[0]],
    tags: ['running', 'adidas', 'ultraboost', 'boost', 'premium'],
    specifications: new Map([['Material', 'Primeknit+'], ['Sole', 'Boost foam'], ['Closure', 'Lace-up'], ['Weight', '310g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-AUB22-AMZ', url: 'https://www.amazon.in', price: 9999, mrp: 17999, discount: 44, rating: 4.6, reviewCount: 3421, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-AUB22-FK', url: 'https://www.flipkart.com', price: 10499, mrp: 17999, discount: 41, rating: 4.5, reviewCount: 2134, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-AUB22-MYN', url: 'https://www.myntra.com', price: 9799, mrp: 17999, discount: 45, rating: 4.6, reviewCount: 2897, availability: 'in_stock', isDemoData: true },
    ],
  },

  // ===== LAPTOPS =====
  {
    title: 'Lenovo IdeaPad Slim 3 Laptop (Core i5, 8GB, 512GB SSD)',
    brand: 'Lenovo', category: 'laptop', subcategory: 'office',
    description: '15.6-inch FHD laptop with Intel Core i5-12th Gen, 8GB RAM, 512GB SSD. Perfect for everyday computing and office work.',
    images: [LAPTOP_IMAGES[0], LAPTOP_IMAGES[1]],
    tags: ['laptop', 'lenovo', 'ideapad', 'office', 'student', 'i5'],
    specifications: new Map([['Processor', 'Intel Core i5-1235U'], ['RAM', '8GB DDR4'], ['Storage', '512GB SSD'], ['Display', '15.6" FHD IPS'], ['OS', 'Windows 11 Home'], ['Battery', '45Whr']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-LIS3-AMZ', url: 'https://www.amazon.in', price: 42990, mrp: 57990, discount: 25, rating: 4.2, reviewCount: 3451, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-LIS3-FK', url: 'https://www.flipkart.com', price: 41990, mrp: 57990, discount: 27, rating: 4.1, reviewCount: 5123, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'ASUS VivoBook 16 Laptop (Ryzen 5, 16GB, 512GB SSD)',
    brand: 'ASUS', category: 'laptop', subcategory: 'office',
    description: '16-inch FHD+ laptop with AMD Ryzen 5 7520U, 16GB LPDDR5 RAM. Vivid OLED display for productivity.',
    images: [LAPTOP_IMAGES[1], LAPTOP_IMAGES[0]],
    tags: ['laptop', 'asus', 'vivobook', 'ryzen', 'office', '16 inch'],
    specifications: new Map([['Processor', 'AMD Ryzen 5 7520U'], ['RAM', '16GB LPDDR5'], ['Storage', '512GB SSD'], ['Display', '16" FHD+ OLED'], ['OS', 'Windows 11 Home'], ['Weight', '1.88kg']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-AVB16-AMZ', url: 'https://www.amazon.in', price: 49990, mrp: 65990, discount: 24, rating: 4.3, reviewCount: 2134, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-AVB16-FK', url: 'https://www.flipkart.com', price: 48990, mrp: 65990, discount: 25, rating: 4.2, reviewCount: 3421, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Dell Inspiron 15 Gaming Laptop (i7, RTX 3050, 16GB)',
    brand: 'Dell', category: 'laptop', subcategory: 'gaming',
    description: 'Performance gaming laptop with Intel Core i7, NVIDIA RTX 3050, 16GB RAM and 512GB SSD.',
    images: [LAPTOP_IMAGES[0], LAPTOP_IMAGES[1]],
    tags: ['gaming', 'laptop', 'dell', 'inspiron', 'rtx', 'i7'],
    specifications: new Map([['Processor', 'Intel Core i7-12700H'], ['GPU', 'NVIDIA RTX 3050 4GB'], ['RAM', '16GB DDR5'], ['Storage', '512GB SSD'], ['Display', '15.6" FHD 120Hz']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-DIG-AMZ', url: 'https://www.amazon.in', price: 74990, mrp: 95990, discount: 21, rating: 4.4, reviewCount: 1876, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-DIG-FK', url: 'https://www.flipkart.com', price: 73990, mrp: 95990, discount: 22, rating: 4.3, reviewCount: 2341, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'HP Pavilion 15 Laptop (Core i3, 8GB, 256GB SSD)',
    brand: 'HP', category: 'laptop', subcategory: 'student',
    description: 'Affordable 15.6" laptop for students. Intel Core i3, 8GB RAM, 256GB SSD.',
    images: [LAPTOP_IMAGES[1], LAPTOP_IMAGES[0]],
    tags: ['laptop', 'hp', 'pavilion', 'student', 'budget', 'i3'],
    specifications: new Map([['Processor', 'Intel Core i3-1215U'], ['RAM', '8GB DDR4'], ['Storage', '256GB SSD'], ['Display', '15.6" FHD']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-HPP-AMZ', url: 'https://www.amazon.in', price: 34990, mrp: 44990, discount: 22, rating: 4.0, reviewCount: 4321, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-HPP-FK', url: 'https://www.flipkart.com', price: 33990, mrp: 44990, discount: 24, rating: 3.9, reviewCount: 5234, availability: 'in_stock', isDemoData: true },
    ],
  },

  // ===== PHONES =====
  {
    title: 'Samsung Galaxy M34 5G (8GB+128GB)',
    brand: 'Samsung', category: 'phone', subcategory: 'android',
    description: '6.5" Super AMOLED display, 50MP camera, 6000mAh battery. 5G-enabled mid-range smartphone.',
    images: [PHONE_IMAGES[0], PHONE_IMAGES[1]],
    tags: ['phone', 'samsung', '5g', 'android', 'amoled', 'galaxy'],
    specifications: new Map([['Display', '6.5" Super AMOLED 120Hz'], ['Processor', 'Exynos 1280'], ['RAM', '8GB'], ['Storage', '128GB'], ['Camera', '50MP+8MP+2MP'], ['Battery', '6000mAh']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-SGM34-AMZ', url: 'https://www.amazon.in', price: 14999, mrp: 19999, discount: 25, rating: 4.3, reviewCount: 12341, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-SGM34-FK', url: 'https://www.flipkart.com', price: 14499, mrp: 19999, discount: 27, rating: 4.2, reviewCount: 18923, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Xiaomi Redmi Note 13 Pro 5G (8GB+256GB)',
    brand: 'Xiaomi', category: 'phone', subcategory: 'android',
    description: '6.67" AMOLED display with 200MP OIS camera. MediaTek Dimensity 7200 Ultra chipset.',
    images: [PHONE_IMAGES[1], PHONE_IMAGES[0]],
    tags: ['phone', 'xiaomi', 'redmi', '5g', '200mp', 'camera', 'android'],
    specifications: new Map([['Display', '6.67" AMOLED 120Hz'], ['Processor', 'Dimensity 7200 Ultra'], ['RAM', '8GB'], ['Storage', '256GB'], ['Camera', '200MP+8MP+2MP'], ['Battery', '5100mAh']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-XRN13-AMZ', url: 'https://www.amazon.in', price: 23999, mrp: 29999, discount: 20, rating: 4.4, reviewCount: 8921, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-XRN13-FK', url: 'https://www.flipkart.com', price: 23499, mrp: 29999, discount: 21, rating: 4.3, reviewCount: 12345, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'OnePlus Nord CE 3 Lite 5G (8GB+128GB)',
    brand: 'OnePlus', category: 'phone', subcategory: 'android',
    description: '6.72" LCD 120Hz display, Snapdragon 695 5G, 108MP triple camera setup.',
    images: [PHONE_IMAGES[0], PHONE_IMAGES[1]],
    tags: ['phone', 'oneplus', 'nord', '5g', 'snapdragon', 'android'],
    specifications: new Map([['Display', '6.72" LCD 120Hz'], ['Processor', 'Snapdragon 695'], ['RAM', '8GB'], ['Storage', '128GB'], ['Camera', '108MP+2MP+2MP'], ['Battery', '5000mAh']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-OPN3-AMZ', url: 'https://www.amazon.in', price: 16999, mrp: 19999, discount: 15, rating: 4.1, reviewCount: 5432, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-OPN3-FK', url: 'https://www.flipkart.com', price: 16499, mrp: 19999, discount: 17, rating: 4.0, reviewCount: 7123, availability: 'in_stock', isDemoData: true },
    ],
  },

  // ===== HEADPHONES =====
  {
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    brand: 'Sony', category: 'headphones', subcategory: 'wireless',
    description: 'Industry-leading noise cancellation with 30-hour battery life. Best-in-class wireless headphones.',
    images: [HEADPHONE_IMAGES[0], HEADPHONE_IMAGES[1]],
    tags: ['headphones', 'sony', 'noise cancelling', 'wireless', 'premium', 'xm5'],
    specifications: new Map([['Driver', '30mm'], ['Battery', '30 hours'], ['Connectivity', 'Bluetooth 5.2'], ['ANC', 'Yes - 8 microphones'], ['Weight', '250g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-SWH-AMZ', url: 'https://www.amazon.in', price: 24990, mrp: 34990, discount: 28, rating: 4.7, reviewCount: 8934, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-SWH-FK', url: 'https://www.flipkart.com', price: 25490, mrp: 34990, discount: 27, rating: 4.6, reviewCount: 5123, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'boAt Rockerz 450 On-Ear Wireless Headphones',
    brand: 'boAt', category: 'headphones', subcategory: 'wireless',
    description: 'Affordable on-ear wireless headphones with 15-hour playback, 40mm drivers and foldable design.',
    images: [HEADPHONE_IMAGES[1], HEADPHONE_IMAGES[0]],
    tags: ['headphones', 'boat', 'wireless', 'budget', 'on-ear', 'rockerz'],
    specifications: new Map([['Driver', '40mm'], ['Battery', '15 hours'], ['Connectivity', 'Bluetooth 5.0'], ['Weight', '206g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-BRK450-AMZ', url: 'https://www.amazon.in', price: 799, mrp: 2990, discount: 73, rating: 4.1, reviewCount: 42341, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-BRK450-FK', url: 'https://www.flipkart.com', price: 849, mrp: 2990, discount: 71, rating: 4.0, reviewCount: 38912, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'JBL Tune 760NC Wireless ANC Headphones',
    brand: 'JBL', category: 'headphones', subcategory: 'wireless',
    description: '35-hour battery with Active Noise Cancelling. JBL Pure Bass sound in a foldable design.',
    images: [HEADPHONE_IMAGES[0], HEADPHONE_IMAGES[1]],
    tags: ['headphones', 'jbl', 'noise cancelling', 'wireless', 'tune', 'anc'],
    specifications: new Map([['Driver', '40mm'], ['Battery', '35 hours (ANC off)'], ['Connectivity', 'Bluetooth 5.0'], ['ANC', 'Yes'], ['Weight', '228g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-JBL760-AMZ', url: 'https://www.amazon.in', price: 4999, mrp: 9999, discount: 50, rating: 4.3, reviewCount: 6234, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-JBL760-FK', url: 'https://www.flipkart.com', price: 4799, mrp: 9999, discount: 52, rating: 4.2, reviewCount: 8912, availability: 'in_stock', isDemoData: true },
    ],
  },

  // ===== MORE SHOES =====
  {
    title: 'Puma Pacer Future Sneakers',
    brand: 'Puma', category: 'shoes', subcategory: 'casual',
    description: 'Sleek lifestyle sneaker with a clean profile and comfortable EVA midsole for all-day wear.',
    images: [SHOE_IMAGES[3], SHOE_IMAGES[2]],
    tags: ['casual', 'puma', 'pacer', 'lifestyle', 'sneakers', 'EVA'],
    specifications: new Map([['Material', 'PU + Mesh'], ['Sole', 'EVA midsole'], ['Closure', 'Lace-up']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PPF-AMZ', url: 'https://www.amazon.in', price: 2499, mrp: 3999, discount: 37, rating: 4.0, reviewCount: 3241, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-PPF-FK', url: 'https://www.flipkart.com', price: 2299, mrp: 3999, discount: 42, rating: 3.9, reviewCount: 2103, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-PPF-MYN', url: 'https://www.myntra.com', price: 2399, mrp: 3999, discount: 40, rating: 4.0, reviewCount: 1876, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Puma Better Foam Prowl Training Shoes',
    brand: 'Puma', category: 'shoes', subcategory: 'training',
    description: 'Women\'s training shoe with Better Foam cushioning and flexible outsole for studio workouts.',
    images: [SHOE_IMAGES[1], SHOE_IMAGES[3]],
    tags: ['training', 'puma', 'better foam', 'womens', 'gym', 'studio'],
    specifications: new Map([['Material', 'Textile'], ['Sole', 'Better Foam'], ['Closure', 'Lace-up'], ['Target', 'Women']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-PBFP-AMZ', url: 'https://www.amazon.in', price: 3499, mrp: 5499, discount: 36, rating: 4.2, reviewCount: 2134, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-PBFP-MYN', url: 'https://www.myntra.com', price: 3299, mrp: 5499, discount: 40, rating: 4.3, reviewCount: 1897, availability: 'in_stock', isDemoData: true },
      { source: 'ajio', sourceProductId: 'DEMO-PBFP-AJ', url: 'https://www.ajio.com', price: 3199, mrp: 5499, discount: 41, rating: 4.1, reviewCount: 987, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Adidas Duramo SL Running Shoes',
    brand: 'Adidas', category: 'shoes', subcategory: 'running',
    description: 'Everyday running shoe with lightweight mesh upper and cloudfoam midsole for cushioned comfort.',
    images: [SHOE_IMAGES[0], SHOE_IMAGES[1]],
    tags: ['running', 'adidas', 'duramo', 'cloudfoam', 'everyday', 'lightweight'],
    specifications: new Map([['Material', 'Mesh'], ['Sole', 'Cloudfoam'], ['Closure', 'Lace-up'], ['Weight', '295g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-ADSL-AMZ', url: 'https://www.amazon.in', price: 2699, mrp: 4499, discount: 40, rating: 4.3, reviewCount: 8912, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-ADSL-FK', url: 'https://www.flipkart.com', price: 2599, mrp: 4499, discount: 42, rating: 4.2, reviewCount: 7123, availability: 'in_stock', isDemoData: true },
      { source: 'myntra', sourceProductId: 'DEMO-ADSL-MYN', url: 'https://www.myntra.com', price: 2799, mrp: 4499, discount: 37, rating: 4.3, reviewCount: 5432, availability: 'in_stock', isDemoData: true },
    ],
  },
  {
    title: 'Reebok Floatride Energy 5 Running Shoes',
    brand: 'Reebok', category: 'shoes', subcategory: 'running',
    description: 'Performance running shoe with Floatride Energy foam for a fast, responsive feel on every run.',
    images: [SHOE_IMAGES[2], SHOE_IMAGES[0]],
    tags: ['running', 'reebok', 'floatride', 'energy', 'performance'],
    specifications: new Map([['Material', 'Knit upper'], ['Sole', 'Floatride Energy foam'], ['Drop', '8mm'], ['Weight', '248g']]),
    isDemoData: true,
    offers: [
      { source: 'amazon', sourceProductId: 'DEMO-RFE5-AMZ', url: 'https://www.amazon.in', price: 5999, mrp: 9999, discount: 40, rating: 4.2, reviewCount: 1234, availability: 'in_stock', isDemoData: true },
      { source: 'flipkart', sourceProductId: 'DEMO-RFE5-FK', url: 'https://www.flipkart.com', price: 5799, mrp: 9999, discount: 42, rating: 4.1, reviewCount: 987, availability: 'limited', isDemoData: true },
    ],
  },
];

// Insert products and generate price history
logger.info(`Seeding ${products.length} demo products...`);

let insertedCount = 0;
const historyEntries = [];

for (const productData of products) {
  const slug = makeSlug(productData.title);
  const product = new Product({ ...productData, slug });
  product.computeBestOffer();
  product.lowestEverPrice = Math.round(product.bestPrice * 0.85);
  product.highestEverPrice = Math.round((product.bestMrp || product.bestPrice) * 0.98);
  product.averagePrice = Math.round((product.lowestEverPrice + product.highestEverPrice) / 2);

  await product.save();
  insertedCount++;

  // Generate 90 days of price history for each offer
  for (const offer of product.offers) {
    historyEntries.push(...priceHistory(product._id, offer.source, offer.price));
  }
}

await PriceHistory.insertMany(historyEntries);

// Create demo admin user
const adminExists = await User.findOne({ email: 'admin@pricewise.in' });
if (!adminExists) {
  await User.create({
    name: 'Admin',
    email: 'admin@pricewise.in',
    password: 'Admin@12345',
    role: 'admin',
  });
  logger.info('Created admin user: admin@pricewise.in / Admin@12345');
}

logger.info(`✅ Seeded ${insertedCount} products with ${historyEntries.length} price history entries`);
mongoose.connection.close();
