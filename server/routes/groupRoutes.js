import express from 'express';
import { createGroup, getUserGroups } from '../controllers/groupController.js';
import { authenticate } from './authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, createGroup);
router.get('/', authenticate, getUserGroups);

export default router;
