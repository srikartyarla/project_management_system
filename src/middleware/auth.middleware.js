import { asynchandler } from "../utils/AsynHandler.js";
import { Apierror } from "../utils/API-ERROR.js";
import { User } from "../models/User.model.js";
import jwt from "jsonwebtoken";

export const jwtTokenVerfier = asynchandler(async (req, res, next) => {
  const authHeader = req.header("Authorization");
  const token =
    req?.accessToken ||
    (authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null);
  if (!token) {
    throw new Apierror(401, "", [], "Unauthorizes Request");
  }
  try {
    const decode = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decode?._id).select(
      "-password -refreshtoken -emailVerificationToken -emailVerificationExpiry",
    );
    if (!user) {
      throw new Apierror(402, "", [], "Invalid AccessToken");
    }
      req.user = user;
      next();
  } catch (error) {
    throw new Apierror(402, "", [], "Invalid AccessToken");
  }
});

