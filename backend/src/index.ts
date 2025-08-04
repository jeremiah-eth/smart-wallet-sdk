import express from 'express';
import { SmartWalletSDK } from '../../sdk/src'; // Make sure this is the correct path to your SDK
import nodemailer from 'nodemailer';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const {
  BASE_SEPOLIA_RPC,
  FACTORY_ADDRESS,
  PAYMASTER_ADDRESS,
  PRIVATE_KEY,
  EMAIL_USER,
  EMAIL_PASS
} = process.env;

if (!BASE_SEPOLIA_RPC || !FACTORY_ADDRESS || !PAYMASTER_ADDRESS || !PRIVATE_KEY || !EMAIL_USER || !EMAIL_PASS) {
  throw new Error('Missing required environment variables');
}

const app = express();
app.use(express.json());

// Initialize Smart Wallet SDK
const sdk = new SmartWalletSDK(
  BASE_SEPOLIA_RPC,
  "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789", // EntryPoint
  FACTORY_ADDRESS,
  PAYMASTER_ADDRESS,
  PRIVATE_KEY
);

// Setup email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

// In-memory OTP store
const otpStore: Record<string, { otp: string; expires: number }> = {};

// Send OTP
app.post('/auth/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Valid email required' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[email] = { otp, expires: Date.now() + 5 * 60 * 1000 }; // 5 minutes

  try {
    await transporter.sendMail({
      from: EMAIL_USER,
      to: email,
      subject: 'Your OTP for Smart Wallet',
      text: `Your OTP is ${otp}. It expires in 5 minutes.`
    });
    res.json({ message: 'OTP sent' });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP and create wallet
app.post('/auth/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp || typeof email !== 'string' || typeof otp !== 'string') {
    return res.status(400).json({ error: 'Email and OTP required' });
  }

  const stored = otpStore[email];
  if (!stored || stored.expires < Date.now()) {
    delete otpStore[email];
    return res.status(400).json({ error: 'OTP expired or invalid' });
  }

  if (stored.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP' });
  }

  try {
    const walletAddress = await sdk.createSmartAccount(email);
    delete otpStore[email];
    res.json({ walletAddress });
  } catch (err) {
    console.error('Wallet creation error:', err);
    res.status(500).json({ error: 'Failed to create wallet' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
