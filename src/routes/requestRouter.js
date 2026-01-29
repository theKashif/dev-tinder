import e from "express";
import { userAuth } from "../middlewares/auth.js";

const requestRouter = e.Router();

requestRouter.post("/send", userAuth, (req, res) => {
  res.json({
    message: "Connection request sent.",
  });
});

export default requestRouter;
