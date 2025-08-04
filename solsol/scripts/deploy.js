const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const entryPointAddress = "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789"; // Base Sepolia EntryPoint

  const Factory = await ethers.getContractFactory("SmartAccountFactory");
  const factory = await Factory.deploy(entryPointAddress);
  await factory.deployed();
  console.log("Factory deployed to:", factory.address);

  const Paymaster = await ethers.getContractFactory("Paymaster");
  const paymaster = await Paymaster.deploy(entryPointAddress);
  await paymaster.deployed();
  console.log("Paymaster deployed to:", paymaster.address);

  await deployer.sendTransaction({
    to: paymaster.address,
    value: ethers.utils.parseEther("0.1")
  });
  console.log("Paymaster funded with 0.1 ETH");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });