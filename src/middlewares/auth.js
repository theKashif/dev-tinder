import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const app = express();

const checkAdminAuth = app.use("/admin", (req, res, next) => {
  let token = "temp_token";
  if (token === "temp_token") {
    next();
  } else {
    res.status(401).send({
      message: "Unauthorized request",
    });
  }
});

const checkUserAuth = app.use("/user", (req, res, next) => {
  let token = "temp_token";
  if (token === "temp_token") {
    next();
  } else {
    res.status(401).send({
      message: "Unauthorized request",
    });
  }
});

const userAuth = async (req, res, next) => {
  try {
    const { token } = req?.cookies;
    if (!token) {
      throw new Error("Unauthenticated user, Please login first.");
    }
    const { token: userId } = jwt.verify(token, process.env.JWT_SECRET);

    const userObj = await User.findById(userId);
    if (!userObj) {
      throw new Error("User not found!");
    }
    req.user = userObj;
    next();
  } catch (error) {
    res.json({
      message: `Something wend wrong, please try again later! ${error.message}`,
    });
  }
};

export { checkAdminAuth, checkUserAuth, userAuth };
