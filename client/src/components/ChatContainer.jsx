import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import styled from "styled-components";
import ChatInput from "./ChatInput";
import { v4 as uuidv4 } from "uuid";
import { IoPersonCircle } from "react-icons/io5";
import { useSocket } from "../socket";
import { jwtDecode } from "jwt-decode";
import { showError } from "../utils/toast";
import { BiCheck, BiCheckDouble } from "react-icons/bi";

export default function ChatContainer({
  currentChat,
  socket,
  currentGroup,
  isGroupChat,
}) {
  const token = localStorage.getItem("token");

  const scrollRef = useRef();
  const [messages, setMessages] = useState([]);
  const [incoming, setIncoming] = useState(null);

  const getStatusIcon = (status) => {
    switch (status) {
      case "sent":
        return <BiCheck size={20} color="gray" />;
      case "delivered":
        return <BiCheckDouble size={20} color="gray" />;
      case "read":
        return <BiCheckDouble size={20} color="#4fc3f7" />; // blue like WhatsApp
      default:
        return null;
    }
  };
  const extractTimeFromTimestamp = (timestamp) => {
    let date = new Date(timestamp);
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const getAllMessages = async (to) => {
    const res = await axios.get("http://localhost:5000/api/messages/", {
      params: {
        to: to,
        isGroupChat: isGroupChat,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    let currentUser = null;
    if (token) {
      currentUser = jwtDecode(token);
    }
    setMessages([]);
    res.data.messages.forEach((msg) => {
      let data = {
        _id: msg._id,
        fromSelf: msg.senderId === currentUser.userId,
        message: msg.content,
        status: msg.status,
        time: extractTimeFromTimestamp(msg.timestamp),
      };
      setMessages((prev) => [...prev, data]);

      // console.log(msg);
      if (!data.fromSelf) {
        let data = {
          _id: msg._id,
          from: msg.senderId,
        };
        socket.emit("read_receipt", data);
      }
    });
  };

  useEffect(() => {
    if (currentChat) {
      getAllMessages(currentChat.contactId._id);
    }
    console.log("current chat changed to : ", currentChat);
  }, [currentChat]);

  useEffect(() => {
    if (currentGroup) {
      getAllMessages(currentGroup._id);
    }
    console.log("current group changed to : ", currentGroup);
  }, [currentGroup]);

  const handleSend = async (msg) => {
    try {
      // group msg or 1-1 msg
      var receiverId = isGroupChat
        ? currentGroup._id
        : currentChat.contactId._id;

      const savedMessage = await axios.post(
        "http://localhost:5000/api/messages/",
        {
          isGroupChat: isGroupChat,
          to: receiverId,
          message: msg,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // console.log(savedMessage.data.data.timestamp);
      if (savedMessage && savedMessage.data.message === "SUCCESS") {
        socket.emit("send-msg", {
          from: savedMessage.data.data.senderId,
          to: receiverId,
          message: msg,
          _id: savedMessage.data.data._id,
          time: extractTimeFromTimestamp(savedMessage.data.data.timestamp),
          isGroupChat: isGroupChat,
        });

        const updatedMessages = [...messages];
        updatedMessages.push({
          _id: savedMessage.data.data._id,
          fromSelf: true,
          message: msg,
          status: "sent",
          time: extractTimeFromTimestamp(savedMessage.data.data.timestamp),
        });
        setMessages(updatedMessages);
      } else {
        throw "FAILED";
      }
    } catch (err) {
      console.log("Error while sending message : ", err);
      showError("Message could not be sent : " + err);
    }
  };

  useEffect(() => {
    if (socket) {
      //sent to receiver
      socket.on("receive_message", (data) => {
        console.log("currentChat : ", currentChat);
        console.log("currentGroup : ", currentGroup);
        console.log("receive_message data : ", data);
        if (!data.isGroupChat && data.from === currentChat?.contactId._id) {
          setIncoming({
            // _id: data.data._id,
            fromSelf: false,
            message: data.message,
            time: data.time,
            status: null,
          });

          // send read receipt confirmation to sender
          console.log("read msg, sending read receipt");
          let payload = {
            _id: data._id,
            from: data.from,
          };
          socket.emit("read_receipt", payload);
        } else if (data.isGroupChat && data.from === currentGroup._id) {
        }
      });

      //sent to sender
      socket.on("status_delivered", (id) => {
        console.log("received delivered status update ", id);
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg._id === id ? { ...msg, status: "delivered" } : msg
          )
        );
      });

      socket.on("status_read", (id) => {
        console.log("received read status update ", id);
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg._id === id ? { ...msg, status: "read" } : msg
          )
        );
      });
    }
  }, []);

  useEffect(() => {
    incoming && setMessages((prev) => [...prev, incoming]);
  }, [incoming]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <Container>
      <div className="chat-header">
        <div className="user-details">
          <div className="avatar">
            {!currentGroup && currentChat?.contactId?.avatarImage ? (
              <img src={currentChat.contactId.avatarImage} alt="" />
            ) : (
              <IoPersonCircle />
            )}
          </div>
          <div className="username">
            {!isGroupChat ? (
              <h3>{currentChat?.contactId?.username}</h3>
            ) : (
              <h3>{currentGroup?.name}</h3>
            )}
          </div>
        </div>
      </div>
      <div className="chat-messages">
        {messages.map((message) => {
          return (
            <div ref={scrollRef} key={uuidv4()}>
              <div
                className={`message ${
                  message.fromSelf ? "sended" : "recieved"
                }`}
              >
                <p>{message.message}</p>
                <p>
                  {message.time}
                  {message.fromSelf && getStatusIcon(message.status)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <ChatInput sendMessage={handleSend} />
    </Container>
  );
}

const Container = styled.div`
  display: grid;
  grid-template-rows: 10% 75% 15%;
  gap: 0.1rem;
  overflow: hidden;
  @media screen and (min-width: 720px) and (max-width: 1080px) {
    grid-template-rows: 10% 75% 15%;
  }
  .chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem 0 1rem;
    background-color :#075e54;
    border-left-width: medium
    border-color : white;
    .user-details {
      display: flex;
      align-items: center;
      height : 0.5rem;
      .avatar {
        img {
          height: 3rem;
          width : 3rem;
          border-radius : 3rem;
        }
        svg {
          color : #A0A0A0;
          font-size: 3rem;
          cursor: pointer;
        }
      }
      .username {
        h3 {
          color: white;
        }
      }
    }
  }
  .chat-messages {
    padding: 1rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow: auto;
    color : black;
    background-color : #ece5dd;
    &::-webkit-scrollbar {
      margin-top: 10px;
      margin-bottom: 10px;
      width: 0.2rem;
     
      &-thumb {
        background-color: grey;
        width: 0.1rem;
        border-radius: 1rem;
      }
    }
    .message {
      display: inline-block;
      align-items: center;
      height : 100%;
      border-bottom-left-radius : 0.5rem;
      border-bottom-right-radius : 0.5rem;
      padding : 0.5rem;
      .content {
        overflow-wrap: break-word;
        padding: 1rem;
        font-size: 1.1rem;
        border-radius: 1rem;
        color: #d1d1d1;
        @media screen and (min-width: 720px) and (max-width: 1080px) {
          max-width: 70%;
        }
      }
    }
    .sended {
      float : right;
      justify-content: flex-end;
      background-color: #dcf8c6;
      padding-right : 1rem;
      max-width : 60%;
      border-top-left-radius: 0.5rem;
    }
    .recieved {
      padding-left : 1rem;
      justify-content: flex-start;
      max-width : 60%;
      background-color: #ffff;
      border-top-right-radius: 0.5rem;
    }
  }
`;
