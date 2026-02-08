import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    fromReqId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    toReqId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ["interested", "ignored", "accepted", "rejected"],
        message: "{VALUE} is not a valid status.",
      },
    },
  },
  {
    timestamps: true,
  },
);

requestSchema.index({ fromReqId: 1, toReqId: 1 });

const Request = mongoose.model("Request", requestSchema);

export default Request;
