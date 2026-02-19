import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import WalletConnect from './WalletConnect';
import Web3Marketplace from './Web3Marketplace';
import EventTracker from './EventTracker';
import RewardsDashboard from './RewardsDashboard';
import GovernanceVoting from './GovernanceVoting';
import './Web3Page.css';

const TABS = [
  { id: 'market', label: '🛒 Marketplace' },
  { id: 'events', label: '📡 Events' },
  { id: 'rewards', label: '💎 Rewards' },
  { id: 'governance', label: '🗳 Governance' },
];

const Web3Page = () => {
  const [activeTab, setActiveTab] = useState('market');
  const { isConnected } = useSelector((state) => state.web3);

  return (
    <div className="w3-page">
      <div className="w3-header">
        <div className="w3-header-inner">
          <div className="w3-brand">
            <span className="w3-logo">⬡</span>
            <span className="w3-brand-name">CryptoCommerce</span>
            <span className="w3-badge">DEMO</span>
          </div>
          <div className="w3-ticker">
            <span className="w3-ticker-item">CC/USD&nbsp;<strong>$0.847</strong></span>
            <span className="w3-ticker-sep">|</span>
            <span className="w3-ticker-item">24H Vol&nbsp;<strong>284K</strong></span>
            <span className="w3-ticker-sep">|</span>
            <span className="w3-ticker-item">MCap&nbsp;<strong>$24.1M</strong></span>
          </div>
          <WalletConnect compact />
        </div>
        <div className="w3-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`w3-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="w3-content">
        {activeTab === 'market' && (
          <>
            {!isConnected && <div className="w3-connect-banner"><WalletConnect full /></div>}
            <Web3Marketplace />
          </>
        )}
        {activeTab === 'events' && <EventTracker />}
        {activeTab === 'rewards' && <RewardsDashboard />}
        {activeTab === 'governance' && <GovernanceVoting />}
      </div>
    </div>
  );
};

export default Web3Page;
