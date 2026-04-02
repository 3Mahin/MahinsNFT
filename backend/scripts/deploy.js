const hre = require("hardhat");
const fs = require('fs');

async function main() {
  const NFTMarketplace = await hre.ethers.getContractFactory("NFTMarketplace");
  const nftMarketplace = await NFTMarketplace.deploy();
  await nftMarketplace.waitForDeployment();

  const address = await nftMarketplace.getAddress();
  console.log("NFTMarketplace deployed to:", address);

  // Save the contract address to frontend
  const dir = __dirname + '/../../frontend/src/backend';
  if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(
    dir + '/contractAddress.json',
    JSON.stringify({ address: address }, undefined, 2)
  );
  console.log("Saved contract address to frontend.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
