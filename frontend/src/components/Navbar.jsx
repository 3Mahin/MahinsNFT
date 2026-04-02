import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Navbar = ({ account, connectWallet, disconnectWallet }) => {
  const location = useLocation();
  const [balance, setBalance] = useState('0');

  useEffect(() => {
    const fetchBalance = async () => {
      if (account && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const bal = await provider.getBalance(account);
          setBalance(ethers.formatEther(bal));
        } catch (err) {
          console.error("Failed to fetch balance", err);
        }
      }
    };
    fetchBalance();
  }, [account]);

  return (
    <nav className="glass-card">
      <Link to="/" className="nav-logo neon-text">Mahin's NFT</Link>

      <div className="nav-links">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Explore</Link>
        <Link to="/create" className={location.pathname === '/create' ? 'active' : ''}>Create</Link>
        <Link to="/my-purchases" className={location.pathname === '/my-purchases' ? 'active' : ''}>My Purchases</Link>
      </div>

      <div className="wallet-info" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {account ? (
          <>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block' }}>Balance</span>
              <div className="neon-text" style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{parseFloat(balance).toFixed(4)} ETH</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <button className="neon-btn" disabled style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                {account.slice(0, 6) + '...' + account.slice(-4)}
              </button>
              <button
                className="neon-btn"
                onClick={disconnectWallet}
                style={{ background: 'transparent', border: '1px solid var(--neon-purple)', padding: '4px 16px', fontSize: '0.7rem', color: 'var(--neon-purple)', boxShadow: 'none' }}
              >
                Disconnect
              </button>
            </div>
          </>
        ) : (
          <button className="neon-btn" onClick={connectWallet}>
            Connect Wallet
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
