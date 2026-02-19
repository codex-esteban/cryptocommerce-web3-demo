const mongoose = require('mongoose');
const { toJSON, paginate } = require('../../plugins');

const governanceSchema = mongoose.Schema(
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
    yesVotes: {
      type: Number,
      default: 0,
    },
    noVotes: {
      type: Number,
      default: 0,
    },
    quorum: {
      type: Number,
      default: 500,
    },
    status: {
      type: String,
      enum: ['active', 'passed', 'rejected'],
      default: 'active',
    },
    // Array of wallet addresses that have voted
    voters: {
      type: [String],
      default: [],
    },
    votingEndsAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  },
  {
    timestamps: true,
  }
);

governanceSchema.plugin(toJSON);
governanceSchema.plugin(paginate);

const Governance = mongoose.model('Governance', governanceSchema);

module.exports = Governance;
