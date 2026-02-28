import dotenv from 'dotenv'
dotenv.config();

import cors from "cors"
import express from "express"
import http from 'http';
import { connectDB } from "./config/mongoose.js"
import "./config/redis.js"
import { twilioClient } from './config/twilio.js';
import authRoutes from './routes/authRoutes.js';
import contactRoutes from './routes/contactRoutes.js'
import messagesRoutes from './routes/messagesRoutes.js'
import userRoutes from './routes/userRoutes.js'
import cloudinaryRoutes from './routes/cloudinaryRoutes.js'
import groupRoutes from './routes/groupRoutes.js'
import { initSocket } from './socketHandler.js';

const app = express();
const server = http.createServer(app);
initSocket(server);

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cloud', cloudinaryRoutes);
app.use('/api/group', groupRoutes);

await connectDB();

app.get('/', (req, res) => res.send('API Running'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`✅ Server with Socket.IO started on port ${PORT}`));
