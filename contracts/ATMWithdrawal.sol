// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ATMWithdrawal
 * @author DecentraATM Project
 * @notice A decentralized ATM system smart contract that manages user registration,
 *         fund deposits, and secure withdrawals on the blockchain.
 * @dev Deploy this contract on Sepolia testnet via Remix IDE.
 *      The deploying address becomes the owner with admin privileges.
 *      Educational project — not for production use.
 */
contract ATMWithdrawal {
    // ─── State Variables ────────────────────────────────────────────────────────

    /// @notice The owner of the contract (deployer). Only the owner can register users.
    address public owner;

    /// @notice Tracks which addresses are registered to use the ATM.
    ///         Only registered users can withdraw funds.
    mapping(address => bool) public registeredUsers;

    /// @notice On-chain balance for each registered user (in wei).
    ///         Users must deposit before they can withdraw.
    mapping(address => uint256) public balances;

    // ─── Events ─────────────────────────────────────────────────────────────────

    /**
     * @notice Emitted when a user successfully requests a withdrawal.
     * @param user      The address of the user who withdrew funds.
     * @param amount    The amount withdrawn in wei.
     * @param timestamp Unix timestamp of the withdrawal (block.timestamp).
     */
    event WithdrawalRequested(address indexed user, uint256 amount, uint256 timestamp);

    /**
     * @notice Emitted when a new user is registered.
     * @param user The address of the newly registered user.
     */
    event UserRegistered(address indexed user);

    /**
     * @notice Emitted when a user deposits funds into the contract.
     * @param user   The depositing address.
     * @param amount The amount deposited in wei.
     */
    event FundsDeposited(address indexed user, uint256 amount);

    // ─── Modifiers ────────────────────────────────────────────────────────────

    /**
     * @dev Restricts function access to the contract owner only.
     *      Reverts if called by any other address.
     */
    modifier onlyOwner() {
        require(msg.sender == owner, "ATMWithdrawal: caller is not the owner");
        _;
    }

    /**
     * @dev Restricts function access to registered users only.
     *      Reverts if the caller is not in the registeredUsers mapping.
     */
    modifier onlyRegistered() {
        require(registeredUsers[msg.sender], "ATMWithdrawal: user not registered");
        _;
    }

    // ─── Constructor ──────────────────────────────────────────────────────────

    /**
     * @notice Deploys the ATMWithdrawal contract.
     * @dev Sets the deploying address as the contract owner.
     *      This is the address that will have admin privileges to register users.
     */
    constructor() {
        // The address that deploys this contract becomes the owner
        owner = msg.sender;
    }

    // ─── Admin Functions ─────────────────────────────────────────────────────

    /**
     * @notice Registers a user address to allow them to use the ATM.
     * @dev Only the contract owner can register users.
     *      In a real system, this would be triggered after biometric verification.
     *      The IoT device (ESP32) would send a transaction through an oracle to register users.
     * @param user The Ethereum wallet address to register.
     */
    function registerUser(address user) external onlyOwner {
        // Validate that the address is not already registered
        require(!registeredUsers[user], "ATMWithdrawal: user already registered");
        // Validate that the address is not the zero address
        require(user != address(0), "ATMWithdrawal: invalid address");

        // Mark the user as registered
        registeredUsers[user] = true;

        emit UserRegistered(user);
    }

    // ─── User Functions ───────────────────────────────────────────────────────

    /**
     * @notice Deposits ETH into the caller's on-chain ATM balance.
     * @dev This is a payable function — send ETH along with the transaction.
     *      In the demo, users can run this via Remix IDE to add funds to their account.
     *      The deposited amount (msg.value) is added to the caller's balance mapping.
     *
     * Example: To deposit 0.01 ETH, send 0.01 ETH with this transaction.
     */
    function depositFunds() external payable {
        // msg.value is the ETH sent with the transaction (in wei)
        require(msg.value > 0, "ATMWithdrawal: must deposit a positive amount");

        // Add deposited amount to caller's balance
        balances[msg.sender] += msg.value;

        emit FundsDeposited(msg.sender, msg.value);
    }

    /**
     * @notice Withdraws a specified amount of ETH from the caller's balance.
     * @dev Checks: caller must be registered, must have sufficient balance.
     *      Uses the "Checks-Effects-Interactions" pattern to prevent reentrancy.
     *      After withdrawal, the IoT trigger is handled off-chain via Firebase.
     * @param amount The amount to withdraw in wei.
     *               For demo: 500 wei = ₹500 equivalent in the UI.
     */
    function withdraw(uint256 amount) external onlyRegistered {
        // ── Checks ──────────────────────────────────────────────────────────────
        require(amount > 0, "ATMWithdrawal: withdrawal amount must be positive");
        require(balances[msg.sender] >= amount, "ATMWithdrawal: insufficient balance");

        // ── Effects ─────────────────────────────────────────────────────────────
        // Deduct balance BEFORE sending ETH to prevent reentrancy attacks
        balances[msg.sender] -= amount;

        // Emit event BEFORE transfer (effects before interactions)
        emit WithdrawalRequested(msg.sender, amount, block.timestamp);

        // ── Interactions ─────────────────────────────────────────────────────────
        // Transfer ETH to the user's wallet
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "ATMWithdrawal: ETH transfer failed");
    }

    /**
     * @notice Returns the on-chain ATM balance of the calling address.
     * @dev This is a view function — no gas cost when called externally (read-only).
     *      In the UI, this value is displayed in the withdrawal step.
     * @return The caller's balance in wei.
     */
    function getBalance() external view returns (uint256) {
        return balances[msg.sender];
    }

    /**
     * @notice Checks if a given address is registered to use the ATM.
     * @dev Useful for the frontend to verify registration before attempting withdrawal.
     * @param user The address to check.
     * @return True if the address is registered, false otherwise.
     */
    function isRegistered(address user) external view returns (bool) {
        return registeredUsers[user];
    }

    /**
     * @notice Returns the total ETH held by this contract.
     * @dev This is the sum of all user deposits minus withdrawals.
     * @return The contract's ETH balance in wei.
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
