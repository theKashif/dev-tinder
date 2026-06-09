import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import connectDB from "./config/databaseConnection.js";
import authRouter from "./routes/authRouter.js";
import profileRouter from "./routes/profileRouter.js";
import requestRouter from "./routes/requestRouter.js";
import userRouter from "./routes/userRouter.js";
import "./utils/cronJob.js";
import chatRouter from "./routes/chatRouter.js";
import Chat from "./models/chat.js";
import { isConnectedUser } from "./utils/validate.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["Get", "Post"],
  },
});

const allowedOrigins = ["http://localhost:3000", "http://localhost:3001"];
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl) or from the allowed list
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"], // Specify allowed methods
  allowedHeaders: ["Content-Type", "Authorization"], // Specify allowed headers
  credentials: true, // Allow cookies to be sent cross-origin (if applicable)
};

app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

app.use("/", authRouter);
app.use("/profile", profileRouter);
app.use("/request", requestRouter);
app.use("/user", userRouter);
app.use("/chat", chatRouter);

app.use("/", (err, req, res, next) => {
  res.status(500).send("Something went wrong, please try again!");
});

// Todo-1: need to call the socket for loged in user only:
// Todo-2: chat
// - can add online/offline feature
// - can add last seen feature

io.on("connection", (socket) => {
  console.log("A user connected: ", socket.id);

  // join the room
  socket.on("join_room", async (payload) => {
    try {
      const roomId = typeof payload === "string" ? payload : payload?.roomId;
      const userId = payload?.userId;
      const receiverId = payload?.receiverId;

      if (!roomId) {
        throw new Error("roomId is required.");
      }

      // Backward compatibility: if legacy client sends only roomId, allow join.
      if (userId && receiverId) {
        await isConnectedUser(userId, receiverId);
      }

      socket.join(roomId);
      socket.emit("room_joined", { roomId });
      console.log("join_room data=>>", roomId);
    } catch (error) {
      socket.emit("chat_error", { message: error.message });
    }
  });

  // leave the room
  socket.on("leave_room", (room) => {
    console.log("join_room data=>>", room);
    socket.leave(room);
  });

  // receive message from client
  socket.on("send_message", async (data) => {
    try {
      const { message, roomId, senderId, receiverId } = data;
      const messageText = message?.trim?.();
      console.log("🚀 ~ receiverId:", receiverId);
      console.log("🚀 ~ senderId:", senderId);
      console.log("🚀 ~ roomId:", roomId);
      console.log("🚀 ~ message:", message);

      if (!senderId || !receiverId || !roomId) {
        throw new Error("senderId, receiverId and roomId are required.");
      }

      if (!messageText) {
        throw new Error("Message cannot be empty.");
      }

      await isConnectedUser(senderId, receiverId);

      let chat = await Chat.findById(roomId);
      if (!chat) {
        chat = await Chat.findOne({
          participants: { $all: [senderId, receiverId] },
        });
      }

      if (!chat) {
        chat = new Chat({
          participants: [senderId, receiverId],
          messages: [],
        });
        await chat.save();
      }

      const isSenderPartOfRoom = chat.participants.some((participantId) =>
        participantId.equals(senderId),
      );
      if (!isSenderPartOfRoom) {
        throw new Error("Sender is not part of this room.");
      }

      chat.messages.push({ senderId, text: messageText });
      await chat.save();

      const savedMessage = chat.messages[chat.messages.length - 1];
      const payload = {
        roomId: chat._id.toString(),
        senderId,
        receiverId,
        message: savedMessage.text,
        messageId: savedMessage._id.toString(),
        createdAt: savedMessage.createdAt,
      };

      // Broadcast the saved message to ALL connected clients
      // io.emit("receive_message", data); // To everyone

      //  Or, broadcast to everyone EXCEPT the original sender
      // socket.broadcast.emit("receive_message", data);

      // broadcast to a room
      io.to(chat._id.toString()).emit("receive_message", payload);
      socket.emit("message_saved", payload);
    } catch (error) {
      console.log("error in send_message", error.message);
      socket.emit("chat_error", { message: error.message });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected: ", socket.id);
  });
});

connectDB()
  .then(() => {
    console.log("database connected successfully");
    server.listen(3000, () => {
      console.log("Server is running on http://localhost:3000");
    });
  })
  .catch((error) => {
    console.log("error occured while connecting database =>", error);
  });
