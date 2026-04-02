import { useState } from 'react';
import { ethers } from 'ethers';

const Create = ({ contract }) => {
  const [imageURL, setImageURL] = useState('');
  const [price, setPrice] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isMinting, setIsMinting] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageURL(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const mintThenList = async (e) => {
    e.preventDefault();
    if (!imageURL || !price || !name || !description || !contract) return;
    
    setIsMinting(true);
    try {
      // Store the huge image blob in the browser's localStorage to bypass Blockchain Gas Limits natively
      const localImageId = 'local://' + Date.now();
      try {
        localStorage.setItem(localImageId, imageURL);
      } catch (err) {
        alert("Image file is too large! Please select an image under 4MB.");
        setIsMinting(false);
        return;
      }

      // Mock JSON metadata mapping to the local reference
      const metadata = JSON.stringify({
        image: localImageId,
        name,
        description
      });
      const metadataURI = `data:application/json;base64,${btoa(metadata)}`;

      const listingPrice = ethers.parseEther(price.toString());
      
      const tx = await contract.mintAndList(metadataURI, listingPrice);
      await tx.wait();
      
      alert("NFT minted and listed successfully!");
      setImageURL('');
      setPrice('');
      setName('');
      setDescription('');
    } catch (error) {
      console.error("Minting failed", error);
      alert("Minting failed. Details in console.");
    } finally {
       setIsMinting(false);
    }
  };

  if(!contract) {
      return <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <h2 className="neon-text">Connect wallet to create</h2>
      </div>
  }

  return (
    <div className="glass-card create-form">
      <h2 className="neon-text" style={{ margin: 0, textAlign: 'center' }}>Mint New NFT</h2>
      
      <form onSubmit={mintThenList} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label>Upload Display Image</label>
          <input 
            type="file" 
            accept="image/*"
            onChange={handleImageUpload}
            required
          />
          {imageURL && <img src={imageURL} alt="Preview" style={{ maxWidth: '200px', marginTop: '10px', borderRadius: '8px' }} />}
        </div>
        
        <div>
          <label>Name</label>
          <input 
            type="text" 
            placeholder="NFT Name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Description</label>
          <textarea 
            placeholder="NFT Description" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows="3"
          />
        </div>

        <div>
          <label>Price (ETH)</label>
          <input 
            type="number" 
            step="0.001"
            placeholder="e.g. 0.05" 
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="neon-btn" disabled={isMinting}>
          {isMinting ? "Minting & Listing..." : "Create & List NFT"}
        </button>
      </form>
    </div>
  );
};

export default Create;
