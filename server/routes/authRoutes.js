import { Router } from 'express';
import { sendOtp, verifyOtp, signup, signout, setAvatar } from '../controllers/authController.js';
import { authenticate } from './authMiddleware.js';

const router = Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/signup', signup);
router.get('/signout', authenticate, signout)
router.post('/setAvatar', authenticate, setAvatar)
export default router;
