// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./SmartAccount.sol";

contract SmartAccountFactory {
    IEntryPoint public immutable entryPoint;
    address public immutable implementation;

    event AccountCreated(address indexed account, address indexed owner);

    constructor(address _entryPoint) {
        entryPoint = IEntryPoint(_entryPoint);
        implementation = address(new SmartAccount(_entryPoint, address(this)));
    }

    function createAccount(address owner, uint256 salt) public returns (address) {
        bytes32 computedSalt = keccak256(abi.encodePacked(owner, salt));
        address accountAddress = computeAddress(computedSalt);
        if (accountAddress.code.length == 0) {
            SmartAccount account = SmartAccount(
                create2(computedSalt, implementation)
            );
            emit AccountCreated(address(account), owner);
        }
        return accountAddress;
    }

    function computeAddress(bytes32 salt) public view returns (address) {
        return address(uint160(uint256(
            keccak256(abi.encodePacked(
                bytes1(0xff),
                address(this),
                salt,
                keccak256(abi.encodePacked(
                    type(SmartAccount).creationCode,
                    abi.encode(address(entryPoint), address(this))
                ))
            ))
        ))));
    }

    function create2(bytes32 salt, address implementation) internal returns (address) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, shl(0x60, 0x3d602d80600a3d3981f3363d3d373d3d3d363d73))
            mstore(add(ptr, 0x14), shl(0x60, implementation))
            mstore(add(ptr, 0x28), 0x5af43d82803e903d91602b57fd5bf3)
            let addr := create2(0, ptr, 0x37, salt)
            if iszero(extcodesize(addr)) { revert(0, 0) }
            return(addr)
        }
    }
}