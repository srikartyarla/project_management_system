import { body } from "express-validator";
import { AvailableUserRole } from "../utils/constants.js";

// A validator checks whether the incoming request data satisfies the expected rules before the controller processes it.
const registervalidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid")
      .isLowercase()
      .withMessage("email must be in lowercase"),
    body("password")
      .trim()
      .isStrongPassword()
      .withMessage("Password is too weak")
      .notEmpty()
      .withMessage("Password required"),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username required")
      .isLowercase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("Usename should contain atleast 3 characters"),
    body("fullname").optional(),
  ];
};
const loginvalidator = () => {
  return [
    body("email")
      .isEmail()
      .withMessage("eg:example@gmail.com")
      .notEmpty()
      .withMessage("Enter email")
      .isLowercase()
      .withMessage("Email must be in lowercase")
      .trim(),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Enter Username")
      .isLength({ min: 3 })
      .withMessage("Username must have minimum of 3 characters"),
  ];
};
const userChangeCurrentPasswordValidator = () => {
  return [
    body("oldPassword").notEmpty()
      .withMessage("Old Password Required"),
    body("newPassword").notEmpty()
      .withMessage("New Password is required"),
    
  ];
};
const userForgotPasswordValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .trim()
      .isEmail()
      .withMessage("Email is invalid")
  ]
}
const userResetForgotPasswordValidator = () => {
  return [
    body("newPassword")
      .notEmpty()
    .withMessage("Password is Required")
  ]
}
const createProjectValidator = () => { 
  return [
    body("name")
      .notEmpty()
      .withMessage("Project Name is required"),
    body("description")
    .optional()
  ]
}
const addMembertoProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid")
    ,
    body("role")
      .trim()
      .notEmpty()
      .withMessage("Role is requrired")
      .isIn(AvailableUserRole)
      .withMessage("Role is Invalid") 
  ]
}
export {
  registervalidator, loginvalidator, userChangeCurrentPasswordValidator, userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  createProjectValidator,
  addMembertoProjectValidator
 };
