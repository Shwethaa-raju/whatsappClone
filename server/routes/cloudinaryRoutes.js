import { uploadController } from "../controllers/cloudinaryController.js"
import { Router } from "express"

import Multer from "multer"
const storage = new Multer.memoryStorage();
const upload = Multer({ storage });

const router = Router();

router.post("/upload", upload.single('image'), uploadController);

export default router;
