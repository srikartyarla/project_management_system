import { validationResult } from 'express-validator';
import { Apierror } from "../utils/API-ERROR.js";
export const validate = (req, res, next) => {
     console.log("VALIDATE MIDDLEWARE REACHED");
    const errors = validationResult(req)
      console.log("VALIDATION ERRORS:", errors.array());
    if (errors.isEmpty())
    {
          console.log("VALIDATION PASSED");
        return next();
    }
    const extractedErrors = []
    errors.array().map((err) => {
        extractedErrors.push({
            [err.path] : [err.msg]
        })
    })
   throw new Apierror(422, extractedErrors, "", "Data is not valid");
}