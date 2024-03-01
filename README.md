# Tokenized Loyalty Program

A simple tokenized loyalty program built with Hedera Hashgraph (HTS) and HashPack wallet integration. Users can earn tokens for actions like attendance and learning progress, and transfer tokens to other accounts.

## Features

- 🔗 **HashPack Wallet Integration**: Connect your HashPack wallet to interact with the Hedera network
- 🪙 **Token Creation**: Create a fungible loyalty token on Hedera
- 💰 **Token Balance**: Check your token balance
- 🎁 **Earn Tokens**: Earn tokens for:
  - Marking attendance (10 tokens)
  - Completing learning modules (50 tokens)
- 📤 **Token Transfers**: Transfer tokens to other Hedera accounts

## Prerequisites

1. **HashPack Wallet Extension**: Install the [HashPack wallet](https://www.hashpack.app/) browser extension
2. **Node.js**: Version 14 or higher
3. **Testnet Account**: Create a Hedera testnet account with some test HBAR

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npm start
   ```

3. **Open in Browser**:
   - Navigate to `http://localhost:8080`
   - Make sure HashPack wallet extension is installed and unlocked

## Usage

### 1. Connect Wallet
- Click "Connect HashPack Wallet"
- Approve the connection in HashPack popup
- Your account ID and HBAR balance will be displayed

### 2. Create Token
- Click "Create Loyalty Token"
- The token will be created on Hedera (requires signing transaction in HashPack)
- Token details will be displayed

### 3. Earn Tokens
- Click "Mark Attendance" to earn 10 tokens
- Click "Complete Module" to earn 50 tokens
- Your balance will update automatically

### 4. Transfer Tokens
- Enter recipient account ID (format: 0.0.123456)
- Enter amount to transfer
- Click "Transfer Tokens"
- Confirm transaction in HashPack

## Token Economics

- **Token Name**: Loyalty Points
- **Token Symbol**: LOYALTY
- **Initial Supply**: 1,000,000 tokens
- **Supply Type**: Infinite (can mint more tokens)
- **Decimals**: 0 (whole tokens only)

### Reward Structure
- **Attendance**: 10 LOYALTY tokens
- **Learning Module Completion**: 50 LOYALTY tokens

## Technical Details

### Hedera Features Used
- **HTS (Hedera Token Service)**: For creating and managing fungible tokens
- **Token Creation**: Creates a new fungible token with treasury account
- **Token Transfers**: Transfers tokens between accounts
- **Token Minting**: Mints new tokens for rewards

### Architecture
- **Frontend**: Vanilla JavaScript with modern ES6+ features
- **Hedera SDK**: `@hashgraph/sdk` for Hedera operations
- **Wallet Integration**: HashPack wallet for transaction signing

## Important Notes

⚠️ **This is a demonstration application**. The current implementation includes:
- **Demo Mode**: Uses localStorage for token balances when HashPack transactions aren't available
- **HashPack Integration**: Attempts to use HashPack for real transactions when available
- **Hedera SDK**: Includes `hedera-service.js` with full Hedera SDK functionality for backend use

### For Production Use:
- Implement proper error handling
- Verify HashPack API methods match the latest documentation
- Implement proper token association checks (recipients must associate tokens before receiving)
- Add rate limiting and security measures
- Store sensitive data securely
- Implement proper backend for token operations
- Use environment variables for network configuration (testnet/mainnet)
- Add transaction confirmation UI
- Implement proper transaction status tracking

### HashPack API Note:
The HashPack wallet API may vary. The current implementation attempts to use:
- `hashpack.request({ method: 'connect' })` - Wallet connection
- `hashpack.request({ method: 'sendTransaction' })` - Transaction signing
- `hashpack.request({ method: 'getAccountBalance' })` - Balance queries

Please refer to the [HashPack documentation](https://docs.hashpack.app/) for the latest API methods.

## Development

The application uses:
- `hedera-service.js`: Core Hedera operations (token creation, transfers, etc.)
- `app.js`: Main application logic and UI interactions
- `index.html`: User interface
- `styles.css`: Styling

## License

MIT

## Support

For issues or questions:
- Hedera Documentation: https://docs.hedera.com/
- HashPack Documentation: https://docs.hashpack.app/

