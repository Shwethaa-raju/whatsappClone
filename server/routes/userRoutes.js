import { Router } from 'express';
import { authenticate } from './authMiddleware.js';
import { searchUser, fetchUserDetails } from "../controllers/userController.js"

const router = Router();

router.get('/search', authenticate, searchUser);
router.get('/user-details', authenticate, fetchUserDetails);

export default router;
