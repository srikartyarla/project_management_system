import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/AsynHandler.js";

/**
const healthcheck = async (req, res, next) =>
{
    try { 
        // const user = await userFromDB()
        //sends http status code and converts the response to json format and sends to client
        res
            .status(200)
            .json(
            new ApiResponse(200, { message: "Server is running" }) //creates the reponse object having data  
            );
    }
    catch (err) {
        next(err);
    }
}
 */
const healthcheck = asynchandler(async (req, res)=>
{
    res.status(200).json(new ApiResponse(200, { message: "Server is running" }));
})
export default healthcheck;