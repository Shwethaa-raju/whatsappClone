// socketHandler.js
import dotenv from 'dotenv';
dotenv.config();

import { Server } from "socket.io";
import { redisClient, pub, sub } from "./config/redis.js";
import jwt from "jsonwebtoken";
import Message from './models/Messages.js';

export const initSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true,
        },
    });

    // Helper to publish all undelivered messages for a user
    const publishPendingMessages = async (userId) => {
        const pendingMsgs = await Message.find({
            receiverId: userId,
            status: "sent",
        });
        console.log("pending msgs : ")
        for (const msg of pendingMsgs) {
            console.log(msg)
            const data = {
                from: msg.senderId,
                to: msg.receiverId,
                message: msg.content,
                _id: msg._id,
                time: msg.timestamp
            };

            await pub.publish("MESSAGES", JSON.stringify(data));
        }
    };

    io.on("connection", async (socket) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return socket.disconnect(true);
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return socket.disconnect(true);
        }

        const userId = decoded.userId;
        if (!userId) return;

        await redisClient.sadd("online_users", userId);
        await redisClient.hset("online_user_map", userId, socket.id);

        console.log(`🔌 User connected: ${userId} | Socket ID: ${socket.id}`);

        // ✅ Publish pending messages before setting up listeners
        try {
            await publishPendingMessages(userId);
            console.log(`✅ All pending messages delivered to user ${userId}`);
        } catch (err) {
            console.error("Redis Publish Error (pendingMsgs):", err);
        }

        // ✅ Register 'send-msg' listener after pending messages are sent
        socket.on("send-msg", async (data) => {
            try {
                await pub.publish("MESSAGES", JSON.stringify(data));
            } catch (err) {
                console.error("Redis Publish Error (send-msg):", err);
            }
        });

        socket.on("read_receipt", async (data) => {
            try {
                console.log("inside socket read_receipt")
                await pub.publish("READ_RECEIPT", JSON.stringify(data));
            } catch (err) {
                console.log("Redis Publish Error (read_receipt):", err);
            }
        });

        socket.on("group_created", async (data) => {
            try {
                console.log("inside socket group_created", data)
                await pub.publish("GROUP_CREATED", JSON.stringify(data));
            } catch (err) {
                console.log("Redis Publish Error (group_created):", err);
            }
        });

        socket.on("disconnect", async () => {
            await redisClient.srem("online_users", userId);
            await redisClient.hdel("online_user_map", userId);
            console.log(`❌ User disconnected: ${userId}`);
        });
    });

    // Redis subscriber - deliver messages to receivers
    sub.on('message', async (channel, message) => {
        try {
            console.log("message inside sub :", message, channel)
            const data = JSON.parse(message);

            if (channel === 'MESSAGES') {
                //group chat
                if (data.isGroupChat && data.groupId) {
                    const group = await Group.findById(data.to).populate("members", "_id");
                    const senderId = data.from;

                    for (const member of group.members) {
                        if (member._id.toString() !== senderId) {
                            const socketId = await redisClient.hget("online_user_map", member._id.toString());
                            if (socketId) {
                                io.to(socketId).emit("receive_message", data);
                            }
                        }
                    }
                } else { // 1-1 chat
                    const senderSocketId = await redisClient.hget("online_user_map", data.from);
                    const receiverSocketId = await redisClient.hget("online_user_map", data.to);

                    console.log("1-1 messaging : ", senderSocketId, receiverSocketId)
                    if (receiverSocketId) {
                        io.to(receiverSocketId).emit("receive_message", data);

                        await Message.findByIdAndUpdate(data._id, { status: 'delivered' });
                        if (senderSocketId) {
                            io.to(senderSocketId).emit("status_delivered", data._id);
                        }
                    }

                }
            } else if (channel === 'READ_RECEIPT') {
                const senderSocketId = await redisClient.hget("online_user_map", data.from);

                console.log("inside read_receipt", data, message)
                await Message.findByIdAndUpdate(data._id, { status: 'read' });
                console.log("Sender socket ID for status_read:", senderSocketId);

                io.to(senderSocketId).emit("status_read", data._id);
            } else if (channel === 'GROUP_CREATED') {
                // send to all members
                for (const memberId of data.members) {
                    if (memberId != data.admin) {
                        const memberSocketId = await redisClient.hget("online_user_map", memberId);
                        console.log(memberId, memberSocketId)
                        if (memberSocketId) {
                            io.to(memberSocketId).emit("group_created", data);
                        }
                    }

                }
            }

        } catch (err) {
            console.error("Error occured in subscriber : ", err)
        }
    });

    return io;
};
