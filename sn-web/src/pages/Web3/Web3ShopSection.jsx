import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  connectWallet, disconnectWallet,
  deductBalance, addRewards, addPurchase, addEvent,
} from '../../redux/web3/web3Slice';
import { apiPOST } from '../../utilities/apiHelpers';
import './Web3Shop.css';

const CC_USD = 0.847;
const genTxHash = () => '0x' + [...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
const genBlock = () => String(19800000 + Math.floor(Math.random() * 100000));
const nowHHMMSS = () => new Date().toTimeString().slice(0, 8);
const shortAddr = (a) => a ? `${a.slice(0, 6)}...${a.slice(-4)}` : '';

const MOCK_WALLETS = {
  MetaMask: { address: '0x742d35Cc6634C0532925a3b8D4C9E7d6E8d388e2', balance: 1250.75, avatar: '🦊' },
  WalletConnect: { address: '0x1a9B8c3E5f6D2A0b4C7e8F1d3A6b9C2e5F8d6f3a', balance: 892.30, avatar: '🔗' },
};

export const WEB3_PRODUCTS = [
  { _id: 'demo-001', title: 'Encrypted Neural Filter Pack', description: 'AI-enhanced visual filters for digital artists. 24 premium presets included.', emoji: '🎨', category: 'Digital Art', ccPrice: 45, stock: 50, sellerWallet: '0x742d...88e2', badge: 'Featured' },
  { _id: 'demo-002', title: 'Sovereign Sound Kit', description: 'Lo-fi & trip-hop sample packs curated by underground producers. 200+ samples.', emoji: '🎵', category: 'Music', ccPrice: 120, stock: 30, sellerWallet: '0x1a9B...6f3a', badge: 'Hot' },
  { _id: 'demo-003', title: 'Smart Contract Audit Toolkit', description: 'Professional scripts and checklists for auditors. Includes Slither configs.', emoji: '🔍', category: 'Dev Tools', ccPrice: 200, stock: 15, sellerWallet: '0xabc1...0003', badge: 'Pro' },
];

// ── Transaction Modal ──────────────────────────────────────────────────────
const TxModal = ({ product, onComplete, onClose }) => {
  const [step, setStep] = useState(0);
  const [txHash, setTxHash] = useState('');
  const [blockNum, setBlockNum] = useState('');
  const [done, setDone] = useState(false);
  const rewardAmount = Math.ceil(product.ccPrice * 0.05);

  const STEPS = [
    { label: 'Approving CC Token allowance', icon: '🔐', delay: 1000 },
    { label: 'Signing transaction', icon: '✍️', delay: 1200 },
    { label: 'Broadcasting to network', icon: '📡', delay: 1400 },
    { label: 'Awaiting block confirmation', icon: '⛓', delay: 1100 },
    { label: 'Minting 5% cashback reward', icon: '🎁', delay: 900 },
  ];

  useEffect(() => {
    const run = async () => {
      for (let i = 0; i < STEPS.length; i++) {
        await new Promise((r) => setTimeout(r, STEPS[i].delay));
        if (i === 2) { setTxHash(genTxHash()); setBlockNum(genBlock()); }
        setStep(i + 1);
      }
      setDone(true);
      apiPOST('/v1/web3/purchase', { productId: product._id, buyerWallet: 'demo' }).catch(() => {});
    };
    run();
  }, []);

  return (
    <div className="ws-overlay">
      <div className="ws-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ws-modal-head">
          <div className="ws-modal-title">{done ? '✅ Purchase Complete' : '⏳ Processing Payment'}</div>
          {done && <button className="ws-modal-close" onClick={onClose}>✕</button>}
        </div>
        <div className="ws-modal-product">
          <span className="ws-modal-emoji">{product.emoji}</span>
          <div>
            <div className="ws-modal-pname">{product.title}</div>
            <div className="ws-modal-pprice">{product.ccPrice} CC · ${(product.ccPrice * CC_USD).toFixed(2)} USD</div>
          </div>
        </div>
        <div className="ws-steps">
          {STEPS.map((s, i) => {
            const state = step > i ? 'done' : step === i ? 'active' : 'pending';
            return (
              <div key={i} className={`ws-step ws-step-${state}`}>
                <div className="ws-step-icon">
                  {state === 'done' ? '✅' : state === 'active' ? <span className="ws-spin" /> : <span className="ws-dot-icon" />}
                </div>
                <span className="ws-step-icon-label">{s.icon}</span>
                <span className="ws-step-label">{s.label}</span>
              </div>
            );
          })}
        </div>
        {txHash && (
          <div className="ws-txhash">
            <span className="ws-txhash-label">TX</span>
            <code className="ws-txhash-val">{txHash.slice(0, 20)}...{txHash.slice(-6)}</code>
            <span className="ws-txhash-block">Block #{blockNum}</span>
          </div>
        )}
        {done && (
          <div className="ws-success-box">
            <div className="ws-success-row">
              <span>🎉 Purchase confirmed!</span>
              <span className="ws-reward-chip">+{rewardAmount} CC reward</span>
            </div>
            <div className="ws-success-sub">Funds transferred · Reward minted · Event logged on-chain</div>
            <button className="ws-done-btn" onClick={onClose}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Wallet Modal ───────────────────────────────────────────────────────────
const WalletModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const [connecting, setConnecting] = useState(null);

  const handleConnect = async (provider) => {
    setConnecting(provider);
    await new Promise((r) => setTimeout(r, 1400));
    const mock = MOCK_WALLETS[provider];
    dispatch(connectWallet({ walletAddress: mock.address, walletProvider: provider, walletAvatar: mock.avatar, ccBalance: mock.balance }));
    dispatch(addEvent({ eventType: 'WALLET_CONNECTED', time: nowHHMMSS(), blockNumber: genBlock(), data: { provider, address: mock.address } }));
    apiPOST('/v1/web3/wallet-connect', { walletAddress: mock.address, provider }).catch(() => {});
    toast.success(`${mock.avatar} Connected via ${provider}`);
    onClose();
  };

  return (
    <div className="ws-overlay" onClick={onClose}>
      <div className="ws-wallet-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ws-modal-head">
          <div className="ws-modal-title">🔗 Connect Wallet</div>
          <button className="ws-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ws-wallet-body">
          <p className="ws-wallet-sub">Select your wallet provider to continue</p>
          {Object.entries(MOCK_WALLETS).map(([name, info]) => (
            <button key={name} className="ws-provider-btn" disabled={!!connecting} onClick={() => handleConnect(name)}>
              <span className="ws-provider-icon">{info.avatar}</span>
              <span className="ws-provider-name">{name}</span>
              {connecting === name && <span className="ws-spin" style={{ marginLeft: 'auto' }} />}
            </button>
          ))}
          <p className="ws-wallet-note">Demo mode — no real wallet required. Simulates connection instantly.</p>
        </div>
      </div>
    </div>
  );
};

// ── Wallet Nav Button (exported for use in NavbarTwo) ──────────────────────
export const WalletNavButton = () => {
  const dispatch = useDispatch();
  const { isConnected, walletAddress, walletAvatar, walletProvider, ccBalance } = useSelector((s) => s.web3);
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  React.useEffect(() => {
    if (!showDropdown) return;
    const close = () => setShowDropdown(false);
    setTimeout(() => document.addEventListener('click', close), 0);
    return () => document.removeEventListener('click', close);
  }, [showDropdown]);

  if (isConnected) {
    return (
      <div style={{ position: 'relative', zIndex: 9999 }}>
        <div
          className="ws-nav-badge"
          onClick={(e) => { e.stopPropagation(); setShowDropdown(!showDropdown); }}
          style={{ cursor: 'pointer', userSelect: 'none' }}
        >
          <span>{walletAvatar}</span>
          <span className="ws-nav-addr">{shortAddr(walletAddress)}</span>
          <span className="ws-nav-bal">{ccBalance.toFixed(0)} CC</span>
          <span style={{ color: '#9ca3af', fontSize: '9px' }}>{showDropdown ? '▲' : '▼'}</span>
        </div>
        {showDropdown && (
          <div
            className="ws-wallet-dropdown"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ws-wd-header">
              <span className="ws-wd-avatar">{walletAvatar}</span>
              <div>
                <div className="ws-wd-provider">{walletProvider || 'MetaMask'}</div>
                <div className="ws-wd-status">&#9679; Connected</div>
              </div>
            </div>
            <div className="ws-wd-address-label">Wallet Address</div>
            <div className="ws-wd-address">{walletAddress}</div>
            <div className="ws-wd-row">
              <span className="ws-wd-label">CC Balance</span>
              <span className="ws-wd-val">{ccBalance.toFixed(2)} CC</span>
            </div>
            <button
              className="ws-wd-disconnect"
              onClick={() => {
                dispatch(disconnectWallet());
                setShowDropdown(false);
                toast.info('Wallet disconnected');
              }}
            >
              Disconnect Wallet
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <button className="ws-nav-connect-btn" onClick={() => setShowModal(true)}>
        Connect Wallet
      </button>
      {showModal && <WalletModal onClose={() => setShowModal(false)} />}
    </>
  );
};

// ── Product Card ───────────────────────────────────────────────────────────
const Web3ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { isConnected, walletAddress, ccBalance } = useSelector((s) => s.web3);
  const [buying, setBuying] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [localStock, setLocalStock] = useState(product.stock);

  const handleBuy = () => {
    if (!isConnected) { setShowWallet(true); return; }
    if (ccBalance < product.ccPrice) {
      toast.error(`Insufficient CC balance. You have ${ccBalance.toFixed(0)} CC, need ${product.ccPrice} CC.`);
      return;
    }
    setBuying(true);
  };

  const handleComplete = () => {
    const reward = Math.ceil(product.ccPrice * 0.05);
    dispatch(deductBalance(product.ccPrice));
    dispatch(addRewards(reward));
    dispatch(addPurchase({ product, txHash: genTxHash(), ccAmount: product.ccPrice, rewardAmount: reward, time: nowHHMMSS() }));
    dispatch(addEvent({ eventType: 'PURCHASE_COMPLETED', time: nowHHMMSS(), blockNumber: genBlock(), data: { product: product.title, buyer: walletAddress?.slice(0, 10), amount: product.ccPrice } }));
    setLocalStock((s) => Math.max(0, s - 1));
    toast.success(`🎉 Purchased! +${reward} CC cashback earned`);
    setBuying(false);
  };

  return (
    <>
      <div className="ws-card">
        {product.badge && <span className="ws-card-badge">{product.badge}</span>}
        <div className="ws-card-emoji-wrap"><span className="ws-card-emoji">{product.emoji}</span></div>
        <div className="ws-card-cat">{product.category}</div>
        <h3 className="ws-card-title">{product.title}</h3>
        <p className="ws-card-desc">{product.description}</p>
        <div className="ws-card-footer">
          <div className="ws-card-pricing">
            <span className="ws-card-cc">{product.ccPrice} CC</span>
            <span className="ws-card-usd">${(product.ccPrice * CC_USD).toFixed(2)}</span>
          </div>
          <div className="ws-card-meta">
            <span className="ws-card-seller">by {product.sellerWallet}</span>
            <span className={`ws-card-stock ${localStock <= 5 ? 'low' : ''}`}>{localStock > 0 ? `${localStock} left` : 'Sold out'}</span>
          </div>
          <button className="ws-buy-btn" onClick={handleBuy} disabled={localStock === 0}>
            {!isConnected ? '🔗 Connect to Buy' : localStock === 0 ? 'Sold Out' : 'Buy with CC Token'}
          </button>
          <div className="ws-card-reward-note">🎁 Earn {Math.ceil(product.ccPrice * 0.05)} CC cashback on purchase</div>
        </div>
      </div>
      {buying && <TxModal product={product} onComplete={handleComplete} onClose={handleComplete} />}
      {showWallet && <WalletModal onClose={() => setShowWallet(false)} />}
    </>
  );
};

// ── Main Section ───────────────────────────────────────────────────────────
const Web3ShopSection = () => {
  const { isConnected, ccBalance, totalRewards } = useSelector((s) => s.web3);
  return (
    <div className="ws-section">
      <div className="ws-banner">
        <div className="ws-banner-left">
          <span className="ws-banner-hex">⬡</span>
          <div>
            <div className="ws-banner-title">CC Token Marketplace</div>
            <div className="ws-banner-sub">Pay with crypto · Earn 5% cashback · No middlemen</div>
          </div>
        </div>
        <div className="ws-banner-right">
          {isConnected ? (
            <div className="ws-banner-stats">
              <div className="ws-banner-stat"><span className="ws-stat-val">{ccBalance.toFixed(0)}</span><span className="ws-stat-label">CC Balance</span></div>
              <div className="ws-banner-stat accent"><span className="ws-stat-val">{totalRewards.toFixed(0)}</span><span className="ws-stat-label">Rewards Earned</span></div>
            </div>
          ) : (
            <div className="ws-banner-cta">Connect your wallet to pay with CC Token and earn 5% cashback on every purchase</div>
          )}
        </div>
      </div>
      <div className="ws-grid">
        {WEB3_PRODUCTS.map((p) => <Web3ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  );
};

export default Web3ShopSection;
