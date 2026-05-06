/**
 * @file WithdrawStep.jsx
 * @description Step 3 — Withdrawal via Smart Contract.
 *
 * Web3/Blockchain Concept:
 * When you call withdraw(), Ethers.js serializes the call using the ABI, signs it
 * with MetaMask (triggering the MetaMask popup), and broadcasts it to the Sepolia
 * Ethereum network. Miners validate it, execute the Solidity code, and record it on
 * the immutable blockchain. The tx hash is your receipt.
 */

import { useState } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getContract, formatAddress, formatEth, getEtherscanTxUrl, CONTRACT_ADDRESS } from '../../utils/contract';
import { writeDispenseData } from '../../utils/firebase';

// ─── Hexagon Spinner ──────────────────────────────────────────────────────────
const HexSpinner = () => (
  <div className="flex items-center justify-center">
    <motion.svg
      width="48" height="48"
      viewBox="0 0 100 100"
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
    >
      <polygon
        points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
        fill="none"
        stroke="#10b981"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </motion.svg>
    <motion.svg
      style={{ position: 'absolute' }}
      width="28" height="28"
      viewBox="0 0 100 100"
      animate={{ rotate: -360 }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
    >
      <polygon
        points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
        fill="none"
        stroke="#34d399"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </motion.svg>
  </div>
);

// ─── Quick Amount Buttons ─────────────────────────────────────────────────────
const AMOUNTS = [500, 1000, 2000, 5000];

// ─── Fake TX Hash Generator (Demo Mode) ──────────────────────────────────────
const fakeTxHash = () => '0x' + Array.from({ length: 64 }, () =>
  '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WithdrawStep({ walletData, onWithdraw, demoMode }) {
  const [amount, setAmount]       = useState('');
  const [status, setStatus]       = useState('idle'); // idle | loading | success | error
  const [txHash, setTxHash]       = useState(null);
  const [balance, setBalance]     = useState(walletData?.balance || '0.0000');
  const [errorMsg, setErrorMsg]   = useState('');

  const handleWithdraw = async () => {
    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    // ── Demo Mode ─────────────────────────────────────────────────────────────
    if (demoMode) {
      await new Promise(r => setTimeout(r, 3000)); // Simulate 3s blockchain time
      const hash = fakeTxHash();
      setTxHash(hash);
      setStatus('success');
      // Write to Firebase (fire-and-forget — Firebase may not be configured in demo)
      // We never await this so it never blocks the UI flow
      writeDispenseData(amountNum, hash, walletData?.address).catch(() => {});
      // Always advance to Step 4 regardless of Firebase status
      setTimeout(() => onWithdraw({ amount: amountNum, txHash: hash }), 1500);
      return;
    }

    // ── Real Contract Interaction ──────────────────────────────────────────────
    try {
      const { signer, provider } = walletData;

      // Create contract instance connected to the signer (MetaMask wallet)
      const contract = getContract(signer);

      // Check if user is registered (read-only view call — no gas needed)
      const registered = await contract.isRegistered(walletData.address);
      if (!registered) {
        throw new Error('NOT_REGISTERED');
      }

      // Check on-chain balance
      const onChainBalance = await contract.getBalance();

      // Convert ₹ amount (UI demo units) to wei — for demo: ₹1 = 1 wei
      // In real scenario, you'd use ethers.parseEther(amount.toString())
      // We use amount directly as uint256 (in wei) for the demo contract
      const amountWei = ethers.parseUnits(amount, 'wei'); // 1 wei per ₹1 in demo

      if (onChainBalance < amountWei) {
        throw new Error('INSUFFICIENT_BALANCE');
      }

      // ── Call withdraw() on the smart contract ─────────────────────────────
      // This triggers MetaMask popup. User must sign/approve the transaction.
      // The transaction is then broadcast to Sepolia network.
      const tx = await contract.withdraw(amountWei);

      toast.loading('Transaction submitted! Waiting for confirmation...', { id: 'tx-wait' });

      // Wait for 1 block confirmation (tx.wait() polls the network)
      const receipt = await tx.wait(1);

      toast.dismiss('tx-wait');
      toast.success('Transaction confirmed on blockchain!');

      const hash = receipt.hash;
      setTxHash(hash);
      setStatus('success');

      // Update displayed balance
      const newBalance = await contract.getBalance();
      setBalance(formatEth(newBalance));

      // Write to Firebase → triggers IoT dispense animation (fire-and-forget)
      // Never await — Firebase failures should never block the state transition
      writeDispenseData(parseFloat(amount), hash, walletData.address).catch(() => {});

      setTimeout(() => onWithdraw({ amount: parseFloat(amount), txHash: hash }), 1500);

    } catch (err) {
      setStatus('error');
      toast.dismiss('tx-wait');

      // Friendly error messages for common failure cases
      if (err.message === 'NOT_REGISTERED') {
        setErrorMsg('❌ Your wallet is not registered on the ATM contract. Ask the owner to register your address.');
      } else if (err.message === 'INSUFFICIENT_BALANCE') {
        setErrorMsg('❌ Insufficient on-chain balance. Deposit funds first using depositFunds() in Remix.');
      } else if (err.code === 4001 || err.code === 'ACTION_REJECTED' || err.message?.includes('rejected')) {
        setErrorMsg('⚠️ Transaction rejected. Please approve the transaction in MetaMask.');
      } else if (err.message?.includes('insufficient funds')) {
        setErrorMsg('⛽ Insufficient ETH for gas fees. Get Sepolia ETH from a faucet.');
      } else if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
        setErrorMsg('⚙️ Contract not deployed yet. Deploy ATMWithdrawal.sol on Sepolia and update contract.js.');
      } else {
        setErrorMsg(`❌ Transaction failed: ${err.reason || err.message || 'Unknown error'}`);
      }

      toast.error('Transaction failed');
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
      <div className="w-full max-w-md space-y-4">
        {/* Header */}
        <div className="text-center mb-2">
          <h2 className="text-2xl font-bold text-atm-text">Withdraw Funds</h2>
          <p className="text-atm-muted text-sm mt-1">Secure, on-chain withdrawal via smart contract</p>
        </div>

        {/* Wallet Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4 flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-atm-muted">Connected Wallet</p>
            <p className="font-mono text-atm-green font-semibold">{formatAddress(walletData?.address)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-atm-muted">On-Chain Balance</p>
            <p className="text-atm-text font-semibold">{balance} ETH</p>
          </div>
        </motion.div>

        {/* Amount Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5 space-y-4"
        >
          {/* Quick Amount Buttons */}
          <div>
            <p className="text-xs text-atm-muted mb-2 font-medium">Quick Select</p>
            <div className="grid grid-cols-4 gap-2">
              {AMOUNTS.map((a) => (
                <button
                  key={a}
                  onClick={() => setAmount(a.toString())}
                  className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 border ${
                    amount === a.toString()
                      ? 'bg-atm-green text-black border-atm-green shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                      : 'bg-atm-surface text-atm-muted border-atm-border hover:border-atm-green/40 hover:text-atm-text'
                  }`}
                  id={`amount-btn-${a}`}
                >
                  ₹{a.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Input */}
          <div>
            <p className="text-xs text-atm-muted mb-2 font-medium">Or enter amount</p>
            <div className="flex items-center bg-atm-surface border border-atm-border rounded-xl overflow-hidden focus-within:border-atm-green/60 transition-colors">
              <span className="px-4 text-atm-muted font-semibold text-lg border-r border-atm-border py-3">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="flex-1 bg-transparent px-4 py-3 text-atm-text text-lg outline-none placeholder:text-atm-muted/50"
                min="0"
                id="withdrawal-amount-input"
              />
            </div>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-900/20 border border-red-700/40 rounded-lg p-3 text-sm text-red-400"
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Info */}
          <AnimatePresence>
            {txHash && status === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-atm-green/10 border border-atm-green/30 rounded-lg p-3"
              >
                <p className="text-atm-green text-sm font-semibold mb-1">✅ Transaction Confirmed!</p>
                <a
                  href={getEtherscanTxUrl(txHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-atm-muted font-mono hover:text-atm-green transition-colors break-all"
                >
                  {txHash.slice(0, 24)}...{txHash.slice(-8)} ↗
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Withdraw Button */}
          <AnimatePresence mode="wait">
            {status === 'loading' ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-3 py-4"
              >
                <HexSpinner />
                <p className="text-atm-muted text-sm">Processing on Sepolia blockchain...</p>
                <p className="text-xs text-atm-muted">Waiting for block confirmation</p>
              </motion.div>
            ) : (
              <motion.button
                key="withdraw-btn"
                onClick={handleWithdraw}
                disabled={!amount || parseFloat(amount) <= 0}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2"
                id="withdraw-btn"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Withdraw {amount ? `₹${parseFloat(amount).toLocaleString('en-IN')}` : ''}
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Demo mode notice */}
        {demoMode && (
          <p className="text-atm-orange text-xs text-center">
            🎭 Demo Mode: simulated transaction — no real blockchain interaction
          </p>
        )}

        {/* Contract info */}
        <p className="text-atm-muted text-xs text-center">
          Contract: <span className="font-mono">{formatAddress(CONTRACT_ADDRESS)}</span> on Sepolia
        </p>
      </div>
    </motion.div>
  );
}
