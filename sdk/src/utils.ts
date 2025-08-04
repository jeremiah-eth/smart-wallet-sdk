import { ethers } from 'ethers';

export async function signUserOp(
  userOp: any,
  signer: ethers.Wallet,
  entryPoint: string,
  chainId: number
): Promise<string> {
  const hash = ethers.utils.keccak256(
    ethers.utils.defaultAbiCoder.encode(
      [
        'address', 'uint256', 'bytes32', 'bytes32',
        'uint256', 'uint256', 'uint256',
        'uint256', 'uint256', 'bytes32'
      ],
      [
        userOp.sender,
        userOp.nonce,
        ethers.utils.keccak256(userOp.initCode),
        ethers.utils.keccak256(userOp.callData),
        userOp.callGasLimit,
        userOp.verificationGasLimit,
        userOp.preVerificationGas,
        userOp.maxFeePerGas,
        userOp.maxPriorityFeePerGas,
        ethers.utils.keccak256(userOp.paymasterAndData)
      ]
    )
  );
  return signer.signMessage(ethers.utils.arrayify(hash));
}