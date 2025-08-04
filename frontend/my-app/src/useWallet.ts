import { useState } from 'react';
import axios from 'axios';

export function useWallet() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sendOtp = async (email: string) => {
    setLoading(true);
    try {
      await axios.post('http://localhost:3000/auth/send-otp', { email });
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to send OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3000/auth/verify-otp', { email, otp });
      setWalletAddress(response.data.walletAddress);
      setError(null);
      return true;
    } catch (err) {
      setError('Invalid OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { walletAddress, sendOtp, verifyOtp, error, loading };
}