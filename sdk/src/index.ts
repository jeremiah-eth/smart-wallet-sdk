import { ethers } from 'ethers';
import { UserOperation } from './types';
import { signUserOp } from './utils';
import axios from 'axios';

export class SmartWalletSDK {
  private provider: ethers.providers.JsonRpcProvider;
  private entryPoint: string;
  private factory: string;
  private paymaster: string;
  private signer: ethers.Wallet;

  constructor(
    rpcUrl: string,
    entryPointAddress: string,
    factoryAddress: string,
    paymasterAddress: string,
    privateKey: string
  ) {
    this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    this.entryPoint = entryPointAddress;
    this.factory = factoryAddress;
    this.paymaster = paymasterAddress;
    this.signer = new ethers.Wallet(privateKey, this.provider);
  }

  async createSmartAccount(salt: string): Promise<string> {
    const factoryContract = new ethers.Contract(
      this.factory,
      ['function createAccount(address owner, uint256 salt) returns (address)'],
      this.signer
    );
    const tx = await factoryContract.createAccount(
      await this.signer.getAddress(),
      ethers.utils.hexlify(ethers.utils.toUtf8Bytes(salt))
    );
    await tx.wait();
    return this.getAccountAddress(salt);
  }

  async getAccountAddress(salt: string): Promise<string> {
    const factoryContract = new ethers.Contract(
      this.factory,
      ['function computeAddress(bytes32 salt) view returns (address)'],
      this.signer
    );
    const saltHash = ethers.utils.keccak256(
      ethers.utils.defaultAbiCoder.encode(
        ['address', 'uint256'],
        [await this.signer.getAddress(), ethers.utils.hexlify(ethers.utils.toUtf8Bytes(salt))]
      )
    );
    return factoryContract.computeAddress(saltHash);
  }

  async getNonce(): Promise<ethers.BigNumber> {
    const accountAddress = await this.getAccountAddress('0');
    const entryPointContract = new ethers.Contract(
      this.entryPoint,
      ['function getNonce(address sender, uint192 key) view returns (uint256)'],
      this.signer
    );
    return entryPointContract.getNonce(accountAddress, 0);
  }

  async sendUserOperation(
    target: string,
    value: ethers.BigNumber,
    data: string
  ): Promise<string> {
    const accountAddress = await this.getAccountAddress('0');
    const userOp: UserOperation = {
      sender: accountAddress,
      nonce: '0x' + (await this.getNonce()).toHexString(),
      initCode: '0x',
      callData: data,
      callGasLimit: '0x' + (100000).toString(16),
      verificationGasLimit: '0x' + (100000).toString(16),
      preVerificationGas: '0x' + (21000).toString(16),
      maxFeePerGas: '0x' + (1000000000).toString(16),
      maxPriorityFeePerGas: '0x' + (1000000000).toString(16),
      paymasterAndData: this.paymaster,
      signature: '0x'
    };

    const chainId = (await this.provider.getNetwork()).chainId;
    userOp.signature = await signUserOp(userOp, this.signer, this.entryPoint, chainId);

    const response = await axios.post('https://api.pimlico.io/v1/base-sepolia/rpc', {
      method: 'eth_sendUserOperation',
      params: [userOp, this.entryPoint]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_PIMLICO_API_KEY'
      }
    });

    return response.data;
  }
}