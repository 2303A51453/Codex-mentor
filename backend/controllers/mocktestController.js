const MockTest = require('../models/MockTest');
const TestResult = require('../models/TestResult');
const { demoMockTests } = require('../config/demoData');
const { getConnectionStatus } = require('../config/db');

exports.getMockTests = async (req, res) => {
  try {
    if (!getConnectionStatus()) {
      const { level, page = 1, limit = 20 } = req.query;
      let filtered = [...demoMockTests];
      if (level) filtered = filtered.filter(t => t.level.toLowerCase() === level.toLowerCase());
      const total = filtered.length;
      const paginated = filtered.slice((page - 1) * limit, page * limit);
      return res.json({ tests: paginated, total, page, pages: Math.ceil(total / limit) });
    }
    
    const { level, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (level) filter.level = level;
    const tests = await MockTest.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await MockTest.countDocuments(filter);
    res.json({ tests, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMockTestById = async (req, res) => {
  try {
    if (!getConnectionStatus()) {
      const test = demoMockTests.find(t => t._id === req.params.id);
      if (!test) return res.status(404).json({ message: 'Mock test not found' });
      return res.json(test);
    }
    
    const test = await MockTest.findById(req.params.id);
    if (!test) return res.status(404).json({ message: 'Mock test not found' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.submitMockTest = async (req, res) => {
  try {
    const { answers, timeSpent } = req.body;
    
    if (!getConnectionStatus()) {
      const mockTest = demoMockTests.find(t => t._id === req.params.id);
      if (!mockTest) return res.status(404).json({ message: 'Mock test not found' });

      let totalScore = 0;
      let totalPossible = 0;
      const sectionScores = {};

      mockTest.sections.forEach((section, sectionIdx) => {
        let sectionScore = 0;
        let sectionPossible = 0;
        let answerIdx = 0;
        
        // Calculate global index
        for (let s = 0; s < sectionIdx; s++) {
          answerIdx += (mockTest.sections[s].questions?.length || 0);
        }

        (section.questions || []).forEach((q, qIdx) => {
          const globalIdx = answerIdx + qIdx;
          const userAnswer = answers[globalIdx] || '';
          const isCorrect = userAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
          const points = isCorrect ? 1 : (mockTest.negativeMarking ? -0.25 : 0);
          sectionScore += points;
          sectionPossible += 1;
          totalScore += points;
          totalPossible += 1;
        });

        sectionScores[section.name || `Section ${sectionIdx + 1}`] = {
          score: sectionScore,
          possible: sectionPossible,
          percentage: Math.round((sectionScore / sectionPossible) * 100),
        };
      });

      const percentage = Math.round((totalScore / totalPossible) * 100);
      return res.json({
        result: { score: totalScore, percentage, sectionScores },
        percentage,
        passed: percentage >= (mockTest.passingScore || 40),
      });
    }

    const mockTest = await MockTest.findById(req.params.id);
    if (!mockTest) return res.status(404).json({ message: 'Mock test not found' });

    let totalScore = 0;
    let totalPossible = 0;
    const sectionScores = {};
    const processedAnswers = [];

    mockTest.sections.forEach((section, sectionIdx) => {
      let sectionScore = 0;
      let sectionPossible = 0;

      section.questions.forEach((q, qIdx) => {
        const globalIdx = processedAnswers.length;
        const userAnswer = answers[globalIdx] || '';
        const isCorrect = userAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
        const points = isCorrect ? 1 : (mockTest.negativeMarking ? -0.25 : 0);
        sectionScore += points;
        sectionPossible += 1;
        totalScore += points;
        totalPossible += 1;
        processedAnswers.push({ questionIndex: globalIdx, userAnswer, isCorrect, pointsEarned: points });
      });

      sectionScores[section.name || `Section ${sectionIdx + 1}`] = {
        score: sectionScore,
        possible: sectionPossible,
        percentage: Math.round((sectionScore / sectionPossible) * 100),
      };
    });

    const percentage = Math.round((totalScore / totalPossible) * 100);
    const result = await TestResult.create({
      user: req.user.id,
      mockTest: mockTest._id,
      answers: processedAnswers,
      score: totalScore,
      percentage,
      sectionScores,
      timeSpent,
    });

    res.json({ result, percentage, passed: percentage >= (mockTest.passingScore || 40) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};