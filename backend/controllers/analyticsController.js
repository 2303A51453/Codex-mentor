const Submission = require('../models/Submission');
const TestResult = require('../models/TestResult');
const Problem = require('../models/Problem');
const { demoSubmissions, demoProblems } = require('../config/demoData');
const { getConnectionStatus } = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!getConnectionStatus()) {
      // Demo mode with pre-populated data
      const submissions = demoSubmissions.filter(s => s.user === userId);
      const totalSolved = submissions.filter(s => s.status === 'Accepted').length;
      const totalSubmissions = submissions.length;
      const accuracy = totalSubmissions > 0 ? Math.round((totalSolved / totalSubmissions) * 100) : 75;

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const weeklyData = dayNames.map((day, idx) => ({
        day,
        problems: Math.floor(Math.random() * 3) + (idx < 3 ? 1 : 0)
      }));

      const topicPerformance = [
        { topic: 'Arrays', score: 85, solved: 5, total: 6 },
        { topic: 'Strings', score: 70, solved: 3, total: 4 },
        { topic: 'Dynamic Programming', score: 45, solved: 2, total: 5 },
        { topic: 'Trees', score: 60, solved: 3, total: 5 },
        { topic: 'Design', score: 50, solved: 1, total: 2 },
      ];

      return res.json({
        totalSolved: 5,
        accuracy: 75,
        aptitudeScore: 80,
        mockScore: 72,
        interviewScore: 68,
        ranking: 42,
        recentActivity: [
          { description: 'Solved "Two Sum"', timeAgo: '2h ago' },
          { description: 'Solved "Valid Parentheses"', timeAgo: '1d ago' },
          { description: 'Attempted "LRU Cache" - Wrong Answer', timeAgo: '2d ago' },
          { description: 'Completed Mock Test - 72%', timeAgo: '3d ago' },
        ],
        weeklyData,
        topicPerformance,
      });
    }

    const submissions = await Submission.find({ user: userId });
    const totalSolved = submissions.filter(s => s.status === 'Accepted').length;
    const totalSubmissions = submissions.length;
    const accuracy = totalSubmissions > 0 ? Math.round((totalSolved / totalSubmissions) * 100) : 0;

    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklySubmissions = await Submission.find({ user: userId, createdAt: { $gte: lastWeek } });
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = dayNames.map((day, idx) => {
      const dayDate = new Date(Date.now() - (6 - idx) * 24 * 60 * 60 * 1000);
      const dayStr = dayDate.toISOString().split('T')[0];
      const count = weeklySubmissions.filter(s => s.createdAt.toISOString().split('T')[0] === dayStr).length;
      return { day, problems: count };
    });

    const problems = await Problem.find({ _id: { $in: submissions.filter(s => s.status === 'Accepted').map(s => s.problem) } });
    const topicMap = {};
    problems.forEach(p => {
      const category = p.category || 'Uncategorized';
      if (!topicMap[category]) topicMap[category] = { solved: 0, total: 0 };
      topicMap[category].solved += 1;
    });
    for (const sub of submissions) {
      const prob = await Problem.findById(sub.problem);
      if (prob) {
        const category = prob.category || 'Uncategorized';
        if (!topicMap[category]) topicMap[category] = { solved: 0, total: 0 };
        topicMap[category].total += 1;
      }
    }
    const topicPerformance = Object.entries(topicMap).map(([topic, data]) => ({
      topic,
      score: data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0,
      solved: data.solved,
      total: data.total,
    }));

    const testResults = await TestResult.find({ user: userId });
    const mockScore = testResults.length > 0
      ? Math.round(testResults.reduce((sum, t) => sum + t.percentage, 0) / testResults.length) : 0;
    const interviewScore = Math.round((mockScore + accuracy) / 2);

    const allUsersSolved = await Submission.aggregate([
      { $match: { status: 'Accepted' } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const userRank = allUsersSolved.findIndex(u => u._id.toString() === userId) + 1;

    const recentSubmissions = await Submission.find({ user: userId })
      .sort({ createdAt: -1 }).limit(10).populate('problem', 'title');
    const recentActivity = recentSubmissions.map(s => ({
      description: s.status === 'Accepted'
        ? `Solved "${s.problem?.title || 'Unknown'}"`
        : `Attempted "${s.problem?.title || 'Unknown'}" - ${s.status}`,
      timeAgo: getTimeAgo(s.createdAt),
    }));

    res.json({
      totalSolved, accuracy, aptitudeScore: 0, mockScore, interviewScore,
      ranking: userRank || allUsersSolved.length + 1,
      recentActivity, weeklyData, topicPerformance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPerformanceData = async (req, res) => {
  try {
    const userId = req.user.id;
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    if (!getConnectionStatus()) {
      const performance = [];
      for (let i = 0; i < days; i++) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        performance.push({ date: d, solved: Math.floor(Math.random() * 2), attempted: Math.floor(Math.random() * 3) + 1 });
      }
      return res.json({
        performance: performance.sort((a, b) => a.date.localeCompare(b.date)),
        difficultyBreakdown: { Easy: { solved: 3, total: 3 }, Medium: { solved: 2, total: 3 }, Hard: { solved: 0, total: 1 } },
        totalSubmissions: 12,
        acceptedSubmissions: 8,
      });
    }

    const submissions = await Submission.find({ user: userId, createdAt: { $gte: since } }).sort({ createdAt: 1 }).populate('problem', 'title difficulty category');
    const dailyData = {};
    for (let i = 0; i < days; i++) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      dailyData[d] = { solved: 0, attempted: 0 };
    }
    submissions.forEach(s => {
      const day = s.createdAt.toISOString().split('T')[0];
      if (dailyData[day]) {
        dailyData[day].attempted += 1;
        if (s.status === 'Accepted') dailyData[day].solved += 1;
      }
    });
    const performance = Object.entries(dailyData).sort(([a], [b]) => a.localeCompare(b)).map(([date, data]) => ({ date, ...data }));

    const difficultyBreakdown = { Easy: { solved: 0, total: 0 }, Medium: { solved: 0, total: 0 }, Hard: { solved: 0, total: 0 } };
    for (const sub of submissions) {
      const prob = await Problem.findById(sub.problem);
      if (prob && difficultyBreakdown[prob.difficulty]) {
        difficultyBreakdown[prob.difficulty].total += 1;
        if (sub.status === 'Accepted') difficultyBreakdown[prob.difficulty].solved += 1;
      }
    }

    res.json({
      performance, difficultyBreakdown,
      totalSubmissions: submissions.length,
      acceptedSubmissions: submissions.filter(s => s.status === 'Accepted').length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function getTimeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}