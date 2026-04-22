<h1 align="center">MahinsNFT Marketplace 🎨💎</h1>

<p align="center">
  <em>A state-of-the-art decentralized NFT Marketplace with a pristine Neon Glassmorphism design, created for my friend's capstone :3</em>
</p>

---

## ✨ Features

- **Backend:** Solidity Smart Contracts powered by Hardhat (ERC-721 Token Standard & Custom Marketplace Logic).
- **Frontend:** React + Vite using Ethers.js for Web3 wallet connectivity.
- **Design:** Premium interactive Dark Mode aesthetics built from scratch with Vanilla CSS.

---

## 🚀 Getting Started

To spin up your marketplace with the requested "dummy currency", follow these three terminal commands:

> [!CAUTION]
> You must run these three steps in **three separate terminals** simultaneously, keeping them open.

### 1. Start the Local Blockchain (Terminal 1)
Open a terminal and navigate to the `backend` folder, then run the local Hardhat Node. This will spin up a local blockchain and give you several accounts with 10,000 Fake ETH each!

```bash
cd backend
npx hardhat node
```
*(Keep this terminal running!)*

### 2. Deploy your Smart Contract (Terminal 2)
In a new terminal, while your node is running, deploy the marketplace contract to your new local blockchain:

```bash
cd backend
npx hardhat run scripts/deploy.js --network localhost
```
*This will automatically save your contract's deployed address to the Frontend.*

### 3. Start the Frontend (Terminal 3)
Finally, start up your React Website:

```bash
cd frontend
npm run dev
```

---

## 🦊 How to use the Dummy Currency in MetaMask

> [!TIP]
> To buy NFTs from your own platform without real money, you will connect MetaMask to your new local blockchain!

1. Open your **MetaMask** browser extension.
2. Click the Network Dropdown at the top left, and select/add **Localhost 8545**.
   - *Current Chain ID for Hardhat is `31337`.*
3. In **Terminal 1** (where you ran `npx hardhat node`), you'll see a list of Accounts and Private Keys.
4. In MetaMask, click your account avatar (top right) -> **Import Account**.
5. Paste any of the generated Private Keys from your terminal. That account will instantly reflect **10,000 ETH**!
6. You can now freely Mint, List, and Purchase NFTs within your marketplace. Enjoy your web3 application!
