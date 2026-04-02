import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Create from './pages/Create';
import MyPurchases from './pages/MyPurchases';

import contractData from './backend/contractAddress.json';
import NFTMarketplaceArtifact from './backend/artifacts/contracts/NFTMarketplace.sol/NFTMarketplace.json';

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
        localStorage.setItem('isWalletConnected', 'true');
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        
        const marketplace = new ethers.Contract(
          contractData.address,
          NFTMarketplaceArtifact.abi,
          signer
        );
        
        setContract(marketplace);
      } catch (error) {
        console.error("User denied account access", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setContract(null);
    localStorage.removeItem('isWalletConnected');
  };

  const checkIfWalletIsConnected = async () => {
    if (window.ethereum && localStorage.getItem('isWalletConnected') === 'true') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const marketplace = new ethers.Contract(
            contractData.address,
            NFTMarketplaceArtifact.abi,
            signer
          );
          setAccount(accounts[0]);
          setContract(marketplace);
        }
      } catch (error) {
        console.error("Error checking wallet connection", error);
      }
    }
  };

  useEffect(() => {
    checkIfWalletIsConnected();

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          checkIfWalletIsConnected();
        } else {
          setAccount(null);
          setContract(null);
        }
      });
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="App">
        <Navbar account={account} connectWallet={connectWallet} disconnectWallet={disconnectWallet} />
        <div className="container">
          <Routes>
            <Route path="/" element={<Home contract={contract} account={account} />} />
            <Route path="/create" element={<Create contract={contract} />} />
            <Route path="/my-purchases" element={<MyPurchases contract={contract} account={account} />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
