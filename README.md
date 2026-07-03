# 🏡 LandChain — Blockchain-Based Land Registry System

LandChain is a full-stack decentralized application (dApp) that digitizes land record management using blockchain technology, aiming to eliminate the tampering and fraud common in India's paper-based land registry system.

🔗 **Live Demo:** [landchain-lyart.vercel.app](https://landchain-lyart.vercel.app)

## 🧩 Problem
Land records in India are largely paper-based and centrally controlled, making them vulnerable to tampering, duplication, and fraud. LandChain proposes a blockchain-backed alternative where every land registration and ownership transfer is recorded immutably.

## ⚙️ Tech Stack
- **Smart Contracts:** Solidity (^0.8.28)
- **Development Framework:** Hardhat 3 (with Ignition deployment modules)
- **Frontend:** React + Vite
- **Blockchain Interaction:** Ethers.js
- **Wallet:** MetaMask
- **Network:** Ethereum Sepolia Testnet
- **Deployment:** Vercel

## ✨ Features
- On-chain land registration with immutable ownership records
- Secure ownership transfer between registered users
- MetaMask wallet integration (desktop + mobile)
- Real-time transaction verification on Sepolia testnet

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MetaMask wallet (browser or mobile)
- Sepolia testnet ETH (via faucet)

### Installation
\`\`\`bash
git clone https://github.com/kishoreweb3/landchain.git
cd landchain
npm install
\`\`\`

### Run locally
\`\`\`bash
# Start local Hardhat node
npx hardhat node

# Deploy contracts (in a new terminal)
npx hardhat ignition deploy ./ignition/modules/LandChain.js --network localhost

# Start frontend
npm run dev
\`\`\`

## 🧠 What I Learned
Building LandChain end-to-end taught me core Solidity concepts (mappings, function visibility, state management), smart contract deployment workflows with Hardhat Ignition, and how to debug real MetaMask/network mismatch issues during testnet deployment.

## 📌 Roadmap
- IPFS integration for document storage (Pinata)
- Admin dashboard for government verification workflows
- Multi-signature approval for high-value transfers

## 👤 Author
**Kishore** — Web3 Developer  
[Fiverr](#) • [LinkedIn](#)