/**
 * @file Header.jsx
 * @description App header with DecentraATM branding, subtitle, and Demo Mode toggle.
 */

import { motion } from 'framer-motion';

// Chain/blockchain SVG icon for the title
const ChainIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
      stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    />
    <path
      d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
      stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    />
  </svg>
);

export default function Header({ demoMode, onToggleDemo }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full flex items-center justify-between px-6 py-4 border-b border-atm-border bg-atm-surface/50 backdrop-blur-sm sticky top-0 z-50"
    >
      {/* Brand */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChainIcon />
        </motion.div>
        <div>
          <h1 className="text-xl font-bold gradient-text tracking-tight leading-none">
            DecentraATM
          </h1>
          <p className="text-xs text-atm-muted leading-none mt-0.5">
            Powered by Web3 + IoT
          </p>
        </div>
      </div>

      {/* Demo Mode Toggle */}
      <div className="flex items-center gap-3">
        {demoMode && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-atm-orange text-black text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
          >
            DEMO
          </motion.span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm text-atm-muted hidden sm:block">Demo Mode</span>
          <button
            onClick={onToggleDemo}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
              demoMode ? 'bg-atm-orange' : 'bg-atm-border'
            }`}
            aria-label="Toggle demo mode"
            id="demo-mode-toggle"
          >
            <motion.span
              animate={{ x: demoMode ? 20 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="inline-block h-4 w-4 transform rounded-full bg-white shadow-lg"
            />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
