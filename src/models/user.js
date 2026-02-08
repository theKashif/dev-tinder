import mongoose from "mongoose";
import validator from "validator";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 4,
    },
    lastName: String,
    emailId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error(`Invalid email address ${value}`);
        }
      },
    },
    password: {
      type: String,
      required: true,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error(`This is not a strong password ${value}`);
        }
      },
    },
    age: {
      type: Number,
      min: 18,
    },
    gender: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: ["male", "female", "other"],
        message: "{VALUE} is not a valid gender.",
      },
      // validate(value) {
      //   if (!["male", "female", "others"].includes(value)) {
      //     throw new Error(`${value} as a gender is not allowed.`);
      //   }
      // },
    },
    bioDescription: {
      type: String,
      default: "This is a demo descriotion.",
    },
    photoUrl: {
      type: String,
      default: "https://images.hitpaw.com/topics/3d/profile-photo-1.jpg",
      validate(value) {
        if (!validator.isURL(value)) {
          throw new Error("Not a valid photo url");
        }
      },
    },
    skills: {
      type: [String],
      lowercase: true,
      trim: true,
      maxLength: 5,
      validate: {
        validator: function (v) {
          return v.length <= 20;
        },
        message: "Cannot have more than 20 tags",
      },
    },
  },
  {
    timestamps: true,
    validateBeforeSave: true,
  },
);

userSchema.methods.getJwt = async function () {
  const user = this;
  const token = jwt.sign({ token: user?._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  return token;
};

userSchema.methods.isPasswordMatched = async function (password) {
  const user = this;
  return await bcrypt.compare(password, user?.password);
};

userSchema.pre("save", async function (next) {
  const user = this;
  if (!this.isModified("password")) return;
  user.password = await bcrypt.hash(user.password, 10);
});

const User = mongoose.model("User", userSchema);

export default User;
