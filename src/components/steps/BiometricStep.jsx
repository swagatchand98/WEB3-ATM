/**
 * @file BiometricStep.jsx
 * @description Step 1 — Biometric Verification Simulator.
 * Simulates fingerprint scanning with animations. In a real IoT setup, this would
 * interface with a capacitive fingerprint sensor (e.g., R307) connected to an ESP32.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Fingerprint SVG ─────────────────────────────────────────────────────────
const FingerprintIcon = ({ scanning, verified }) => (
  <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer glow ring */}
    {scanning && (
      <circle cx="50" cy="50" r="48" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" opacity="0.4">
        <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="8s" repeatCount="indefinite" />
      </circle>
    )}

    {/* Fingerprint lines — drawn to look like a real fingerprint */}
    {[
      "M50 20 C30 20, 15 32, 15 50 C15 68, 30 80, 50 80 C70 80, 85 68, 85 50 C85 32, 70 20, 50 20",
      "M50 27 C34 27, 22 37, 22 50 C22 63, 34 73, 50 73 C66 73, 78 63, 78 50 C78 37, 66 27, 50 27",
      "M50 34 C38 34, 29 41, 29 50 C29 59, 38 66, 50 66 C62 66, 71 59, 71 50 C71 41, 62 34, 50 34",
      "M50 41 C42 41, 36 45, 36 50 C36 55, 42 59, 50 59 C58 59, 64 55, 64 50 C64 45, 58 41, 50 41",
      "M50 48 C47 48, 44 49, 44 50.5 C44 52, 47 53, 50 53",
    ].map((d, i) => (
      <path
        key={i}
        d={d}
        stroke={verified ? '#10b981' : scanning ? '#6ee7b7' : '#4b5563'}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        style={{
          transition: 'stroke 0.5s ease',
          opacity: verified ? 1 : 0.8,
          filter: verified || scanning ? 'drop-shadow(0 0 3px rgba(16,185,129,0.6))' : 'none',
        }}
      />
    ))}

    {/* Center dot */}
    <circle cx="50" cy="50" r="3" fill={verified ? '#10b981' : scanning ? '#6ee7b7' : '#4b5563'} style={{ transition: 'fill 0.5s ease' }} />
  </svg>
);

// ─── Progress Ring SVG ───────────────────────────────────────────────────────
const ProgressRing = ({ scanning }) => (
  <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" width="180" height="180" viewBox="0 0 180 180">
    {/* Background ring */}
    <circle cx="90" cy="90" r="80" stroke="#1a1a1a" strokeWidth="4" fill="none" />
    {/* Animated progress ring */}
    {scanning && (
      <circle
        cx="90" cy="90" r="80"
        stroke="#10b981"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        className="scan-ring"
        style={{ transform: 'rotate(-90deg)', transformOrigin: '90px 90px' }}
      />
    )}
  </svg>
);

// ─── RFID Card Icon ──────────────────────────────────────────────────────────
const RFIDCard = ({ scanning }) => (
  <svg width="64" height="44" viewBox="0 0 64 44" fill="none">
    <rect x="1" y="1" width="62" height="42" rx="4" stroke={scanning ? '#10b981' : '#4b5563'} strokeWidth="2" fill="#1a1a1a" style={{ transition: 'stroke 0.3s' }} />
    <rect x="8" y="14" width="18" height="13" rx="2" fill={scanning ? '#10b981' : '#2a2a2a'} style={{ transition: 'fill 0.3s' }} />
    {/* Wifi signals */}
    {[12, 16, 20].map((r, i) => (
      <path key={i} d={`M38 22 C38 22, ${38 + r} ${22 - r * 0.6}, ${38 + r} 22`}
        stroke={scanning ? '#10b981' : '#4b5563'} strokeWidth="2" fill="none" strokeLinecap="round"
        style={{ transition: 'stroke 0.3s', opacity: 0.3 + i * 0.3 }} />
    ))}
  </svg>
);

// ─── Main Component ──────────────────────────────────────────────────────────
export default function BiometricStep({ onComplete }) {
  const [scanning, setScanning] = useState(false);   // Progress ring animation active
  const [verified, setVerified] = useState(false);   // Success state shown
  const [scanType, setScanType] = useState(null);    // 'fingerprint' or 'rfid'

  const startScan = (type) => {
    if (scanning || verified) return;
    setScanType(type);
    setScanning(true);

    // After 3 seconds, mark as verified and auto-advance after another 1.5s
    setTimeout(() => {
      setScanning(false);
      setVerified(true);
      setTimeout(() => onComplete(), 1500);
    }, 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-4"
    >
      {/* Title */}
      <div className="text-center">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl font-bold text-atm-text mb-2"
        >
          Identity Verification
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-atm-muted text-base"
        >
          {verified
            ? '✅ Identity Verified Successfully!'
            : scanning
            ? 'Scanning... Please hold still'
            : 'Place your finger on the scanner to continue'}
        </motion.p>
      </div>

      {/* Fingerprint Scanner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="relative flex items-center justify-center"
        style={{ width: 200, height: 200 }}
      >
        {/* Glow behind scanner when active */}
        <AnimatePresence>
          {(scanning || verified) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Progress Ring */}
        {!verified && <ProgressRing scanning={scanning} />}

        {/* Fingerprint or Success Icon */}
        <AnimatePresence mode="wait">
          {verified ? (
            <motion.div
              key="success"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="w-24 h-24 rounded-full bg-atm-green flex items-center justify-center"
                style={{ boxShadow: '0 0 30px rgba(16,185,129,0.6), 0 0 60px rgba(16,185,129,0.2)' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-atm-green font-bold text-lg text-glow">Identity Verified</span>
            </motion.div>
          ) : (
            <motion.button
              key="scanner"
              onClick={() => startScan('fingerprint')}
              whileHover={!scanning ? { scale: 1.05 } : {}}
              whileTap={!scanning ? { scale: 0.95 } : {}}
              disabled={scanning}
              className="flex flex-col items-center gap-3 cursor-pointer disabled:cursor-wait"
              id="fingerprint-scan-btn"
              aria-label="Scan fingerprint"
            >
              {/* Pulse rings when idle */}
              {!scanning && (
                <>
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute w-32 h-32 rounded-full border border-atm-green/30"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.6, 1], opacity: [0.2, 0, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                    className="absolute w-32 h-32 rounded-full border border-atm-green/20"
                  />
                </>
              )}
              <FingerprintIcon scanning={scanning} verified={verified} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Scan Fingerprint Button */}
      {!verified && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => startScan('fingerprint')}
          disabled={scanning}
          className="btn-primary text-base px-8 py-4 text-lg"
          id="scan-fingerprint-btn"
        >
          {scanning && scanType === 'fingerprint' ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Scanning...
            </span>
          ) : (
            '🔍 Scan Fingerprint'
          )}
        </motion.button>
      )}

      {/* RFID Alternative */}
      {!verified && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col items-center gap-3 mt-2"
        >
          <div className="flex items-center gap-3 text-atm-muted text-sm">
            <div className="h-px w-16 bg-atm-border" />
            <span>or use RFID card</span>
            <div className="h-px w-16 bg-atm-border" />
          </div>

          <motion.button
            onClick={() => startScan('rfid')}
            disabled={scanning}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-2 p-4 card rounded-xl cursor-pointer 
                       border-atm-border hover:border-atm-green/40 transition-all duration-300
                       disabled:opacity-50 disabled:cursor-wait"
            id="rfid-tap-btn"
          >
            <motion.div
              animate={scanning && scanType === 'rfid' ? { x: [-3, 3, -3, 3, 0] } : { y: [0, -5, 0] }}
              transition={{ duration: scanning ? 0.3 : 1.5, repeat: Infinity }}
            >
              <RFIDCard scanning={scanning && scanType === 'rfid'} />
            </motion.div>
            <span className="text-xs text-atm-muted">
              {scanning && scanType === 'rfid' ? 'Reading card...' : 'Tap RFID Card'}
            </span>
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
}
