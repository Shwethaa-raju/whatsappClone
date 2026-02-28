import dotenv from 'dotenv'
dotenv.config()

import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { sendOTP, verifyOTP } from '../services/otpService.js';

export const sendOtp = async (req, res) => {
  const { phoneNo } = req.body;
  if (!phoneNo) return res.status(400).json({ error: 'Phone number required' });

  try {
    await sendOTP(phoneNo);
    res.status(200).json({ message: 'OTP sent' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { phoneNo, otp } = req.body;

    const valid = await verifyOTP(phoneNo, otp);
    console.log("otp valid? : ", valid)
    if (!valid) return res.status(401).json({ error: 'Invalid or expired OTP' });

    let user = await User.findOne({ phoneNo });
    if (!user) return res.status(200).json({ newUser: true, phoneNo });

    // set user isOnline to true
    await User.findByIdAndUpdate(user._id, { $set: { isOnline: true } })

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ token, user });
  } catch (err) {
    console.error("Error occured in verify OTP : ", err)
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
};

export const signup = async (req, res) => {
  try {
    const { phoneNo, username } = req.body;
    const user = new User({ phoneNo, username, isOnline: true });
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err) {
    console.error("Error occured in signup : ", err)
    res.status(500).json({ error: 'Failed to signup' });
  }
};

export const signout = async (req, res) => {
  try {
    const userId = req.user.userId;
    await User.findByIdAndUpdate(userId, { $set: { isOnline: false } })
    res.status(200).json({ message: "Successfully signed out" })
  } catch (err) {
    console.error("Error occured in signup : ", err)
    res.status(500).json({ error: 'Failed to logout' });
  }

}

export const setAvatar = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const avatarImage = req.body.image;
    const userData = await User.findByIdAndUpdate(
      userId,
      {
        isAvatarImageSet: true,
        avatarImage,
      },
      { new: true }
    );
    return res.json({
      isSet: userData.isAvatarImageSet,
      image: userData.avatarImage,
      username: userData.username,
    });
  } catch (error) {
    next(error);
  }
};