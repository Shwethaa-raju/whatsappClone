import { Router } from 'express';
import { authenticate } from './authMiddleware.js';
import { getMessagesBetweenUsers, postMessagesBetweenUsers } from "../controllers/messagesController.js"

const router = Router();

router.get('/', authenticate, getMessagesBetweenUsers);
router.post('/', authenticate, postMessagesBetweenUsers);

export default router;
