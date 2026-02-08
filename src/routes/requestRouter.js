import e from "express";
import { userAuth } from "../middlewares/auth.js";
import { validateConnectionRequest } from "../utils/validate.js";
import Request from "../models/requests.js";

const requestRouter = e.Router();

requestRouter.post("/send/:status/:userId", userAuth, async (req, res) => {
  try {
    await validateConnectionRequest(req);
    const { status, userId: toReqId } = req.params;
    const fromReqId = req?.user?._id;
    // Todo: we need to add a check in which if user a has send a request to b,
    // then b should also 'ignore' the same request.
    const request = new Request({
      fromReqId,
      toReqId,
      status,
    });

    await request.save();

    res.json({
      message: "Connection request sent.",
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

requestRouter.post("/review/:status/:requestId", userAuth, async (req, res) => {
  try {
    const { status, requestId } = req.params;
    const userId = req?.user?._id;

    const allowedStatuses = ["accepted", "rejected"];
    if (!allowedStatuses.includes(status)) {
      throw new Error("Status value is not valid.");
    }

    const request = await Request.findOne({
      _id: requestId,
      status: "interested",
      toReqId: userId,
    });

    if (!request) {
      throw new Error("Request not found.");
    }

    // if (!request.toReqId.equals(userId)) {
    //   throw new Error("Cannot update other users request.");
    // }

    // if (request.status === "ignored" || request.status === "rejected") {
    //   throw new Error("Ignored/Rejected request cannot be updated.");
    // }

    request.status = status;
    const data = await request.save();

    res.json({
      message: `Connection request ${status}.`,
      data: data,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error processing request.",
      error: error.message,
    });
  }
});

export default requestRouter;
