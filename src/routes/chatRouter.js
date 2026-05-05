import e from "express";
import { userAuth } from "../middlewares/auth.js";
import Chat from "../models/chat.js";

const chatRouter = e.Router();

// Todo: the messages can grow, so in this api pagination should be applied
chatRouter.get("/room", userAuth, async (req, res) => {
  const { targetUserId } = req.body;
  const senderId = req.user._id;
  try {
    let chat = await Chat.findOne({
      participants: { $all: [senderId, targetUserId] },
    }).populate({
      path: "messages.senderId",
      select: "firstName lastName"
    });
    if (!chat) {
      chat = new Chat({
        participants: [senderId, targetUserId],
        messages: [],
      });
      await chat.save();
    }
    res.json({ message: "room created successfully.", roomId: chat?._id, chat: chat });
  } catch (error) {
    console.log("error", error.message);
  }
});

export default chatRouter;
