const express = require("express");

const problemRouter = express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemById,
  getProblemByIdAdmin,
  getAllProblem,
  solvedAllProblembyUser,
  submittedProblems,
} = require("../controllers/userProblem");
const userMiddleware = require("../middleware/userMiddleware");

// Create
problemRouter.post("/create", adminMiddleware, createProblem);
problemRouter.put("/update/:id", adminMiddleware, updateProblem);
problemRouter.delete("/delete/:id", adminMiddleware, deleteProblem);
problemRouter.get("/getproblemByIdAdmin/:id",adminMiddleware,getProblemByIdAdmin);
problemRouter.get("/problemById/:id", userMiddleware, getProblemById);
problemRouter.get("/getAllProblem", userMiddleware, getAllProblem);
problemRouter.get(
  "/problemSolvedByUser",
  userMiddleware,
  solvedAllProblembyUser,
);
problemRouter.get("/submittedProblems/:pid", userMiddleware, submittedProblems);

module.exports = problemRouter;

// fetch
// update
// delete
