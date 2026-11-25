import { User } from "../models/User.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Apierror } from "../utils/API-ERROR.js";
import { asynchandler } from "../utils/AsynHandler.js";
import { sendEmail, emailverificationMailgenContent,forgotPasswordMailgenContent } from "../utils/mail.js";
import crypto from "crypto";
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateaccesstoken();
    const refreshToken = user.generaterefreshtoken();
    user.refreshtoken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new Apierror(
      500,
      "Something went wrong while generating access and refresh tokens",
    );
  }
};
const registerUser = asynchandler(async (req, res) => {
  const { username, email, password, role } = req.body;
  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (existedUser) {
    throw new Apierror(409, "User already exists", []);
  }
  const user = await User.create({
    email,
    password,
    username,
    isemailverified: false,
  });
  const { unhashtoken, hashtoken, tokenexpiry } = user.generatetemporarytoken();
  user.emailVerificationToken = hashtoken;
  user.emailVerificationExpiry = tokenexpiry;
  await user.save({ validateBeforeSave: false });
  //Imagine the user document has some other required field that is missing or invalid. When you call user.save(), Mongoose validates the document, not just the refresh-token field.
  // That validation could fail even though the refresh token is perfectly valid.
  await sendEmail({
    email: user?.email,
    subject: "please verify your email",
    mailgenContent: emailverificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashtoken}`,
      // We hash verification tokens before storing them to protect them from attackers in case the database is compromised. The original token is sent to the user's email, while only its hash is stored in the database. When the user clicks the verification link, the backend hashes the received token and compares it with the stored hash. If both match and the token is not expired, the user is verified."
    ),
  });
  const createdUser = await User.findById(user._id).select(
    "-password -refreshtoken ",
  );
  if (!createdUser) {
    throw new Apierror(500, "User not found after creation", []);
  }
  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        { user: createdUser },
        "User registered successfully and verfication email has been sent on your mail",
      ),
    );
});
const forgotpassword = asynchandler(async (req, res) =>{
  const { email } = req.body;
  const user = await User.findOne({ email })
  if (!user) {
    throw new Apierror(404, [], "", "User not found");
  }
  const { unhashtoken, hashtoken, tokenexpiry } = user.generatetemporarytoken();
  user.forgotPasswordToken = hashtoken;
  user.forgotPasswordExpiry = tokenexpiry;
  await user.save({ validateBeforeSave: false });
  //Imagine the user document has some other required field that is missing or invalid. When you call user.save(), Mongoose validates the document, not just the refresh-token field.
  // That validation could fail even though the refresh token is perfectly valid.
  await sendEmail({
    email: user?.email,
    subject: "Reset your Password",
    mailgenContent: forgotPasswordMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/${process.env.FORGOT_PASSWORD_REDIRECT} /${unhashtoken}`,
      // We hash verification tokens before storing them to protect them from attackers in case the database is compromised. The original token is sent to the user's email, while only its hash is stored in the database. When the user clicks the verification link, the backend hashes the received token and compares it with the stored hash. If both match and the token is not expired, the user is verified.
    ),
  });
  return res
    .status(200)
    .json(
    new ApiResponse(200,{},"Password reset mail has been sent to your mail,please check you mail and reset your password")
  )
})
const resetForgotPassword = asynchandler(async (req, res) => {
  const { resetToken } = req.params
  const { newPassword } = req.body
  let hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex")
  const user = await User.findOne({
    forgotPasswordToken:hashedToken ,
    forgotPasswordExpiry: { $gt: Date.now() }
  })
  if (!user)
  {
    throw new Apierror(404,[],"","User not found")
  }
  user.forgotPasswordToken = undefined
  user.forgotPasswordExpiry = undefined
  user.password = newPassword
  await user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(
      new ApiResponse(200, {}, "Password Reset Successfully")
  )
  
})
const changePassword = asynchandler(async (req, res) => {
  const { oldPassword,newPassword } = req.body
  const user = await User.findById(req.user?._id);
  if (!user) {
    throw new Apierror(404, [], "", "User not Found")
  }
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);
 if(!isPasswordCorrect)
    throw new Apierror(489, [], "", "Please Enter valid old password");
  user.password = newPassword;
  await user.save({ validateBeforeSave: false })
  return res
    .status(200)
    .json(
      new ApiResponse(200, [], "Password Changed Successfully")
  )
})
const login = asynchandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (!email) {
    throw new Apierror("406", "Check your email and try again");
  }
  if (!username) {
    throw new Apierror("406", "Check your username and try again");
  }
  const user = await User.findOne({ email });
  const uservalid = await user.isPasswordCorrect(password);
  if (!uservalid) {
    throw new Apierror("Password incorrect,try again");
  }
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshtoken ",
  );
  // Cookies can be configured with httpOnly, which prevents JavaScript from reading the token directly.Yes! 😊 You can directly sendthe token to the browser without using cookies.There are two common approaches:
  // 1. Using cookies
  // res.cookie("accesstoken", accessToken, options);
  // The browser stores the token in a cookie and sends it automatically with eligible requests.
  // 2. Sending the token in JSON
  // res.json({
  //   accessToken: accessToken
  // });A token returned in JSON is accessible to frontend JavaScript, and its security depends on how you store and use it.
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .cookie("accesstoken", accessToken, options)
    .cookie("refreshtoken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully",
      ),
    );
});
const logout = asynchandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true,
    },
  );
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accesstoken", options)
    .clearCookie("refreshtoken", options)
    .json(new ApiResponse(200, "", [], "User logged out"));
});
const getCurrentUser = asynchandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});
const verifyEmail = asynchandler(async (req, res) => {
  const { verificationToken } = req.params;
  //access of the verification url
  if (!verificationToken) {
    throw new Apierror(400, [], "", "Email verification token is missing");
  }
  const hashtoken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");
  const user = await User.findOne({
    emailVerificationToken: hashtoken,
    emailVerificationExpiry: { $gt: Date.now() },
  });
  if (!user) {
    throw new Apierror(400, "Invalid or expired verification token");
  }
  user.emailVerificationExpiry = undefined;
  user.emailVerificationToken = undefined;
  user.isemailverified = true;
  await user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email verified Successfully"));
});
const resendVerifyEmail = asynchandler(async (req, res) => {
  const user = User.findById(req.user?._id);
  if (!user) {
    throw new Apierror(400, "User not found");
  }
  if (user.isemailverified) {
    throw new Apierror(400, "Already Email has been verified");
  }
  const { unhashtoken, hashtoken, tokenexpiry } =
    user.generateAccessAndRefreshTokens();
  user.emailVerificationToken = hashtoken;
  user.emailVerificationExpiry = tokenexpiry;
  await user.save({ validateBeforeSave: false });
  await sendEmail({
    email: user?.email,
    subject: "please verify your email",
    mailgenContent: emailverificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashtoken}`,
    ),
  });
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        [],
        "",
        "Verification mail has been sent to your mail",
      ),
    );
});
const refreshAcessToken = asynchandler(async (req, res) => {
  const incomingrefreshtoken = req.cookies?.refreshtoken;
  if (!incomingrefreshtoken)
    throw new Apierror(401, "Refresh token is expired,please login again");
  const decodedToken = jwt.verify(
    incomingrefreshtoken,
    process.env.REFRESH_TOKEN_SECRET,
  );
  const user = await User.findById(decodedToken?._id);
  if (!user) throw new Apierror(401, "User not found");
  if (incomingrefreshtoken != user.refreshToken)
    throw new Apierror(401, "Invalid refresh token");
  const newRefresToken = user.generaterefreshtoken();
  const newAcsessToken = user.generateaccesstoken();
  user.refreshtoken = newRefreshToken;
  await user.save({ validateBeforeSave: false });
  const option = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .json(new ApiResponse(200, [], "", "New accesstoken is generated"));
});
export {
  registerUser,
  forgotpassword,
  login,
  logout,
  getCurrentUser,
  verifyEmail,
  resendVerifyEmail,
  resetForgotPassword,
  refreshAcessToken,
  changePassword
};
