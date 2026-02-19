import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { connectWallet, disconnectWallet, addEvent } from '../../redux/web3/web3Slice';
import { apiPOST } from '../../utilities/apiHelpers';

const MOCK_WALLETS = {
  MetaMask: {
    address: '0x742d35Cc6634C0532925a3b8D4C9E7d6E8d388e2',
    balance: 1250.75,
    avatar: '🦊',
  },
  WalletConnect: {
    address: '0x1a9B8c3E5f6D2A0b4C7e8F1d3A6b9C2e5F8d6f3a',
    balance: 892.3,
    avatar: '🔗',
  },
};

const shortAddr = (addr) =>
  addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

const nowHHMMSS = () => new Date().toTimeString().slice(0, 8);

// ── Compact version (used in header) ─────────────────────────────────────────
const CompactWallet = () => {
  const dispatch = useDispatch();
  const { isConnected, walletAddress, walletProvider, walletAvatar, ccBalance } =
    useSelector((s) => s.web3);
  const [showModal, setShowModal] = useState(false);

  if (!isConnected) {
    return (
      <>
        <button className="w3-btn-connect" onClick={() => setShowModal(true)}>
          Connect Wallet
        </button>
        {showModal && <WalletModal onClose={() => setShowModal(false)} />}
      </>
    );
  }

  return (
    <div className="w3-wallet-badge">
      <span>{walletAvatar}</span>
      <span>{shortAddr(walletAddress)}</span>
      <span className="w3-balance">{ccBalance.toFixed(2)} CC</span>
      <button
        className="w3-btn-disconnect"
        onClick={() => {
          dispatch(disconnectWallet());
          toast.info('🔌 Wallet disconnected');
        }}
      >
        ✕
      </button>
    </div>
  );
};

// ── Full connect panel (shown on marketplace tab when not connected) ──────────
const FullConnect = () => {
  const [showModal, setShowModal] = useState(false);
  return (
    <div className="w3-full-connect">
      <div className="w3-full-connect-inner">
        <span className="w3-connect-icon">⬡</span>
        <h3>Connect your wallet to start trading</h3>
        <p>Browse the marketplace freely — connect to buy, sell, and earn CC Token rewards.</p>
        <button className="w3-btn-connect-lg" onClick={() => setShowModal(true)}>
          Connect Wallet
        </button>
      </div>
      {showModal && <WalletModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

// ── Modal ─────────────────────────────────────────────────────────────────────
const WalletModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const [connecting, setConnecting] = useState(null);

  const handleConnect = async (providerName) => {
    setConnecting(providerName);
    const mock = MOCK_WALLETS[providerName];

    // Simulate connection delay
    await new Promise((r) => setTimeout(r, 1400));

    dispatch(
      connectWallet({
        walletAddress: mock.address,
        walletProvider: providerName,
        walletAvatar: mock.avatar,
        ccBalance: mock.balance,
      })
    );

    dispatch(
      addEvent({
        eventType: 'WALLET_CONNECTED',
        time: nowHHMMSS(),
        blockNumber: String(19800000 + Math.floor(Math.random() * 100000)),
        data: { provider: providerName, address: mock.address },
      })
    );

    // Fire and forget — record to backend
    apiPOST('/v1/web3/wallet-connect', {
      walletAddress: mock.address,
      provider: providerName,
    }).catch(() => {});

    toast.success(`${mock.avatar} Connected via ${providerName}`);
    onClose();
  };

  return (
    <div className="w3-modal-overlay" onClick={onClose}>
      <div className="w3-modal" onClick={(e) => e.stopPropagation()}>
        <div className="w3-modal-header">
          <h4>Select Wallet Provider</h4>
          <button className="w3-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="w3-modal-body">
          {['MetaMask', 'WalletConnect'].map((p) => (
            <button
              key={p}
              className="w3-provider-btn"
              disabled={!!connecting}
              onClick={() => handleConnect(p)}
            >
              <span>{MOCK_WALLETS[p].avatar}</span>
              <span>{p}</span>
              {connecting === p && <span className="w3-spinner" />}
            </button>
          ))}
          <p className="w3-modal-note">
            Demo mode — no real wallet required. Selecting a provider simulates connection.
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Export ─────────────────────────────────────────────────────────────────────
const WalletConnect = ({ compact, full }) => {
  if (compact) return <CompactWallet />;
  if (full) return <FullConnect />;
  return null;
};

export default WalletConnect;
