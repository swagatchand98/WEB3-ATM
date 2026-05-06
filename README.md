# DecentraATM — Decentralized Smart ATM System

> A college demo project simulating a decentralized ATM using Web3 (Ethereum), IoT (Firebase + ESP32 simulation), React, and Framer Motion animations.

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Ethers.js%20v6%20%7C%20Solidity%20%7C%20Firebase-10b981?style=flat&labelColor=0a0a0a)
![Network](https://img.shields.io/badge/Network-Sepolia%20Testnet-6366f1?style=flat&labelColor=0a0a0a)

## 🎯 Project Overview

DecentraATM replaces traditional ATM card/PIN verification with:
- **Biometric simulation** → fingerprint scanner UI
- **Web3 identity** → MetaMask wallet = your bank card
- **On-chain transactions** → `withdraw()` on Ethereum (Sepolia)
- **IoT trigger** → Firebase Realtime DB simulates ESP32 servo trigger

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd WEB3-ATM
npm install
```

### 2. Configure Firebase
1. Go to [Firebase Console](https://console.firebase.google.com) → Create project
2. Add a Web App → Copy the `firebaseConfig` object
3. Enable **Realtime Database** → Set rules to `{ ".read": true, ".write": true }` for testing
4. Open `src/utils/firebase.js` and replace the placeholder config values

### 3. Deploy Smart Contract (Remix IDE)

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create `ATMWithdrawal.sol` → paste contents from `contracts/ATMWithdrawal.sol`
3. **Compiler** tab → version `0.8.19` → **Compile**
4. **Deploy & Run** tab → Environment: **Injected Provider - MetaMask** (Sepolia)
5. Click **Deploy** → Confirm in MetaMask
6. Copy the deployed address → paste into `src/utils/contract.js`:
```js
export const CONTRACT_ADDRESS = "0xYourDeployedAddressHere";
```

### 4. Get Sepolia Test ETH

- [Alchemy Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
- [Infura Faucet](https://www.infura.io/faucet/sepolia)
- [Chainlink Faucet](https://faucets.chain.link/sepolia)

### 5. Register Your Wallet

In Remix → Deployed Contracts → `registerUser(yourWalletAddress)` → transact (owner only)

### 6. Deposit Funds

In Remix → `depositFunds` → set Value (e.g., `5000` wei) → transact

### 7. Run the App
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

---

## 🎭 Demo Mode

Toggle **Demo Mode** in the header (enabled by default). Skips real MetaMask/blockchain — perfect for presentations without internet or MetaMask.

---

## 🏗️ Architecture

```
React Frontend (Vite)
  Step 1: Biometric → Step 2: Wallet → Step 3: Withdraw → Step 4: Dispense
         │                  │                 │                    │
    SVG Animation       MetaMask          Ethers.js v6         Firebase RTDB
                      BrowserProvider    ATMWithdrawal.sol     (ESP32 Trigger)
                                         on Sepolia
```

## 📁 Project Structure

```
WEB3-ATM/
├── contracts/ATMWithdrawal.sol
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── StepperProgress.jsx
│   │   ├── LiveBadge.jsx
│   │   └── steps/
│   │       ├── BiometricStep.jsx
│   │       ├── WalletStep.jsx
│   │       ├── WithdrawStep.jsx
│   │       └── CashDispenseStep.jsx
│   ├── utils/
│   │   ├── contract.js
│   │   └── firebase.js
│   ├── App.jsx
│   └── index.css
└── README.md
```

## 🔧 Tech Stack

| Technology | Purpose |
|-----------|---------|
| React + Vite | Frontend framework |
| Ethers.js v6 | Ethereum interaction |
| Solidity 0.8.19 | Smart contract |
| Sepolia Testnet | Test network |
| Firebase RTDB | IoT trigger simulation |
| Tailwind CSS v3 | Styling |
| Framer Motion | Animations |

## 🌐 Key Blockchain Concepts

- **Smart Contract**: Self-executing code on the blockchain
- **MetaMask Wallet**: Your decentralized identity (no username/password)
- **Wei**: Smallest ETH unit (1 ETH = 10¹⁸ wei)
- **Gas**: Fee for running code on-chain
- **TX Hash**: Your immutable blockchain receipt
- **BrowserProvider**: Ethers.js v6 wraps `window.ethereum` (MetaMask)
- **ABI**: Interface spec telling Ethers.js how to call contract functions
