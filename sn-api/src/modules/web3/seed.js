/**
 * Seed script for Web3 demo data.
 * Run once: node src/modules/web3/seed.js
 */
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../../.env') });

const Web3Product = require('./web3Product.model');
const Governance = require('./governance.model');

const MONGO_URL = process.env.MONGODB_URL;

const products = [
  {
    title: 'Encrypted Neural Filter Pack',
    description: 'A collection of AI-enhanced visual filters for digital artists.',
    emoji: '🎨',
    category: 'Digital Art',
    ccPrice: 45,
    sellerWallet: '0xabc1230000000000000000000000000000000001',
    stock: 50,
    featured: true,
  },
  {
    title: 'Sovereign Sound Kit',
    description: 'Lo-fi & trip-hop sample packs curated by underground producers.',
    emoji: '🎵',
    category: 'Music',
    ccPrice: 120,
    sellerWallet: '0xabc1230000000000000000000000000000000002',
    stock: 30,
    featured: true,
  },
  {
    title: 'Zero-Knowledge Design System',
    description: 'Complete UI kit built for privacy-first Web3 applications.',
    emoji: '🛠',
    category: 'Dev Tools',
    ccPrice: 200,
    sellerWallet: '0xabc1230000000000000000000000000000000003',
    stock: 20,
    featured: false,
  },
  {
    title: 'DeFi Fundamentals Course',
    description: 'Beginner to advanced course covering DeFi protocols and yield strategies.',
    emoji: '📚',
    category: 'Education',
    ccPrice: 80,
    sellerWallet: '0xabc1230000000000000000000000000000000004',
    stock: 100,
    featured: false,
  },
  {
    title: 'Generative Art Algorithm Bundle',
    description: 'Open-source algorithms for creating on-chain generative artwork.',
    emoji: '🌀',
    category: 'Digital Art',
    ccPrice: 60,
    sellerWallet: '0xabc1230000000000000000000000000000000005',
    stock: 40,
    featured: true,
  },
  {
    title: 'Smart Contract Audit Toolkit',
    description: 'Scripts and checklists used by professional auditors. Includes Slither configs.',
    emoji: '🔍',
    category: 'Dev Tools',
    ccPrice: 350,
    sellerWallet: '0xabc1230000000000000000000000000000000006',
    stock: 15,
    featured: false,
  },
];

const proposals = [
  {
    title: 'Reduce platform fee from 2.5% → 1.5%',
    description:
      'Proposal to lower the marketplace transaction fee to attract more sellers and increase platform volume.',
    yesVotes: 1847,
    noVotes: 623,
    quorum: 500,
    status: 'active',
  },
  {
    title: 'Add Solana as supported chain',
    description:
      'Expand the CC Token ecosystem to support cross-chain purchases on Solana, enabling lower gas fees.',
    yesVotes: 2103,
    noVotes: 891,
    quorum: 500,
    status: 'active',
  },
  {
    title: 'Launch CC Token staking rewards',
    description:
      'Introduce an 8% APY staking programme funded by 10% of platform fees, locking tokens for 30 days.',
    yesVotes: 3210,
    noVotes: 210,
    quorum: 500,
    status: 'active',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    // Clear existing web3 demo data
    await Web3Product.deleteMany({});
    await Governance.deleteMany({});
    console.log('Cleared existing web3 data');

    // Insert seed data
    const insertedProducts = await Web3Product.insertMany(products);
    const insertedProposals = await Governance.insertMany(proposals);

    console.log(`✅ Seeded ${insertedProducts.length} products`);
    console.log(`✅ Seeded ${insertedProposals.length} governance proposals`);
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Done.');
  }
}

seed();
