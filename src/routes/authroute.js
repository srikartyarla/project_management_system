import { Router } from "express";
import { logout,login, registerUser,getCurrentUser, verifyEmail,refreshAcessToken,changePassword,forgotpassword,resetForgotPassword, resendVerifyEmail } from '../controllers/authcontroller.js';
import { validate } from "../middleware/validator.middleware.js";
import { registervalidator, loginvalidator, userForgotPasswordValidator, userChangeCurrentPasswordValidator, userResetForgotPasswordValidator } from "../validators/index.js";
import { jwtTokenVerfier } from '../middleware/auth.middleware.js';

const router = Router();
// unsecured routes which does not require any JWT veification and Authentication
router.route('/register').post(registervalidator(),validate, registerUser);
router.route('/login').post(loginvalidator(),validate,login);
router.route("/verify-email/:verificationToken").get(verifyEmail);
// here the variable name is verificationToken and this name only should be used in authcontrollers 
router.route('/refresh-token').post(refreshAcessToken);

router.route('/forgot-password').post(userForgotPasswordValidator(),validate, forgotpassword);
router
  .route("/reset-password/:resetToken")
  .post(userResetForgotPasswordValidator(), validate, resetForgotPassword);

// secured Routes
router.route('/current-user').get(jwtTokenVerfier,getCurrentUser);
router.route('/logout').post(jwtTokenVerfier, logout);
router
  .route("/change-password")
  .post(jwtTokenVerfier, userChangeCurrentPasswordValidator(), validate, changePassword);
router.route('/resend-email-verification').post(jwtTokenVerfier,resendVerifyEmail)
export default router;
