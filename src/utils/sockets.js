import e from "express";
import { Server } from "socket.io";
import http from "http";

const app = e();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  socket.on("message_received", (data) => {
    console.log("📩 Message received:", data);
    socket.emit("message_acknowledged", {
      status: "Message received successfully",
    });
  });
  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

export { io, server, app };
