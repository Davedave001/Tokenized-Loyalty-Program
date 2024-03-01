import { Client, TokenCreateTransaction, TokenType, TokenSupplyType, PrivateKey, AccountId, TokenId, TransferTransaction, AccountBalanceQuery, TokenAssociateTransaction, TokenMintTransaction } from "@hashgraph/sdk";

export class HederaService {
    constructor() {
        this.client = null;
        this.accountId = null;
        this.privateKey = null;
        this.tokenId = null;
        this.tokenSymbol = "LOYALTY";
        this.tokenName = "Loyalty Points";
    }

    /**
     * Initialize Hedera client with account credentials
     * @param {string} accountId - Account ID (e.g., "0.0.123456")
     * @param {string} privateKey - Private key in string format
     * @param {string} network - Network type: "testnet" or "mainnet"
     */
    async initialize(accountId, privateKey, network = "testnet") {
        try {
            this.accountId = AccountId.fromString(accountId);
            this.privateKey = PrivateKey.fromString(privateKey);
            
            this.client = Client.forName(network);
            this.client.setOperator(this.accountId, this.privateKey);
            
            return true;
        } catch (error) {
            console.error("Error initializing Hedera client:", error);
            throw error;
        }
    }

    /**
     * Get account balance in HBAR
     */
    async getAccountBalance() {
        try {
            const balance = await new AccountBalanceQuery()
                .setAccountId(this.accountId)
                .execute(this.client);
            
            return balance.hbars.toTinybars().toString();
        } catch (error) {
            console.error("Error getting account balance:", error);
            throw error;
        }
    }

    /**
     * Create a new fungible token
     * @param {string} tokenName - Name of the token
     * @param {string} tokenSymbol - Symbol of the token
     * @param {number} initialSupply - Initial supply of tokens
     * @param {number} decimals - Number of decimal places
     */
    async createToken(tokenName = this.tokenName, tokenSymbol = this.tokenSymbol, initialSupply = 1000000, decimals = 0) {
        try {
            const transaction = await new TokenCreateTransaction()
                .setTokenName(tokenName)
                .setTokenSymbol(tokenSymbol)
                .setTokenType(TokenType.FungibleCommon)
                .setDecimals(decimals)
                .setInitialSupply(initialSupply)
                .setTreasuryAccountId(this.accountId)
                .setSupplyType(TokenSupplyType.Infinite)
                .setSupplyKey(this.privateKey)
                .freezeWith(this.client);

            const signTx = await transaction.sign(this.privateKey);
            const txResponse = await signTx.execute(this.client);
            const receipt = await txResponse.getReceipt(this.client);
            
            this.tokenId = receipt.tokenId;
            return receipt.tokenId.toString();
        } catch (error) {
            console.error("Error creating token:", error);
            throw error;
        }
    }

    /**
     * Get token balance for an account
     * @param {string} accountId - Account ID to check balance for
     * @param {string} tokenId - Token ID to check balance for
     */
    async getTokenBalance(accountId, tokenId) {
        try {
            const balance = await new AccountBalanceQuery()
                .setAccountId(AccountId.fromString(accountId))
                .execute(this.client);
            
            const tokenBalance = balance.tokens.get(TokenId.fromString(tokenId));
            return tokenBalance ? tokenBalance.toNumber() : 0;
        } catch (error) {
            console.error("Error getting token balance:", error);
            throw error;
        }
    }

    /**
     * Associate a token with an account (required before receiving tokens)
     * @param {string} accountId - Account ID to associate token with
     * @param {string} tokenId - Token ID to associate
     * @param {string} privateKey - Private key of the account
     */
    async associateToken(accountId, tokenId, privateKey) {
        try {
            const accountIdObj = AccountId.fromString(accountId);
            const tokenIdObj = TokenId.fromString(tokenId);
            const privateKeyObj = PrivateKey.fromString(privateKey);

            const transaction = await new TokenAssociateTransaction()
                .setAccountId(accountIdObj)
                .setTokenIds([tokenIdObj])
                .freezeWith(this.client);

            const signTx = await transaction.sign(privateKeyObj);
            const txResponse = await signTx.execute(this.client);
            const receipt = await txResponse.getReceipt(this.client);
            
            return receipt.status.toString();
        } catch (error) {
            console.error("Error associating token:", error);
            throw error;
        }
    }

    /**
     * Transfer tokens from one account to another
     * @param {string} recipientId - Recipient account ID
     * @param {string} tokenId - Token ID to transfer
     * @param {number} amount - Amount of tokens to transfer
     */
    async transferToken(recipientId, tokenId, amount) {
        try {
            const transaction = await new TransferTransaction()
                .addTokenTransfer(
                    TokenId.fromString(tokenId),
                    this.accountId,
                    -amount
                )
                .addTokenTransfer(
                    TokenId.fromString(tokenId),
                    AccountId.fromString(recipientId),
                    amount
                )
                .freezeWith(this.client);

            const signTx = await transaction.sign(this.privateKey);
            const txResponse = await signTx.execute(this.client);
            const receipt = await txResponse.getReceipt(this.client);
            
            return receipt.status.toString();
        } catch (error) {
            console.error("Error transferring token:", error);
            throw error;
        }
    }

    /**
     * Mint new tokens (for rewards)
     * @param {string} tokenId - Token ID to mint
     * @param {number} amount - Amount of tokens to mint
     */
    async mintToken(tokenId, amount) {
        try {
            const transaction = await new TokenMintTransaction()
                .setTokenId(TokenId.fromString(tokenId))
                .setAmount(amount)
                .freezeWith(this.client);

            const signTx = await transaction.sign(this.privateKey);
            const txResponse = await signTx.execute(this.client);
            const receipt = await txResponse.getReceipt(this.client);
            
            return receipt.status.toString();
        } catch (error) {
            console.error("Error minting token:", error);
            throw error;
        }
    }

    /**
     * Award tokens to a user (mint and transfer)
     * @param {string} recipientId - Recipient account ID
     * @param {string} tokenId - Token ID to award
     * @param {number} amount - Amount of tokens to award
     */
    async awardTokens(recipientId, tokenId, amount) {
        try {
            // First mint the tokens to the treasury
            await this.mintToken(tokenId, amount);
            
            // Then transfer to the recipient
            await this.transferToken(recipientId, tokenId, amount);
            
            return "SUCCESS";
        } catch (error) {
            console.error("Error awarding tokens:", error);
            throw error;
        }
    }
}

