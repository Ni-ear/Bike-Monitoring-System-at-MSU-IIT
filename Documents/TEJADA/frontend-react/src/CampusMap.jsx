import React, { useState } from 'react';
import { Map as MapIcon, Layers } from 'lucide-react';

const CampusMap = ({ selectedSlot, students }) => {
  const [viewMode, setViewMode] = useState('svg'); // 'svg' or 'google'
  
  const activeSection = selectedSlot ? selectedSlot.charAt(0).toUpperCase() : null;
  const selectedStudent = students?.find(s => s.parkingSlot?.toUpperCase() === selectedSlot?.toUpperCase());
  const isLost = selectedStudent?.status === 'LOST';

  // Vector boundaries for our SVG Layout Map
  const sections = {
    A: { x: 65,  y: 150, label: 'CHS' },
    B: { x: 145, y: 75,  label: 'CCS' },
    C: { x: 230, y: 150, label: 'CED' },
    D: { x: 145, y: 225, label: 'CASS' },
    E: { x: 315, y: 75,  label: 'COE' },
    F: { x: 395, y: 150, label: 'CSM' },
    G: { x: 315, y: 225, label: 'CEBA' }
  };

  // NEW COORDINATE MAPPING: Approximate relative CSS positioning percentages over the real MSU-IIT layout frame
  const googleOverlayPositions = {
    A: { top: '35%', left: '15%' }, // CHS
    B: { top: '22%', left: '42%' }, // CCS
    C: { top: '55%', left: '50%' }, // CED
    D: { top: '48%', left: '35%' }, // CASS
    E: { top: '20%', left: '60%' }, // COE
    F: { top: '42%', left: '72%' }, // CSM
    G: { top: '70%', left: '58%' }  // CEBA
  };

  const getDotPos = (key, slot) => {
    const base = sections[key];
    if (!base || !slot) return null;
    const num = parseInt(slot.slice(1));
    return { x: base.x - 28 + (num * 8), y: base.y };
  };

  const dotPos = activeSection ? getDotPos(activeSection, selectedSlot) : null;
  
  // Checks if we need to show a marker over the satellite layout interface
  const activeGoogleOverlay = activeSection ? googleOverlayPositions[activeSection] : null;

  // Embedded URL coordinates locking Google Maps exactly above the main campus grid of MSU-IIT
  const mapEmbedUrl = "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3948.33744929821!2d124.2438889!3d8.2422222!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33d2b47743c4d675%3A0xbcc07712931ca3ce!2sMindanao%20State%20University%20%E2%80%93%20Iligan%20Institute%20of%20Technology!5e0!3m2!1sen!2sph!4v1715800000000!5m2!1sen!2sph&maptype=satellite";

  return (
    <div style={styles.mapContainer}>
      <div style={styles.mapHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={styles.livePulseDot}></div>
          <span style={styles.headerText}>MSU-IIT GEOSPATIAL TELEMETRY</span>
        </div>
        
        <div style={styles.toggleButtonGroup}>
          <button style={viewMode === 'svg' ? styles.toggleBtnActive : styles.toggleBtn} onClick={() => setViewMode('svg')}><Layers size={14} /> Matrix Layout</button>
          <button style={viewMode === 'google' ? styles.toggleBtnActive : styles.toggleBtn} onClick={() => setViewMode('google')}><MapIcon size={14} /> Real-World Map</button>
        </div>
      </div>

      <div style={styles.viewPortWrapper}>
        {/* VIEW 1: Vector Grid Dashboard */}
        {viewMode === 'svg' && (
          <svg viewBox="0 0 450 300" style={styles.svgMap}>
            <rect width="450" height="300" rx="15" fill="#f8fafc" />
            <line x1="0" y1="150" x2="450" y2="150" stroke="#e2e8f0" strokeWidth="20" />
            <line x1="145" y1="0" x2="145" y2="300" stroke="#e2e8f0" strokeWidth="20" />
            <line x1="315" y1="0" x2="315" y2="300" stroke="#e2e8f0" strokeWidth="20" />

            {Object.entries(sections).map(([key, pos]) => (
              <g key={key}>
                <rect 
                  x={pos.x - 40} y={pos.y - 30} width="80" height="60" rx="12" 
                  fill={activeSection === key ? '#fee2e2' : '#ffffff'} 
                  stroke={activeSection === key ? '#7A1C1C' : '#cbd5e1'}
                  strokeWidth={activeSection === key ? '3' : '2'}
                  style={{ transition: 'all 0.2s' }}
                />
                <text x={pos.x} y={pos.y + 6} textAnchor="middle" fill={activeSection === key ? '#7A1C1C' : '#475569'} fontSize="15" fontWeight="800">
                  {pos.label}
                </text>
              </g>
            ))}

            {dotPos && (
              <g>
                <circle cx={dotPos.x} cy={dotPos.y} r="12" fill={isLost ? '#b91c1c' : '#15803d'} className="pulse" />
                <circle cx={dotPos.x} cy={dotPos.y} r="5" fill="#ffffff" />
              </g>
            )}
          </svg>
        )}

        {/* VIEW 2: Satellite Map Frame with Layer Overlay Tracking Marker */}
        {viewMode === 'google' && (
          <div style={{ width: '100%', height: '100%', position: 'relative', minHeight: '300px' }}>
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="320px"
              style={{ border: 0, borderRadius: '12px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="MSU-IIT Real Satellite Map Layout"
            ></iframe>

            {/* IMPLEMENTED: CSS overlay tracker pin drops on top of map container */}
            {activeGoogleOverlay && (
              <div 
                style={{ 
                  ...styles.googleMarkerContainer, 
                  top: activeGoogleOverlay.top, 
                  left: activeGoogleOverlay.left 
                }}
              >
                <div style={{ ...styles.googlePulseRing, borderColor: isLost ? '#b91c1c' : '#15803d' }} className="htmlPulse" />
                <div style={{ ...styles.googleMarkerCore, background: isLost ? '#b91c1c' : '#15803d' }} />
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(2.3); opacity: 0; } }
        @keyframes htmlPulseContainer { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
        .pulse { transform-origin: center; transform-box: fill-box; animation: pulse 1.2s ease-out infinite; }
        .htmlPulse { animation: htmlPulseContainer 1.4s ease-out infinite; }
      `}</style>
    </div>
  );
};

const styles = {
  mapContainer: { background: '#ffffff', padding: '20px', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', boxSizing: 'border-box' },
  mapHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  livePulseDot: { width: '8px', height: '8px', background: '#15803d', borderRadius: '50%', boxShadow: '0 0 8px #15803d' },
  headerText: { fontSize: '0.75rem', fontWeight: '800', color: '#64748b', letterSpacing: '0.06em' },
  toggleButtonGroup: { display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '10px', gap: '4px', border: '1px solid #e2e8f0' },
  toggleBtn: { display: 'flex', alignItems: 'center', gap: '6px', border: 'none', background: 'transparent', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '600', color: '#64748b', cursor: 'pointer', transition: 'all 0.2s' },
  toggleBtnActive: { display: 'flex', alignItems: 'center', gap: '6px', border: 'none', background: '#ffffff', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#7A1C1C', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  viewPortWrapper: { flex: 1, minHeight: '300px', position: 'relative' },
  svgMap: { width: '100%', height: '100%', borderRadius: '12px', border: '1px solid #e2e8f0' },

  // STYLE LAYOUT FOR MAP MARKER OVERLAYS
  googleMarkerContainer: { position: 'absolute', width: '20px', height: '20px', transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  googleMarkerCore: { width: '10px', height: '10px', borderRadius: '50%', border: '2px solid #ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)', position: 'absolute', zIndex: 2 },
  googlePulseRing: { width: '100%', height: '100%', borderRadius: '50%', border: '3px solid', position: 'absolute', zIndex: 1 }
};

export default CampusMap;