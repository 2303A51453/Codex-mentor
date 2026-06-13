const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const { evaluateCode } = require('../utils/codeEvaluator');
const { demoProblems, demoSubmissions } = require('../config/demoData');
const { getConnectionStatus } = require('../config/db');

exports.runCode = async (req, res) => {
  const { code, language, input } = req.body;
  try {
    const result = await evaluateCode(code, language, input);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.submitSolution = async (req, res) => {
  const { problemId, code, language } = req.body;
  
  if (!getConnectionStatus()) {
    // Demo mode
    const problem = demoProblems.find(p => p._id === problemId);
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const results = [];
    let allPassed = true;
    for (const testCase of problem.testCases) {
      const passed = Math.random() > 0.2; // Simulated
      results.push({ input: testCase.input, expected: testCase.expectedOutput, output: passed ? testCase.expectedOutput : 'wrong', passed });
      if (!passed) allPassed = false;
    }

    const submission = {
      _id: 'demo-sub-' + Date.now(),
      user: req.user.id,
      problem: problemId,
      code,
      language,
      status: allPassed ? 'Accepted' : 'Wrong Answer',
      passedTestCases: results.filter(r => r.passed).length,
      totalTestCases: problem.testCases.length,
    };
    demoSubmissions.push(submission);

    return res.json({ submission, results });
  }

  const problem = await Problem.findById(problemId);
  if (!problem) return res.status(404).json({ message: 'Problem not found' });

  const results = [];
  let allPassed = true;
  for (const testCase of problem.testCases) {
    const output = await evaluateCode(code, language, testCase.input);
    const passed = output.output.trim() === testCase.expectedOutput.trim();
    results.push({ input: testCase.input, expected: testCase.expectedOutput, actual: output.output, passed });
    if (!passed) allPassed = false;
  }

  const submission = await Submission.create({
    user: req.user.id,
    problem: problemId,
    code,
    language,
    status: allPassed ? 'Accepted' : 'Wrong Answer',
    passedTestCases: results.filter(r => r.passed).length,
    totalTestCases: problem.testCases.length,
  });
  res.json({ submission, results });
};