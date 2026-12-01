import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
const app = express();
app.use(cookieParser())
//basic configurations
app.use(express.json({ limit: "20kb" }))  
// Allow json data to be sent in the request body. The limit option specifies the maximum size of the request body that the server will accept. In this case, it is set to 20 kilobytes (20kb). If a client sends a request with a body larger than this limit, the server will respond with an error.without this, the server would not be able to parse the request body and would return an undefined.
app.use(express.urlencoded({ extended: true, limit: "20kb" }))
// Similarly for urlencoded data, which is typically used for form submissions. The limit option is also set to 20kb for urlencoded data. This means that if a client sends a request with a body larger than 20kb, the server will respond with an error.
// urlencoded data means data that is encoded in a way that can be sent in the URL, such as form data.
//  eg:username=Bunny&city=Hyderabad after express parsing it will be available in req.body as {username: "Bunny", city: "Hyderabad"}
app.use(express.static('public'))
// Static files are files that the server can send as they are, without first running backend logic.
// "If the client requests a file, look for that file inside the public folder and serve it."
// Without express.static(), Express doesn't automatically expose your files to the browser.

app.use(
  cors({
    origin:
      process.env.CORS_ORIGIN?.split(",") || //  {?.} means If CORS_ORIGIN exists, call .split(","); otherwise, return undefined instead of throwing an error.
      "http://localhost:5173",
    //   origin : process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : http://localhost:5173
    credentials: true,
    // whenever user login's to the webpage the backend creates a session id like abc123 and sends it to browser and brwosers stores the cookie with seesion id.As forntend includes credentials the browser sends cookie and backend verifies wheather it is present or not in, if yes it directly gives the required response
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
// import healthcheck from "./controllers/healthchecker.controller.js";
import healthcheckrouter from "./routes/healthchecker_route.router.js";
//app.use() is for mounting middleware or a Router

// app.get("/api/v1/healthcheck/", healthcheck);
// app.get() is for handling a GET request,So the second argument should be a route handler function like below
app.use("/api/v1/healthcheck", healthcheckrouter);


import authrouter from "./routes/authroute.js";
app.use("/api/v1/auth", authrouter);
app.get('/', (req, res) =>
{
    res.send("Going to Rule the Backend");
})
app.get('/success', (req, res) => {
    res.send("Living life with 987654321 things")
})

import projectrouter from "./routes/projectroute.js";
app.use("/api/v1/projects/", projectrouter);
export default app;

app.use((err, req, res, next) => {
  // console.error("ERROR DETAILS:", err);
  //   console.log("ERROR STATUS:", err.statuscode);
  //   console.log("ERROR MESSAGE:", err.message);
  //   console.log("ERROR OBJECT:", err);

  const statuscode = err.statuscode || 500;

  res.status(statuscode).json({
    success: false,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
  });
});


