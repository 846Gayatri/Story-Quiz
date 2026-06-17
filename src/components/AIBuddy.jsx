import React, { useEffect, useState } from 'react';

export default function AIBuddy({ state }) {
  const [blink, setBlink] = useState(false);

  // Trigger blinking animation randomly every few seconds for the idle state
  useEffect(() => {
    if (state !== 'idle' && state !== 'preparing') return;
    
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, 4000);

    return () => clearInterval(interval);
  }, [state]);

  // Determine eye expression based on state
  const renderEyes = () => {
    if (blink && (state === 'idle' || state === 'preparing')) {
      // Blink state (flat lines)
      return (
        <>
          <line x1="120" y1="100" x2="140" y2="100" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
          <line x1="180" y1="100" x2="200" y2="100" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        </>
      );
    }

    switch (state) {
      case 'preparing':
      case 'speaking':
        // Happy arch eyes
        return (
          <>
            <path d="M 115 105 Q 130 85 145 105" fill="none" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
            <path d="M 175 105 Q 190 85 205 105" fill="none" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
          </>
        );
      case 'wrong':
        // Dizzy/cross eyes
        return (
          <>
            {/* Left Cross */}
            <line x1="120" y1="90" x2="140" y2="110" stroke="#b91c1c" strokeWidth="6" strokeLinecap="round" />
            <line x1="140" y1="90" x2="120" y2="110" stroke="#b91c1c" strokeWidth="6" strokeLinecap="round" />
            {/* Right Cross */}
            <line x1="180" y1="90" x2="200" y2="110" stroke="#b91c1c" strokeWidth="6" strokeLinecap="round" />
            <line x1="200" y1="90" x2="180" y2="110" stroke="#b91c1c" strokeWidth="6" strokeLinecap="round" />
          </>
        );
      case 'success':
        // Star eyes (represented by beautiful stars or large happy arches)
        return (
          <>
            {/* Star 1 */}
            <polygon points="130,80 133,90 143,90 135,96 138,106 130,100 122,106 125,96 117,90 127,90" fill="#ffd43b" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
            {/* Star 2 */}
            <polygon points="190,80 193,90 203,90 195,96 198,106 190,100 182,106 185,96 177,90 187,90" fill="#ffd43b" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
          </>
        );
      case 'idle':
      default:
        // Normal large round blue glowing eyes
        return (
          <>
            <circle cx="130" cy="100" r="14" fill="#4dadf7" stroke="#1e293b" strokeWidth="5" />
            <circle cx="132" cy="96" r="4" fill="white" /> {/* highlight */}
            <circle cx="190" cy="100" r="14" fill="#4dadf7" stroke="#1e293b" strokeWidth="5" />
            <circle cx="192" cy="96" r="4" fill="white" /> {/* highlight */}
          </>
        );
    }
  };

  // Determine mouth expression
  const renderMouth = () => {
    switch (state) {
      case 'preparing':
        // Flat O mouth (waiting)
        return <circle cx="160" cy="130" r="7" fill="#cbd5e1" stroke="#1e293b" strokeWidth="4" />;
      case 'speaking':
        // Animated speaking mouth
        return (
          <rect
            x="154"
            y="120"
            width="12"
            height="18"
            rx="6"
            fill="#845ef7"
            stroke="#1e293b"
            strokeWidth="4"
            className="buddy-mouth speak"
          />
        );
      case 'wrong':
        // Sad wavy line
        return <path d="M 145 135 Q 160 125 175 135" fill="none" stroke="#b91c1c" strokeWidth="5" strokeLinecap="round" />;
      case 'success':
        // Big open happy smile
        return <path d="M 142 124 Q 160 148 178 124 Z" fill="#ff6b6b" stroke="#1e293b" strokeWidth="5" strokeLinejoin="round" />;
      case 'idle':
      default:
        // Gentle smile curve
        return <path d="M 145 124 Q 160 138 175 124" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />;
    }
  };

  // Render SVG Robot
  return (
    <div className={`buddy-container ${state === 'success' ? 'animate-float' : ''}`}>
      <svg
        width="240"
        height="220"
        viewBox="0 0 320 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`buddy-svg state-${state}`}
      >
        {/* Shadow under robot */}
        <ellipse cx="160" cy="265" rx="70" ry="12" fill="rgba(30, 41, 59, 0.15)" />

        {/* --- CONNECTORS / NECK --- */}
        <rect x="145" y="150" width="30" height="20" rx="4" fill="#64748b" stroke="#1e293b" strokeWidth="4" />

        {/* --- EARS --- */}
        {/* Left Ear Gear */}
        <rect x="58" y="90" width="16" height="30" rx="4" fill="#ffd43b" stroke="#1e293b" strokeWidth="4" />
        {/* Right Ear Gear */}
        <rect x="246" y="90" width="16" height="30" rx="4" fill="#ffd43b" stroke="#1e293b" strokeWidth="4" />

        {/* --- ANTENNA --- */}
        {/* Antenna Pole */}
        <line x1="160" y1="65" x2="160" y2="30" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        {/* Antenna Bulb */}
        <circle
          cx="160"
          cy="20"
          r="14"
          fill={state === 'speaking' ? '#e03131' : state === 'success' ? '#4ecdbe' : '#ffd43b'}
          stroke="#1e293b"
          strokeWidth="4"
          className={`buddy-antenna-light ${state === 'speaking' || state === 'preparing' ? 'active' : ''}`}
          style={{
            animation: (state === 'speaking' || state === 'preparing') ? 'glow 0.8s ease-in-out infinite alternate' : 'none'
          }}
        />

        {/* --- HEAD --- */}
        <rect x="70" y="60" width="180" height="100" rx="30" fill="#f8fafc" stroke="#1e293b" strokeWidth="5" />
        {/* Head Inner Face Screen */}
        <rect x="85" y="72" width="150" height="76" rx="20" fill="#e2e8f0" stroke="#1e293b" strokeWidth="4" />
        
        {/* Face Expressions */}
        {renderEyes()}
        {renderMouth()}

        {/* Cheek Blush */}
        <circle cx="104" cy="122" r="8" fill="rgba(255, 107, 107, 0.4)" />
        <circle cx="216" cy="122" r="8" fill="rgba(255, 107, 107, 0.4)" />

        {/* --- ARMS --- */}
        {/* Left Arm */}
        <g className="buddy-arm-left">
          <path d="M 68 185 Q 30 195 40 220" fill="none" stroke="#1e293b" strokeWidth="12" strokeLinecap="round" />
          <circle cx="38" cy="225" r="10" fill="#ffd43b" stroke="#1e293b" strokeWidth="4" />
        </g>
        {/* Right Arm */}
        <g className="buddy-arm-right">
          <path d="M 252 185 Q 290 195 280 220" fill="none" stroke="#1e293b" strokeWidth="12" strokeLinecap="round" />
          <circle cx="282" cy="225" r="10" fill="#ffd43b" stroke="#1e293b" strokeWidth="4" />
        </g>

        {/* --- BODY --- */}
        {/* Main Torso */}
        <rect x="90" y="165" width="140" height="90" rx="28" fill="#4dadf7" stroke="#1e293b" strokeWidth="5" />
        
        {/* Chest Plate Panel */}
        <rect x="110" y="180" width="100" height="60" rx="14" fill="#f1f5f9" stroke="#1e293b" strokeWidth="4" />

        {/* --- THE GEAR SLOT IN THE CHEST (THE GAME GOAL!) --- */}
        {state === 'success' ? (
          // Gear is successfully placed and rotating!
          <g style={{ transformOrigin: '160px 210px', animation: 'gear-rotate 4s linear infinite' }}>
            {/* Gear Body */}
            <circle cx="160" cy="210" r="18" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            {/* Gear Teeth */}
            <rect x="156" y="187" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            <rect x="156" y="223" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            <rect x="137" y="206" width="10" height="8" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            <rect x="173" y="206" width="10" height="8" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            {/* Diagonal Teeth */}
            <g style={{ transform: 'rotate(45deg)', transformOrigin: '160px 210px' }}>
              <rect x="156" y="187" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
              <rect x="156" y="223" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            </g>
            <g style={{ transform: 'rotate(-45deg)', transformOrigin: '160px 210px' }}>
              <rect x="156" y="187" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
              <rect x="156" y="223" width="8" height="10" rx="2" fill="#4dadf7" stroke="#1e293b" strokeWidth="3" />
            </g>
            {/* Inner Center Hole */}
            <circle cx="160" cy="210" r="6" fill="#f1f5f9" stroke="#1e293b" strokeWidth="2" />
          </g>
        ) : (
          // Empty dotted slot indicating gear is missing
          <g>
            <circle
              cx="160"
              cy="210"
              r="18"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="3"
              strokeDasharray="5,5"
            />
            {/* Little text hint inside plate */}
            <circle cx="160" cy="210" r="4" fill="#94a3b8" />
          </g>
        )}
      </svg>
    </div>
  );
}
