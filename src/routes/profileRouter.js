import e from "express";
import { userAuth } from "../middlewares/auth.js";
import User from "../models/user.js";
import { validateProfileEdit } from "../utils/validate.js";

const profileRouter = e.Router();

profileRouter.get("/view", userAuth, async (req, res) => {
  try {
    const user = req?.user;
    if (!user) {
      res.json({
        message: "No user found.",
      });
    }
    user.password = undefined;
    res.json({
      message: "User founded",
      data: user,
    });
  } catch (err) {
    res.json({
      messgae: `Something wend wrong, please try again later! ${err.message}`,
    });
  }
});

profileRouter.patch("/edit", userAuth, async (req, res) => {
  try {
    if (!validateProfileEdit(req)) {
      throw new Error("Invalid request");
    }
    const user = req?.user;
    // method A to update the user
    // const { firstName, lastName, age, gender, bioDescription, skills, photoUrl } =
    //   req.body;
    // const updatedUser = await User.findByIdAndUpdate(
    //   user?._id,
    //   { firstName, lastName, age, gender, bioDescription, skills, photoUrl },
    //   {
    //     new: true,
    //     runValidators: true,
    //   },
    // );

    // method B to update the user
    Object.keys(req.body).forEach((key) => (user[key] = req.body[key]));

    await user.save();

    user.password = undefined
    res.json({
      message: "success",
      data: user,
    });
  } catch (err) {
    res.status(400).json({
      messgae: `Something wend wrong, please try again later! ${err.message}`,
    });
  }
});

profileRouter.patch("/password", userAuth, async (req, res) => {
  try {
    const user = req.user;
    const { newPassword } = req.body;

    if (!newPassword || Object.keys(req.body).length > 1) {
      throw new Error("Invalid request, please check your arguments.");
    }

    const isPasswordMatched = await user.isPasswordMatched(newPassword);
    if (isPasswordMatched) {
      throw new Error("You are trying to update same password.");
    }

    user.password = newPassword;
    await user.save();

    user.password = undefined;

    res.json({
      message: "success",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      messgae: `Something wend wrong, please try again later! ${error.message}`,
    });
  }
});

export default profileRouter;
