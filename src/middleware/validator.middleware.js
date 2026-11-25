import { validationResult } from 'express-validator';
import { Apierror } from "../utils/API-ERROR.js";
export const validate = (req, res, next)=> {
    const errors = validationResult(req)
    if (errors.isEmpty())
    {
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