const Problem = require("../models/problem");
const Submission = require("../models/submission");
const {
  getLanguageById,
  getJdoodleLanguage,
  getVersionIndexByLanguage,
  submitBatch,
} = require("../utils/problemUtility");

const submitCode = async (req, res) => {
  // console.log("submitcode");
  try {
    console.log("in submitcode");
    const userId = req.result._id;
    const problemId = req.params.id;

    const { code, language } = req.body;

    if (!userId || !code || !problemId || !language)
      return res.status(400).send("Some field missing");

    // console.log("finding problem in db");
    // Fetch the problem from database
    const problem = await Problem.findById(problemId);
    // Now i have testcases(Hidden)
    // console.log("finding problem in db");

    // console.log("before storing in db");

    // First I will store my submission in Db
    const submittedResult = await Submission.create({
      userId,
      problemId,
      code,
      language,
      status: "pending",
      testCasesTotal: problem.hiddenTestCases.length,
    });

    // console.log("storing in db");

    // console.log("before sending to jdoodle");
    //    Now I will send to Jdoodle
    const versionIndex = getVersionIndexByLanguage(language);
    // first testcase and code , second testcase and code , Third testcase and code
    const submissions = problem.hiddenTestCases.map((testcase) => ({
      clientId: process.env.JDOODLE_CLIENT_ID,
      clientSecret: process.env.JDOODLE_CLIENT_SECRET,
      script: code,
      stdin: testcase.input,
      language: getJdoodleLanguage(language),
      versionIndex: versionIndex,
      compileOnly: false,
    }));

    // console.log("before sending to jdoodle,made submissions on testcases");

    const submitResult = await submitBatch(submissions);

    // console.log("submitted and got the result");

    // console.log("before checking memory used");

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = "accepted";
    let errorMessage = null;
    let index = 0;

    for (const Result of submitResult) {
      const jdoodleData = Result.data;
      if (jdoodleData.statusCode === 200) {
        if (
          jdoodleData.output.trim() ===
          problem.hiddenTestCases[index].output.trim()
        ) {
          testCasesPassed++;
          runtime = runtime + parseFloat(jdoodleData.cputime || 0);
          memory = Math.max(memory, parseFloat(jdoodleData.memory || 0));
        } else {
          status = "wrong";
          errorMessage = jdoodleData.output;
        }
      }
      if (jdoodleData.statusCode === 500 || jdoodleData.statusCode === 410) {
        status = "error";
        errorMessage = "Sever side Error";
      } else if (jdoodleData.statusCode === 429) {
        status = "error";
        errorMessage = "Daily Limit Exceeded";
      }
      Result.data.expected_output =
        problem.hiddenTestCases[index].output.trim();
      index++;
    }

    // console.log("checked memory");

    // console.log("now before updating db");

    // Store the result in Database in Submission
    submittedResult.status = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();

    // console.log("updated db");

    // console.log("before updating problem solved");

    if (!req.result.problemSolved.includes(problemId)) {
      req.result.problemSolved.push(problemId);
      await req.result.save();
    }

    // console.log("updated problem as solved");

    // console.log("sending data to frontend");

    res.status(201).json({
      accepted: true,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory,
    });
  } catch (err) {
    console.log("Internal Server Error check " + err);
    res.status(500).send("Internal Server Error check " + err);
  }
};

const runCode = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.id;

    const { code, language } = req.body;

    if (!userId || !code || !problemId || !language)
      return res.status(400).send("Some field missing");

    // Fetch the problem from database
    const problem = await Problem.findById(problemId);
    // Now i have testcases(Hidden)

    //    Now I will send to Jdoodle
    const versionIndex = getVersionIndexByLanguage(language);
    // first testcase and code , second testcase and code , Third testcase and code
    const submissions = problem.visibleTestCases.map((testcase) => ({
      clientId: process.env.JDOODLE_CLIENT_ID,
      clientSecret: process.env.JDOODLE_CLIENT_SECRET,
      script: code,
      stdin: testcase.input,
      language: getJdoodleLanguage(language),
      versionIndex: versionIndex,
      compileOnly: false,
    }));

    const submitResult = await submitBatch(submissions);

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = "accepted";
    let errorMessage = null;
    let index = 0;

    for (const Result of submitResult) {
      const jdoodleData = Result.data;
      if (jdoodleData.statusCode === 200) {
        if (
          jdoodleData.output.trim() ===
          problem.visibleTestCases[index].output.trim()
        ) {
          testCasesPassed++;
          runtime = runtime + parseFloat(jdoodleData.cputime || 0);
          memory = Math.max(memory, parseFloat(jdoodleData.memory || 0));
        } else {
          status = "wrong";
          errorMessage = jdoodleData.output;
        }
      }
      if (jdoodleData.statusCode === 500 || jdoodleData.statusCode === 410) {
        status = "error";
        errorMessage = "Sever side Error";
      } else if (jdoodleData.statusCode === 429) {
        status = "error";
        errorMessage = "Daily Limit Exceeded";
      }

      Result.data.stdin = problem.visibleTestCases[index].input;
      Result.data.expected_output =
        problem.visibleTestCases[index].output.trim();
      index++;
    }

    res.status(201).json({
      success: status,
      testCases: submitResult.map((Result) => Result.data),
      runtime,
      memory,
    });
  } catch (err) {
    res.status(500).send("Internal Server Error check " + err);
  }
};
module.exports = { submitCode, runCode };

//     language_id: 54,
//     stdin: '2 3',
//     expected_output: '5',
//     stdout: '5',
//     status_id: 3,
//     created_at: '2025-05-12T16:47:37.239Z',
//     finished_at: '2025-05-12T16:47:37.695Z',
//     time: '0.002',
//     memory: 904,
//     stderr: null,
//     token: '611405fa-4f31-44a6-99c8-6f407bc14e73',
