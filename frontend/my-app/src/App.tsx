import React, { useState } from 'react';
import { useWallet } from './useWallet';
import './App.css';

function App() {
  const { walletAddress, sendOtp, verifyOtp, error, loading } = useWallet();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  const handleSendOtp = async () => {
    await sendOtp(email);
  };

  const handleVerifyOtp = async () => {
    await verifyOtp(email, otp);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto' }}>
      <h1>Create Smart Wallet</h1>
      <div style={{ marginBottom: '20px' }}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          style={{ padding: '10px', width: '100%', marginBottom: '10px' }}
        />
        <button
          onClick={handleSendOtp}
          disabled={loading || !email}
          style={{ padding: '10px', width: '100%' }}
        >
          {loading ? 'Sending...' : 'Send OTP'}
        </button>
      </div>
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          style={{ padding: '10px', width: '100%', marginBottom: '10px' }}
        />
        <button
          onClick={handleVerifyOtp}
          disabled={loading || !otp}
          style={{ padding: '10px', width: '100%' }}
        >
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>
      </div>
      {walletAddress && (
        <p style={{ wordBreak: 'break-all' }}>
          Wallet Address: {walletAddress}
        </p>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default App;