const express = require("express");

const usersRouter = require("./routes/users");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "user-management-rest-api",
    status: "ok",
  });
});

app.use("/users", usersRouter);

app.use(errorHandler);

module.exports = { app };

