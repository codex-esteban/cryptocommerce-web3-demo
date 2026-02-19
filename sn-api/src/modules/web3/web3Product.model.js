const mongoose = require('mongoose');
const { toJSON, paginate } = require('../../plugins');

const web3ProductSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    emoji: {
      type: String,
      default: '📦',
    },
    category: {
      type: String,
      enum: ['Digital Art', 'Music', 'Dev Tools', 'Education'],
      required: true,
    },
    ccPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    sellerWallet: {
      type: String,
      required: true,
      trim: true,
    },
    stock: {
      type: Number,
      default: 10,
    },
    active: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    totalSold: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

web3ProductSchema.plugin(toJSON);
web3ProductSchema.plugin(paginate);

const Web3Product = mongoose.model('Web3Product', web3ProductSchema);

module.exports = Web3Product;
