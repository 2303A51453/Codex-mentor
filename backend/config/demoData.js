// In-memory demo data for when MongoDB is not available

const demoUser = {
  _id: 'demo-user-123',
  name: 'Demo User',
  email: 'demo@codexmentor.com',
  password: 'Demo123',
  role: 'student',
  college: 'Sample University',
  graduationYear: 2026,
  branch: 'Computer Science',
  skills: ['JavaScript', 'Python', 'React', 'Node.js', 'MongoDB'],
  streak: 5,
  dailyGoal: 3,
  createdAt: new Date().toISOString(),
};

const demoProblems = [
  {
    _id: 'demo-problem-1',
    title: 'Two Sum',
    description: '<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>.</p><p>You may assume that each input would have <strong>exactly one solution</strong>, and you may not use the same element twice.</p>',
    difficulty: 'Easy',
    category: 'Arrays',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9'],
    testCases: [
      { input: '', expectedOutput: '[0,1]', isHidden: false },
    ],
    likes: 120,
    dislikes: 5,
  },
  {
    _id: 'demo-problem-2',
    title: 'Valid Parentheses',
    description: '<p>Given a string <code>s</code> containing just the characters <code>\'(\'</code>, <code>\')\'</code>, <code>\'{\'</code>, <code>\'}\'</code>, <code>\'[\'</code> and <code>\']\'</code>, determine if the input string is valid.</p>',
    difficulty: 'Easy',
    category: 'Strings',
    examples: [
      { input: 's = "()"', output: 'true', explanation: 'Valid parentheses' },
      { input: 's = "()[]{}"', output: 'true', explanation: 'All brackets match' },
      { input: 's = "(]"', output: 'false', explanation: 'Mismatched brackets' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only'],
    testCases: [
      { input: '', expectedOutput: 'true', isHidden: false },
    ],
    likes: 95,
    dislikes: 3,
  },
  {
    _id: 'demo-problem-3',
    title: 'LRU Cache',
    description: '<p>Design a data structure that follows the constraints of a <strong>Least Recently Used (LRU) cache</strong>.</p>',
    difficulty: 'Medium',
    category: 'Design',
    examples: [
      { input: 'LRUCache lRUCache = new LRUCache(2); lRUCache.put(1, 1); lRUCache.put(2, 2); lRUCache.get(1);', output: '1', explanation: 'Returns 1' },
    ],
    constraints: ['1 <= capacity <= 3000', 'At most 2 * 10^5 calls'],
    testCases: [
      { input: '', expectedOutput: '1', isHidden: false },
    ],
    likes: 200,
    dislikes: 15,
  },
  {
    _id: 'demo-problem-4',
    title: 'Binary Tree Level Order Traversal',
    description: '<p>Given the <code>root</code> of a binary tree, return the level order traversal of its nodes\' values.</p>',
    difficulty: 'Medium',
    category: 'Trees',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]', explanation: 'Level order traversal' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 2000]', '-1000 <= Node.val <= 1000'],
    testCases: [
      { input: '', expectedOutput: '[[3],[9,20],[15,7]]', isHidden: false },
    ],
    likes: 150,
    dislikes: 8,
  },
  {
    _id: 'demo-problem-5',
    title: 'Maximum Subarray',
    description: '<p>Given an integer array <code>nums</code>, find the contiguous subarray (containing at least one number) which has the largest sum and return <em>its sum</em>.</p>',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: '[4,-1,2,1] has the largest sum = 6.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    testCases: [
      { input: '', expectedOutput: '6', isHidden: false },
    ],
    likes: 180,
    dislikes: 10,
  },
  {
    _id: 'demo-problem-6',
    title: 'Design Search Autocomplete',
    description: '<p>Design a search autocomplete system for a search engine.</p>',
    difficulty: 'Hard',
    category: 'Design',
    examples: [
      { input: 'AutocompleteSystem(["i love you","island"], [5,3])', output: '["i love you","island"]', explanation: 'Search results' },
    ],
    constraints: ['1 <= sentences.length <= 100', '1 <= times.length <= 100'],
    testCases: [
      { input: '', expectedOutput: '["i love you","island"]', isHidden: false },
    ],
    likes: 90,
    dislikes: 12,
  },
];

const demoMockTests = [
  {
    _id: 'demo-test-1',
    title: 'Aptitude Practice Test - Easy',
    level: 'Easy',
    duration: 30,
    passingScore: 40,
    totalPoints: 100,
    negativeMarking: false,
    sections: [
      {
        name: 'Quantitative Aptitude',
        type: 'aptitude',
        duration: 15,
        questions: [
          { question: 'What is 15% of 200?', options: ['20', '25', '30', '35'], correctAnswer: '30', explanation: '15/100 * 200 = 30' },
          { question: 'If x + 5 = 12, what is x?', options: ['5', '6', '7', '8'], correctAnswer: '7', explanation: 'x = 12 - 5 = 7' },
          { question: 'What is the square root of 144?', options: ['10', '11', '12', '13'], correctAnswer: '12', explanation: '12 * 12 = 144' },
        ],
      },
      {
        name: 'Logical Reasoning',
        type: 'aptitude',
        duration: 15,
        questions: [
          { question: 'If all cats are animals, and some animals are dogs, which is true?', options: ['All cats are dogs', 'Some dogs are cats', 'All animals are cats', 'None of the above'], correctAnswer: 'None of the above', explanation: 'No direct relationship' },
          { question: 'What comes next: 2, 4, 8, 16, ?', options: ['20', '24', '32', '36'], correctAnswer: '32', explanation: 'Each number doubles the previous' },
        ],
      },
    ],
  },
  {
    _id: 'demo-test-2',
    title: 'Full Placement Mock - Medium',
    level: 'Medium',
    duration: 45,
    passingScore: 50,
    totalPoints: 100,
    negativeMarking: true,
    sections: [
      {
        name: 'Aptitude',
        type: 'aptitude',
        duration: 15,
        questions: [
          { question: 'A train travels 300 km in 5 hours. What is its speed?', options: ['50 km/h', '60 km/h', '70 km/h', '80 km/h'], correctAnswer: '60 km/h', explanation: 'Speed = Distance/Time = 300/5 = 60' },
          { question: 'What is the LCM of 12 and 18?', options: ['24', '36', '48', '54'], correctAnswer: '36', explanation: 'LCM(12,18) = 36' },
          { question: 'If 8 workers can build a wall in 6 days, how many days for 12 workers?', options: ['2', '3', '4', '5'], correctAnswer: '4', explanation: '(8 * 6) / 12 = 4 days' },
        ],
      },
      {
        name: 'HR Questions',
        type: 'hr',
        duration: 15,
        questions: [
          { question: 'What does SWOT stand for?', options: ['Strengths, Weaknesses, Opportunities, Threats', 'Skills, Work, Outcomes, Time', 'Strategy, Work, Options, Training', 'None'], correctAnswer: 'Strengths, Weaknesses, Opportunities, Threats', explanation: 'SWOT analysis framework' },
          { question: 'What is the full form of STAR in interviews?', options: ['Situation, Task, Action, Result', 'Skills, Time, Action, Review', 'Strategy, Task, Answer, Result', 'None'], correctAnswer: 'Situation, Task, Action, Result', explanation: 'STAR method for behavioral questions' },
        ],
      },
      {
        name: 'Coding',
        type: 'coding',
        duration: 15,
        codingQuestions: [
          { problemId: 'demo-problem-1', points: 50 },
        ],
      },
    ],
  },
];

const demoSubmissions = [
  { _id: 'demo-sub-1', user: 'demo-user-123', problem: 'demo-problem-1', code: '', language: 'python', status: 'Accepted', passedTestCases: 3, totalTestCases: 3, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: 'demo-sub-2', user: 'demo-user-123', problem: 'demo-problem-2', code: '', language: 'python', status: 'Accepted', passedTestCases: 2, totalTestCases: 2, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: 'demo-sub-3', user: 'demo-user-123', problem: 'demo-problem-3', code: '', language: 'javascript', status: 'Wrong Answer', passedTestCases: 1, totalTestCases: 3, createdAt: new Date(Date.now() - 259200000).toISOString() },
];

module.exports = { demoUser, demoProblems, demoMockTests, demoSubmissions };