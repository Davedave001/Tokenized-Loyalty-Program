/**
 * Example usage of HederaService for backend operations
 * 
 * This example shows how to use the HederaService class directly
 * with private keys for server-side operations.
 * 
 * Note: Never expose private keys in frontend code!
 */

import { HederaService } from './hedera-service.js';

async function exampleUsage() {
    // Initialize the service
    const hederaService = new HederaService();
    
    // Replace with your actual account ID and private key
    const accountId = "0.0.123456";
    const privateKey = "302e020100300506032b657004220420..."; // Your private key
    const network = "testnet"; // or "mainnet"
    
    try {
        // Initialize client
        await hederaService.initialize(accountId, privateKey, network);
        console.log("Hedera client initialized");
        
        // Get account balance
        const balance = await hederaService.getAccountBalance();
        console.log(`Account balance: ${balance} tinybars`);
        
        // Create a token
        const tokenId = await hederaService.createToken(
            "Loyalty Points",
            "LOYALTY",
            1000000, // initial supply
            0        // decimals
        );
        console.log(`Token created: ${tokenId}`);
        
        // Get token balance
        const tokenBalance = await hederaService.getTokenBalance(accountId, tokenId);
        console.log(`Token balance: ${tokenBalance}`);
        
        // Mint new tokens
        await hederaService.mintToken(tokenId, 1000);
        console.log("Minted 1000 tokens");
        
        // Transfer tokens to another account
        const recipientId = "0.0.789012";
        
        // First, recipient must associate the token (they need to do this)
        // Then transfer
        await hederaService.transferToken(recipientId, tokenId, 100);
        console.log(`Transferred 100 tokens to ${recipientId}`);
        
        // Award tokens (mint and transfer in one operation)
        await hederaService.awardTokens(recipientId, tokenId, 50);
        console.log(`Awarded 50 tokens to ${recipientId}`);
        
    } catch (error) {
        console.error("Error:", error);
    }
}

// Uncomment to run:
// exampleUsage();

