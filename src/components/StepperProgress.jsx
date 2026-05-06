/**
 * @file StepperProgress.jsx
 * @description Top progress stepper with 4 steps for the ATM flow.
 * Shows completed (checkmark), active (highlighted), and inactive states.
 */

import { motion } from 'framer-motion';

const STEPS = [
  { id: 1, label: 'Biometric', icon: '👆' },
  { id: 2, label: 'Wallet',    icon: '🦊' },
  { id: 3, label: 'Withdraw',  icon: '💳' },
  { id: 4, label: 'Dispense',  icon: '💵' },
];

// Checkmark SVG
const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function StepperProgress({ currentStep }) {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between relative">
        {/* Connecting line behind the circles */}
        <div className="absolute left-0 right-0 top-5 h-0.5 bg-atm-border z-0 mx-8" />

        {/* Active progress line */}
        <motion.div
          className="absolute left-0 top-5 h-0.5 bg-atm-green z-0 mx-8 origin-left"
          initial={{ scaleX: 0 }}
          animate={{
            scaleX: Math.min((currentStep - 1) / (STEPS.length - 1), 1),
          }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          style={{ right: '2rem', transformOrigin: 'left center' }}
        />

        {STEPS.map((step) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          const isInactive = step.id > currentStep;

          return (
            <div key={step.id} className="flex flex-col items-center gap-2 z-10">
              {/* Step circle */}
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? [1, 1.1, 1] : 1,
                }}
                transition={{ duration: 0.5, repeat: isActive ? Infinity : 0, repeatDelay: 2 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                  isCompleted
                    ? 'step-complete'
                    : isActive
                    ? 'step-active'
                    : 'step-inactive'
                }`}
              >
                {isCompleted ? (
                  <motion.div
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <CheckIcon />
                  </motion.div>
                ) : (
                  <span>{step.id}</span>
                )}
              </motion.div>

              {/* Step label */}
              <span className={`text-xs font-medium transition-colors duration-300 ${
                isCompleted || isActive ? 'text-atm-green' : 'text-atm-muted'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
