// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EnergyContract {
    struct EnergyTrade {
        uint256 id;
        address seller;
        string energyType;
        uint256 units;
        uint256 tokens;
        string tradeType; 
        string status;   
        uint256 auctionStart;
        uint256 auctionEnd;
        uint256 createdAt;
    }

    mapping(uint256 => EnergyTrade) public trades;
    uint256 public tradeCounter;

    event TradeCreated(
        uint256 indexed id,
        address indexed seller,
        string energyType,
        uint256 units,
        uint256 tokens,
        string tradeType,
        string status,
        uint256 auctionStart,
        uint256 auctionEnd,
        uint256 createdAt
    );

    event TradeStatusUpdated(uint256 indexed id, string status);

    function addTrade(
        address seller,
        string memory energyType,
        uint256 units,
        uint256 tokens,
        string memory tradeType,
        uint256 auctionStart,
        uint256 auctionEnd
    ) external returns (uint256) {
        tradeCounter++;
        trades[tradeCounter] = EnergyTrade({
            id: tradeCounter,
            seller: seller,
            energyType: energyType,
            units: units,
            tokens: tokens,
            tradeType: tradeType,
            status: "pending",
            auctionStart: auctionStart,
            auctionEnd: auctionEnd,
            createdAt: block.timestamp
        });

        emit TradeCreated(
            tradeCounter,
            seller,
            energyType,
            units,
            tokens,
            tradeType,
            "pending",
            auctionStart,
            auctionEnd,
            block.timestamp
        );
        return tradeCounter;
    }

    function updateTradeStatus(uint256 id, string memory status) external {
        require(trades[id].id != 0, "Trade does not exist");
        trades[id].status = status;
        emit TradeStatusUpdated(id, status);
    }

    function getTrade(uint256 id) external view returns (EnergyTrade memory) {
        require(trades[id].id != 0, "Trade does not exist");
        return trades[id];
    }

    function getTradeCounter() external view returns (uint256) {
        return tradeCounter;
    }
}
