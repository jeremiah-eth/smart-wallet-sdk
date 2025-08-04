require("@nomicfoundation/hardhat-ethers");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
    baseSepolia: {
      url: process.env.BASE_SEPOLInmnA_RPC,
      accounts: [process.env.PRIVATE_KEY]
    }
  }
};