/**
 * @file contract.js
 * @description Ethers.js v6 contract interface for the ATMWithdrawal smart contract.
 *
 * After deploying ATMWithdrawal.sol on Sepolia via Remix IDE,
 * replace CONTRACT_ADDRESS below with your deployed contract address.
 *
 * ABI (Application Binary Interface): The ABI defines how to communicate with the
 * smart contract — what functions exist, their parameters, and return types.
 * Ethers.js uses the ABI to encode function calls into EVM bytecode.
 */

import { ethers } from 'ethers';

// ─── Contract Address ────────────────────────────────────────────────────────
// TODO: Replace this with your deployed contract address on Sepolia testnet.
// After deploying via Remix IDE, copy the contract address from the deployment output.
// Example: "0x1234567890AbcdEF1234567890AbCdef12345678"
export const CONTRACT_ADDRESS = "0x438e95F78A0EE7384633b439eBb3580554275482";

// Sepolia testnet Etherscan base URL for building transaction links
export const ETHERSCAN_BASE_URL = "https://sepolia.etherscan.io";

// ─── Contract ABI ────────────────────────────────────────────────────────────
// ABI generated from ATMWithdrawal.sol
// This array describes every external/public function and event in the contract.
// When you interact with a function, Ethers.js uses the ABI to serialize your
// JavaScript arguments into the format the EVM (Ethereum Virtual Machine) expects.
export const CONTRACT_ABI = [
  // ── Events (indexed = searchable in transaction logs) ──
  {
    "type": "event",
    "name": "WithdrawalRequested",
    "inputs": [
      { "name": "user", "type": "address", "indexed": true },
      { "name": "amount", "type": "uint256", "indexed": false },
      { "name": "timestamp", "type": "uint256", "indexed": false }
    ]
  },
  {
    "type": "event",
    "name": "UserRegistered",
    "inputs": [
      { "name": "user", "type": "address", "indexed": true }
    ]
  },
  {
    "type": "event",
    "name": "FundsDeposited",
    "inputs": [
      { "name": "user", "type": "address", "indexed": true },
      { "name": "amount", "type": "uint256", "indexed": false }
    ]
  },

  // ── Constructor ──
  {
    "type": "constructor",
    "inputs": [],
    "stateMutability": "nonpayable"
  },

  // ── Admin Functions (owner only) ──
  {
    "type": "function",
    "name": "registerUser",
    "inputs": [{ "name": "user", "type": "address" }],
    "outputs": [],
    "stateMutability": "nonpayable"   // Modifies state → costs gas, requires wallet signature
  },

  // ── User Functions ──
  {
    "type": "function",
    "name": "depositFunds",
    "inputs": [],
    "outputs": [],
    "stateMutability": "payable"      // Payable = can receive ETH
  },
  {
    "type": "function",
    "name": "withdraw",
    "inputs": [{ "name": "amount", "type": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"   // Modifies state → costs gas
  },

  // ── View Functions (read-only, no gas cost) ──
  {
    "type": "function",
    "name": "getBalance",
    "inputs": [],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"         // Read-only → free call, no signature needed
  },
  {
    "type": "function",
    "name": "isRegistered",
    "inputs": [{ "name": "user", "type": "address" }],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getContractBalance",
    "inputs": [],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  },

  // ── Public State Variables (auto-generated getters) ──
  {
    "type": "function",
    "name": "owner",
    "inputs": [],
    "outputs": [{ "type": "address" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "registeredUsers",
    "inputs": [{ "name": "", "type": "address" }],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "balances",
    "inputs": [{ "name": "", "type": "address" }],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  }
];

// ─── Contract Factory ────────────────────────────────────────────────────────

/**
 * Creates an Ethers.js v6 Contract instance connected to the signer.
 *
 * Ethers.js v6 Concept:
 * - BrowserProvider: wraps MetaMask's window.ethereum to create an Ethers provider
 * - Signer: the user's wallet — used to sign and send transactions
 * - Contract: a JS object representing the smart contract — methods map to Solidity functions
 *
 * @param {ethers.Signer} signer - The Ethers.js signer from MetaMask
 * @returns {ethers.Contract} - Contract instance ready for function calls
 */
export function getContract(signer) {
  // ethers.Contract(address, abi, signerOrProvider)
  // - address: where the contract lives on the blockchain
  // - abi: the interface definition
  // - signer: the wallet that will sign transactions
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

/**
 * Creates a read-only Contract instance (no signer needed for view functions).
 *
 * @param {ethers.Provider} provider - The Ethers.js provider
 * @returns {ethers.Contract} - Read-only contract instance
 */
export function getReadOnlyContract(provider) {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

/**
 * Formats a wallet address for display (e.g., "0x1234...abcd").
 * Full addresses are 42 characters — we show first 6 and last 4.
 *
 * @param {string} address - Full Ethereum address
 * @returns {string} - Truncated display address
 */
export function formatAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Formats wei to a human-readable ETH string.
 * 1 ETH = 10^18 wei.
 *
 * @param {bigint|string} wei - Amount in wei
 * @param {number} decimals - Number of decimal places to show (default: 4)
 * @returns {string} - Formatted ETH string (e.g., "0.0500")
 */
export function formatEth(wei, decimals = 4) {
  if (!wei && wei !== 0n) return '0.0000';
  return parseFloat(ethers.formatEther(wei)).toFixed(decimals);
}

/**
 * Builds a Sepolia Etherscan link for a transaction.
 *
 * @param {string} txHash - The transaction hash
 * @returns {string} - Full Etherscan URL
 */
export function getEtherscanTxUrl(txHash) {
  return `${ETHERSCAN_BASE_URL}/tx/${txHash}`;
}

/**
 * Builds a Sepolia Etherscan link for the deployed contract.
 *
 * @returns {string} - Full Etherscan URL for the contract
 */
export function getEtherscanContractUrl() {
  return `${ETHERSCAN_BASE_URL}/address/${CONTRACT_ADDRESS}`;
}
