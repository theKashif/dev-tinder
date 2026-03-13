import e from "express";
import { userAuth } from "../middlewares/auth.js";
import Request from "../models/requests.js";
import User from "../models/user.js";

const userRouter = e.Router();
const USER_SAFE_DATA =
  "firstName lastName age gender bioDescription photoUrl skills";
userRouter.get("/requests", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    const requests = await Request.find({
      toReqId: userId,
      status: "interested",
    }).populate("fromReqId", USER_SAFE_DATA);
    if (!requests) throw new Error("No requests found.");

    res.json({
      message:
        requests.length > 0
          ? "Connection requests fetched."
          : "No requests found.",
      data: requests,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

userRouter.get("/pending-requests", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    const requests = await Request.find({
      fromReqId: userId,
      status: "interested",
    }).populate("toReqId", USER_SAFE_DATA);
    if (!requests) throw new Error("No requests found.");

    res.json({
      message:
        requests.length > 0
          ? "Connection requests fetched."
          : "No requests found.",
      data: requests,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

userRouter.get("/connections", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const requests = await Request.find({
      $or: [
        { toReqId: userId, status: "accepted" },
        { fromReqId: userId, status: "accepted" },
      ],
    })
      .populate("fromReqId", USER_SAFE_DATA)
      .populate("toReqId", USER_SAFE_DATA);

    const data = requests.map((item) => {
      if (!item?.fromReqId._id.equals(userId)) {
        return item?.fromReqId;
      }
      return item?.toReqId;
    });

    if (!requests) throw new Error("No requests found.");

    res.json({
      message:
        requests.length > 0
          ? "Connection requests fetched."
          : "No requests found.",
      data,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = limit > 50 ? 50 : limit;
    const skip = (page - 1) * limit;

    // const users = await User.find({ _id: { $ne: userId } });
    const requests = await Request.find({
      $or: [{ fromReqId: userId }, { toReqId: userId }],
    }).select("fromReqId toReqId");

    const hideUsers = new Set();

    requests.forEach((item) => {
      hideUsers.add(item.fromReqId.toString());
      hideUsers.add(item.toReqId.toString());
    });

    const usersForFeed = await User.find({
      $and: [
        { _id: { $nin: Array.from(hideUsers) } },
        { _id: { $ne: userId } },
      ],
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    res.json({
      message: "Feed data fetched.",
      //   length: users.length,
      feeds: usersForFeed,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

export default userRouter;
