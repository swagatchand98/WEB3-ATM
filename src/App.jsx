/**
 * @file App.jsx
 * @description Main application component for DecentraATM.
 * Manages the 4-step ATM flow with state transitions, demo mode, and layout.
 */

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import Header from './components/Header';
import StepperProgress from './components/StepperProgress';
import LiveBadge from './components/LiveBadge';
import BiometricStep from './components/steps/BiometricStep';
import WalletStep from './components/steps/WalletStep';
import WithdrawStep from './components/steps/WithdrawStep';
import CashDispenseStep from './components/steps/CashDispenseStep';

// ─── Background Particles (subtle blockchain aesthetic) ───────────────────────
const BackgroundParticles = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {Array.from({ length: 20 }).map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full bg-atm-green"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          opacity: Math.random() * 0.15 + 0.05,
        }}
        animate={{
          y: [0, -30, 0],
          opacity: [0.05, 0.2, 0.05],
        }}
        transition={{
          duration: 4 + Math.random() * 4,
          repeat: Infinity,
          delay: Math.random() * 4,
          ease: 'easeInOut',
        }}
      />
    ))}

    {/* Grid pattern overlay */}
    <div
      className="absolute inset-0 opacity-[0.025]"
      style={{
        backgroundImage: `
          linear-gradient(rgba(16,185,129,0.5) 1px, transparent 1px),
          linear-gradient(90deg, rgba(16,185,129,0.5) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px',
      }}
    />
  </div>
);

// ─── App Component ────────────────────────────────────────────────────────────
export default function App() {
  // ── State ───────────────────────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(1);     // 1-4 active step
  const [demoMode, setDemoMode]       = useState(true);   // Demo mode enabled by default
  const [walletData, setWalletData]   = useState(null);   // Wallet connection info
  const [txData, setTxData]           = useState(null);   // Withdraw transaction data

  // ── Step Handlers ────────────────────────────────────────────────────────────
  const handleBiometricComplete = () => setCurrentStep(2);

  const handleWalletConnect = (data) => {
    setWalletData(data);
    setCurrentStep(3);
  };

  const handleWithdraw = (data) => {
    setTxData(data);
    setCurrentStep(4);
  };

  const handleRestart = () => {
    // Reset all state to start a fresh transaction
    setCurrentStep(1);
    setWalletData(null);
    setTxData(null);
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen mesh-bg relative">
      {/* Background effects */}
      <BackgroundParticles />

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a1a',
            color: '#f0f0f0',
            border: '1px solid #2a2a2a',
            borderRadius: '12px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: 'black' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: 'white' },
          },
        }}
      />

      {/* Sticky Header */}
      <Header
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode(prev => !prev)}
      />

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 pb-24">
        {/* Step Progress Indicator */}
        <StepperProgress currentStep={currentStep} />

        {/* Step Content with Slide Transition */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <BiometricStep
                key="step1"
                onComplete={handleBiometricComplete}
              />
            )}

            {currentStep === 2 && (
              <WalletStep
                key="step2"
                onConnect={handleWalletConnect}
                demoMode={demoMode}
              />
            )}

            {currentStep === 3 && (
              <WithdrawStep
                key="step3"
                walletData={walletData}
                onWithdraw={handleWithdraw}
                demoMode={demoMode}
              />
            )}

            {currentStep === 4 && (
              <CashDispenseStep
                key="step4"
                txData={txData}
                walletAddress={walletData?.address}
                onRestart={handleRestart}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Floating "Live on Blockchain" Badge */}
      <LiveBadge />
    </div>
  );
}
