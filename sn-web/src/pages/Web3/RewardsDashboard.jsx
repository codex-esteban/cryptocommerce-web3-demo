import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { apiGET } from '../../utilities/apiHelpers';

const shortAddr = (a) => (a ? `${a.slice(0, 6)}...${a.slice(-4)}` : '');

const HOW_TO_EARN = [
  { icon: '🛒', label: '5% cashback on every purchase' },
  { icon: '🗳', label: '1 CC per governance vote cast' },
  { icon: '👥', label: '50 CC per successful referral' },
  { icon: '📈', label: '8% APY staking rewards' },
];

const RewardsDashboard = () => {
  const { isConnected, walletAddress, walletProvider, walletAvatar, ccBalance, totalRewards, purchaseCount, purchases } =
    useSelector((s) => s.web3);

  const [remoteData, setRemoteData] = useState(null);

  useEffect(() => {
    if (walletAddress) {
      apiGET(`/v1/web3/rewards/${walletAddress}`)
        .then((res) => {
          if (res?.status === 200) setRemoteData(res.data.data);
        })
        .catch(() => {});
    }
  }, [walletAddress]);

  if (!isConnected) {
    return (
      <div className="w3-not-connected">
        <span className="w3-nc-icon">💎</span>
        <h3>Connect your wallet to view rewards</h3>
        <p>Your CC token rewards and purchase history will appear here once connected.</p>
      </div>
    );
  }

  const displayRewards = totalRewards + (remoteData?.totalRewards || 0);
  const displayPurchases = purchaseCount + (remoteData?.purchaseCount || 0);

  return (
    <div className="w3-rewards">
      {/* Profile banner */}
      <div className="w3-profile-banner">
        <div className="w3-profile-avatar">{walletAvatar}</div>
        <div className="w3-profile-info">
          <div className="w3-profile-address">{shortAddr(walletAddress)}</div>
          <div className="w3-profile-meta">
            CONNECTED VIA {walletProvider?.toUpperCase()} · ETHEREUM MAINNET
          </div>
        </div>
      </div>

      {/* Metric cards */}
      <div className="w3-metrics">
        <div className="w3-metric-card">
          <div className="w3-metric-value">{ccBalance.toFixed(2)}</div>
          <div className="w3-metric-label">CC Balance</div>
        </div>
        <div className="w3-metric-card accent">
          <div className="w3-metric-value">{displayRewards.toFixed(2)}</div>
          <div className="w3-metric-label">Rewards Earned</div>
        </div>
        <div className="w3-metric-card">
          <div className="w3-metric-value">{displayPurchases}</div>
          <div className="w3-metric-label">Purchases</div>
        </div>
      </div>

      <div className="w3-rewards-body">
        {/* Earn more */}
        <div className="w3-earn-card">
          <h4>How to earn more CC</h4>
          {HOW_TO_EARN.map((item, i) => (
            <div key={i} className="w3-earn-row">
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Purchase history */}
        <div className="w3-history-card">
          <h4>Purchase History</h4>
          {purchases.length === 0 ? (
            <div className="w3-history-empty">No purchases yet this session.</div>
          ) : (
            <div className="w3-history-list">
              {purchases.map((p, i) => (
                <div key={i} className="w3-history-row">
                  <span className="w3-history-emoji">{p.product?.emoji || '📦'}</span>
                  <div className="w3-history-info">
                    <div className="w3-history-title">{p.product?.title}</div>
                    <div className="w3-history-meta">
                      <span className="w3-history-time">{p.time}</span>
                      <span className="w3-history-hash">
                        {p.txHash ? `${p.txHash.slice(0, 12)}...` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="w3-history-amounts">
                    <div className="w3-history-paid">-{p.ccAmount} CC</div>
                    <div className="w3-history-reward">+{p.rewardAmount} CC</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RewardsDashboard;
