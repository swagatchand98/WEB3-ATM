/**
 * @file LiveBadge.jsx
 * @description Floating "Live on Blockchain" badge linking to the contract on Etherscan.
 * Positioned in the bottom-right corner of the screen.
 */

import { motion } from 'framer-motion';
import { getEtherscanContractUrl } from '../utils/contract';

export default function LiveBadge() {
  return (
    <motion.a
      href={getEtherscanContractUrl()}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, duration: 0.5 }}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-atm-card border border-atm-green/30 
                 rounded-full px-4 py-2 text-sm font-medium text-atm-text hover:border-atm-green/60 
                 transition-all duration-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] pulse-badge
                 no-underline"
      id="live-blockchain-badge"
      aria-label="View contract on Sepolia Etherscan"
    >
      {/* Pulsing green dot */}
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-atm-green opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-atm-green" />
      </span>
      <span className="text-atm-green font-semibold">Live on Blockchain</span>
      {/* External link icon */}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    </motion.a>
  );
}
