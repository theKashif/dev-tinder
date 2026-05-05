import validator from "validator";
import User from "../models/user.js";
import Request from "../models/requests.js";

const validateSignup = (req) => {
  if (!req?.firstName) {
    throw new Error("First name is required.");
  } else if (!validator.isEmail(req?.emailId)) {
    throw new Error("Please enter a valid email.");
  } else if (!validator.isStrongPassword(req?.password)) {
    throw new Error("Please enter a strong password.");
  }
};

const validateLogin = (req) => {
  if (!req.emailId) {
    throw new Error("Email is required.");
  } else if (!validator.isEmail(req?.emailId)) {
    throw new Error("Please enter a valid email.");
  } else if (!req?.password) {
    throw new Error("Password is required.");
  }
};

const validateProfileEdit = (req) => {
  if (req.body.firstName.length < 4) return false;
  const allowedEditFields = [
    "firstName",
    "lastName",
    "age",
    "gender",
    "bioDescription",
    "skills",
    "photoUrl",
  ];

  const isAllowed = Object.keys(req.body).every((field) =>
    allowedEditFields.includes(field),
  );

  return isAllowed ? true : false;
};

const validateConnectionRequest = async (req) => {
  try {
    const { status, userId: toReqId } = req.params;
    const fromReqId = req?.user?._id;

    const acceptableStatuses = ["interested", "ignored"];
    if (!acceptableStatuses.includes(status)) {
      throw new Error("Invalid status value.");
    }

    if (fromReqId.equals(toReqId)) {
      throw new Error("You cannot send connection request to yourself.");
    }

    const user = await User.findById(toReqId);
    if (!user) {
      throw new Error(
        "The user you are trying to connect with does not exist.",
      );
    }

    const requestAlreadyExist = await Request.find({
      $or: [
        { fromReqId, toReqId },
        { fromReqId: toReqId, toReqId: fromReqId },
      ],
    });
    // if (requestAlreadyExist && requestAlreadyExist[0]?.status == status) {
    if (requestAlreadyExist.length > 0) {
      throw new Error("Request already exist.");
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

const isConnectedUser = async (senderId, receiverId) => {
  const connection = await Request.findOne({
    status: "accepted",
    $or: [
      {
        fromReqId: senderId,
        toReqId: receiverId,
      },
      {
        fromReqId: receiverId,
        toReqId: senderId,
      },
    ],
  });
  if (!connection) {
    throw new Error("Users must be connected to send messages.");
  }
};

export {
  validateSignup,
  validateLogin,
  validateProfileEdit,
  validateConnectionRequest,
  isConnectedUser,
};
