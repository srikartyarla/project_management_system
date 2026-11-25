import dotenv from "dotenv";
import app from "./app.js";
import connectdb from "./db/database.js";
// Loads .env file contents into process.env by default.
 dotenv.config(
{
    path: './.env',
    
})

const port = process.env.PORT || 3000;


connectdb()
    .then(() => {
        app.listen(port, () => {
          console.log(
            `Express is listenging through http://localhost:${port} `,
          );
        });
    })
    .catch((error) =>
    {
        console.error("Error in connecting with database",error);
        process.exit(1)
    })

