import { connect, disconnect } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';

const products = [
  {
    name: 'MacBook Pro 14"',
    price: 50000,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop',
    category: 'laptops',
    stock: 10,
    description: 'Latest MacBook Pro with M2 chip, perfect for professionals and creatives.'
  },
  {
    name: 'Sony WH-1000XM4',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 50,
    description: 'Industry-leading noise canceling wireless headphones.'
  },
  {
    name: 'iPhone 15 Pro',
    price: 25000,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop',
    category: 'phones',
    stock: 20,
    description: 'The most advanced iPhone ever with A17 Pro chip.'
  },
  {
    name: 'Dell XPS 13',
    price: 55000,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop',
    category: 'laptops',
    stock: 15,
    description: 'Ultra-thin laptop with InfinityEdge display.'
  },
  {
    name: 'Bose QuietComfort 45',
    price: 2000,
    image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 30,
    description: 'Premium noise-canceling headphones for ultimate comfort.'
  },
  {
    name: 'Samsung Galaxy S24',
    price: 29000,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop',
    category: 'phones',
    stock: 25,
    description: 'Latest Samsung flagship with AI-powered features.'
  },
  {
    name: 'Lenovo ThinkPad X1',
    price: 59000,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=300&fit=crop',
    category: 'laptops',
    stock: 12,
    description: 'Business laptop with military-grade durability.'
  },
  {
    name: 'Apple AirPods Pro',
    price: 3500,
    image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 40,
    description: 'Wireless earbuds with active noise cancellation.'
  },
  {
    name: 'Google Pixel 8',
    price: 21000,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop',
    category: 'phones',
    stock: 18,
    description: 'Google\'s flagship with advanced camera capabilities.'
  },
  {
    name: 'ASUS ROG Strix',
    price: 65000,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=300&fit=crop',
    category: 'laptops',
    stock: 8,
    description: 'Gaming laptop with RTX graphics and high refresh rate.'
  },
  {
    name: 'Sennheiser HD 660S',
    price: 2800,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 15,
    description: 'Open-back headphones for audiophiles.'
  },
  {
    name: 'OnePlus 12',
    price: 22000,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop',
    category: 'phones',
    stock: 22,
    description: 'Flagship killer with Hasselblad camera system.'
  },
  {
    name: 'iPad Pro 12.9"',
    price: 35000,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
    category: 'tablets',
    stock: 15,
    description: 'Professional tablet with M2 chip and Apple Pencil support.'
  },
  {
    name: 'Samsung Galaxy Tab S9',
    price: 28000,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
    category: 'tablets',
    stock: 20,
    description: 'Android tablet with S Pen and AMOLED display.'
  },
  {
    name: 'Logitech MX Master 3',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 35,
    description: 'Premium wireless mouse with ergonomic design.'
  },
  {
    name: 'Mechanical Keyboard',
    price: 800,
    image: 'https://images.unsplash.com/photo-1541140532154-b262d2c0999b?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 25,
    description: 'RGB mechanical keyboard with Cherry MX switches.'
  },
  {
    name: '4K Webcam',
    price: 600,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    category: 'accessories',
    stock: 18,
    description: 'Professional webcam for streaming and video calls.'
  }
];

async function seedProducts() {
  try {
    await connect(process.env.DATABASE_URL || 'mongodb+srv://shreyavatseminence:X6y9tWqQFzQMZ64D@cluster0.mfrsq7g.mongodb.net/nestdb?retryWrites=true&w=majority');
    
    // Get the Product model
    const ProductModel = require('mongoose').model('Product', require('../schemas/product.schema').ProductSchema);
    
    // Clear existing products
    await ProductModel.deleteMany({});
    
    // Insert new products
    const result = await ProductModel.insertMany(products);
    
    console.log(`✅ Successfully seeded ${result.length} products`);
    console.log('Categories available:', [...new Set(products?.map(p => p.category))]);
    
  } catch (error) {
    console.error('❌ Error seeding products:', error);
  } finally {
    await disconnect();
  }
}

seedProducts(); 