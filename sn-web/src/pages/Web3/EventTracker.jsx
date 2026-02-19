import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { apiGET } from '../../utilities/apiHelpers';

const EVENT_COLORS = {
  PURCHASE_COMPLETED: '#00f5d4',
  REWARD_MINTED: '#b57bee',
  VOTE_CAST: '#60a5fa',
  PRODUCT_LISTED: '#fb923c',
  WALLET_CONNECTED: '#4ade80',
};

const formatData = (data) => {
  if (!data) return '';
  return Object.entries(data)
    .map(([k, v]) => `${k}=${v}`)
    .join('  ');
};

const EventRow = ({ event }) => {
  const color = EVENT_COLORS[event.eventType] || '#fff';
  const data = event.data || event.metadata || {};
  const time = event.time || (event.createdAt ? new Date(event.createdAt).toTimeString().slice(0, 8) : '--:--:--');

  return (
    <div className="w3-event-row">
      <span className="w3-event-time">{time}</span>
      <span className="w3-event-type" style={{ color }}>{event.eventType}</span>
      {event.blockNumber && (
        <span className="w3-event-block">#{event.blockNumber}</span>
      )}
      <span className="w3-event-data">{formatData(data)}</span>
    </div>
  );
};

const EventTracker = () => {
  const localEvents = useSelector((s) => s.web3.events);
  const [remoteEvents, setRemoteEvents] = useState([]);
  const [tab, setTab] = useState('live');
  const bottomRef = useRef(null);

  // Fetch from backend on mount
  useEffect(() => {
    apiGET('/v1/web3/events?limit=50')
      .then((res) => {
        if (res?.status === 200) setRemoteEvents(res.data.data || []);
      })
      .catch(() => {});
  }, []);

  // Auto-scroll to bottom when new local events arrive
  useEffect(() => {
    if (tab === 'live') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [localEvents, tab]);

  const events = tab === 'live' ? localEvents : remoteEvents;

  return (
    <div className="w3-events">
      <div className="w3-events-header">
        <div className="w3-events-title">
          <span className="w3-live-dot" />
          <span>Blockchain Event Stream</span>
        </div>
        <div className="w3-events-tabs">
          <button
            className={`w3-events-tab${tab === 'live' ? ' active' : ''}`}
            onClick={() => setTab('live')}
          >
            Live Session ({localEvents.length})
          </button>
          <button
            className={`w3-events-tab${tab === 'history' ? ' active' : ''}`}
            onClick={() => setTab('history')}
          >
            History ({remoteEvents.length})
          </button>
        </div>
      </div>

      <div className="w3-terminal">
        <div className="w3-terminal-bar">
          <span className="w3-dot red" /><span className="w3-dot yellow" /><span className="w3-dot green" />
          <span className="w3-terminal-title">event_stream.log</span>
        </div>
        <div className="w3-terminal-body">
          {events.length === 0 ? (
            <div className="w3-terminal-empty">
              <span>⬡ Listening for events...</span>
            </div>
          ) : (
            events.map((ev, i) => <EventRow key={i} event={ev} />)
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
};

export default EventTracker;
