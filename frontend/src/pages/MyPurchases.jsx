import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const MyPurchases = ({ contract, account }) => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPurchasedItems = async () => {
    if (!contract || !account) return;
    try {
        const itemCountStr = await contract.itemCount();
        const itemCount = Number(itemCountStr);
        let itemsArray = [];

        for (let i = 1; i <= itemCount; i++) {
          const item = await contract.items(i);
          
          if (item.sold) {
              // Get current owner to verify
              const owner = await contract.ownerOf(item.tokenId);
              if (owner.toLowerCase() === account.toLowerCase()) {
                  const uri = await contract.tokenURI(item.tokenId);
                  
                  let meta = {};
                  try {
                      if(uri.startsWith('data:application/json;base64,')) {
                          meta = JSON.parse(atob(uri.replace('data:application/json;base64,', '')));
                      } else {
                          meta = { image: uri, name: `NFT #${item.tokenId}`, description: "Local Mock Image" };
                      }
                  } catch(e) {
                      meta = { image: uri, name: `NFT #${item.tokenId}`, description: "Local Mock Image" };
                  }

                  if (meta.image && meta.image.startsWith('local://')) {
                      meta.image = localStorage.getItem(meta.image) || '';
                  }

                  itemsArray.push({
                      totalPrice: await contract.getTotalPrice(item.itemId),
                      itemId: item.itemId,
                      tokenId: item.tokenId,
                      seller: item.seller,
                      name: meta.name,
                      description: meta.description,
                      image: meta.image
                  });
              }
          }
        }
        setPurchases(itemsArray);
    } catch(err) {
       console.error("Error loading purchases:", err);
    } finally {
       setLoading(false);
    }
  };

  const deleteNFT = async (item) => {
    if (!contract || !account) return;
    try {
      if (window.confirm("Are you sure you want to permanently delete this NFT?")) {
        const deadAddress = "0x000000000000000000000000000000000000dEaD";
        console.log("Burning NFT:", account, deadAddress, item.tokenId.toString());
        const tx = await contract.transferFrom(account, deadAddress, item.tokenId.toString());
        await tx.wait();
        
        // Remove local storage cached image to save browser space
        if (item.image && item.image.startsWith('local://')) {
            localStorage.removeItem(item.image);
        }

        alert("NFT deleted successfully!");
        loadPurchasedItems();
      }
    } catch (error) {
      console.error("Error deleting NFT: ", error);
      alert("Failed to delete NFT. See console.");
    }
  };

  useEffect(() => {
    if (contract && account) {
        loadPurchasedItems();
    } else {
        setLoading(false);
    }
  }, [contract, account])

  if(!account) {
    return <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2 className="neon-text">Connect wallet to view purchases</h2>
    </div>
  }

  if (loading) return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2 className="neon-text">Loading purchases...</h2>
    </div>
  );

  if (purchases.length === 0) return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2 className="neon-text">No purchases found</h2>
    </div>
  );

  return (
    <div>
        <h2 className="neon-text" style={{ marginBottom: '2rem' }}>My Collection</h2>
        <div className="nft-grid">
        {purchases.map((item, idx) => (
            <div key={idx} className="glass-card nft-card">
            <img src={item.image} alt="NFT" className="nft-image" onError={(e) => { e.target.onerror = null; e.target.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNTAiIGhlaWdodD0iMjUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMmIyYjM2IiAvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzlkNGVkZCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+T3duZWQ8L3RleHQ+PC9zdmc+'; }} />
            <div className="nft-info">
                <h3>{item.name}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{item.description}</p>
                <div className="nft-price" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Bought for {ethers.formatEther(item.totalPrice)} ETH
                </div>
                <button 
                  className="neon-btn" 
                  style={{ width: '100%', marginTop: '0.5rem', background: 'linear-gradient(45deg, #ff4d4d, #c9184a)', boxShadow: 'none' }} 
                  onClick={() => deleteNFT(item)}
                >
                  Delete
                </button>
            </div>
            </div>
        ))}
        </div>
    </div>
  );
};

export default MyPurchases;
