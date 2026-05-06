/**
 * @file CashDispenseStep.jsx
 * @description Step 4 — Cash Dispensing Simulator (the WOW screen).
 *
 * IoT Simulation:
 * In the real hardware setup, an ESP32 microcontroller would be listening to
 * Firebase at 'atm/dispense' using the ESP32 Firebase Library. When triggered=true,
 * the ESP32 would activate a servo motor to dispense cash. Here we simulate that
 * behavior with animations triggered by the same Firebase event.
 */

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listenDispense, resetDispense } from '../../utils/firebase';
import { formatAddress, getEtherscanTxUrl } from '../../utils/contract';

// ─── Typewriter Hook ──────────────────────────────────────────────────────────
function useTypewriter(lines, active) {
  const [displayedLines, setDisplayedLines] = useState([]);
  const [currentLine, setCurrentLine]       = useState(0);
  const [currentChar, setCurrentChar]       = useState(0);
  const [done, setDone]                     = useState(false);

  useEffect(() => {
    if (!active) return;
    setDisplayedLines([]);
    setCurrentLine(0);
    setCurrentChar(0);
    setDone(false);
  }, [active, lines.length]);

  useEffect(() => {
    if (!active || done) return;
    if (currentLine >= lines.length) { setDone(true); return; }

    const line = lines[currentLine];

    // Pause slightly between lines
    if (currentChar === 0 && displayedLines.length === currentLine) {
      const timer = setTimeout(() => {
        setDisplayedLines(prev => [...prev, '']);
      }, 180);
      return () => clearTimeout(timer);
    }

    if (currentChar < line.length) {
      const speed = line.startsWith('>') ? 22 : 40;
      const timer = setTimeout(() => {
        setDisplayedLines(prev => {
          const updated = [...prev];
          updated[currentLine] = line.slice(0, currentChar + 1);
          return updated;
        });
        setCurrentChar(c => c + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else {
      // Move to next line
      const timer = setTimeout(() => {
        setCurrentLine(l => l + 1);
        setCurrentChar(0);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [active, currentLine, currentChar, displayedLines.length, done, lines]);

  return { displayedLines, done };
}

// ─── ATM SVG Illustration ─────────────────────────────────────────────────────
const ATMIllustration = () => (
  <svg width="180" height="260" viewBox="0 0 180 260" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* ATM Body */}
    <rect x="10" y="10" width="160" height="240" rx="12" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="2" />
    {/* Screen */}
    <rect x="25" y="25" width="130" height="110" rx="8" fill="#000" stroke="#10b981" strokeWidth="1.5" opacity="0.9" />
    {/* Screen glow */}
    <rect x="25" y="25" width="130" height="110" rx="8" fill="#10b981" opacity="0.04" />
    {/* Screen content lines */}
    {[0,1,2,3,4].map(i => (
      <rect key={i} x="35" y={40 + i * 18} width={50 + Math.random() * 40} height="3" rx="1.5" fill="#10b981" opacity="0.4" />
    ))}
    {/* Keypad area */}
    <rect x="30" y="150" width="55" height="65" rx="5" fill="#111" stroke="#2a2a2a" strokeWidth="1" />
    {[0,1,2,3].map(row =>
      [0,1,2].map(col => (
        <rect key={`${row}-${col}`} x={35 + col * 15} y={155 + row * 14} width="11" height="8" rx="2" fill="#222" stroke="#333" strokeWidth="0.5" />
      ))
    )}
    {/* Card slot */}
    <rect x="100" y="155" width="55" height="8" rx="3" fill="#111" stroke="#2a2a2a" strokeWidth="1" />
    <rect x="108" y="158" width="39" height="2" rx="1" fill="#333" />
    {/* Receipt slot */}
    <rect x="100" y="175" width="55" height="5" rx="2" fill="#111" stroke="#2a2a2a" strokeWidth="1" />
    {/* CASH SLOT — at bottom */}
    <rect x="25" y="220" width="130" height="16" rx="4" fill="#111" stroke="#10b981" strokeWidth="1.5" />
    <rect x="30" y="224" width="120" height="4" rx="2" fill="#10b981" opacity="0.2" />
    {/* Label */}
    <text x="50" y="250" fill="#10b981" fontSize="9" fontFamily="monospace" opacity="0.7">CASH SLOT</text>
    {/* Brand */}
    <text x="35" y="145" fill="#10b981" fontSize="10" fontFamily="monospace" fontWeight="bold" opacity="0.8">DecentraATM</text>
  </svg>
);

// ─── Banknote Component ───────────────────────────────────────────────────────
const DENOMINATIONS = [500, 500, 2000, 2000, 500, 2000];
const NOTE_COLORS = {
  500: { bg: '#1a4731', border: '#2d7a52', text: '#4ade80', accent: '#166534' },
  2000: { bg: '#4a1942', border: '#8b3a80', text: '#e879f9', accent: '#7c2d87' },
};

const Banknote = ({ denom, delay, index }) => {
  const colors = NOTE_COLORS[denom];
  const rotation = (Math.random() - 0.5) * 30; // Random rotation

  return (
    <motion.div
      initial={{ y: -10, opacity: 0, rotate: 0, scale: 0.8 }}
      animate={{
        y: [0, 80, 160, 240],
        opacity: [0, 1, 1, 0.6],
        rotate: [0, rotation * 0.3, rotation * 0.7, rotation],
        scale: [0.8, 1, 1, 0.9],
      }}
      transition={{
        duration: 1.6,
        delay: delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      style={{
        position: 'absolute',
        top: '68%',
        left: `${25 + index * 12}%`,
        zIndex: 10 - index,
      }}
    >
      <div
        className="banknote relative flex flex-col justify-between"
        style={{
          width: 80,
          height: 40,
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderWidth: 1.5,
          borderStyle: 'solid',
          borderRadius: 4,
        }}
      >
        {/* Note content */}
        <div className="flex items-center justify-between px-2 py-1">
          <span style={{ color: colors.text, fontSize: 10, fontWeight: 800 }}>₹</span>
          <span style={{ color: colors.text, fontSize: 9, fontWeight: 700 }}>{denom}</span>
        </div>
        {/* Center pattern */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontSize: 16, color: colors.text, opacity: 0.15, fontWeight: 900 }}
        >
          ₹
        </div>
        {/* Bottom strip */}
        <div style={{ height: 4, backgroundColor: colors.border, borderRadius: '0 0 2px 2px', opacity: 0.6 }} />
        {/* Micro text */}
        <div
          style={{
            position: 'absolute', bottom: 6, left: 4, right: 4,
            fontSize: 5, color: colors.text, opacity: 0.5, fontFamily: 'monospace', textAlign: 'center',
          }}
        >
          RESERVE BANK OF INDIA
        </div>
      </div>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CashDispenseStep({ txData, walletAddress, onRestart }) {
  const { amount = 1000, txHash = '' } = txData || {};
  const [animating, setAnimating]       = useState(false);
  const [dispenseComplete, setComplete] = useState(false);
  const unsubscribeRef                  = useRef(null);

  // Build OLED display lines dynamically
  const oledLines = [
    '> DECENTRALIZED ATM v1.0',
    '> ─────────────────────',
    '> Auth: VERIFIED  [OK]',
    `> Wallet: ${formatAddress(walletAddress)}`,
    '> Network: Sepolia',
    '> ─────────────────────',
    `> Amount: ₹${amount.toLocaleString('en-IN')}`,
    `> TX: ${txHash ? `${txHash.slice(0, 10)}...${txHash.slice(-6)}` : '---'}`,
    '> Status: CONFIRMED',
    '> ─────────────────────',
    '> DISPENSING CASH...',
    '> [████████████] 100%',
    '> THANK YOU!',
  ];

  // Start animating immediately when this step renders
  useEffect(() => {
    // Small delay before starting the typewriter
    const timer = setTimeout(() => {
      setAnimating(true);
    }, 400);

    // Also listen to Firebase for real trigger (if Firebase is set up)
    try {
      unsubscribeRef.current = listenDispense((data) => {
        if (data?.triggered) {
          setAnimating(true);
        }
      });
    } catch (e) {
      // Firebase not configured — that's OK, we animate locally
    }

    // Show completion state after animations are estimated to finish
    const completeTimer = setTimeout(() => {
      setComplete(true);
      // Reset Firebase trigger
      resetDispense().catch(() => {});
    }, oledLines.length * 250 + 2000);

    return () => {
      clearTimeout(timer);
      clearTimeout(completeTimer);
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  const { displayedLines, done } = useTypewriter(oledLines, animating);

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center gap-6 px-4 py-4"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-atm-text">Cash Dispensing</h2>
        <p className="text-atm-muted text-sm mt-1">IoT-triggered automated dispenser simulation</p>
      </div>

      {/* Main Display Area — Two Panels */}
      <div className="w-full max-w-2xl grid grid-cols-1 gap-6">

        {/* LEFT — OLED Display Simulator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="oled-screen p-4 min-h-[320px] flex flex-col"
          style={{ fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}
        >
          <div className="relative z-10 flex-1">
            {displayedLines.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm leading-relaxed whitespace-pre"
                style={{
                  color: line.includes('[OK]') || line.includes('VERIFIED')
                    ? '#00ff41'
                    : line.includes('CONFIRMED')
                    ? '#00ff41'
                    : line.includes('DISPENSING') || line.includes('THANK YOU')
                    ? '#ffffff'
                    : '#00cc33',
                  textShadow: '0 0 8px rgba(0, 255, 65, 0.8)',
                }}
              >
                {line}
              </motion.div>
            ))}

            {/* Blinking cursor */}
            {animating && !done && (
              <span
                className="inline-block"
                style={{ color: '#00ff41', textShadow: '0 0 8px rgba(0, 255, 65, 0.8)' }}
              >
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  █
                </motion.span>
              </span>
            )}
          </div>

          {/* OLED corner label */}
          <div className="text-right mt-2" style={{ color: '#00441a', fontSize: 9, fontFamily: 'monospace' }}>
            OLED SSD1306 128x64
          </div>
        </motion.div>

        
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative flex flex-col items-center justify-center min-h-[320px]"
        >
          <div className="relative">
            <ATMIllustration />

            <AnimatePresence>
              {animating && (
                <>
                  {DENOMINATIONS.map((denom, i) => (
                    <Banknote
                      key={i}
                      denom={denom}
                      delay={oledLines.length * 0.18 + i * 0.25}
                      index={i}
                    />
                  ))}
                </>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-atm-muted">
            <motion.span
              animate={{ opacity: animating ? [1, 0.3, 1] : 1 }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-atm-orange inline-block"
            />
            <span>ESP32 Servo: {animating ? 'ACTIVE' : 'IDLE'}</span>
          </div>
        </motion.div> */}
      </div>

      {/* Success Banner */}
      <AnimatePresence>
        {dispenseComplete && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="w-full max-w-2xl"
          >
            <div className="card border-atm-green/40 border-glow p-6 text-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}
                className="w-16 h-16 rounded-full bg-atm-green mx-auto flex items-center justify-center"
                style={{ boxShadow: '0 0 30px rgba(16,185,129,0.5)' }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>

              <div>
                <h3 className="text-xl font-bold text-atm-green">
                  Transaction Complete
                </h3>
                <p className="text-atm-muted mt-1">
                  Cash Dispensed Successfully — ₹{amount.toLocaleString('en-IN')}
                </p>
              </div>

              {txHash && (
                <a
                  href={getEtherscanTxUrl(txHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-atm-green hover:text-atm-green-light transition-colors underline underline-offset-2"
                  id="etherscan-link"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  View on Sepolia Etherscan
                </a>
              )}

              <div className="flex gap-3 justify-center pt-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onRestart}
                  className="btn-primary px-8"
                  id="new-transaction-btn"
                >
                  🔄 New Transaction
                </motion.button>
              </div>

              {/* Transaction summary */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { label: 'Network', value: 'Sepolia' },
                  { label: 'Amount', value: `₹${amount.toLocaleString('en-IN')}` },
                  { label: 'Status', value: 'Confirmed' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-atm-surface rounded-lg p-2">
                    <p className="text-xs text-atm-muted">{label}</p>
                    <p className="text-sm font-semibold text-atm-green">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
