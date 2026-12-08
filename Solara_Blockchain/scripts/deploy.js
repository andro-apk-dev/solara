
const hre=require("hardhat");
const fs=require("fs");
const path = require("path");
const { ethers } = require("ethers");


require("dotenv").config();
async function main() {

  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  const treasuryWallet=new ethers.Wallet(process.env.TREASURY_PRIVATE_KEY, provider);//process.env.TREASURY_WALLET;
  const[funder]=await hre.ethers.getSigners();
  await funder.sendTransaction({
  to: wallet.address,
  value: hre.ethers.parseEther("10"), // 10 ETH
  });
  await funder.sendTransaction({
    to: treasuryWallet.address,
    value: ethers.parseEther("5")  // send 5 ETH
  });
  console.log(funder);
  console.log("Deploying token with deployer wallet:",wallet.address);
  console.log("Treasury wallet address:",treasuryWallet.address);
  
  //await fundTx.wait();
  //console.log(`Treasury funded with 10 ETH. Tx: ${fundTx.hash}`);

  const SolaraToken = await hre.ethers.getContractFactory("SolaraToken",wallet);
  const token=await SolaraToken.deploy();
  await token.waitForDeployment();

  const address = await token.getAddress();
  const treasuryWalletAddress=await treasuryWallet.getAddress()
  console.log(`SolaraToken deployed to: ${address}`);
  let nonce=await provider.getTransactionCount(wallet.address,"latest");
  const tx=await token.transfer(
    treasuryWalletAddress,
    ethers.parseUnits("1000000", 18),
    {nonce:nonce}
  );
  console.log("Transfer token:",tx.hash);
  await tx.wait();
  token.on("TokenTransaction",(user,tokens,txType,timestamp,event)=>{
    console.log("User:", user);
    console.log("Tokens:", ethers.formatUnits(tokens, 18));
    console.log("Type:", txType);
    console.log("Timestamp:", timestamp.toString());
    console.log("Event:", event.transactionHash);
  });
  const initialprice=ethers.parseUnits("1.00",2);
  const Pricing=await hre.ethers.getContractFactory("Pricing");
  const pricing=await Pricing.deploy(initialprice);
  await pricing.waitForDeployment();
  const pricingAddress=await pricing.getAddress()
  console.log("Pricing contract deployed to:",pricingAddress);
  const EnergyContract=await hre.ethers.getContractFactory("EnergyContract",wallet);
  const energy =await EnergyContract.deploy();
  await energy.waitForDeployment();
  const energyAddress=await energy.getAddress();
  console.log("Energy contract address:",energyAddress);
  const fs = require("fs");
  fs.writeFileSync("deployed-address.json", JSON.stringify({ SolaraToken: address, 
    TresuryAddress: treasuryWalletAddress }, null, 2));
  const path = require("path");
  const fs__frontend = require("fs");
  filepath=path.join(__dirname,"../../frontend/src/abis/tokenAddress.json");
  fs__frontend.writeFileSync(
    filepath,
    JSON.stringify({ address,treasuryWalletAddress })
  );
  const envPath = path.join(__dirname, "../.env"); 
  let envContent = fs.readFileSync(envPath, "utf8");
  console.log("Before update:\n", envContent);
  if (envContent.includes("TOKEN_CONTRACT_ADDRESS=")) {
  // Replace the existing line
  envContent = envContent.replace(
    /TOKEN_CONTRACT_ADDRESS=.*/g,
    `TOKEN_CONTRACT_ADDRESS=${address}`
  );
  envContent = envContent.replace(
    /TREASURY_WALLET_ADDRESS=.*/g,
    `TREASURY_WALLET_ADDRESS=${treasuryWalletAddress}`
  );
  envContent = envContent.replace(
    /PRICE_WALLET_ADDRESS=.*/g,
    `PRICE_WALLET_ADDRESS=${pricingAddress}`
  );
  envContent = envContent.replace(
    /ENERGY_ADDRESS=.*/g,
    `ENERGY_ADDRESS=${energyAddress}`
  );
} else {
  // Add it to the end
  envContent += `\nTOKEN_CONTRACT_ADDRESS=${address}`;
  envContent += `\nTREASURY_WALLET_ADDRESS=${treasuryWalletAddress}`;
  envContent += `\nPRICE_WALLET_ADDRESS=${pricingAddress}`;
  envContent += `\nENERGY_ADDRESS=${energyAddress}`;
}


  fs.writeFileSync(envPath, envContent);
  console.log(".env file updated with new contract address");
  console.log("After update:\n", fs.readFileSync(envPath, "utf8"));
  const decimals = await token.decimals();
  const totalSupply = await token.totalSupply();
  const deployerBalance = await token.balanceOf(wallet.address);
  const treasuryBalance = await token.balanceOf(treasuryWalletAddress);
  console.log("Total Supply:", hre.ethers.formatUnits(totalSupply, decimals));
  console.log("Deployer token balance:", hre.ethers.formatUnits(deployerBalance, decimals));
  console.log("Treasury token balance:", hre.ethers.formatUnits(treasuryBalance, decimals));


}
main()
.then(()=>process.exit(0))
.catch((error)=>{
    console.error(error);
    process.exit(1);
});