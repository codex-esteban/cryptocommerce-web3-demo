import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { apiGET, apiPOST } from '../../utilities/apiHelpers';
import {
  deductBalance,
  addRewards,
  addPurchase,
  addEvent,
} from '../../redux/web3/web3Slice';

const CC_USD_RATE = 0.847;
const CATEGORIES = ['All', 'Digital Art', 'Music', 'Dev Tools', 'Education'];
const nowHHMMSS = () => new Date().toTimeString().slice(0, 8);
const genTxHash = () => '0x' + [...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
const genBlock = () => String(19800000 + Math.floor(Math.random() * 100000));

// ── Transaction Steps Modal ───────────────────────────────────────────────────
const TxModal = ({ product, onComplete, onClose }) => {
  const [step, setStep] = useState(0);
  const [txHash, setTxHash] = useState('');
  const [blockNum, setBlockNum] = useState('');
  const [rewardAmt, setRewardAmt] = useState(0);

  const STEPS = [
    { label: 'Approving CC Token spend...', icon: '🔐' },
    { label: 'Broadcasting transaction...', icon: '📡' },
    { label: 'Awaiting block confirmation...', icon: '⛓' },
    { label: 'Minting reward tokens...', icon: '🎁' },
  ];
  const DELAYS = [900, 1400, 1200, 1000];

  useEffect(() => {
    let current = 0;
    const run = async () => {
      for (let i = 0; i < STEPS.length; i++) {
        await new Promise((r) => setTimeout(r, DELAYS[i]));
        if (i === 1) {
          const hash = genTxHash();
          const block = genBlock();
          const reward = Math.ceil(product.ccPrice * 0.05);
          setTxHash(hash);
          setBlockNum(block);
          setRewardAmt(reward);
        }
        current = i + 1;
        setStep(current);
      }
      // Hit backend
      try {
        await apiPOST('/v1/web3/purchase', {
          productId: product._id,
          buyerWallet: 'simulated',
        });
      } catch (_) {}
      setTimeout(() => onComplete({ txHash, rewardAmt }), 800);
    };
    run();
  }, []);

  return (
    <div className="w3-modal-overlay">
      <div className="w3-modal w3-tx-modal">
        <div className="w3-modal-header">
          <h4>Processing Payment</h4>
        </div>
        <div className="w3-modal-body">
          <div className="w3-tx-product">
            <span className="w3-tx-emoji">{product.emoji}</span>
            <div>
              <div className="w3-tx-title">{product.title}</div>
              <div className="w3-tx-price">{product.ccPrice} CC · ${(product.ccPrice * CC_USD_RATE).toFixed(2)}</div>
            </div>
          </div>

          <div className="w3-tx-steps">
            {STEPS.map((s, i) => (
              <div key={i} className={`w3-tx-step ${step > i ? 'done' : step === i ? 'active' : ''}`}>
                <span className="w3-step-icon">
                  {step > i ? '✅' : step === i ? <span className="w3-spinner" /> : '○'}
                </span>
                <span>{s.icon} {s.label}</span>
              </div>
            ))}
          </div>

          {step >= 2 && txHash && (
            <div className="w3-tx-hash">
              <span>TX: </span>
              <code>{txHash.slice(0, 20)}...{txHash.slice(-6)}</code>
              <span> · Block #{blockNum}</span>
            </div>
          )}

          {step >= 4 && rewardAmt > 0 && (
            <div className="w3-tx-reward">
              🎉 Reward minted: <strong>+{rewardAmt} CC</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── List Product Modal ────────────────────────────────────────────────────────
const ListModal = ({ onClose, onListed }) => {
  const { walletAddress } = useSelector((s) => s.web3);
  const [form, setForm] = useState({
    title: '', description: '', emoji: '📦',
    category: 'Digital Art', ccPrice: '', stock: '10',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!form.title || !form.ccPrice) return;
    setLoading(true);
    try {
      const res = await apiPOST('/v1/web3/products', {
        ...form,
        ccPrice: Number(form.ccPrice),
        stock: Number(form.stock),
        sellerWallet: walletAddress || '0xdemo',
      });
      if (res?.status === 201) {
        setSuccess(true);
        onListed(res.data.data);
        setTimeout(onClose, 1500);
      }
    } catch (_) {}
    setLoading(false);
  };

  return (
    <div className="w3-modal-overlay" onClick={onClose}>
      <div className="w3-modal" onClick={(e) => e.stopPropagation()}>
        <div className="w3-modal-header">
          <h4>List a Product</h4>
          <button className="w3-modal-close" onClick={onClose}>✕</button>
        </div>
        {success ? (
          <div className="w3-modal-body w3-success">
            <span className="w3-success-icon">✅</span>
            <p>Product Listed!</p>
          </div>
        ) : (
          <div className="w3-modal-body">
            <div className="w3-form-group">
              <label>Title</label>
              <input className="w3-input" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="w3-form-group">
              <label>Description</label>
              <textarea className="w3-input" rows={3} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="w3-form-row">
              <div className="w3-form-group">
                <label>Emoji</label>
                <input className="w3-input" maxLength={2} value={form.emoji}
                  onChange={(e) => setForm({ ...form, emoji: e.target.value })} />
              </div>
              <div className="w3-form-group">
                <label>CC Price</label>
                <input className="w3-input" type="number" value={form.ccPrice}
                  onChange={(e) => setForm({ ...form, ccPrice: e.target.value })} />
              </div>
              <div className="w3-form-group">
                <label>Stock</label>
                <input className="w3-input" type="number" value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </div>
            </div>
            <div className="w3-form-group">
              <label>Category</label>
              <select className="w3-input" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Digital Art', 'Music', 'Dev Tools', 'Education'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <button className="w3-btn-primary w3-full" disabled={loading} onClick={handleSubmit}>
              {loading ? <span className="w3-spinner" /> : 'List Product'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Product Card ──────────────────────────────────────────────────────────────
const ProductCard = ({ product, onBuy, canBuy }) => {
  const shortAddr = (a) => a ? `${a.slice(0, 6)}...${a.slice(-4)}` : '';

  return (
    <div className="w3-card">
      <div className="w3-card-top">
        <span className="w3-card-emoji">{product.emoji}</span>
        <span className={`w3-cat-badge w3-cat-${product.category?.replace(/\s/g, '').toLowerCase()}`}>
          {product.category}
        </span>
      </div>
      <h4 className="w3-card-title">{product.title}</h4>
      <p className="w3-card-desc">{product.description}</p>
      <div className="w3-card-footer">
        <div className="w3-card-price">
          <span className="w3-cc-price">{product.ccPrice} CC</span>
          <span className="w3-usd-price">${(product.ccPrice * CC_USD_RATE).toFixed(2)}</span>
        </div>
        <div className="w3-card-meta">
          <span className="w3-seller">by {shortAddr(product.sellerWallet)}</span>
          <span className={`w3-stock ${product.stock <= 3 ? 'low' : ''}`}>
            {product.stock > 0 ? `${product.stock} left` : 'Sold out'}
          </span>
        </div>
        <button
          className="w3-btn-buy"
          disabled={!canBuy || product.stock <= 0}
          onClick={() => onBuy(product)}
        >
          {!canBuy ? 'Connect Wallet' : product.stock <= 0 ? 'Sold Out' : 'Buy with CC'}
        </button>
      </div>
    </div>
  );
};

// ── Main Marketplace ──────────────────────────────────────────────────────────
const Web3Marketplace = () => {
  const dispatch = useDispatch();
  const { isConnected, walletAddress, ccBalance } = useSelector((s) => s.web3);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  const [showListModal, setShowListModal] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const url = category === 'All'
      ? '/v1/web3/products'
      : `/v1/web3/products?category=${encodeURIComponent(category)}`;
    try {
      const res = await apiGET(url);
      if (res?.status === 200) {
        setProducts(res.data.data.products);
      }
    } catch (_) {}
    setLoading(false);
  }, [category]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleBuy = (product) => {
    if (!isConnected) {
      toast.warn('Please connect your wallet first');
      return;
    }
    if (ccBalance < product.ccPrice) {
      toast.error(`Insufficient CC balance. You have ${ccBalance.toFixed(2)} CC.`);
      return;
    }
    setBuying(product);
  };

  const handlePurchaseComplete = ({ txHash, rewardAmt }) => {
    const rewardAmount = Math.ceil(buying.ccPrice * 0.05);
    dispatch(deductBalance(buying.ccPrice));
    dispatch(addRewards(rewardAmount));
    dispatch(addPurchase({
      product: buying,
      txHash: txHash || genTxHash(),
      ccAmount: buying.ccPrice,
      rewardAmount,
      time: nowHHMMSS(),
    }));
    dispatch(addEvent({
      eventType: 'PURCHASE_COMPLETED',
      time: nowHHMMSS(),
      blockNumber: genBlock(),
      data: { product: buying.title, buyer: walletAddress?.slice(0, 10), amount: buying.ccPrice },
    }));
    dispatch(addEvent({
      eventType: 'REWARD_MINTED',
      time: nowHHMMSS(),
      blockNumber: genBlock(),
      data: { wallet: walletAddress?.slice(0, 10), reward: rewardAmount },
    }));
    // Reduce stock locally
    setProducts((prev) =>
      prev.map((p) => p._id === buying._id ? { ...p, stock: p.stock - 1 } : p)
    );
    toast.success(`🎁 Purchase complete! +${rewardAmount} CC reward`);
    setBuying(null);
  };

  const handleListed = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    dispatch(addEvent({
      eventType: 'PRODUCT_LISTED',
      time: nowHHMMSS(),
      blockNumber: genBlock(),
      data: { title: newProduct.title, seller: walletAddress?.slice(0, 10) },
    }));
    toast.success(`🛍 "${newProduct.title}" listed!`);
  };

  return (
    <div className="w3-marketplace">
      {/* Controls */}
      <div className="w3-market-controls">
        <div className="w3-filter-tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`w3-filter-tab${category === c ? ' active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        {isConnected && (
          <button className="w3-btn-list" onClick={() => setShowListModal(true)}>
            + List Product
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="w3-loading">
          <span className="w3-spinner-lg" />
          <p>Loading marketplace...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="w3-empty">No products found. Be the first to list one!</div>
      ) : (
        <div className="w3-grid">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              canBuy={isConnected}
              onBuy={handleBuy}
            />
          ))}
        </div>
      )}

      {buying && (
        <TxModal
          product={buying}
          onComplete={handlePurchaseComplete}
          onClose={() => setBuying(null)}
        />
      )}
      {showListModal && (
        <ListModal
          onClose={() => setShowListModal(false)}
          onListed={handleListed}
        />
      )}
    </div>
  );
};

export default Web3Marketplace;
