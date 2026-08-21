const express = require("express");
const app = express();
require("dotenv").config();
const main = require("./config/db");
const redisClient = require("./config/redis");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/userAuth");
const problemRouter = require("./routes/problemCreator");
const submitRouter = require("./routes/submit");
const aiRouter = require("./routes/aiChatting");
const videoRouter = require("./routes/videoCreator");
const cors = require("cors");

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/user", authRouter);
app.use("/problem", problemRouter);
app.use("/submission", submitRouter);
app.use('/ai',aiRouter);
app.use("/video",videoRouter);

// app.use((err, req, res, next) => {
//   console.error("ACTUAL BACKEND ERROR CRASH:", err.stack);
//   res.status(500).send(err.message);
// });

const InitalizeConnection = async () => {
  try {
    await Promise.all([main(), redisClient.connect()]);
    console.log("DB Connected");

    app.listen(process.env.PORT, () => {
      console.log("Server listening at port number: " + process.env.PORT);
    });
  } catch (err) {
    console.log("Error: " + err);
  }
};

InitalizeConnection();
