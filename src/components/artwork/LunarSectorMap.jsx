import { useState } from 'react';
import { Compass, MapPin, Navigation, Radio } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafeData';

const MARKERS = [
  {
    id: 'dome',
    x: 520,
    y: 248,
    color: '#D93829',
    code: 'SITE 01',
    title: "THE 90'S CAFE GLASS DOME",
    detail: 'Pressurized pure-veg espresso bar, vinyl checkerboard wall & Zero-G lounge booths.',
  },
  {
    id: 'rover-bay',
    x: 330,
    y: 315,
    color: '#E59A3C',
    code: 'BAY 09',
    title: 'ROVER PARKING BAY 09',
    detail: 'Complimentary pressurized rover & moon-buggy dock 15m from Airlock Entrance.',
  },
  {
    id: 'airlock',
    x: 685,
    y: 285,
    color: '#1E5641',
    code: 'GATE A',
    title: 'APOLLO 11 BLVD AIRLOCK',
    detail: 'Wheelchair & spacesuit-accessible entry along main Apollo 11 Boulevard.',
  },
  {
    id: 'patio',
    x: 560,
    y: 132,
    color: '#2563EB',
    code: 'DECK 02',
    title: 'EARTHRISE TERRACE DOME',
    detail: 'Fairy-lit glass courtyard facing permanent Earthrise over Mare Tranquillitatis.',
  },
];

export const LunarSectorMap = ({ compact = false }) => {
  const [selectedId, setSelectedId] = useState('dome');
  const activeMarker = MARKERS.find((m) => m.id === selectedId) ?? MARKERS[0];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: compact ? '380px' : '100%',
        minHeight: '360px',
        background: 'radial-gradient(circle at 55% 45%, #1F1E1C 0%, #0D0D0D 85%)',
        color: '#F2EFE9',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 960 480"
        style={{
          width: '100%',
          height: '100%',
          flex: 1,
          display: 'block',
        }}
        role="img"
        aria-label="Interactive Radar Map of Crater Sector 09, Apollo 11 Boulevard, Sea of Tranquility, Moon"
      >
        {/* Starfield & Grid */}
        <defs>
          <pattern id="lunarGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="rgba(242, 239, 233, 0.08)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="960" height="480" fill="url(#lunarGrid)" />

        {/* Radar Range Rings centered at Glass Dome */}
        {[90, 170, 250, 340].map((r) => (
          <circle
            key={r}
            cx="520"
            cy="248"
            r={r}
            fill="none"
            stroke="rgba(229, 154, 60, 0.22)"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
        ))}

        {/* Craters in Sea of Tranquility */}
        <g stroke="rgba(242, 239, 233, 0.26)" fill="rgba(255, 255, 255, 0.03)">
          <circle cx="170" cy="140" r="64" strokeWidth="2" />
          <circle cx="170" cy="140" r="46" strokeWidth="1" strokeDasharray="3 4" />
          <circle cx="805" cy="120" r="52" strokeWidth="2" />
          <circle cx="770" cy="390" r="42" strokeWidth="1.8" />
          <circle cx="240" cy="395" r="34" strokeWidth="1.5" />
          <ellipse cx="520" cy="248" rx="135" ry="96" stroke="#E59A3C" strokeWidth="1.5" strokeDasharray="4 4" />
        </g>

        {/* Apollo 11 Boulevard Transit Line */}
        <path
          d="M 40 365 Q 290 340 520 265 T 920 235"
          fill="none"
          stroke="#E59A3C"
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.28"
        />
        <path
          d="M 40 365 Q 290 340 520 265 T 920 235"
          fill="none"
          stroke="#F2EFE9"
          strokeWidth="2"
          strokeDasharray="10 8"
        />

        {/* Labels */}
        <g fill="#9E978B" fontFamily="Space Mono, monospace" fontSize="11">
          <text x="115" y="64">MARE TRANQUILLITATIS • NORTH QUADRANT</text>
          <text x="112" y="144" fill="#CFC8BC">TRANQUILITY CRATER</text>
          <text x="748" y="60">EARTHRISE AZIMUTH ↗</text>
          <text x="275" y="365" fill="#E59A3C" fontWeight="700">APOLLO 11 BOULEVARD →</text>
        </g>

        {/* Cafe Glass Dome Outline */}
        <polygon
          points="520,210 554,230 554,268 520,288 486,268 486,230"
          fill="rgba(217, 56, 41, 0.25)"
          stroke="#D93829"
          strokeWidth="2.5"
        />

        {/* Clickable Sector Markers */}
        {MARKERS.map((m) => {
          const isSelected = m.id === activeMarker.id;
          return (
            <g
              key={m.id}
              transform={`translate(${m.x}, ${m.y})`}
              onClick={() => setSelectedId(m.id)}
              style={{ cursor: 'pointer' }}
            >
              {isSelected && (
                <circle r="24" fill="none" stroke={m.color} strokeWidth="2" strokeDasharray="4 3" />
              )}
              <circle r="11" fill={m.color} stroke="#F2EFE9" strokeWidth="2.5" />
              <rect
                x="-46"
                y="-34"
                width="92"
                height="18"
                fill="#111111"
                stroke={isSelected ? '#E59A3C' : '#F2EFE9'}
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="-21"
                textAnchor="middle"
                fill="#F2EFE9"
                fontFamily="Space Mono, monospace"
                fontSize="9"
                fontWeight="700"
              >
                {m.code}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Interactive Sector Telemetry Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.85rem 1.15rem',
          background: '#111111',
          borderTop: '2.5px solid #2A2825',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.74rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#E59A3C', fontWeight: 700 }}>
            <MapPin size={14} color={activeMarker.color} />
            <span>
              {activeMarker.code} — {activeMarker.title}
            </span>
          </div>
          <span style={{ color: '#CFC8BC', fontSize: '0.7rem' }}>{activeMarker.detail}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {MARKERS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.66rem',
                fontWeight: 700,
                padding: '0.35rem 0.6rem',
                minHeight: '34px',
                border: '1.5px solid #F2EFE9',
                background: m.id === activeMarker.id ? m.color : '#1C1B19',
                color: '#F2EFE9',
                cursor: 'pointer',
              }}
            >
              {m.code}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', color: '#9E978B', fontSize: '0.68rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Compass size={13} color="#E59A3C" /> {CAFE_INFO.coordinates}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#2FB37C' }}>
            <Radio size={13} /> {CAFE_INFO.commsChannel}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Navigation size={13} /> ROVER ACCESSIBLE
          </span>
        </div>
      </div>
    </div>
  );
};
