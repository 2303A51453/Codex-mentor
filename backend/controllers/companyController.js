const companiesData = [
  {
    _id: '1',
    name: 'Google',
    description: 'Search giant & cloud computing leader. Known for innovative technology and strong engineering culture.',
    logo: 'https://logo.clearbit.com/google.com',
    industry: 'Technology',
    locations: ['Mountain View, CA', 'New York, NY', 'Seattle, WA', 'Bengaluru, India'],
    averagePackage: '$150,000 - $300,000',
    interviewProcess: ['Online Assessment (OA)', 'Phone Screen', 'Technical Rounds (4-5)', 'Hiring Committee Review', 'Team Matching'],
    topics: ['Dynamic Programming', 'Graphs', 'System Design', 'Data Structures', 'Algorithms'],
    questions: [
      { title: 'Two Sum', difficulty: 'Easy', link: '/practice/1' },
      { title: 'LRU Cache', difficulty: 'Medium', link: '/practice/2' },
      { title: 'Design Search Autocomplete', difficulty: 'Hard', link: '/practice/3' },
    ],
    roadmap: [
      'Strengthen DSA fundamentals',
      'Master System Design concepts',
      'Practice Go/Java/C++',
      'Build scalable projects',
      'Prepare for behavioral rounds',
    ],
  },
  {
    _id: '2',
    name: 'Amazon',
    description: 'E-commerce & cloud computing (AWS) powerhouse. Data-driven culture with leadership principles.',
    logo: 'https://logo.clearbit.com/amazon.com',
    industry: 'E-commerce & Cloud',
    locations: ['Seattle, WA', 'Arlington, VA', 'San Francisco, CA', 'Hyderabad, India'],
    averagePackage: '$130,000 - $250,000',
    interviewProcess: ['Online Assessment', 'Phone Screen', 'On-site (4 rounds)', 'Bar Raiser Round'],
    topics: ['Arrays', 'Trees', 'Dynamic Programming', 'Object-Oriented Design', 'Leadership Principles'],
    questions: [
      { title: 'Two Sum', difficulty: 'Easy', link: '/practice/1' },
      { title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', link: '/practice/4' },
      { title: 'Design Amazon Locker', difficulty: 'Hard', link: '/practice/5' },
    ],
    roadmap: [
      'Master LP stories and STAR method',
      'Practice OOD and System Design',
      'Focus on optimization problems',
      'Learn AWS basics',
      'Practice mock interviews',
    ],
  },
  {
    _id: '3',
    name: 'Microsoft',
    description: 'Enterprise software & cloud (Azure) leader. Strong emphasis on collaboration and growth mindset.',
    logo: 'https://logo.clearbit.com/microsoft.com',
    industry: 'Technology',
    locations: ['Redmond, WA', 'San Francisco, CA', 'New York, NY', 'Hyderabad, India'],
    averagePackage: '$140,000 - $280,000',
    interviewProcess: ['Online Assessment', 'Technical Phone Screen', 'On-site (4-5 rounds)', 'ASAPP (Ask Questions)'],
    topics: ['Data Structures', 'Algorithms', 'System Design', 'Design Patterns', 'Coding'],
    questions: [
      { title: 'Reverse Linked List', difficulty: 'Easy', link: '/practice/6' },
      { title: 'Design Tic-Tac-Toe', difficulty: 'Medium', link: '/practice/7' },
      { title: 'Median of Two Sorted Arrays', difficulty: 'Hard', link: '/practice/8' },
    ],
    roadmap: [
      'Solidify C# or TypeScript skills',
      'Deep dive into System Design',
      'Practice behavioral questions',
      'Understand Azure fundamentals',
      'Build end-to-end applications',
    ],
  },
  {
    _id: '4',
    name: 'Meta (Facebook)',
    description: 'Social media & AR/VR pioneer. Focuses on product sense and moving fast with technical excellence.',
    logo: 'https://logo.clearbit.com/meta.com',
    industry: 'Social Media & Technology',
    locations: ['Menlo Park, CA', 'New York, NY', 'Seattle, WA', 'London, UK'],
    averagePackage: '$160,000 - $350,000',
    interviewProcess: ['Online Assessment', 'Phone Screen (2)', 'On-site (4-5 rounds)', 'Cross-functional Review'],
    topics: ['Dynamic Programming', 'Recursion', 'System Design', 'Product Design', 'Behavioral'],
    questions: [
      { title: 'Valid Parentheses', difficulty: 'Easy', link: '/practice/9' },
      { title: 'Design Facebook News Feed', difficulty: 'Hard', link: '/practice/10' },
      { title: 'Clone Graph', difficulty: 'Medium', link: '/practice/11' },
    ],
    roadmap: [
      'Master DP and recursion patterns',
      'Learn System Design thoroughly',
      'Practice coding under time pressure',
      'Build product sense',
      'Understand distributed systems',
    ],
  },
];

exports.getCompanies = async (req, res) => {
  try {
    const { industry, search } = req.query;
    let filtered = [...companiesData];
    if (industry) filtered = filtered.filter(c => c.industry.toLowerCase().includes(industry.toLowerCase()));
    if (search) filtered = filtered.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()));
    res.json({ companies: filtered });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const company = companiesData.find(c => c._id === req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};