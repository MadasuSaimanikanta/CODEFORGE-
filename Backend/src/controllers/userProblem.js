const {
  getLanguageById,
  getJdoodleLanguage,
  getVersionIndexByLanguage,
  submitBatch,
} = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo")

const createProblem = async (req, res) => {
  const {
    title,
    description,
    difficulty,
    tags,
    visibleTestCases,
    hiddenTestCases,
    startCode,
    referenceSolution,
    problemCreator,
  } = req.body;

  try {
    for (const { language, completeCode } of referenceSolution) {
      // clientId
      // clientSecret
      // script
      // stdin
      // language
      // versionIndex
      // compileOnly

      // curl -X POST "https://api.jdoodle.com/v1/auth-token" \
      // -H "Content-Type: application/json" \
      // -d '{
      //   "clientId": "your_client_id_here",
      //   "clientSecret": "your_client_secret_here",
      //   "script": "print(\"Hello, World!\")",
      //   "stdin": "",
      //   "language": "python3",
      //   "versionIndex": "3",
      //   "compileOnly": False
      // }'

      const versionIndex = getVersionIndexByLanguage(language);
      // first testcase and code , second testcase and code , Third testcase and code
      const submissions = visibleTestCases.map((testcase) => ({
        clientId: process.env.JDOODLE_CLIENT_ID,
        clientSecret: process.env.JDOODLE_CLIENT_SECRET,
        script: completeCode,
        stdin: testcase.input,
        language: getJdoodleLanguage(language),
        versionIndex: versionIndex,
        compileOnly: false,
      }));

      const submitResult = await submitBatch(submissions);

      for (const Result of submitResult) {
        if (Result.status_id === 500 || Result.status_id === 410) {
          return res.status(400).send("Server Error");
        }
        if (Result.status_id === 429) {
          return res.status(400).send("Daily Limit Exceeded");
        }
        console.log("Result: ", Result.data.output);
      }
    }

    // now we can store in DB
    const userProblem = await Problem.create({
      ...req.body,
      problemCreator: req.result._id,
    });

    res.status(201).send("Problem Saved Successfully");
  } catch (err) {
    res.status(400).send("Error: " + err);
  }
};

const updateProblem = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    difficulty,
    tags,
    visibleTestCases,
    hiddenTestCases,
    startCode,
    referenceSolution,
    problemCreator,
  } = req.body;

  try {
    if (!id) {
      return res.status(400).send("Missing ID Field");
    }

    const DsaProblem = await Problem.findById(id);
    if (!DsaProblem) {
      return res.status(404).send("ID is not persent in server");
    }

    for (const { language, completeCode } of referenceSolution) {
      const versionIndex = getVersionIndexByLanguage(language);
      // first testcase and code , second testcase and code , Third testcase and code
      const submissions = visibleTestCases.map((testcase) => ({
        clientId: process.env.JDOODLE_CLIENT_ID,
        clientSecret: process.env.JDOODLE_CLIENT_SECRET,
        script: completeCode,
        stdin: testcase.input,
        language:getJdoodleLanguage(language),
        versionIndex: versionIndex,
        compileOnly: false,
      }));

      const submitResult = await submitBatch(submissions);

      for (const Result of submitResult) {
        if (Result.status_id === 500 || Result.status_id === 410) {
          return res.status(400).send("Server Error");
        }
        if (Result.status_id === 429) {
          return res.status(400).send("Daily Limit Exceeded");
        }
        console.log("Result: ", Result.data.output);
      }
    }

    const newProblem = await Problem.findByIdAndUpdate(
      id,
      { ...req.body },
      { runValidators: true, returnDocument: "after" },
      // this validators like enum in model of problem will be checked by mongodb/mongooges
    );

    res.status(200).send(newProblem);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const deleteProblem = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id) return res.status(400).send("ID is Missing");

    const deletedProblem = await Problem.findByIdAndDelete(id);

    if (!deletedProblem) return res.status(404).send("Problem is Missing");

    res.status(200).send("Successfully Deleted");
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getProblemByIdAdmin = async (req, res) => {
  const { id } = req.params;

  try {
    if (!id) {
      return res.status(400).send("ID is Missing");
    }

    const getProblem = await Problem.findById(id);

    if (!getProblem) {
      return res.status(404).send("Problem is Missing");
    }

    //Send video url along problem
    // const videos = await SolutionVideo.findOne({problemId:id});

    // if(videos){    
    //   const responseData = {
    //     ...getProblem.toObject(),
    //     secureUrl:videos.secureUrl,
    //     thumbnailUrl : videos.thumbnailUrl,
    //     duration : videos.duration,
    //   } 

    //   return res.status(200).send(responseData);
    // } 

    res.status(200).send(getProblem);

  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getProblemById = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id) return res.status(400).send("ID is Missing");

    const getProblem = await Problem.findById(id).select(
      "_id title description difficulty tags visibleTestCases startCode referenceSolution ",
    );

    if (!getProblem) return res.status(404).send("Problem is Missing");

    //Send video url along problem
    const videos = await SolutionVideo.findOne({problemId:id});

    if(videos){    
      const responseData = {
        ...getProblem.toObject(),
        secureUrl:videos.secureUrl,
        thumbnailUrl : videos.thumbnailUrl,
        duration : videos.duration,
      } 

      return res.status(200).send(responseData);
    } 

    res.status(200).send(getProblem);

  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getAllProblem = async (req, res) => {
  try {
    const getProblem = await Problem.find({}).select(
      "_id title description difficulty tags",
    );

    if (getProblem.length == 0)
      return res.status(404).send("Problem is Missing");

    res.status(200).send(getProblem);

  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const solvedAllProblembyUser = async (req, res) => {
  try {
    const userId = req.result._id;

    // const user=await User.findById(userId).populate("problemSolved"); // This will bring that complete problem not only objId

    const user = await User.findById(userId).populate({
      path: "problemSolved",
      select: "_id title difficulty tags",
    });

    res.status(200).send(user.problemSolved);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const submittedProblems = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.pid;
    // console.log("user id: ", userId);
    // console.log("problem id: ", problemId);

    const ans = await Submission.find({ userId, problemId });
    // console.log(ans);
    // if (ans.length == 0) {
    //   return res.status(200).send([]);
    // }

    res.status(200).send(ans);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error: " + err);
  }
};

module.exports = {
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemByIdAdmin,
  getProblemById,
  getAllProblem,
  solvedAllProblembyUser,
  submittedProblems,
};

// const submissions = [
//     {
//       "language_id": 46,
//       "source_code": "echo hello from Bash",
//       stdin:23,
//       expected_output:43,
//     },
//     {
//       "language_id": 123456789,
//       "source_code": "print(\"hello from Python\")"
//     },
//     {
//       "language_id": 72,
//       "source_code": ""
//     }
//   ]
