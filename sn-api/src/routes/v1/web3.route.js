const express = require('express');
const {
  listProduct,
  getWeb3Products,
  createPurchase,
  getRewards,
  getProposals,
  castVote,
  getEvents,
  recordWalletConnect,
} = require('../../modules/web3/web3.controllers');

const router = express.Router();

// Products
router.get('/products', getWeb3Products);
router.post('/products', listProduct);

// Payments / Purchase
router.post('/purchase', createPurchase);

// Rewards
router.get('/rewards/:walletAddress', getRewards);

// Governance
router.get('/governance', getProposals);
router.post('/governance/vote', castVote);

// Event stream
router.get('/events', getEvents);

// Wallet connect event recording
router.post('/wallet-connect', recordWalletConnect);

module.exports = router;
