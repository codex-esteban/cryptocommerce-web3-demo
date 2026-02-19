/* eslint-disable no-console */
const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URL || 'mongodb://localhost:27017/cryptocommerce', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define minimal schemas for seeding
const siteMetadataSchema = new mongoose.Schema({
  statements: {
    type: String,
    default: 'Welcome to CryptoCommerce - The Future of Decentralized Shopping'
  },
  homePageContent: {
    type: String,
    default: 'Shop with cryptocurrency. Secure, transparent, and decentralized.'
  },
  aboutUs: {
    type: String,
    default: 'CryptoCommerce is building the future of e-commerce with blockchain technology.'
  },
  contactEmail: {
    type: String,
    default: 'support@cryptocommerce.cloud'
  },
  socialMedia: {
    facebook: String,
    twitter: String,
    instagram: String,
  }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  salePrice: { type: Number },
  category: { type: String },
  stock: { type: Number, default: 100 },
  images: [{ type: String }],
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
}, { timestamps: true });

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  description: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const SiteMetadata = mongoose.model('SiteMetadata', siteMetadataSchema);
const Product = mongoose.model('Product', productSchema);
const Category = mongoose.model('Category', categorySchema);

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    await SiteMetadata.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log('✓ Cleared existing data');

    // 1. Create Site Metadata
    const siteMetadata = await SiteMetadata.create({
      statements: 'Welcome to CryptoCommerce - Shop with CC Tokens',
      homePageContent: 'The future of decentralized e-commerce. Pay with CC tokens, earn rewards, and participate in DAO governance.',
      aboutUs: 'CryptoCommerce is revolutionizing online shopping by integrating blockchain technology, smart contracts, and cryptocurrency payments.',
      contactEmail: 'support@cryptocommerce.cloud',
      socialMedia: {
        facebook: 'https://facebook.com/cryptocommerce',
        twitter: 'https://twitter.com/cryptocommerce',
        instagram: 'https://instagram.com/cryptocommerce',
      }
    });
    console.log('✓ Created site metadata');

    // 2. Create Categories
    const categories = await Category.insertMany([
      { name: 'Digital Art', slug: 'digital-art', description: 'NFTs and digital artwork', isActive: true },
      { name: 'Music', slug: 'music', description: 'Audio files and music NFTs', isActive: true },
      { name: 'Dev Tools', slug: 'dev-tools', description: 'Development tools and software', isActive: true },
      { name: 'Education', slug: 'education', description: 'Online courses and tutorials', isActive: true },
    ]);
    console.log(`✓ Created ${categories.length} categories`);

    // 3. Create Sample Products
    const products = await Product.insertMany([
      {
        title: 'Encrypted Neural Filter Pack',
        description: '12 premium AI-grade Lightroom presets stored on IPFS. Immutable, verifiable provenance.',
        price: 45,
        salePrice: 40,
        category: 'Digital Art',
        stock: 18,
        images: ['https://via.placeholder.com/400x400?text=Filter+Pack'],
        isActive: true,
        featured: true,
      },
      {
        title: 'Sovereign Sound Kit Vol.3',
        description: '808s, hi-hats & stems. Royalties auto-distributed via smart contract on every resale.',
        price: 120,
        category: 'Music',
        stock: 9,
        images: ['https://via.placeholder.com/400x400?text=Sound+Kit'],
        isActive: true,
        featured: true,
      },
      {
        title: 'Zero-Knowledge Design System',
        description: 'React component library with full audit trail. License enforced on-chain.',
        price: 200,
        category: 'Dev Tools',
        stock: 3,
        images: ['https://via.placeholder.com/400x400?text=Design+System'],
        isActive: true,
        featured: false,
      },
      {
        title: 'Generative Portrait Series #7',
        description: 'Limited-edition 1/1 generative art. Certificate of authenticity on Ethereum.',
        price: 350,
        category: 'Digital Art',
        stock: 1,
        images: ['https://via.placeholder.com/400x400?text=Portrait+NFT'],
        isActive: true,
        featured: true,
      },
      {
        title: 'Encrypted Strategy Playbook',
        description: 'DeFi yield optimization guide. Decrypts permanently once purchase confirmed.',
        price: 80,
        category: 'Education',
        stock: 22,
        images: ['https://via.placeholder.com/400x400?text=Strategy+Guide'],
        isActive: true,
        featured: false,
      },
      {
        title: 'Mesh Network Plugin SDK',
        description: 'Build decentralized p2p apps. Auto-update license managed by DAO governance.',
        price: 175,
        category: 'Dev Tools',
        stock: 7,
        images: ['https://via.placeholder.com/400x400?text=Plugin+SDK'],
        isActive: true,
        featured: false,
      },
    ]);
    console.log(`✓ Created ${products.length} products`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\nSeeded data:');
    console.log(`  - 1 site metadata entry`);
    console.log(`  - ${categories.length} categories`);
    console.log(`  - ${products.length} products`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeder
seedData();