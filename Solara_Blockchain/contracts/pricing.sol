// SPDX-License-Identifier: MIT 
pragma solidity ^0.8.28;

contract Pricing {
    uint256 private price;

    constructor(uint _initialPrice) {
        price = _initialPrice;
    }

    function getPrice() public view returns (uint) {
        return price;
    }

    function setUpdatePrice(uint _addPrice) public {
        if(_addPrice>price)
          price=_addPrice;
    }
}
