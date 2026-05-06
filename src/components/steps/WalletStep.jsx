/**
 * @file WalletStep.jsx
 * @description Step 2 — Web3 Wallet Connection via MetaMask.
 *
 * Web3 Concept:
 * MetaMask injects window.ethereum into the browser — this is a "provider" that
 * lets dApps (like ours) read blockchain state and request the user to sign transactions.
 * Ethers.js v6's BrowserProvider wraps window.ethereum into a clean API.
 */

import { useState } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import { formatAddress, formatEth } from '../../utils/contract';

// ─── MetaMask Fox SVG (inline brand icon) ────────────────────────────────────
const MetaMaskIcon = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 318.6 318.6" xmlns="http://www.w3.org/2000/svg">
    <polygon fill="#e2761b" stroke="#e2761b" strokeLinecap="round" strokeLinejoin="round" points="274.1,35.5 174.6,109.4 193.1,65.7"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="44.4,35.5 143.1,110.1 125.6,65.7"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="238.3,206.8 211.8,247.4 268.5,263 284.8,207.7"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="33.9,207.7 50.1,263 106.8,247.4 80.3,206.8"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="103.6,138.2 87.8,162.1 144.1,164.6 142.1,104.1"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="214.9,138.2 175.9,103.4 174.6,164.6 230.8,162.1"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="106.8,247.4 140.6,230.9 111.4,208.1"/>
    <polygon fill="#e4761b" stroke="#e4761b" strokeLinecap="round" strokeLinejoin="round" points="177.9,230.9 211.8,247.4 207.1,208.1"/>
    <polygon fill="#d7c1b3" stroke="#d7c1b3" strokeLinecap="round" strokeLinejoin="round" points="211.8,247.4 177.9,230.9 180.6,253 180.3,262.3"/>
    <polygon fill="#d7c1b3" stroke="#d7c1b3" strokeLinecap="round" strokeLinejoin="round" points="106.8,247.4 138.3,262.3 138.1,253 140.6,230.9"/>
    <polygon fill="#233447" stroke="#233447" strokeLinecap="round" strokeLinejoin="round" points="138.8,193.5 110.6,185.2 130.5,176.1"/>
    <polygon fill="#233447" stroke="#233447" strokeLinecap="round" strokeLinejoin="round" points="179.7,193.5 187.9,176.1 208,185.2"/>
    <polygon fill="#cd6116" stroke="#cd6116" strokeLinecap="round" strokeLinejoin="round" points="106.8,247.4 111.6,206.8 80.3,207.7"/>
    <polygon fill="#cd6116" stroke="#cd6116" strokeLinecap="round" strokeLinejoin="round" points="207,206.8 211.8,247.4 238.3,207.7"/>
    <polygon fill="#cd6116" stroke="#cd6116" strokeLinecap="round" strokeLinejoin="round" points="230.8,162.1 174.6,164.6 179.8,193.5 188,176.1 208.1,185.2"/>
    <polygon fill="#cd6116" stroke="#cd6116" strokeLinecap="round" strokeLinejoin="round" points="110.6,185.2 130.6,176.1 138.8,193.5 144.1,164.6 87.8,162.1"/>
    <polygon fill="#e4751f" stroke="#e4751f" strokeLinecap="round" strokeLinejoin="round" points="87.8,162.1 111.4,208.1 110.6,185.2"/>
    <polygon fill="#e4751f" stroke="#e4751f" strokeLinecap="round" strokeLinejoin="round" points="208.1,185.2 207.1,208.1 230.8,162.1"/>
    <polygon fill="#e4751f" stroke="#e4751f" strokeLinecap="round" strokeLinejoin="round" points="144.1,164.6 138.8,193.5 145.4,227.6 146.9,182.7"/>
    <polygon fill="#e4751f" stroke="#e4751f" strokeLinecap="round" strokeLinejoin="round" points="174.6,164.6 171.9,182.6 173.1,227.6 179.8,193.5"/>
    <polygon fill="#f6851b" stroke="#f6851b" strokeLinecap="round" strokeLinejoin="round" points="179.8,193.5 173.1,227.6 177.9,230.9 208.1,208.1 207.1,185.2"/>
    <polygon fill="#f6851b" stroke="#f6851b" strokeLinecap="round" strokeLinejoin="round" points="110.6,185.2 111.4,208.1 140.6,230.9 145.4,227.6 138.8,193.5"/>
    <polygon fill="#c0ad9e" stroke="#c0ad9e" strokeLinecap="round" strokeLinejoin="round" points="180.3,262.3 180.6,253 178.1,250.8 140.4,250.8 138.1,253 138.3,262.3 106.8,247.4 117.8,256.4 140.1,271.9 178.4,271.9 200.8,256.4 211.8,247.4"/>
    <polygon fill="#161616" stroke="#161616" strokeLinecap="round" strokeLinejoin="round" points="177.9,230.9 173.1,227.6 145.4,227.6 140.6,230.9 138.1,253 140.4,250.8 178.1,250.8 180.6,253"/>
    <polygon fill="#763d16" stroke="#763d16" strokeLinecap="round" strokeLinejoin="round" points="278.3,114.2 286.8,73.4 274.1,35.5 177.9,106.9 214.9,138.2 267.2,154.2 278.8,140.8 273.6,137 281.8,129.6 275.4,124.8 283.6,118.6"/>
    <polygon fill="#763d16" stroke="#763d16" strokeLinecap="round" strokeLinejoin="round" points="31.8,73.4 40.3,114.2 34.9,118.6 43.1,124.8 36.8,129.6 45,137 39.8,140.8 51.3,154.2 103.6,138.2 140.6,106.9 44.4,35.5"/>
    <polygon fill="#f6851b" stroke="#f6851b" strokeLinecap="round" strokeLinejoin="round" points="267.2,154.2 214.9,138.2 230.8,162.1 207.1,208.1 238.3,207.7 284.8,207.7"/>
    <polygon fill="#f6851b" stroke="#f6851b" strokeLinecap="round" strokeLinejoin="round" points="103.6,138.2 51.3,154.2 33.9,207.7 80.3,207.7 111.4,208.1 87.8,162.1"/>
    <polygon fill="#f6851b" stroke="#f6851b" strokeLinecap="round" strokeLinejoin="round" points="174.6,164.6 177.9,106.9 193.2,65.7 125.6,65.7 140.6,106.9 144.1,164.6 145.3,182.8 145.4,227.6 173.1,227.6 173.2,182.8"/>
  </svg>
);

// ─── Info Tooltip ─────────────────────────────────────────────────────────────
const Web3Tooltip = () => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onClick={() => setVisible(!visible)}
        className="text-atm-muted hover:text-atm-green text-sm underline underline-offset-2 transition-colors"
        id="web3-tooltip-btn"
      >
        What is Web3?
      </button>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-4 bg-atm-card border border-atm-border rounded-xl text-sm text-atm-muted text-left shadow-xl z-50"
          >
            <p className="font-semibold text-atm-text mb-1">🌐 Web3 — The Decentralized Internet</p>
            <p>Web3 uses blockchain technology to let you own your digital identity and assets without relying on banks or central authorities.</p>
            <p className="mt-2">Your <strong className="text-atm-green">MetaMask wallet</strong> is your universal identity — like a bank account that only you control.</p>
            {/* Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-atm-card border-r border-b border-atm-border rotate-45 -mt-1" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Fake Demo Wallet Data ────────────────────────────────────────────────────
const DEMO_WALLET = {
  address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  network: 'Sepolia',
  balance: '0.0500',
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WalletStep({ onConnect, demoMode }) {
  const [connecting, setConnecting] = useState(false);
  const [error, setError]     = useState(null);
  const [wallet, setWallet]   = useState(null);

  const connectWallet = async () => {
    if (connecting) return;
    setError(null);
    setConnecting(true);

    // ── Demo Mode: skip real MetaMask ──────────────────────────────────────
    if (demoMode) {
      await new Promise(r => setTimeout(r, 1500)); // Simulate connection delay
      setWallet(DEMO_WALLET);
      setConnecting(false);
      setTimeout(() => onConnect({
        address: DEMO_WALLET.address,
        network: DEMO_WALLET.network,
        balance: DEMO_WALLET.balance,
        signer: null,
        provider: null,
      }), 1200);
      return;
    }

    // ── Real MetaMask Connection ───────────────────────────────────────────
    try {
      // Check if MetaMask (window.ethereum) is available
      if (!window.ethereum) {
        setError('metamask_missing');
        setConnecting(false);
        return;
      }

      // BrowserProvider wraps window.ethereum (MetaMask) for use with Ethers.js v6
      const provider = new ethers.BrowserProvider(window.ethereum);

      // request accounts: triggers MetaMask popup asking user to connect
      await provider.send('eth_requestAccounts', []);

      // Get the signer — the object that can sign transactions from the connected wallet
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Get network info (Sepolia = chainId 11155111)
      const network = await provider.getNetwork();
      const networkName = network.chainId === 11155111n ? 'Sepolia' : network.name;

      // Get wallet's native ETH balance
      const balWei = await provider.getBalance(address);
      const balance = formatEth(balWei);

      const walletData = { address, network: networkName, balance };
      setWallet(walletData);
      setConnecting(false);

      // Auto-advance after showing wallet info for 1.5 seconds
      setTimeout(() => onConnect({ ...walletData, signer, provider }), 1500);

    } catch (err) {
      setConnecting(false);
      if (err.code === 4001 || err.code === 'ACTION_REJECTED') {
        setError('rejected');
      } else {
        setError('failed');
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4"
    >
      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-md card p-8 border-glow"
      >
        {/* MetaMask Icon */}
        <div className="flex justify-center mb-6">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <MetaMaskIcon size={72} />
          </motion.div>
        </div>

        {/* Headings */}
        <h2 className="text-2xl font-bold text-center text-atm-text mb-2">
          Connect Your Web3 Wallet
        </h2>
        <p className="text-atm-muted text-center text-sm mb-6 leading-relaxed">
          Your wallet is your decentralized bank identity.
          <br />
          <strong className="text-atm-green">No card. No PIN.</strong>
        </p>

        {/* State: Wallet Connected */}
        <AnimatePresence mode="wait">
          {wallet ? (
            <motion.div
              key="connected"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-atm-green/10 border border-atm-green/30 rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center gap-2 text-atm-green font-semibold">
                <span className="w-2 h-2 rounded-full bg-atm-green animate-pulse" />
                Wallet Connected
              </div>
              <div className="text-sm text-atm-muted space-y-1">
                <div className="flex justify-between">
                  <span>Address</span>
                  <span className="text-atm-text font-mono">{formatAddress(wallet.address)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Network</span>
                  <span className="text-atm-green">{wallet.network}</span>
                </div>
                <div className="flex justify-between">
                  <span>Balance</span>
                  <span className="text-atm-text">{wallet.balance} ETH</span>
                </div>
              </div>
            </motion.div>
          ) : error === 'metamask_missing' ? (
            /* MetaMask Not Found */
            <motion.div
              key="missing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-900/20 border border-red-700/40 rounded-xl p-4 text-center"
            >
              <p className="text-red-400 font-semibold mb-2">MetaMask Not Detected</p>
              <p className="text-atm-muted text-sm mb-3">
                Install MetaMask to use this dApp, or enable Demo Mode for a live demo.
              </p>
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-atm-green underline text-sm"
              >
                Download MetaMask →
              </a>
            </motion.div>
          ) : (
            /* Connect Button */
            <motion.button
              key="connect"
              onClick={connectWallet}
              disabled={connecting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn-primary text-base py-4 flex items-center justify-center gap-3"
              id="connect-metamask-btn"
            >
              {connecting ? (
                <>
                  <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Connecting...
                </>
              ) : (
                <>
                  <MetaMaskIcon size={24} />
                  Connect MetaMask
                </>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Error messages */}
        <AnimatePresence>
          {(error === 'rejected' || error === 'failed') && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-red-400 text-sm text-center mt-3"
            >
              {error === 'rejected'
                ? '⚠️ Connection rejected. Please approve in MetaMask.'
                : '❌ Connection failed. Please try again.'}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Info tooltip */}
        <div className="text-center mt-4">
          <Web3Tooltip />
        </div>
      </motion.div>

      {/* Demo mode notice */}
      {demoMode && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-atm-orange text-sm text-center"
        >
          🎭 Demo Mode: Using simulated wallet — no real MetaMask needed
        </motion.p>
      )}
    </motion.div>
  );
}
