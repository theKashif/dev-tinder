import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.js";
import { validateSignup, validateLogin } from "../utils/validate.js";

const authRouter = express.Router();

authRouter.post("/signup", async (req, res) => {
  const { firstName, lastName, emailId, password } = req.body;
  try {
    validateSignup(req?.body);

    const getUser = await User.findOne({ emailId });
    if (getUser) {
      throw new Error("User already exist.");
    }

    // const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({
      firstName,
      lastName,
      emailId,
      password,
    });
    await user.save();

    const token = await user.getJwt();
    res.cookie("token", token, {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    user.password = undefined;

    res.json({
      user,
      token,
    });
  } catch (error) {
    console.error("Error: ", error);
    res.status(400).send({
      message: error.message,
    });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    validateLogin(req?.body);
    const { emailId, password } = req?.body;

    const user = await User.findOne({ emailId });
    if (!user) {
      throw new Error("Please create your account.");
    }
    const isPasswordMatched = await user.isPasswordMatched(password);
    if (!isPasswordMatched) {
      throw new Error("Invalid credentials.");
    }
    const token = await user.getJwt();
    res.cookie("token", token, {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    user.password = undefined;
    res.json({ user, token });
  } catch (error) {
    console.log("Error - /login : ", error.message);
    res.status(400).send({
      message: error.message,
    });
  }
});

authRouter.post("/logout", (req, res) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
  });
  res.json({ message: "logout successfully." });
});

authRouter.patch("/forget-password", async (req, res) => {
  try {
    const { emailId, newPassword } = req.body;
    if (!emailId || !newPassword) {
      throw new Error("Required details not provided");
    }

    // method a
    // await User.findOneAndUpdate({ emailId }, { password: newPasswordHash });

    // method b
    const user = await User.findOne({ emailId });
    if (!user) {
      throw new Error("User not found.");
    }

    const isPasswordMatched = await user.isPasswordMatched(newPassword);
    if (isPasswordMatched) {
      throw new Error("You are trying to update same password.");
    }

    user.password = newPassword;
    await user.save();

    res.json({
      message: "Password Updated successfully.",
    });
  } catch (error) {
    res.status(400).json({
      message: `Something went wrong, please try again later: ${error.message}`,
    });
  }
});

authRouter.post("/email-exist", async (req, res) => {
  try {
    const emailId = req.body.emailId;
    if (!emailId) throw new Error("Email is required.");
    const user = await User.findOne({ emailId });
    let emailExist;
    if (user) {
      emailExist = true;
    } else {
      emailExist = false;
    }
    res.json({ emailExist, emailId });
  } catch (error) {
    console.log("Error - /email-exist : ", error.message);
    res.status(400).send({
      message: error.message,
    });
  }
});

export default authRouter;
