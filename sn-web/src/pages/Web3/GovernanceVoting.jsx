import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { apiGET, apiPOST } from '../../utilities/apiHelpers';
import { addRewards, recordVote, addEvent } from '../../redux/web3/web3Slice';

const nowHHMMSS = () => new Date().toTimeString().slice(0, 8);
const genBlock = () => String(19800000 + Math.floor(Math.random() * 100000));

const ProposalCard = ({ proposal, userVote, onVote, isConnected, voting }) => {
  const total = proposal.yesVotes + proposal.noVotes;
  const yesPct = total > 0 ? ((proposal.yesVotes / total) * 100).toFixed(1) : 50;
  const noPct = total > 0 ? ((proposal.noVotes / total) * 100).toFixed(1) : 50;
  const quorumMet = total >= proposal.quorum;

  return (
    <div className="w3-proposal-card">
      <div className="w3-proposal-header">
        <h4 className="w3-proposal-title">{proposal.title}</h4>
        {userVote && (
          <span className={`w3-voted-badge w3-voted-${userVote}`}>
            {userVote === 'yes' ? '✅ Voted Yes' : '❌ Voted No'}
          </span>
        )}
      </div>

      {proposal.description && (
        <p className="w3-proposal-desc">{proposal.description}</p>
      )}

      {/* Vote bars */}
      <div className="w3-vote-bars">
        <div className="w3-vote-row">
          <span className="w3-vote-label yes">YES</span>
          <div className="w3-vote-bar-track">
            <div className="w3-vote-bar-fill yes" style={{ width: `${yesPct}%` }} />
          </div>
          <span className="w3-vote-pct">{yesPct}%</span>
          <span className="w3-vote-count">{proposal.yesVotes.toLocaleString()}</span>
        </div>
        <div className="w3-vote-row">
          <span className="w3-vote-label no">NO</span>
          <div className="w3-vote-bar-track">
            <div className="w3-vote-bar-fill no" style={{ width: `${noPct}%` }} />
          </div>
          <span className="w3-vote-pct">{noPct}%</span>
          <span className="w3-vote-count">{proposal.noVotes.toLocaleString()}</span>
        </div>
      </div>

      {/* Quorum */}
      <div className="w3-quorum">
        <span className={`w3-quorum-status ${quorumMet ? 'met' : ''}`}>
          {quorumMet ? '✅' : '⏳'} Quorum: {total.toLocaleString()} / {proposal.quorum.toLocaleString()} votes
        </span>
      </div>

      {/* Vote buttons */}
      {!userVote && isConnected && (
        <div className="w3-vote-actions">
          <button
            className="w3-btn-vote yes"
            disabled={!!voting}
            onClick={() => onVote(proposal, 'yes')}
          >
            {voting === `${proposal._id}-yes` ? <span className="w3-spinner" /> : '👍 Vote Yes'}
          </button>
          <button
            className="w3-btn-vote no"
            disabled={!!voting}
            onClick={() => onVote(proposal, 'no')}
          >
            {voting === `${proposal._id}-no` ? <span className="w3-spinner" /> : '👎 Vote No'}
          </button>
        </div>
      )}

      {!isConnected && (
        <p className="w3-vote-gate">Connect your wallet to vote</p>
      )}
    </div>
  );
};

const GovernanceVoting = () => {
  const dispatch = useDispatch();
  const { isConnected, walletAddress, votes } = useSelector((s) => s.web3);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(null); // `${proposalId}-${choice}`

  useEffect(() => {
    apiGET('/v1/web3/governance')
      .then((res) => {
        if (res?.status === 200) setProposals(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleVote = async (proposal, choice) => {
    if (!isConnected) {
      toast.warn('Please connect your wallet first');
      return;
    }

    const key = `${proposal._id}-${choice}`;
    setVoting(key);

    try {
      const res = await apiPOST('/v1/web3/governance/vote', {
        proposalId: proposal._id,
        voterWallet: walletAddress,
        choice,
      });

      if (res?.status === 200) {
        const { yesVotes, noVotes, txHash, blockNumber, rewardEarned } = res.data.data;

        // Update proposal counts locally
        setProposals((prev) =>
          prev.map((p) =>
            p._id === proposal._id ? { ...p, yesVotes, noVotes } : p
          )
        );

        // Record in Redux
        dispatch(recordVote({ proposalId: proposal._id, choice }));
        dispatch(addRewards(rewardEarned || 1));
        dispatch(addEvent({
          eventType: 'VOTE_CAST',
          time: nowHHMMSS(),
          blockNumber: blockNumber || genBlock(),
          data: {
            proposal: proposal.title.slice(0, 30),
            choice,
            wallet: walletAddress?.slice(0, 10),
          },
        }));

        toast.success(`🗳 Vote cast! +${rewardEarned || 1} CC earned`);
      } else if (res?.status === 400) {
        toast.error(res.data?.message || 'Already voted on this proposal');
        // Still record locally if the backend rejected as duplicate
        dispatch(recordVote({ proposalId: proposal._id, choice }));
      }
    } catch (_) {
      toast.error('Failed to cast vote. Please try again.');
    }

    setVoting(null);
  };

  if (loading) {
    return (
      <div className="w3-loading">
        <span className="w3-spinner-lg" />
        <p>Loading proposals...</p>
      </div>
    );
  }

  return (
    <div className="w3-governance">
      <div className="w3-governance-header">
        <h3>DAO Governance</h3>
        <p>CC Token holders vote on platform proposals. 1 CC Token = 1 vote.</p>
        {isConnected && (
          <div className="w3-gov-reward-note">
            🎁 Earn <strong>1 CC</strong> for every vote you cast
          </div>
        )}
      </div>

      {proposals.length === 0 ? (
        <div className="w3-empty">No active proposals at this time.</div>
      ) : (
        <div className="w3-proposals">
          {proposals.map((p) => (
            <ProposalCard
              key={p._id}
              proposal={p}
              userVote={votes?.[p._id]}
              onVote={handleVote}
              isConnected={isConnected}
              voting={voting}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default GovernanceVoting;
