const { ethers }= require("hardhat");
async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Using account:", deployer.address);
    const balance = await deployer.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH");
    const Solara=await ethers.getContractFactory("Solara");
    const solara=await Solara.deploy();
    await solara.waitForDeployment();
    const tx=await solara.setName("New Solar energy");
    await tx.wait();
    console.log("New name set:",await solara.getName());
  }
  
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });