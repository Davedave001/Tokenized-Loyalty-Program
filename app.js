import { HederaService } from './hedera-service.js';

class LoyaltyApp {
    constructor() {
        this.hederaService = new HederaService();
        this.hashpack = null;
        this.accountId = null;
        this.tokenId = null;
        this.isConnected = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.checkHashPack();
    }

    initializeElements() {
        // Wallet elements
        this.connectWalletBtn = document.getElementById('connect-wallet-btn');
        this.walletStatus = document.getElementById('wallet-status');
        this.walletInfo = document.getElementById('wallet-info');
        this.accountIdSpan = document.getElementById('account-id');
        this.hbarBalanceSpan = document.getElementById('hbar-balance');

        // Token elements
        this.createTokenBtn = document.getElementById('create-token-btn');
        this.checkTokenBtn = document.getElementById('check-token-btn');
        this.tokenStatus = document.getElementById('token-status');
        this.tokenInfo = document.getElementById('token-info');
        this.tokenIdSpan = document.getElementById('token-id');
        this.tokenNameSpan = document.getElementById('token-name');
        this.tokenSymbolSpan = document.getElementById('token-symbol');
        this.tokenBalanceSpan = document.getElementById('token-balance');
        this.tokenSymbolDisplay = document.getElementById('token-symbol-display');

        // Earn elements
        this.earnAttendanceBtn = document.getElementById('earn-attendance-btn');
        this.earnLearningBtn = document.getElementById('earn-learning-btn');

        // Transfer elements
        this.recipientAccountInput = document.getElementById('recipient-account');
        this.transferAmountInput = document.getElementById('transfer-amount');
        this.transferBtn = document.getElementById('transfer-btn');

        // Message area
        this.messageArea = document.getElementById('message-area');
    }

    setupEventListeners() {
        this.connectWalletBtn.addEventListener('click', () => this.connectWallet());
        this.createTokenBtn.addEventListener('click', () => this.createToken());
        this.checkTokenBtn.addEventListener('click', () => this.checkTokenBalance());
        this.earnAttendanceBtn.addEventListener('click', () => this.earnTokens('attendance', 10));
        this.earnLearningBtn.addEventListener('click', () => this.earnTokens('learning', 50));
        this.transferBtn.addEventListener('click', () => this.transferTokens());
    }

    checkHashPack() {
        if (typeof window.hashpack !== 'undefined') {
            this.hashpack = window.hashpack;
            this.showMessage('HashPack wallet detected!', 'info');
        } else {
            this.showMessage('Please install HashPack wallet extension to use this app.', 'error');
            this.connectWalletBtn.disabled = true;
        }
    }

    async connectWallet() {
        try {
            if (!this.hashpack) {
                this.showMessage('HashPack wallet not found. Please install the extension.', 'error');
                return;
            }

            this.showMessage('Connecting to HashPack...', 'info');

            // Request connection
            const response = await this.hashpack.request({
                method: 'connect',
                params: {}
            });

            if (response && response.accountId) {
                this.accountId = response.accountId;
                this.isConnected = true;
                
                // Update UI
                this.walletStatus.innerHTML = '<p>Connected</p>';
                this.walletStatus.className = 'wallet-status status-connected';
                this.accountIdSpan.textContent = this.accountId;
                this.walletInfo.classList.remove('hidden');
                
                // Get balance
                await this.updateHbarBalance();
                
                // Enable buttons
                this.createTokenBtn.disabled = false;
                this.checkTokenBtn.disabled = false;
                this.earnAttendanceBtn.disabled = false;
                this.earnLearningBtn.disabled = false;
                this.recipientAccountInput.disabled = false;
                this.transferAmountInput.disabled = false;
                
                this.connectWalletBtn.textContent = 'Connected';
                this.connectWalletBtn.disabled = true;
                
                // Check if token already exists in localStorage
                const storedTokenId = localStorage.getItem('loyaltyTokenId');
                if (storedTokenId) {
                    this.tokenId = storedTokenId;
                    await this.loadTokenInfo();
                }
                
                this.showMessage('Wallet connected successfully!', 'success');
            }
        } catch (error) {
            console.error('Error connecting wallet:', error);
            this.showMessage('Failed to connect wallet: ' + error.message, 'error');
        }
    }

    async updateHbarBalance() {
        try {
            if (!this.hashpack || !this.accountId) return;

            const response = await this.hashpack.request({
                method: 'getAccountBalance',
                params: {
                    accountId: this.accountId
                }
            });

            if (response && response.balance) {
                // Convert tinybars to hbars
                const hbars = (response.balance / 100000000).toFixed(2);
                this.hbarBalanceSpan.textContent = hbars;
            }
        } catch (error) {
            console.error('Error updating balance:', error);
        }
    }

    async createToken() {
        try {
            if (!this.isConnected) {
                this.showMessage('Please connect your wallet first.', 'error');
                return;
            }

            this.showMessage('Creating loyalty token... Please approve the transaction in HashPack.', 'info');
            this.createTokenBtn.disabled = true;

            try {
                // Use HashPack to create token transaction
                // HashPack SDK integration for token creation
                const transaction = {
                    type: 'TOKEN_CREATE',
                    params: {
                        name: 'Loyalty Points',
                        symbol: 'LOYALTY',
                        decimals: 0,
                        initialSupply: 1000000,
                        treasuryAccountId: this.accountId,
                        supplyType: 'INFINITE'
                    }
                };

                // Request transaction signing through HashPack
                const response = await this.hashpack.request({
                    method: 'sendTransaction',
                    params: {
                        transaction: transaction
                    }
                });

                if (response && response.tokenId) {
                    this.tokenId = response.tokenId;
                    localStorage.setItem('loyaltyTokenId', response.tokenId);
                    await this.loadTokenInfo();
                    this.showMessage('Loyalty token created successfully!', 'success');
                } else {
                    // Fallback to demo mode if HashPack transaction fails
                    this.showMessage('Using demo mode. Install HashPack for real transactions.', 'info');
                    const mockTokenId = `0.0.${Math.floor(Math.random() * 1000000)}`;
                    this.tokenId = mockTokenId;
                    localStorage.setItem('loyaltyTokenId', mockTokenId);
                    await this.loadTokenInfo();
                    this.showMessage('Demo token created. Connect HashPack for real token creation.', 'info');
                }
            } catch (hashpackError) {
                // Fallback to demo mode
                console.log('HashPack transaction not available, using demo mode:', hashpackError);
                const mockTokenId = `0.0.${Math.floor(Math.random() * 1000000)}`;
                this.tokenId = mockTokenId;
                localStorage.setItem('loyaltyTokenId', mockTokenId);
                await this.loadTokenInfo();
                this.showMessage('Demo token created. For real transactions, ensure HashPack is properly configured.', 'info');
            }
        } catch (error) {
            console.error('Error creating token:', error);
            this.showMessage('Failed to create token: ' + error.message, 'error');
            this.createTokenBtn.disabled = false;
        }
    }

    async loadTokenInfo() {
        if (!this.tokenId) return;

        this.tokenStatus.innerHTML = '<p>Token created</p>';
        this.tokenStatus.className = 'token-status status-token-created';
        
        this.tokenIdSpan.textContent = this.tokenId;
        this.tokenNameSpan.textContent = 'Loyalty Points';
        this.tokenSymbolSpan.textContent = 'LOYALTY';
        this.tokenSymbolDisplay.textContent = 'LOYALTY';
        
        this.tokenInfo.classList.remove('hidden');
        
        // Check balance
        await this.checkTokenBalance();
    }

    async checkTokenBalance() {
        try {
            if (!this.tokenId) {
                this.showMessage('Token not created yet. Please create a token first.', 'error');
                return;
            }

            // Try to get real balance from HashPack first
            try {
                if (this.hashpack && this.accountId) {
                    const response = await this.hashpack.request({
                        method: 'getAccountBalance',
                        params: {
                            accountId: this.accountId,
                            tokenId: this.tokenId
                        }
                    });

                    if (response && response.balance !== undefined) {
                        const balance = response.balance;
                        this.tokenBalanceSpan.textContent = balance;
                        this.showMessage(`Token balance: ${balance} LOYALTY`, 'info');
                        return;
                    }
                }
            } catch (hashpackError) {
                console.log('HashPack balance query not available, using demo mode:', hashpackError);
            }

            // Fallback to localStorage for demo
            let balance = parseInt(localStorage.getItem(`tokenBalance_${this.accountId}`) || '0');
            this.tokenBalanceSpan.textContent = balance;
            this.showMessage(`Token balance: ${balance} LOYALTY (demo mode)`, 'info');
        } catch (error) {
            console.error('Error checking token balance:', error);
            this.showMessage('Failed to check token balance: ' + error.message, 'error');
        }
    }

    async earnTokens(action, amount) {
        try {
            if (!this.isConnected || !this.tokenId) {
                this.showMessage('Please connect wallet and create token first.', 'error');
                return;
            }

            this.showMessage(`Processing ${action} reward... Please approve in HashPack if prompted.`, 'info');

            const actionName = action === 'attendance' ? 'attendance' : 'learning module completion';

            // Try to use HashPack for real token minting/transfer
            try {
                if (this.hashpack && this.tokenId) {
                    // Mint tokens to treasury, then transfer to user
                    // Note: This requires the account to be the treasury or have minting permissions
                    const mintTransaction = {
                        type: 'TOKEN_MINT',
                        params: {
                            tokenId: this.tokenId,
                            amount: amount
                        }
                    };

                    const transferTransaction = {
                        type: 'TOKEN_TRANSFER',
                        params: {
                            tokenId: this.tokenId,
                            transfers: [
                                { accountId: this.accountId, amount: amount }
                            ]
                        }
                    };

                    // Attempt to execute transactions through HashPack
                    await this.hashpack.request({
                        method: 'sendTransaction',
                        params: {
                            transaction: mintTransaction
                        }
                    });

                    await this.hashpack.request({
                        method: 'sendTransaction',
                        params: {
                            transaction: transferTransaction
                        }
                    });

                    // Update balance after transaction
                    await this.checkTokenBalance();
                    this.showMessage(`Earned ${amount} tokens for ${actionName}!`, 'success');
                    return;
                }
            } catch (hashpackError) {
                console.log('HashPack transaction not available, using demo mode:', hashpackError);
            }

            // Fallback to demo mode
            const currentBalance = parseInt(localStorage.getItem(`tokenBalance_${this.accountId}`) || '0');
            const newBalance = currentBalance + amount;
            localStorage.setItem(`tokenBalance_${this.accountId}`, newBalance.toString());
            
            // Update UI
            this.tokenBalanceSpan.textContent = newBalance;
            this.showMessage(`Earned ${amount} tokens for ${actionName}! New balance: ${newBalance} LOYALTY (demo mode)`, 'success');
        } catch (error) {
            console.error('Error earning tokens:', error);
            this.showMessage('Failed to earn tokens: ' + error.message, 'error');
        }
    }

    async transferTokens() {
        try {
            if (!this.isConnected || !this.tokenId) {
                this.showMessage('Please connect wallet and create token first.', 'error');
                return;
            }

            const recipientId = this.recipientAccountInput.value.trim();
            const amount = parseInt(this.transferAmountInput.value);

            if (!recipientId || !amount || amount <= 0) {
                this.showMessage('Please enter valid recipient and amount.', 'error');
                return;
            }

            // Validate account ID format
            if (!/^0\.0\.\d+$/.test(recipientId)) {
                this.showMessage('Invalid account ID format. Use format: 0.0.123456', 'error');
                return;
            }

            // Check balance (try real balance first, then fallback to demo)
            let currentBalance = 0;
            try {
                if (this.hashpack && this.accountId && this.tokenId) {
                    const balanceResponse = await this.hashpack.request({
                        method: 'getAccountBalance',
                        params: {
                            accountId: this.accountId,
                            tokenId: this.tokenId
                        }
                    });
                    if (balanceResponse && balanceResponse.balance !== undefined) {
                        currentBalance = balanceResponse.balance;
                    }
                }
            } catch (e) {
                currentBalance = parseInt(localStorage.getItem(`tokenBalance_${this.accountId}`) || '0');
            }

            if (currentBalance === 0) {
                currentBalance = parseInt(localStorage.getItem(`tokenBalance_${this.accountId}`) || '0');
            }
            
            if (amount > currentBalance) {
                this.showMessage('Insufficient balance.', 'error');
                return;
            }

            this.showMessage(`Transferring ${amount} tokens to ${recipientId}... Please approve in HashPack.`, 'info');

            // Try to use HashPack for real transfer
            try {
                if (this.hashpack && this.tokenId) {
                    const transferTransaction = {
                        type: 'TOKEN_TRANSFER',
                        params: {
                            tokenId: this.tokenId,
                            transfers: [
                                { accountId: this.accountId, amount: -amount },
                                { accountId: recipientId, amount: amount }
                            ]
                        }
                    };

                    const response = await this.hashpack.request({
                        method: 'sendTransaction',
                        params: {
                            transaction: transferTransaction
                        }
                    });

                    if (response && response.success) {
                        // Update UI
                        await this.checkTokenBalance();
                        this.recipientAccountInput.value = '';
                        this.transferAmountInput.value = '';
                        this.showMessage(`Successfully transferred ${amount} tokens to ${recipientId}!`, 'success');
                        return;
                    }
                }
            } catch (hashpackError) {
                console.log('HashPack transaction not available, using demo mode:', hashpackError);
            }

            // Fallback to demo mode
            const newBalance = currentBalance - amount;
            localStorage.setItem(`tokenBalance_${this.accountId}`, newBalance.toString());
            
            // Update recipient balance (for demo)
            const recipientBalance = parseInt(localStorage.getItem(`tokenBalance_${recipientId}`) || '0');
            localStorage.setItem(`tokenBalance_${recipientId}`, (recipientBalance + amount).toString());
            
            // Update UI
            this.tokenBalanceSpan.textContent = newBalance;
            this.recipientAccountInput.value = '';
            this.transferAmountInput.value = '';
            
            this.showMessage(`Successfully transferred ${amount} tokens to ${recipientId}! (demo mode)`, 'success');
        } catch (error) {
            console.error('Error transferring tokens:', error);
            this.showMessage('Failed to transfer tokens: ' + error.message, 'error');
        }
    }

    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        
        this.messageArea.appendChild(messageDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LoyaltyApp();
});

// Listen for HashPack events
window.addEventListener('hashpack#initialized', () => {
    console.log('HashPack initialized');
});

