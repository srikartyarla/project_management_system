import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
// Mongoose manages the user data, bcrypt protects passwords, JWT handles signed authentication tokens, and crypto helps generate temporary security tokens.
const userSchema = new Schema({
  avatar: {
    type: {
      url: String,
      localpath: String,
    },
    default: {
      url: "https://placehold.co/400x400",
      localpath: "",
    },
  },
  username: {
    type: String,
    unique: true,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, "Password is Required"],
  },
  isemailverified: {
    type: Boolean,
    default: false,
  },
  refreshtoken: {
    type: String,
  },
  forgotPasswordToken: {
    type: String,
  },
  forgotPasswordExpiry: {
    type: Date,
  },
  emailVerificationToken: {
    type: String,
  },
  emailVerificationExpiry: {
    type: Date,
  },
});
// If Mongoose documentation says this refers to the document/query, don't use an arrow function for that middleware
// function () { this = current Mongoose document}
// () => {this is inherited from outside}
userSchema.pre("save", async function () {
  // "password" tells Mongoose which field to check for modifications.
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
})
userSchema.methods.isPasswordCorrect = async function (password)
{
    return await bcrypt.compare(password, this.password);
}
userSchema.methods.generateaccesstoken = function () 
{
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  );
};
userSchema.methods.generaterefreshtoken = function ()
{
  return jwt.sign({
    _id: this._id,
  },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY
    })
};
userSchema.methods.generatetemporarytoken =function() {
  const unhashtoken = crypto.randomBytes(20).toString("hex");
  const hashtoken = crypto.createHash("sha256").update(unhashtoken).digest("hex");
  const tokenexpiry = Date.now() + (20 * 60 * 1000)
  return { unhashtoken, hashtoken, tokenexpiry };
};
export const User = mongoose.model("User", userSchema);
