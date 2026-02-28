import Message from '../models/Messages.js';
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

export const getMessagesBetweenUsers = async (req, res, next) => {
    try {
        const userId1 = new ObjectId(req.user.userId);
        const userId2 = new ObjectId(req.query.to);
        const isGroupChat = req.query.isGroupChat?.toLowerCase() === 'true';
        console.log("isGroupChat : ", isGroupChat)
        console.log("userId1 : ", userId1)
        console.log("userId2 : ", userId2)
        let messages;
        if (isGroupChat) {
            console.log("getting group messages")
            messages = await Message.find({
                groupId: userId2
            }).sort({ timestamp: 1 });
        } else {
            console.log("getting 1-1 messages")
            messages = await Message.find({
                $or: [
                    { senderId: userId1, receiverId: userId2 },
                    { senderId: userId2, receiverId: userId1 },
                ],
            }).sort({ timestamp: 1 });
        }
        return res.status(200).json({ messages });
    } catch (err) {
        console.error("Error fetching messages:", err);
        return res.status(500).json({ error: "Failed to fetch messages" });
    }
};


export const postMessagesBetweenUsers = async (req, res, next) => {
    try {
        const isGroupChat = req.body.isGroupChat;
        const toUser = req.body.to
        const msg = req.body.message
        const fromUser = req.user.userId

        if (!toUser || !msg) {
            return res.status(400).json({ error: 'Recipient and message are required.' });
        }

        const newMessage = new Message({
            senderId: fromUser,
            receiverId: !isGroupChat ? toUser : null,
            groupId: isGroupChat ? toUser : null,
            content: msg,
            type: 'text',
            status: 'sent'
        });

        const savedMessage = await newMessage.save();

        res.status(201).json({
            message: 'SUCCESS',
            data: savedMessage,
        });
    } catch (error) {
        console.error('Send Message Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}