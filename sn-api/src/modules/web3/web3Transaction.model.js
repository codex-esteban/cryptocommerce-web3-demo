const mongoose = require('mongoose');
const { toJSON, paginate } = require('../../plugins');

const web3TransactionSchema = mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: [
        'PURCHASE_COMPLETED',
        'REWARD_MINTED',
        'VOTE_CAST',
        'PRODUCT_LISTED',
        'WALLET_CONNECTED',
      ],
      required: true,
    },
    buyerWallet: {
      type: String,
      trim: true,
    },
    sellerWallet: {
      type: String,
      trim: true,
    },
    productId: {
      type: mongoose.Types.ObjectId,
      ref: 'Web3Product',
    },
    productTitle: {
      type: String,
    },
    ccAmount: {
      type: Number,
      default: 0,
    },
    rewardAmount: {
      type: Number,
      default: 0,
    },
    txHash: {
      type: String,
      trim: true,
    },
    blockNumber: {
      type: String,
    },
    // For governance events
    proposalId: {
      type: mongoose.Types.ObjectId,
      ref: 'Governance',
    },
    voteChoice: {
      type: String,
      enum: ['yes', 'no', null],
      default: null,
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

web3TransactionSchema.plugin(toJSON);
web3TransactionSchema.plugin(paginate);

const Web3Transaction = mongoose.model('Web3Transaction', web3TransactionSchema);

module.exports = Web3Transaction;
