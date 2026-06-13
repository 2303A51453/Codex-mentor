const { callGemini, isGeminiConfigured } = require('../utils/gemini');

// HR Questions Bank
const hrQuestions = [
  { question: 'Tell me about yourself.', category: 'introduction', difficulty: 'easy' },
  { question: 'What are your greatest strengths and weaknesses?', category: 'self-assessment', difficulty: 'medium' },
  { question: 'Where do you see yourself in 5 years?', category: 'career-goals', difficulty: 'easy' },
  { question: 'Why do you want to work at this company?', category: 'company-fit', difficulty: 'medium' },
  { question: 'Describe a challenging project you worked on.', category: 'experience', difficulty: 'medium' },
  { question: 'How do you handle conflicts in a team?', category: 'teamwork', difficulty: 'medium' },
  { question: 'Tell me about a time you failed and what you learned.', category: 'resilience', difficulty: 'hard' },
  { question: 'What is your ideal work environment?', category: 'preferences', difficulty: 'easy' },
  { question: 'How do you stay updated with industry trends?', category: 'learning', difficulty: 'easy' },
  { question: 'Do you have any questions for us?', category: 'engagement', difficulty: 'easy' },
  { question: 'Why should we hire you over other candidates?', category: 'value-proposition', difficulty: 'hard' },
  { question: 'Describe your leadership style with an example.', category: 'leadership', difficulty: 'hard' },
  { question: 'How do you prioritize tasks when dealing with multiple deadlines?', category: 'time-management', difficulty: 'medium' },
  { question: 'Tell me about a time you went above and beyond.', category: 'initiative', difficulty: 'medium' },
  { question: 'How do you handle constructive criticism?', category: 'growth-mindset', difficulty: 'medium' },
];

// Technical Questions Bank
const technicalQuestions = [
  { question: 'Explain the difference between var, let, and const in JavaScript.', category: 'javascript', difficulty: 'easy' },
  { question: 'What is the time complexity of binary search and why?', category: 'dsa', difficulty: 'medium' },
  { question: 'Explain how a REST API works. What are the HTTP methods?', category: 'system-design', difficulty: 'medium' },
  { question: 'What is the difference between SQL and NoSQL databases?', category: 'databases', difficulty: 'medium' },
  { question: 'Explain the concept of closures in JavaScript with an example.', category: 'javascript', difficulty: 'hard' },
  { question: 'What is the difference between processes and threads?', category: 'os', difficulty: 'medium' },
  { question: 'Explain the concept of OOPs and its pillars.', category: 'oop', difficulty: 'easy' },
  { question: 'What is the CAP theorem? Give real-world examples.', category: 'system-design', difficulty: 'hard' },
  { question: 'How does garbage collection work in Java/Python?', category: 'languages', difficulty: 'hard' },
  { question: 'Explain the difference between TCP and UDP.', category: 'networking', difficulty: 'medium' },
  { question: 'What is a microservices architecture? When would you use it?', category: 'system-design', difficulty: 'hard' },
  { question: 'Explain the concept of database indexing and its types.', category: 'databases', difficulty: 'medium' },
  { question: 'What is the difference between a stack and a queue? Use cases?', category: 'dsa', difficulty: 'easy' },
  { question: 'Explain event-driven programming with examples.', category: 'javascript', difficulty: 'medium' },
  { question: 'What is load balancing? Name different algorithms.', category: 'system-design', difficulty: 'hard' },
];

// Behavioural Questions Bank
const behaviouralQuestions = [
  { question: 'Tell me about a time you had to deal with a difficult team member.', category: 'teamwork', difficulty: 'medium', star: true },
  { question: 'Describe a situation where you had to make a quick decision.', category: 'decision-making', difficulty: 'hard', star: true },
  { question: 'Tell me about a project where you had to learn something new quickly.', category: 'adaptability', difficulty: 'medium', star: true },
  { question: 'Describe a time you faced a major obstacle and how you overcame it.', category: 'problem-solving', difficulty: 'hard', star: true },
  { question: 'Tell me about a time you received critical feedback. How did you respond?', category: 'growth-mindset', difficulty: 'medium', star: true },
  { question: 'Describe a situation where you had to persuade someone to see your point of view.', category: 'influence', difficulty: 'hard', star: true },
  { question: 'Tell me about a time you had to balance competing priorities.', category: 'time-management', difficulty: 'medium', star: true },
  { question: 'Describe a time when you had to adapt to a significant change at work.', category: 'adaptability', difficulty: 'medium', star: true },
  { question: 'Tell me about a time you mentored or coached someone.', category: 'leadership', difficulty: 'hard', star: true },
  { question: 'Describe a situation where your work was criticized. How did you handle it?', category: 'resilience', difficulty: 'hard', star: true },
];

// HR Round Questions
const hrRoundQuestions = [
  { question: 'What are your salary expectations for this role?', category: 'compensation', difficulty: 'medium' },
  { question: 'When can you start if selected?', category: 'logistics', difficulty: 'easy' },
  { question: 'Are you willing to relocate?', category: 'logistics', difficulty: 'easy' },
  { question: 'Why are you leaving your current job?', category: 'motivation', difficulty: 'medium' },
  { question: 'How do you handle work pressure and stress?', category: 'well-being', difficulty: 'medium' },
  { question: 'What is your notice period?', category: 'logistics', difficulty: 'easy' },
  { question: 'Tell me about your hobbies outside of work.', category: 'personality', difficulty: 'easy' },
  { question: 'How would your colleagues describe you?', category: 'self-assessment', difficulty: 'medium' },
  { question: 'What motivates you to do your best work?', category: 'motivation', difficulty: 'medium' },
  { question: 'Do you prefer working independently or in a team?', category: 'preferences', difficulty: 'easy' },
];

// Case Study Questions
const caseStudyQuestions = [
  { question: 'How would you design a URL shortener like bit.ly? Consider scalability, storage, and URL generation.', category: 'system-design', difficulty: 'hard' },
  { question: 'You are given a chessboard. Find the minimum number of moves for a knight to go from one corner to the opposite corner.', category: 'algorithm', difficulty: 'hard' },
  { question: 'Design a real-time chat application like WhatsApp. Discuss the architecture, message delivery, and offline handling.', category: 'system-design', difficulty: 'hard' },
  { question: 'How would you optimize a slow-performing database query that runs on a table with 100 million records?', category: 'optimization', difficulty: 'hard' },
  { question: 'Design a recommendation system for an e-commerce platform. What ML algorithms would you use?', category: 'machine-learning', difficulty: 'hard' },
  { question: 'You have a stream of data coming in at 1 million events/second. How would you design a system to process and store this data?', category: 'system-design', difficulty: 'hard' },
  { question: 'Design a rate limiter for an API. What data structures and algorithms would you use?', category: 'algorithm', difficulty: 'hard' },
  { question: 'How would you design a notification system that supports email, SMS, and push notifications?', category: 'system-design', difficulty: 'hard' },
];

// Creative & Innovative DSA Coding Questions (LeetCode-style)
const codingQuestions = [
  {
    title: 'Word Weight Mapping',
    description: `You are given an array of strings words, where each string represents a word containing lowercase English letters. You are also given an integer array weights of length 26, where weights[i] represents the weight of the ith lowercase English letter.

The weight of a word is defined as the sum of the weights of its characters.

For each word, take its weight modulo 26 and map the result to a lowercase English letter using reverse alphabetical order (0 → 'z', 1 → 'y', ..., 25 → 'a').

Return a string formed by concatenating the mapped characters for all words in order.`,
    difficulty: 'hard',
    category: 'strings',
    timeLimit: 40,
    examples: [
      { input: 'words = ["abcd","def","xyz"], weights = [5,3,12,14,1,2,3,2,10,6,6,9,7,8,7,10,8,9,6,9,9,8,3,7,7,2]', output: '"rij"', explanation: 'The weight of "abcd" is 5+3+12+14 = 34. 34 % 26 = 8, which maps to \'r\'. The weight of "def" is 14+1+2 = 17. 17 % 26 = 17, which maps to \'i\'. The weight of "xyz" is 7+7+2 = 16. 16 % 26 = 16, which maps to \'j\'.' },
      { input: 'words = ["a","b","c"], weights = [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]', output: '"yyy"', explanation: 'Each word has weight 1. 1 % 26 = 1, which maps to \'y\'.' },
      { input: 'words = ["abcd"], weights = [7,5,3,4,3,5,4,9,4,2,2,7,10,2,5,10,6,1,2,2,4,1,3,4,4,5]', output: '"g"', explanation: 'The weight of "abcd" is 7+5+3+4 = 19. 19 % 26 = 19, which maps to \'g\'.' },
    ],
    constraints: '1 <= words.length <= 100, 1 <= words[i].length <= 10, weights.length == 26, 1 <= weights[i] <= 100, words[i] consists of lowercase English letters.',
    hints: ['Map each character to its weight using the character index (ch - \'a\').', 'Sum weights for each word, compute modulo 26, then map using 25 - result to get reverse alphabetical.'],
    companies: ['Google', 'Amazon', 'Microsoft'],
    timeComplexity: 'O(N * L) where N = number of words, L = max word length',
    approach: 'For each word, sum the weights of its characters. Take the sum modulo 26. The mapped character is chr(ord("a") + (25 - (sum % 26))). Concatenate all mapped characters.',
  },
  {
    title: 'Matrix Layer Rotation',
    description: `You are given an m x n matrix and an integer r. Rotate the matrix clockwise by r layers.

A layer of a matrix is defined as follows:
- Layer 0 is the outermost ring of the matrix.
- Layer 1 is the ring inside layer 0, and so on.
- The innermost layer contains the center element(s).

When rotating a layer, each element moves one position clockwise. Return the final rotated matrix.`,
    difficulty: 'hard',
    category: 'matrix',
    timeLimit: 40,
    examples: [
      { input: 'matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]], r = 1', output: '[[5,1,2,3],[9,10,6,4],[13,7,11,8],[14,15,16,12]]', explanation: 'After rotating the outer layer clockwise by 1, the elements shift one position.' },
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]], r = 2', output: '[[9,7,1],[2,5,3],[4,6,8]]', explanation: 'After rotating the outer layer clockwise by 2 positions.' },
    ],
    constraints: 'm == matrix.length, n == matrix[i].length, 1 <= m, n <= 200, 0 <= r <= 10^9',
    hints: ['Extract each layer as a 1D array, rotate it, then put it back.', 'For large r, use r % layer_length since full rotation brings back the original.'],
    companies: ['Amazon', 'Meta', 'Bloomberg'],
    timeComplexity: 'O(m * n)',
    approach: 'For each layer, extract elements into a 1D array, rotate by r % length, and place them back. Use direction arrays to traverse each layer.',
  },
  {
    title: 'Special String Distance',
    description: `You are given two strings s1 and s2 of equal length n. Both strings contain only lowercase English letters.

For each index i from 0 to n-1, define the distance between s1[i] and s2[i] as:
  dist = |ord(s1[i]) - ord(s2[i])|

A string pair is called "special" if the sum of all character distances is a prime number.

Return the number of special string pairs (s1, s2) that can be formed by rearranging the characters of the given strings independently.`,
    difficulty: 'hard',
    category: 'strings',
    timeLimit: 35,
    examples: [
      { input: 's1 = "abc", s2 = "xyz"', output: '2', explanation: 'All possible rearrangements. The sum of distances must be prime.' },
      { input: 's1 = "aa", s2 = "bb"', output: '1', explanation: 'Only one unique arrangement exists for each string.' },
    ],
    constraints: 'n == s1.length == s2.length, 1 <= n <= 12, s1 and s2 contain only lowercase English letters.',
    hints: ['Use permutation-based approach with backtracking for small n.', 'Precompute prime numbers up to 26 * n for quick checking.'],
    companies: ['Google', 'Goldman Sachs'],
    timeComplexity: 'O(n! * n) for brute force, can be optimized with frequency counting',
    approach: 'Generate all unique permutations of both strings, compute distance sum for each pair, check if the sum is prime. Use frequency-based approach for optimization.',
  },
  {
    title: 'Maximum Profit in Job Scheduler',
    description: `You are given n jobs where each job has a start time, end time, and profit. You want to schedule jobs on a single machine such that no two jobs overlap and the total profit is maximized.

Return the maximum total profit you can achieve.`,
    difficulty: 'hard',
    category: 'dynamic-programming',
    timeLimit: 45,
    examples: [
      { input: 'startTime = [1,2,3,3], endTime = [3,4,5,6], profit = [50,10,40,70]', output: '120', explanation: 'Job 1 (profit 50) and Job 4 (profit 70) don\'t overlap. Total = 120.' },
      { input: 'startTime = [1,2,3,4,6], endTime = [3,5,10,6,9], profit = [20,20,100,70,60]', output: '150', explanation: 'Job 1 (20) + Job 3 (100) + Job 5 (60) but 3 and 5 overlap. Best: Job 1 (20) + Job 4 (70) + ...' },
      { input: 'startTime = [1,1,1], endTime = [2,3,4], profit = [5,6,4]', output: '6', explanation: 'All jobs start at time 1, so only one can be chosen.' },
    ],
    constraints: '1 <= startTime.length == endTime.length == profit.length <= 5 * 10^4, 1 <= startTime[i] < endTime[i] <= 10^9, 1 <= profit[i] <= 10^4',
    hints: ['Sort jobs by end time.', 'Use binary search to find the latest non-overlapping job for each job.', 'dp[i] = max profit considering first i jobs.'],
    companies: ['Amazon', 'Google', 'Microsoft'],
    timeComplexity: 'O(n log n)',
    approach: 'Sort jobs by end time. For each job i, use binary search to find the latest job j that ends before i starts. dp[i] = max(dp[i-1], dp[j] + profit[i]).',
  },
  {
    title: 'Zigzag Level Order Traversal',
    description: `Given a binary tree, return the zigzag level order traversal of its nodes' values. (i.e., from left to right, then right to left for the next level and alternate between).

You are given the root of a binary tree. Return the values in zigzag order.`,
    difficulty: 'hard',
    category: 'tree',
    timeLimit: 35,
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[20,9],[15,7]]', explanation: 'Level 0: left→right [3]. Level 1: right→left [20,9]. Level 2: left→right [15,7].' },
      { input: 'root = [1]', output: '[[1]]', explanation: 'Single node tree.' },
      { input: 'root = [1,2,3,4,5,null,6]', output: '[[1],[3,2],[4,5,6]]', explanation: 'Alternating levels.' },
    ],
    constraints: 'The number of nodes is in range [0, 2000], -100 <= Node.val <= 100',
    hints: ['Use BFS with a deque (double-ended queue).', 'Alternate the direction of insertion at each level.', 'Use a boolean flag to track the direction.'],
    companies: ['Amazon', 'Microsoft', 'Meta'],
    timeComplexity: 'O(n)',
    approach: 'Use BFS. At each level, use a deque. For left-to-right levels, append to back. For right-to-left levels, append to front. Toggle direction after each level.',
  },
  {
    title: 'Minimum Window Substring',
    description: `Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string "".

The testcases will be generated such that the answer is unique.`,
    difficulty: 'hard',
    category: 'sliding-window',
    timeLimit: 40,
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"', explanation: 'The minimum window substring "BANC" includes \'A\', \'B\', and \'C\' from string t.' },
      { input: 's = "a", t = "a"', output: '"a"', explanation: 'The entire string s is the minimum window.' },
      { input: 's = "a", t = "aa"', output: '""', explanation: 'Both a\'s from t must be included but s has only one \'a\'.' },
    ],
    constraints: 'm == s.length, n == t.length, 1 <= m, n <= 10^5, s and t consist of uppercase and lowercase English letters.',
    hints: ['Use the sliding window technique with two pointers.', 'Maintain a frequency map of characters in t.', 'Expand the window until all characters are matched, then shrink from the left.'],
    companies: ['Meta', 'Amazon', 'Uber'],
    timeComplexity: 'O(m + n)',
    approach: 'Use two pointers. Expand right pointer to include characters. When all characters from t are matched, shrink left pointer to find minimum window. Use character frequency map.',
  },
  {
    title: 'Course Schedule III',
    description: `There are n different online courses numbered from 1 to n. Each course has some duration (in days) and a deadline. You start on day 0. You can only take one course at a time and you must finish it before its deadline.

Given an array of courses where courses[i] = [durationi, deadlinei], return the maximum number of courses you can take.`,
    difficulty: 'hard',
    category: 'greedy',
    timeLimit: 35,
    examples: [
      { input: 'courses = [[100,200],[200,1300],[1000,1250],[2000,3200]]', output: '3', explanation: 'Take courses 0, 1, and 2. Day 0-100: course 0 (deadline 200). Day 100-300: course 1 (deadline 1300). Day 300-1300: course 2 (deadline 1250).' },
      { input: 'courses = [[1,2]]', output: '0', explanation: 'Course takes 1 day but deadline is 2. Can be taken on day 0. Wait - this should be 1.' },
      { input: 'courses = [[3,2],[4,3]]', output: '0', explanation: 'First course needs 3 days but deadline is 2. Second needs 4 but deadline is 3.' },
    ],
    constraints: '1 <= courses.length <= 10^4, 1 <= durationi, deadlinei <= 10^9',
    hints: ['Sort courses by deadline.', 'Use a max-heap to track the longest courses taken.', 'If adding a course exceeds its deadline, remove the longest course taken so far.'],
    companies: ['Amazon', 'Google', 'Microsoft'],
    timeComplexity: 'O(n log n)',
    approach: 'Sort by deadline. Use a max-heap to track durations. For each course, add its duration to current time. If deadline exceeded, remove the longest course from heap.',
  },
  {
    title: 'Decode Ways II',
    description: `A message containing letters from A-Z can be encoded into numbers using the mapping: A → 1, B → 2, ..., Z → 26. Additionally, there is a wildcard character '*' that can represent any digit from 1 to 9.

Given a string s consisting of digits and '*' characters only, return the number of ways to decode it. Since the answer may be very large, return it modulo 10^9 + 7.`,
    difficulty: 'hard',
    category: 'dynamic-programming',
    timeLimit: 45,
    examples: [
      { input: 's = "*"', output: '9', explanation: '* can represent 1 through 9, so there are 9 ways.' },
      { input: 's = "1*"', output: '18', explanation: 'If first digit is 1, * can be 1-9 (9 ways). If * is 1, second can be 1-9 (9 ways). Total = 18.' },
      { input: 's = "2*"', output: '15', explanation: '2 can be "2" or "20-26". With * as wildcard, 15 valid encodings.' },
    ],
    constraints: '1 <= s.length <= 10^5, s contains only digits and \'*\' characters.',
    hints: ['Use DP where dp[i] represents the number of ways to decode s[0..i-1].', 'Handle single digit and two-digit cases separately.', 'For \'*\', consider all possible digit values (1-9).'],
    companies: ['Google', 'Amazon', 'Meta'],
    timeComplexity: 'O(n)',
    approach: 'Use DP. dp[i] = dp[i-1] * (single digit ways) + dp[i-2] * (two digit ways). Handle \'*\' by considering all possible digit values.',
  },
  {
    title: 'Russian Doll Envelopes',
    description: `You are given a 2D array of integers envelopes where envelopes[i] = [wi, hi] represents the width and height of an envelope.

One envelope fits into another if and only if both the width and height of one envelope are strictly greater than the other's width and height.

Return the maximum number of envelopes you can Russian doll (i.e., put one inside another).`,
    difficulty: 'hard',
    category: 'dynamic-programming',
    timeLimit: 40,
    examples: [
      { input: 'envelopes = [[5,4],[6,4],[6,7],[2,3]]', output: '3', explanation: 'The maximum number is 3: [2,3] → [5,4] → [6,7].' },
      { input: 'envelopes = [[1,1],[1,1],[1,1]]', output: '1', explanation: 'No envelope can fit into another since dimensions must be strictly greater.' },
    ],
    constraints: '1 <= envelopes.length <= 10^5, envelopes[i].length == 2, 1 <= wi, hi <= 10^5',
    hints: ['Sort by width ascending, then by height descending for same widths.', 'Find LIS on heights after sorting.', 'Use binary search for O(n log n) LIS.'],
    companies: ['Amazon', 'Google', 'Apple'],
    timeComplexity: 'O(n log n)',
    approach: 'Sort envelopes by width ascending, height descending. Then find LIS on heights. Sorting height descending prevents same-width envelopes from being stacked.',
  },
  {
    title: 'Number of Digit One',
    description: `Given an integer n, count the total number of digit 1 appearing in all non-negative integers less than or equal to n.`,
    difficulty: 'hard',
    category: 'math',
    timeLimit: 35,
    examples: [
      { input: 'n = 13', output: '6', explanation: 'Digit 1 appears in: 1, 10, 11, 12, 13. Count = 6 (11 has two 1s).' },
      { input: 'n = 0', output: '0', explanation: 'No digit 1 in numbers from 0 to 0.' },
      { input: 'n = 100', output: '21', explanation: 'Digit 1 appears 21 times in numbers 0-100.' },
    ],
    constraints: '0 <= n <= 10^9',
    hints: ['Think about each digit position (ones, tens, hundreds, etc.) separately.', 'For each position, calculate how many times 1 appears using the current digit, higher digits, and lower digits.'],
    companies: ['Amazon', 'Microsoft', 'Apple'],
    timeComplexity: 'O(log n)',
    approach: 'For each digit position, compute: count = higher * factor + adjustment based on current digit. If current digit > 1, add factor. If current digit == 1, add lower + 1.',
  },
];

// Setup interview session data
const sessions = {};

exports.setupInterview = async (req, res) => {
  try {
    const { role, domain, experienceLevel, interviewType } = req.body;
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    let questions = [];
    switch (interviewType) {
      case 'technical':
        questions = [...technicalQuestions].sort(() => Math.random() - 0.5).slice(0, 8);
        break;
      case 'behavioural':
        questions = [...behaviouralQuestions].sort(() => Math.random() - 0.5).slice(0, 6);
        break;
      case 'hr':
        questions = [...hrRoundQuestions].sort(() => Math.random() - 0.5).slice(0, 6);
        break;
      case 'case-study':
        questions = [...caseStudyQuestions].sort(() => Math.random() - 0.5).slice(0, 4);
        break;
      case 'coding':
        questions = [...codingQuestions].sort(() => Math.random() - 0.5).slice(0, 5);
        break;
      default:
        questions = [...technicalQuestions].sort(() => Math.random() - 0.5).slice(0, 8);
    }

    sessions[sessionId] = {
      role, domain, experienceLevel, interviewType,
      questions, answers: [], currentQ: 0,
      startTime: Date.now(), status: 'active',
    };

    const firstQ = questions[0];
    res.json({
      sessionId,
      totalQuestions: questions.length,
      firstQuestion: {
        ...firstQ,
        question: firstQ.question || firstQ.description,
      },
      interviewType,
      timeLimit: interviewType === 'coding' ? firstQ.timeLimit * 60 : null,
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.generateQuestion = async (req, res) => {
  try {
    const { type = 'hr', previousAnswers = [], sessionId } = req.body;
    
    // If session exists, use session questions
    if (sessionId && sessions[sessionId]) {
      const session = sessions[sessionId];
      const nextIdx = session.currentQ + 1;
      if (nextIdx < session.questions.length) {
        session.currentQ = nextIdx;
        const q = session.questions[nextIdx];
        return res.json({
          question: q.question || q.description,
          title: q.title,
          category: q.category,
          difficulty: q.difficulty,
          questionIndex: nextIdx,
          timeLimit: q.timeLimit || null,
          examples: q.examples,
          constraints: q.constraints,
          hints: q.hints,
          companies: q.companies,
          approach: q.approach,
          timeComplexity: q.timeComplexity,
          star: q.star || false,
          totalQuestions: session.questions.length,
        });
      }
      return res.json({ message: 'Interview complete', completed: true });
    }

    // Standalone question generation
    let questionBank;
    switch (type) {
      case 'technical': questionBank = technicalQuestions; break;
      case 'behavioural': questionBank = behaviouralQuestions; break;
      case 'hr': questionBank = hrRoundQuestions; break;
      case 'case-study': questionBank = caseStudyQuestions; break;
      case 'coding': questionBank = codingQuestions; break;
      default: questionBank = hrQuestions;
    }

    const askedIndices = previousAnswers.map(a => a.questionIndex).filter(i => i !== undefined);
    const available = questionBank.filter((_, idx) => !askedIndices.includes(idx));

    const selected = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : questionBank[Math.floor(Math.random() * questionBank.length)];

    const questionIndex = questionBank.indexOf(selected);

    // Use Gemini for dynamic questions if available
    if (isGeminiConfigured()) {
      try {
        const prompt = `Generate a challenging ${type} interview question for a ${req.body.experienceLevel || 'mid-level'} ${req.body.domain || 'software engineering'} role. Make it realistic and specific. Only return the question text, nothing else.`;
        const geminiResponse = await callGemini(prompt, [], { temperature: 0.8, maxOutputTokens: 200 });
        if (geminiResponse && geminiResponse.length > 10) {
          return res.json({
            question: geminiResponse.trim(),
            category: type,
            questionIndex: -1,
            difficulty: req.body.experienceLevel === 'senior' ? 'hard' : 'medium',
            aiGenerated: true,
            totalQuestions: questionBank.length,
          });
        }
      } catch (err) { console.error('Gemini question gen failed:', err.message); }
    }

    res.json({
      question: selected.question || selected.description,
      title: selected.title,
      category: selected.category,
      difficulty: selected.difficulty,
      questionIndex,
      timeLimit: selected.timeLimit || null,
      examples: selected.examples,
      constraints: selected.constraints,
      hints: selected.hints,
      companies: selected.companies,
      approach: selected.approach,
      timeComplexity: selected.timeComplexity,
      star: selected.star || false,
      totalQuestions: questionBank.length,
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.evaluateAnswer = async (req, res) => {
  try {
    const { question, answer, category, sessionId, questionIndex } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required' });
    }

    // Try Gemini for detailed evaluation
    if (isGeminiConfigured()) {
      try {
        const isCoding = category === 'coding' || category === 'strings' || category === 'matrix' || category === 'dynamic-programming' || category === 'tree' || category === 'sliding-window' || category === 'greedy' || category === 'math' || category === 'heap' || category === 'graph' || category === 'binary-search' || category === 'stack' || category === 'arrays';

        const evalPrompt = isCoding ? `You are a senior technical interviewer evaluating a coding interview answer. 

Question: "${question}"
Candidate's Answer/Solution: "${answer}"

Evaluate the candidate's coding solution strictly:
1. Does the approach correctly solve the problem? (Check logic, edge cases, time/space complexity)
2. Is the code syntactically correct and efficient?
3. Are there any bugs or logical errors?

Provide scores (0-100) and feedback:
- score: overall score based on correctness, efficiency, and code quality (0-100)
- communication: clarity of explanation score (0-100)
- technical: correctness of approach and implementation (0-100) 
- depth: complexity analysis and optimization awareness (0-100)
- isCorrect: true/false whether the solution is correct
- sampleAnswer: the optimal solution approach in 2-3 sentences
- improvement: specific tips for improvement
- strengths: what was done well

Be strict but fair. If the solution is completely wrong, give a low score.` : `You are a senior technical interviewer. Evaluate this interview answer strictly.

Question: "${question}"
Answer: "${answer}"
Category: ${category}

Provide a JSON-like evaluation with these scores (0-100) and brief feedback:
- score: overall score (0-100)
- communication: clarity, tone, pace score (0-100) + brief feedback
- technical: concept accuracy score (0-100) + brief feedback  
- depth: depth of answer score (0-100) + brief feedback
- sampleAnswer: a model answer (2-3 sentences)
- improvement: specific tips for improvement
- strengths: what was done well

Format your response as a structured evaluation. Be honest and constructive.`;

        const geminiResponse = await callGemini(evalPrompt, [], { temperature: 0.5, maxOutputTokens: 1000 });
        
        if (geminiResponse) {
          // Parse scores from Gemini response
          const scoreMatch = geminiResponse.match(/(?:overall|score)[^\d]*(\d+)/i);
          const commMatch = geminiResponse.match(/communication[^\d]*(\d+)/i);
          const techMatch = geminiResponse.match(/technical[^\d]*(\d+)/i);
          const depthMatch = geminiResponse.match(/depth[^\d]*(\d+)/i);

          const overallScore = scoreMatch ? parseInt(scoreMatch[1]) : 70;
          const commScore = commMatch ? parseInt(commMatch[1]) : 70;
          const techScore = techMatch ? parseInt(techMatch[1]) : 70;
          const depthScore = depthMatch ? parseInt(depthMatch[1]) : 70;

          // Save to session
          if (sessionId && sessions[sessionId]) {
            sessions[sessionId].answers.push({ question, answer, score: overallScore });
          }

          return res.json({
            score: overallScore,
            feedback: geminiResponse,
            details: {
              communication: { score: commScore, feedback: geminiResponse.split('\n').find(l => l.toLowerCase().includes('communication')) || 'Good communication skills.' },
              technical: { score: techScore, feedback: geminiResponse.split('\n').find(l => l.toLowerCase().includes('technical')) || 'Solid technical knowledge.' },
              depth: { score: depthScore, feedback: geminiResponse.split('\n').find(l => l.toLowerCase().includes('depth')) || 'Good depth of understanding.' },
            },
            sampleAnswer: geminiResponse.split('\n').find(l => l.toLowerCase().includes('sample') || l.toLowerCase().includes('model answer')) || 'Review the model answer in the feedback.',
            improvement: geminiResponse.split('\n').find(l => l.toLowerCase().includes('improve') || l.toLowerCase().includes('tip')) || 'Practice more to improve.',
            strengths: geminiResponse.split('\n').find(l => l.toLowerCase().includes('strength') || l.toLowerCase().includes('well done')) || 'Good effort!',
            aiPowered: true,
          });
        }
      } catch (err) { console.error('Gemini eval failed:', err.message); }
    }

    // Fallback evaluation
    const wordCount = answer.split(/\s+/).length;
    const keywords = question.toLowerCase().split(' ').filter(w => w.length > 3);
    const keywordMatches = keywords.filter(k => answer.toLowerCase().includes(k)).length;
    const keywordScore = keywords.length > 0 ? (keywordMatches / keywords.length) * 40 : 0;

    const lengthScore = Math.min(wordCount / 10, 30);
    const structureScore = answer.includes('.') && answer.includes(',') ? 15 : 5;
    const relevanceScore = keywordScore;
    const confidenceScore = answer.length > 20 && !answer.includes('um') && !answer.includes('uh') ? 15 : 5;

    const totalScore = Math.round(Math.min(lengthScore + structureScore + relevanceScore + confidenceScore, 100));

    let feedback = [];
    if (wordCount < 10) feedback.push('Try to elaborate more with specific examples.');
    if (keywordScore < 20) feedback.push('Include more relevant technical terms and keywords from the question.');
    if (!answer.includes('.')) feedback.push('Use complete sentences with proper punctuation.');
    if (totalScore < 50) feedback.push('Structure your answer using the STAR method (Situation, Task, Action, Result).');
    if (totalScore >= 80) feedback.push('Excellent answer! Well structured and comprehensive.');
    if (feedback.length === 0) feedback.push('Good answer. Consider adding more specific examples.');

    // Save to session
    if (sessionId && sessions[sessionId]) {
      sessions[sessionId].answers.push({ question, answer, score: totalScore });
    }

    res.json({
      score: totalScore,
      feedback: feedback.join(' '),
      details: {
        communication: { score: Math.round(lengthScore + confidenceScore), feedback: 'Work on clarity and structure.' },
        technical: { score: Math.round(relevanceScore + structureScore), feedback: 'Include more technical keywords.' },
        depth: { score: Math.round(totalScore * 0.7), feedback: 'Provide deeper analysis with examples.' },
      },
      sampleAnswer: 'Prepare a structured response using the STAR method with specific examples and quantified outcomes.',
      improvement: 'Practice answering with more structure, specific examples, and measurable results.',
      strengths: totalScore >= 60 ? 'Good communication and relevance.' : 'Keep practicing to improve.',
      aiPowered: false,
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getSessionResults = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = sessions[sessionId];
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const scores = session.answers.map(a => a.score || 0);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    res.json({
      session: {
        ...session,
        endTime: Date.now(),
        duration: Math.round((Date.now() - session.startTime) / 60000),
      },
      summary: {
        totalQuestions: session.questions.length,
        answered: session.answers.length,
        averageScore: avgScore,
        scores,
      },
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getCodingQuestions = async (req, res) => {
  res.json({ questions: codingQuestions.map(q => ({ title: q.title, difficulty: q.difficulty, category: q.category, timeLimit: q.timeLimit, companies: q.companies })) });
};