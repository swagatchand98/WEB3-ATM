/**
 * @file firebase.js
 * @description Firebase Realtime Database integration for the DecentraATM system.
 *
 * IoT Simulation Concept:
 * In the real hardware setup, an ESP32 microcontroller listens to this Firebase
 * path (/atm/dispense) using the ESP32 Firebase library. When triggered=true,
 * the ESP32 activates a servo motor to physically dispense cash.
 *
 * In this software demo, we simulate that behavior by:
 * 1. Writing { triggered: true, ...data } to Firebase when a withdrawal succeeds.
 * 2. The CashDispenseStep component reads this with onValue() and plays animations.
 * 3. After animations complete, we reset triggered=false (simulating the ESP32 reset).
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, off } from 'firebase/database';

// ─── Firebase Configuration ─────────────────────────────────────────────────
// TODO: Replace these placeholder values with your actual Firebase project config.
// How to get these values:
// 1. Go to https://console.firebase.google.com
// 2. Create a new project (or use existing)
// 3. Add a web app to your project
// 4. Copy the firebaseConfig object shown in the setup instructions
// 5. In Realtime Database, set rules to allow read/write for testing:
//    { "rules": { ".read": true, ".write": true } }
const firebaseConfig = {
  apiKey: "AIzaSyBg2tzhuinWHFqgVQh5qdrWPkQCHkM7Yfs",
  authDomain: "web3-atm-3797f.firebaseapp.com",
  databaseURL: "https://web3-atm-3797f-default-rtdb.firebaseio.com",
  projectId: "web3-atm-3797f",
  storageBucket: "web3-atm-3797f.firebasestorage.app",
  messagingSenderId: "748276655064",
  appId: "1:748276655064:web:a1afe4421d650fb14788ad",
  measurementId: "G-GNMYP4HLP3"
};

// Initialize Firebase
let app;
let database;
let firebaseInitialized = false;

try {
  app = initializeApp(firebaseConfig);
  database = getDatabase(app);
  firebaseInitialized = true;
  console.log('✅ Firebase initialized successfully');
} catch (error) {
  console.warn('⚠️ Firebase initialization failed. Demo mode will still work without real Firebase.', error.message);
  firebaseInitialized = false;
}

// ─── Firebase Operations ─────────────────────────────────────────────────────

/**
 * Writes dispense trigger data to Firebase.
 * This simulates the software trigger that an ESP32 would listen to.
 *
 * @param {number} amount - The withdrawal amount (in demo ₹ units)
 * @param {string} txHash - The transaction hash from the blockchain
 * @param {string} walletAddress - The user's wallet address
 * @returns {Promise<boolean>} - true if write succeeded, false otherwise
 */
export async function writeDispenseData(amount, txHash, walletAddress) {
  if (!firebaseInitialized) {
    console.warn('Firebase not initialized — skipping write');
    return false;
  }
  
  try {
    const dispenseRef = ref(database, 'atm/dispense');
    await set(dispenseRef, {
      triggered: true,                        // ESP32 reads this flag
      amount: amount,                         // Amount in ₹ equivalent
      txHash: txHash,                         // Ethereum transaction hash
      walletAddress: walletAddress,           // User's wallet address
      timestamp: Date.now(),                  // Unix timestamp in ms
      network: 'Sepolia',                     // Testnet identifier
    });
    console.log('✅ Firebase dispense trigger written Successfully');
    return true;
  } catch (error) {
    console.error('❌ Firebase write error:', error.message);
    return false;
  }
}

/**
 * Listens to the Firebase dispense path and calls the callback when data changes.
 * The CashDispenseStep component uses this to know when to play the cash animation.
 * This simulates the ESP32 "polling" Firebase for commands.
 *
 * @param {Function} callback - Called with the dispense data object whenever it changes
 * @returns {Function} - Unsubscribe function to stop listening
 */
export function listenDispense(callback) {
  if (!firebaseInitialized) {
    console.warn('Firebase not initialized — dispense listener skipped');
    return () => {}; // Return no-op cleanup function
  }

  const dispenseRef = ref(database, 'atm/dispense');
  
  // onValue() is a real-time listener — fires immediately and on every change
  onValue(dispenseRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      callback(data);
    }
  });

  // Return cleanup function to stop listening (equivalent to ESP32 stopping polling)
  return () => off(dispenseRef);
}

/**
 * Resets the Firebase dispense trigger to false.
 * In the real hardware: the ESP32 would reset this after activating the servo motor.
 * In demo: we reset it after the animation completes so the UI doesn't re-trigger.
 *
 * @returns {Promise<boolean>} - true if reset succeeded, false otherwise
 */
export async function resetDispense() {
  if (!firebaseInitialized) {
    return false;
  }
  
  try {
    const dispenseRef = ref(database, 'atm/dispense');
    await set(dispenseRef, {
      triggered: false,   // Reset the ESP32 trigger flag
      amount: 0,
      txHash: null,
      walletAddress: null,
      timestamp: Date.now(),
    });
    console.log('🔄 Firebase dispense trigger reset');
    return true;
  } catch (error) {
    console.error('❌ Firebase reset error:', error.message);
    return false;
  }
}

export { firebaseInitialized };
