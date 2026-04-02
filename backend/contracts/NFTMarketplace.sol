// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract NFTMarketplace is ERC721URIStorage, ReentrancyGuard {
    uint256 public tokenCount;
    uint256 public itemCount;
    
    struct Item {
        uint256 itemId;
        address nft;
        uint256 tokenId;
        uint256 price;
        address payable seller;
        bool sold;
    }
    
    mapping(uint256 => Item) public items;
    
    event Offered(uint256 itemId, address indexed nft, uint256 tokenId, uint256 price, address indexed seller);
    event Bought(uint256 itemId, address indexed nft, uint256 tokenId, uint256 price, address indexed seller, address indexed buyer);

    constructor() ERC721("ArtMarket", "ARTM") {}

    // Mint a new NFT and list it
    function mintAndList(string memory _tokenURI, uint256 _price) external nonReentrant {
        require(_price > 0, "Price must be greater than zero");
        
        tokenCount++;
        _safeMint(msg.sender, tokenCount);
        _setTokenURI(tokenCount, _tokenURI);
        
        // Add item to marketplace
        itemCount++;
        items[itemCount] = Item(
            itemCount,
            address(this),
            tokenCount,
            _price,
            payable(msg.sender),
            false
        );
        
        emit Offered(itemCount, address(this), tokenCount, _price, msg.sender);
    }
    
    function purchaseItem(uint256 _itemId) external payable nonReentrant {
        uint256 _totalPrice = getTotalPrice(_itemId);
        Item storage item = items[_itemId];
        
        require(_itemId > 0 && _itemId <= itemCount, "Item doesn't exist");
        require(msg.value >= _totalPrice, "Not enough ether to cover item price");
        require(!item.sold, "Item already sold");
        require(ownerOf(item.tokenId) == item.seller, "Seller no longer owns this item");
        
        // Pay seller
        item.seller.transfer(item.price);
        item.sold = true;
        
        // Transfer NFT to buyer
        _transfer(item.seller, msg.sender, item.tokenId);
        
        emit Bought(_itemId, address(this), item.tokenId, item.price, item.seller, msg.sender);
    }

    function getTotalPrice(uint256 _itemId) view public returns(uint256) {
        return items[_itemId].price;
    }
}
