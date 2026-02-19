const httpStatus = require('http-status');
const Web3Product = require('./web3Product.model');
const Governance = require('./governance.model');
const Web3Transaction = require('./web3Transaction.model');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const crypto = require('crypto');

// ─── HELPER ──────────────────────────────────────────────────────────────────

const generateTxHash = () => '0x' + crypto.randomBytes(32).toString('hex');
const generateBlockNumber = () => String(19800000 + Math.floor(Math.random() * 100000));

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

const listProduct = catchAsync(async (req, res) => {
  const { title, description, emoji, category, ccPrice, sellerWallet, stock } = req.body;

  if (!title || !category || !ccPrice || !sellerWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'title, category, ccPrice and sellerWallet are required');
  }

  const product = await Web3Product.create({
    title,
    description: description || '',
    emoji: emoji || '📦',
    category,
    ccPrice: Number(ccPrice),
    sellerWallet,
    stock: Number(stock) || 10,
  });

  // Record the event
  await Web3Transaction.create({
    eventType: 'PRODUCT_LISTED',
    sellerWallet,
    productId: product._id,
    productTitle: title,
    blockNumber: generateBlockNumber(),
    txHash: generateTxHash(),
  });

  res.status(httpStatus.CREATED).json({
    status: true,
    message: 'Product listed successfully',
    data: product,
  });
});

const getWeb3Products = catchAsync(async (req, res) => {
  const { category, page = 1, limit = 20 } = req.query;

  const filter = { active: true };
  if (category && category !== 'All') {
    filter.category = category;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const products = await Web3Product.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const total = await Web3Product.countDocuments(filter);

  res.status(httpStatus.OK).json({
    status: true,
    data: {
      products,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
});

// ─── PAYMENT / PURCHASE ───────────────────────────────────────────────────────

/**
 * Simulates EIP-712 signature generation and records the purchase.
 * In a real deployment this would:
 *  1. Verify the buyer has enough CC tokens
 *  2. Sign a Payment struct with the server's private key
 *  3. Return the signature for the frontend to call PaymentContract.createSubscription()
 *
 * For the demo we simulate the full flow server-side.
 */
const createPurchase = catchAsync(async (req, res) => {
  const { productId, buyerWallet } = req.body;

  if (!productId || !buyerWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'productId and buyerWallet are required');
  }

  const product = await Web3Product.findById(productId);
  if (!product) throw new ApiError(httpStatus.NOT_FOUND, 'Product not found');
  if (!product.active) throw new ApiError(httpStatus.BAD_REQUEST, 'Product is not available');
  if (product.stock <= 0) throw new ApiError(httpStatus.BAD_REQUEST, 'Product is out of stock');

  // Simulate transaction processing
  const txHash = generateTxHash();
  const blockNumber = generateBlockNumber();
  const rewardAmount = Math.ceil(product.ccPrice * 0.05); // 5% cashback

  // Deduct stock
  product.stock -= 1;
  product.totalSold += 1;
  await product.save();

  // Record purchase event
  await Web3Transaction.create({
    eventType: 'PURCHASE_COMPLETED',
    buyerWallet,
    sellerWallet: product.sellerWallet,
    productId: product._id,
    productTitle: product.title,
    ccAmount: product.ccPrice,
    rewardAmount,
    txHash,
    blockNumber,
  });

  // Record reward mint event
  await Web3Transaction.create({
    eventType: 'REWARD_MINTED',
    buyerWallet,
    productId: product._id,
    ccAmount: rewardAmount,
    rewardAmount,
    txHash: generateTxHash(),
    blockNumber,
    metadata: { reason: 'Purchase incentive (5% cashback)' },
  });

  res.status(httpStatus.OK).json({
    status: true,
    message: 'Purchase completed',
    data: {
      txHash,
      blockNumber,
      product: {
        _id: product._id,
        title: product.title,
        ccPrice: product.ccPrice,
      },
      rewardAmount,
      // Simulated EIP-712 signature (in production: real server signature)
      signature: '0x' + crypto.randomBytes(65).toString('hex'),
      subscriptionId: crypto.randomBytes(6).toString('hex'),
      deadline: Math.floor(Date.now() / 1000) + 3600,
    },
  });
});

// ─── REWARDS ──────────────────────────────────────────────────────────────────

const getRewards = catchAsync(async (req, res) => {
  const { walletAddress } = req.params;

  if (!walletAddress) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'walletAddress is required');
  }

  // Aggregate all reward events for this wallet
  const rewardEvents = await Web3Transaction.find({
    buyerWallet: walletAddress.toLowerCase(),
    eventType: 'REWARD_MINTED',
  });

  const totalRewards = rewardEvents.reduce((sum, tx) => sum + (tx.rewardAmount || 0), 0);

  // Get purchase history
  const purchases = await Web3Transaction.find({
    buyerWallet: walletAddress.toLowerCase(),
    eventType: 'PURCHASE_COMPLETED',
  }).sort({ createdAt: -1 }).limit(20);

  res.status(httpStatus.OK).json({
    status: true,
    data: {
      walletAddress,
      totalRewards,
      purchaseCount: purchases.length,
      purchases,
    },
  });
});

// ─── GOVERNANCE ───────────────────────────────────────────────────────────────

const getProposals = catchAsync(async (req, res) => {
  const proposals = await Governance.find({ status: 'active' }).sort({ createdAt: -1 });

  res.status(httpStatus.OK).json({
    status: true,
    data: proposals,
  });
});

const castVote = catchAsync(async (req, res) => {
  const { proposalId, voterWallet, choice } = req.body;

  if (!proposalId || !voterWallet || !choice) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'proposalId, voterWallet and choice are required');
  }
  if (!['yes', 'no'].includes(choice)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'choice must be yes or no');
  }

  const proposal = await Governance.findById(proposalId);
  if (!proposal) throw new ApiError(httpStatus.NOT_FOUND, 'Proposal not found');
  if (proposal.status !== 'active') throw new ApiError(httpStatus.BAD_REQUEST, 'Proposal is not active');

  const normalizedWallet = voterWallet.toLowerCase();

  // Check if already voted
  if (proposal.voters.includes(normalizedWallet)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet has already voted on this proposal');
  }

  // Record vote
  if (choice === 'yes') {
    proposal.yesVotes += 1;
  } else {
    proposal.noVotes += 1;
  }
  proposal.voters.push(normalizedWallet);
  await proposal.save();

  const txHash = generateTxHash();
  const blockNumber = generateBlockNumber();

  // Record vote event
  await Web3Transaction.create({
    eventType: 'VOTE_CAST',
    buyerWallet: normalizedWallet,
    proposalId: proposal._id,
    voteChoice: choice,
    txHash,
    blockNumber,
    metadata: { proposalTitle: proposal.title },
  });

  res.status(httpStatus.OK).json({
    status: true,
    message: 'Vote cast successfully',
    data: {
      proposalId,
      choice,
      yesVotes: proposal.yesVotes,
      noVotes: proposal.noVotes,
      txHash,
      blockNumber,
      rewardEarned: 1, // 1 CC for voting
    },
  });
});

// ─── EVENT STREAM ─────────────────────────────────────────────────────────────

const getEvents = catchAsync(async (req, res) => {
  const { limit = 50, walletAddress } = req.query;

  const filter = {};
  if (walletAddress) {
    filter.$or = [
      { buyerWallet: walletAddress.toLowerCase() },
      { sellerWallet: walletAddress.toLowerCase() },
    ];
  }

  const events = await Web3Transaction.find(filter)
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  res.status(httpStatus.OK).json({
    status: true,
    data: events,
  });
});

// ─── WALLET CONNECT EVENT ─────────────────────────────────────────────────────

const recordWalletConnect = catchAsync(async (req, res) => {
  const { walletAddress, provider } = req.body;

  if (!walletAddress) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'walletAddress is required');
  }

  await Web3Transaction.create({
    eventType: 'WALLET_CONNECTED',
    buyerWallet: walletAddress.toLowerCase(),
    blockNumber: generateBlockNumber(),
    metadata: { provider: provider || 'MetaMask' },
  });

  res.status(httpStatus.OK).json({
    status: true,
    message: 'Wallet connection recorded',
  });
});

module.exports = {
  listProduct,
  getWeb3Products,
  createPurchase,
  getRewards,
  getProposals,
  castVote,
  getEvents,
  recordWalletConnect,
};
