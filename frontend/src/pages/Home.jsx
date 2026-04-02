import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Home = ({ contract, account }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMarketplaceItems = async () => {
    if (!contract) return;
    try {
      const itemCountStr = await contract.itemCount();
      const itemCount = Number(itemCountStr);
      let itemsArray = [];

      for (let i = 1; i <= itemCount; i++) {
        const item = await contract.items(i);
        if (!item.sold) {
          // get uri
          const uri = await contract.tokenURI(item.tokenId);
          
          let meta = {};
          try {
            if(uri.startsWith('data:application/json;base64,')) {
                meta = JSON.parse(atob(uri.replace('data:application/json;base64,', '')));
            } else if(uri.startsWith('http')) {
              const res = await fetch(uri);
              meta = await res.json();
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
            seller: item.seller,
            name: meta.name,
            description: meta.description,
            image: meta.image
          });
        }
      }
      setItems(itemsArray);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const buyMarketItem = async (item) => {
    if(!contract) return;
    try {
      const tx = await contract.purchaseItem(item.itemId, { value: item.totalPrice });
      await tx.wait();
      loadMarketplaceItems();
    } catch (error) {
      console.error("Error purchasing item: ", error);
      alert("Purchase failed. See console.");
    }
  };

  useEffect(() => {
    if(contract) {
       loadMarketplaceItems();
    } else {
       setLoading(false);
    }
  }, [contract]);

  if (!contract) return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2 className="neon-text">Connect wallet to explore</h2>
    </div>
  );

  if (loading) return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2 className="neon-text">Loading items...</h2>
    </div>
  );

  if (items.length === 0) return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2 className="neon-text">No items listed yet</h2>
    </div>
  );

  return (
    <div className="nft-grid">
      {items.map((item, idx) => (
        <div key={idx} className="glass-card nft-card">
          <img src={item.image} alt="NFT" className="nft-image" onError={(e) => { e.target.onerror = null; e.target.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNTAiIGhlaWdodD0iMjUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMmIyYjM2IiAvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzlkNGVkZCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TkZUPC90ZXh0Pjwvc3ZnPg=='; }} />
          <div className="nft-info">
            <h3>{item.name}</h3>
            <p style={{ color: 'var(--text-muted)' }}>{item.description}</p>
            <div className="nft-price neon-text">
              {ethers.formatEther(item.totalPrice)} ETH
            </div>
            <button className="neon-btn" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => buyMarketItem(item)}>
              Buy Now
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Home;
