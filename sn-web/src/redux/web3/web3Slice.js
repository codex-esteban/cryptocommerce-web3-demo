import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Wallet
  walletAddress: null,
  walletProvider: null, // 'MetaMask' | 'WalletConnect'
  walletAvatar: null,
  network: 'Ethereum Mainnet',
  isConnected: false,

  // CC Token balance (simulated)
  ccBalance: 0,

  // Rewards earned
  totalRewards: 0,
  purchaseCount: 0,

  // Local event log (mirrors backend events, updated in real time)
  events: [],

  // Purchases this session
  purchases: [],

  // Governance - tracks which proposals the user has voted on
  // { [proposalId]: 'yes' | 'no' }
  votes: {},
};

export const web3Slice = createSlice({
  name: 'web3',
  initialState,
  reducers: {
    connectWallet: (state, action) => {
      const { walletAddress, walletProvider, walletAvatar, ccBalance } = action.payload;
      state.walletAddress = walletAddress;
      state.walletProvider = walletProvider;
      state.walletAvatar = walletAvatar || '🦊';
      state.ccBalance = ccBalance || 0;
      state.isConnected = true;
    },
    disconnectWallet: () => initialState,

    updateCCBalance: (state, action) => {
      state.ccBalance = action.payload;
    },

    addRewards: (state, action) => {
      state.totalRewards += action.payload;
      state.ccBalance += action.payload;
    },

    deductBalance: (state, action) => {
      state.ccBalance = Math.max(0, state.ccBalance - action.payload);
    },

    addPurchase: (state, action) => {
      state.purchases.unshift(action.payload);
      state.purchaseCount += 1;
    },

    addEvent: (state, action) => {
      // Keep latest 100 events
      state.events.unshift(action.payload);
      if (state.events.length > 100) {
        state.events = state.events.slice(0, 100);
      }
    },

    setEvents: (state, action) => {
      state.events = action.payload;
    },

    recordVote: (state, action) => {
      const { proposalId, choice } = action.payload;
      state.votes[proposalId] = choice;
    },
  },
});

export const {
  connectWallet,
  disconnectWallet,
  updateCCBalance,
  addRewards,
  deductBalance,
  addPurchase,
  addEvent,
  setEvents,
  recordVote,
} = web3Slice.actions;

export default web3Slice.reducer;
