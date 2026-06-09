import e from "express";
import { userAuth } from "../middlewares/auth.js";
import Chat from "../models/chat.js";
import { isConnectedUser } from "../utils/validate.js";

const chatRouter = e.Router();

// Todo: the messages can grow, so in this api pagination should be applied
chatRouter.get("/room", userAuth, async (req, res) => {
  const targetUserId = req.query.targetUserId || req.body?.targetUserId;
  const senderId = req.user._id;
  try {
    if (!targetUserId) {
      throw new Error("targetUserId is required.");
    }

    await isConnectedUser(senderId, targetUserId);

    let chat = await Chat.findOne({
      participants: { $all: [senderId, targetUserId] },
    }).populate({
      path: "messages.senderId",
      select: "firstName lastName photoUrl",
    });

    if (!chat) {
      chat = new Chat({
        participants: [senderId, targetUserId],
        messages: [],
      });
      await chat.save();
    }

    res.json({
      message: "Room fetched successfully.",
      roomId: chat?._id,
      chat: chat,
    });
  } catch (error) {
    console.log("error in /chat/room", error.message);
    res.status(400).json({
      message: error.message || "Unable to fetch room.",
    });
  }
});

export default chatRouter;
