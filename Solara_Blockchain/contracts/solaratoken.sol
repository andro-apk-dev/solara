// SPDX-License-Identifier: MIT
pragma solidity ^0.8.2;
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
contract SolaraToken is ERC20,Ownable{
    uint256 public constant MAX_SUPPLY=1_000_000_0*10**18;
    event TokenTransaction(address indexed user,uint256 tokens,string txType,uint256 timestamp);
    constructor() ERC20("Solara","SLR") Ownable(msg.sender){
        _mint(msg.sender,MAX_SUPPLY);
    }
    function totalSupply()public view virtual override returns(uint256){
        return super.totalSupply();
    }
    function transfer(address to,uint256 amount)public override returns(bool){
        bool success=super.transfer(to,amount);
        if(success){
            emit TokenTransaction(msg.sender,amount,"Transfer",block.timestamp);
        }
        return success;
    }
    function transferFrom(address from, address to, uint256 value)public override returns(bool){
        bool success=super.transferFrom(from,to,value);
        if(success){
            emit TokenTransaction(from, value, "TransferFrom", block.timestamp);
        }
        return success;
    }
    function mint(address to,uint256 amount)public{
        _mint(to, amount);
        emit TokenTransaction(to,amount,"mint",block.timestamp);
    }
    function burn(uint256 amount)public{
        _burn(msg.sender, amount);
        emit TokenTransaction(msg.sender,amount,"burn",block.timestamp);
    }
    function sendETH(address payable recipient,uint256 amount)external onlyOwner{
        require(address(this).balance>=amount,"Not enough ETH in contract");
        (bool sent,)=recipient.call{value:amount}("");
        require(sent,"Failed to send ETH");
        emit TokenTransaction(recipient, amount, "ETH Transfer",block.timestamp);
    }
    receive()external payable{}
}