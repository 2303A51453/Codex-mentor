const AIMentorChat = require('../models/AIMentorChat');
const axios = require('axios');
const User = require('../models/User');
const { callOpenAI, isOpenAIConfigured } = require('../utils/openai');
const { callGemini, isGeminiConfigured } = require('../utils/gemini');

// Check if MongoDB is available
const mongoose = require('mongoose');
const isMongoConnected = () => mongoose.connection.readyState === 1;

// In-memory storage for demo mode
const demoStorage = {
  chats: {},
  bookmarks: {},
};

// Platform knowledge base for local fallback
const platformFeatures = `
Codex Mentor is a placement preparation platform with these features:
- Practice: 2000+ coding problems (Arrays, Strings, Linked Lists, Trees, DP, Graphs, etc.)
- Mock Tests: Aptitude, HR & Coding tests with scoring
- Interview Prep: HR & Technical Q&A simulator
- Companies: Google, Amazon, Microsoft, Meta prep guides
- Resume Builder: Create & ATS-analyze resumes
- Analytics: Track progress, identify weak areas
- Contests: Weekly competitions with leaderboard
`;

const knowledgeBase = {
  dsa: {
    topics: ['Arrays', 'Strings', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming', 'Recursion', 'Backtracking', 'Sorting', 'Searching', 'Hashing', 'Stacks', 'Queues', 'Tries', 'Segment Trees'],
    tips: 'Focus on patterns: Two Pointers, Sliding Window, BFS/DFS, Topological Sort, Dijkstra, Union-Find, Kadane\'s Algorithm',
    plan: 'Week 1-4: Arrays, Hashing, Recursion | Week 5-8: Linked Lists, Trees, Graphs | Week 9-12: DP, Advanced Topics'
  },
  'system-design': {
    topics: ['Load Balancers', 'Caching', 'CDN', 'Database Sharding', 'Replication', 'CAP Theorem', 'Message Queues', 'Microservices'],
    designs: ['URL Shortener', 'Chat System', 'News Feed', 'Rate Limiter', 'Distributed Cache'],
    framework: '1. Gather requirements 2. Estimate scale 3. Data model 4. High-level design 5. Deep dive 6. Bottlenecks'
  },
  'interview-prep': {
    rounds: ['Phone Screen', 'Technical Round', 'System Design', 'Behavioral/HR', 'Hiring Committee'],
    star: 'Situation > Task > Action > Result format for behavioral questions',
    companies: {
      google: 'Focus: DP, Graphs, System Design, Googleyness',
      amazon: 'Focus: OOD, Leadership Principles, Scalability',
      microsoft: 'Focus: Design Patterns, Algorithms, Azure',
      meta: 'Focus: Product Design, Distributed Systems'
    }
  },
  'mock-tests': {
    aptitude: ['Quantitative: Percentages, Profit/Loss, Probability, SI/CI', 'Logical: Puzzles, Data Sufficiency, Blood Relations, Syllogisms', 'Verbal: Comprehension, Grammar, Vocabulary'],
    strategy: 'Read all problems first (5 min) > Solve easiest (30 min) > Medium (30 min) > Hard brute force (15 min) > Review (10 min)'
  },
  resume: {
    structure: 'Header > Education > Experience (STAR) > Projects > Skills > Achievements',
    tips: '1 page max, quantifiable achievements, ATS-friendly format, action verbs, keywords from JD',
    ats: 'Standard headers, no columns/tables, .docx/.pdf, include JD keywords'
  }
};

function generateContextualResponse(message, conversationHistory) {
  const msg = message.toLowerCase();
  
  // Extract context from conversation history
  const recentTopics = new Set();
  conversationHistory.slice(-6).forEach(m => {
    if (m.role === 'assistant') {
      const lower = m.content.toLowerCase();
      Object.keys(knowledgeBase).forEach(topic => {
        if (lower.includes(topic)) recentTopics.add(topic);
      });
    }
  });

  let response = '';
  let actions = [];
  let primaryCategory = 'general';

  // Detect intent and generate response
  if (msg.includes('hello') || msg.includes('hi ') || msg.includes('hey') || msg.includes('good morning') || msg.includes('good evening')) {
    const time = new Date().getHours();
    const greeting = time < 12 ? 'Good morning' : time < 17 ? 'Good afternoon' : 'Good evening';
    response = `## ${greeting}! 👋\n\nI'm your **AI Placement Mentor**! I can help you with:\n\n📚 **DSA** — Practice problems, study plans, algorithm explanations\n🎤 **Interviews** — Tips, mock questions, company prep\n📝 **Resume** — Building, ATS optimization, reviews\n🏢 **Companies** — Google, Amazon, Microsoft & more prep guides\n📊 **Analytics** — Track progress, identify weak areas\n🏆 **Contests** — Weekly competitions\n\nWhat would you like to explore today? Just ask me anything! 🚀`;
    actions = [
      { label: '▶ Practice Problems', path: '/practice' },
      { label: '📝 Mock Tests', path: '/mock-tests' },
      { label: '📊 Analytics', path: '/analytics' },
    ];
    return { response, actions, category: 'general' };
  }

  if (msg.includes('thank')) {
    const followups = ['Happy to help! What else would you like to know? 😊', "You're welcome! Feel free to ask me anything else about placements!", 'Glad I could assist! Ready for your next question? 🚀', 'Anytime! Keep up the great work with your preparation! 💪'];
    response = `## You're welcome! 🎉\n\n${followups[Math.floor(Math.random() * followups.length)]}`;
    return { response, actions: [], category: 'general' };
  }

  if (msg.includes('who are you') || msg.includes('what can you do') || msg.includes('your name') || msg.includes('help me')) {
    response = `## 🤖 I'm Codex Mentor AI!\n\nYour **personal placement preparation assistant**. Think of me as your 24/7 career guide who can:\n\n### 🎯 **What I Can Help With**\n\n**📚 DSA & Coding**\n• Explain algorithms & data structures\n• Provide study plans & topic roadmaps\n• Recommend practice problems\n• Debug code & explain approaches\n\n**🎤 Interview Preparation**\n• HR & behavioral question practice\n• Technical interview tips\n• Company-specific prep (Google, Amazon, etc.)\n• Mock interview simulations\n\n**📝 Resume Building**\n• Structure optimization\n• ATS-friendly formatting tips\n• Achievement quantification\n• Keyword recommendations\n\n**📊 Career Guidance**\n• Placement roadmap creation\n• Progress tracking insights\n• Company research & comparisons\n• Contest strategies\n\n**💬 Also:** I can navigate you directly to any feature! Just say *"Take me to [feature]"* or click any quick action button!`;
    actions = [
      { label: '▶ Start Practicing', path: '/practice' },
      { label: '📝 Take Mock Test', path: '/mock-tests' },
      { label: '🎤 Interview Prep', path: '/interview' },
    ];
    return { response, actions, category: 'general' };
  }

  // Take me to / Navigate requests
  const navMatch = msg.match(/take me to (.+)/) || msg.match(/go to (.+)/) || msg.match(/navigate to (.+)/) || msg.match(/open (.+)/);
  if (navMatch) {
    const target = navMatch[1].toLowerCase();
    const navMap = {
      'practice': { path: '/practice', label: 'Practice', emoji: '▶' },
      'problems': { path: '/practice', label: 'Practice', emoji: '▶' },
      'mock test': { path: '/mock-tests', label: 'Mock Tests', emoji: '📝' },
      'mock': { path: '/mock-tests', label: 'Mock Tests', emoji: '📝' },
      'interview': { path: '/interview', label: 'Interview Prep', emoji: '🎤' },
      'company': { path: '/companies', label: 'Companies', emoji: '🏢' },
      'companies': { path: '/companies', label: 'Companies', emoji: '🏢' },
      'resume': { path: '/resume', label: 'Resume Builder', emoji: '📝' },
      'analytics': { path: '/analytics', label: 'Analytics', emoji: '📊' },
      'contest': { path: '/contests', label: 'Contests', emoji: '🏆' },
      'dashboard': { path: '/dashboard', label: 'Dashboard', emoji: '📋' },
    };
    let matched = null;
    for (const [key, val] of Object.entries(navMap)) {
      if (target.includes(key)) { matched = val; break; }
    }
    if (matched) {
      response = `## Taking you to ${matched.label} 🚀\n\nClick the button below to go to **${matched.label}** right now! You can also ask me for tips on how to make the most of this section.`;
      actions = [{ label: `${matched.emoji} Go to ${matched.label}`, path: matched.path }];
      return { response, actions, category: 'general' };
    }
  }

  // DSA / Algorithm questions
  if (msg.includes('dsa') || msg.includes('algorithm') || msg.includes('data structure') || msg.includes('leetcode') || msg.includes('coding problem') || msg.includes('how to solve')) {
    primaryCategory = 'dsa';
    const topics = knowledgeBase.dsa.topics.filter(t => msg.includes(t.toLowerCase()));
    const topicStr = topics.length > 0 ? topics.join(', ') : 'DSA';
    
    if (msg.includes('plan') || msg.includes('roadmap') || msg.includes('schedule') || msg.includes('how to start') || msg.includes('beginner')) {
      response = `## 📊 DSA Study Roadmap\n\nHere's a comprehensive plan to master **${topicStr}**:\n\n### **Foundation (Weeks 1-4)** 🏗️\n• **Arrays & Strings** — Two pointers, sliding window, prefix sum\n• **Hashing** — HashMaps, frequency counters, sets\n• **Recursion** — Subsets, permutations, backtracking basics\n\n### **Intermediate (Weeks 5-8)** ⚡\n• **Linked Lists** — Fast & slow pointers, merge, reversal\n• **Stacks & Queues** — Monotonic stacks, priority queues\n• **Trees** — DFS, BFS, BST, LCA, path sum problems\n\n### **Advanced (Weeks 9-12)** 🚀\n• **Graphs** — Dijkstra, Bellman-Ford, Union-Find, Topological Sort\n• **Dynamic Programming** — 0/1 Knapsack, LCS, LIS, Grid DP\n• **Tries & Segment Trees** — Prefix matching, range queries\n\n### **Daily Routine**\n\`\`\`\nMorning (1 hr)  → 2 new problems\nAfternoon (1 hr) → Revise 1 old + 1 new problem\nEvening (30m) → Read solution approaches\n\`\`\`\n\n> 💡 **Pro Tip:** ${knowledgeBase.dsa.tips}\n\nTrack your progress in the **Analytics** section!`;
      actions = [
        { label: '▶ Start Practicing', path: '/practice' },
        { label: '📊 Track Progress', path: '/analytics' },
        { label: '🏢 Company Prep', path: '/companies' },
      ];
    } else if (msg.includes('explain') || msg.includes('what is') || msg.includes('how does') || msg.includes('tell me about')) {
      response = `## 📚 ${topicStr} — Deep Dive\n\nLet me explain **${topicStr}** in the context of placement preparation:\n\n### **Key Concepts**\n• Master the fundamentals first — don't rush to advanced topics\n• ${knowledgeBase.dsa.tips}\n• ${knowledgeBase.dsa.plan}\n\n### **Recommended Practice Path**\n\`\`\`\n1. Arrays & Strings → 20 problems\n2. Hashing → 15 problems\n3. Two Pointers → 10 problems\n4. Linked Lists → 15 problems\n5. Trees & BST → 20 problems\n6. Graphs → 15 problems\n7. Dynamic Programming → 20 problems\n\`\`\`\n\n### **Quick Tips**\n• Start with Easy problems to build confidence\n• Spend max 30-45 min before looking at solutions\n• Maintain a revision list of problems you found difficult\n• Use the Companies section for interview-specific problems\n\nWant me to explain a specific algorithm in more detail?`;
      actions = [
        { label: '▶ Practice Problems', path: '/practice' },
        { label: '📊 Analytics', path: '/analytics' },
      ];
    } else {
      response = `## 💻 ${topicStr} — Key Insights\n\nHere's what you need to know about **${topicStr}** for placements:\n\n### **Must-Know Topics**\n${knowledgeBase.dsa.topics.map(t => `• **${t}**`).join('\n')}\n\n### **${knowledgeBase.dsa.plan}**\n\n### **Practice Strategy**\n• Solve problems with increasing difficulty (Easy → Medium → Hard)\n• Focus on understanding patterns, not memorizing solutions\n• ${knowledgeBase.dsa.tips}\n\n### **Resources**\n• **Practice Section**: 2000+ problems categorized by topic\n• **Companies Section**: Interview-specific problem lists\n• **Analytics**: Track your solved problems and identify weak areas\n\nWhat specific topic would you like to dive deeper into? 🎯`;
      actions = [
        { label: '▶ Practice', path: '/practice' },
        { label: '📊 Analytics', path: '/analytics' },
        { label: '🏢 Companies', path: '/companies' },
      ];
    }
    return { response, actions, category: primaryCategory };
  }

  // System Design
  if (msg.includes('system design') || msg.includes('architecture') || msg.includes('distributed') || msg.includes('scalable') || msg.includes('microservice') || msg.includes('design pattern')) {
    primaryCategory = 'system-design';
    if (msg.includes('framework') || msg.includes('approach') || msg.includes('how to')) {
      response = `## 🏗️ System Design Framework\n\nFollow this structured approach for any system design question:\n\n### **Step-by-Step**\n\n**1️⃣ Requirements Gathering**\n\`\`\`\nFunctional:  What should the system do?\nNon-Func:    Latency < 200ms, 99.9% uptime\n\`\`\`\n\n**2️⃣ Capacity Estimation**\n• Traffic: Daily active users, requests/second\n• Storage: Data per user, retention period\n• Bandwidth: Read/Write ratio, peak hours\n\n**3️⃣ Data Model & API Design**\n• Define entities and relationships\n• RESTful or GraphQL endpoints\n• Request/Response format\n\n**4️⃣ High-Level Design**\n• Draw component diagram\n• Identify core services\n• Define communication patterns\n\n**5️⃣ Deep Dive**\n• Discuss trade-offs (CAP theorem)\n• Handle bottlenecks\n• Scale considerations\n\n> Practice with: URL Shortener, Chat System, News Feed, Rate Limiter`;
      actions = [
        { label: '🏢 Companies Prep', path: '/companies' },
        { label: '▶ Practice', path: '/practice' },
        { label: '📝 Mock Interview', path: '/interview' },
      ];
    } else {
      response = `## 🏗️ System Design Interview Prep\n\n### **Core Concepts to Master**\n${knowledgeBase['system-design'].topics.map(t => `• **${t}**`).join('\n')}\n\n### **Must-Practice Designs**\n${knowledgeBase['system-design'].designs.map(d => `• **${d}**`).join('\n')}\n\n### **Framework**\n${knowledgeBase['system-design'].framework}\n\n### **Company Focus**\n• **Google**: Design YouTube, Google Docs, Web Crawler\n• **Amazon**: Design Shopping Cart, Recommendation System\n• **Meta**: Design News Feed, Messenger, Live Videos\n\nStart with designing a URL shortener, then move to more complex systems!`;
      actions = [
        { label: '🏢 Companies', path: '/companies' },
        { label: '📊 Analytics', path: '/analytics' },
        { label: '💡 Ask More', path: '/ai-mentor' },
      ];
    }
    return { response, actions, category: primaryCategory };
  }

  // Interview questions
  if (msg.includes('interview') || msg.includes('hr') || msg.includes('behavioral') || msg.includes('star') || msg.includes('tell me about yourself') || msg.includes('why should we hire') || msg.includes('strength') || msg.includes('weakness')) {
    primaryCategory = 'interview-prep';
    
    if (msg.includes('tell me about yourself') || msg.includes('introduce')) {
      response = `## 🎤 "Tell Me About Yourself" — Perfect Answer Structure\n\n### **The Formula**\n\`\`\`\nPresent  →  Past  →  Future\n\`\`\`\n\n**1️⃣ Present (30%)** — Who you are now\n"Hi, I'm a final-year CS student at [University] with expertise in [tech stack]. Currently, I'm preparing for [target companies] through focused DSA practice."\n\n**2️⃣ Past (50%)** — Key achievements\n"Previously, I [project/internship highlight — quantified impact]. I also [another achievement]."\n\n**3️⃣ Future (20%)** — Why this company\n"I'm excited about [Company Name] because [specific reason]. The role aligns perfectly with my skills in [relevant tech]."\n\n### **Pro Tips**\n• Keep it under 60 seconds\n• Quantify achievements (improved by 40%, reduced by 30%)\n• Tailor for each company\n• Practice until it sounds natural, not rehearsed`;
      actions = [
        { label: '🎤 Mock Interview', path: '/interview' },
        { label: '📝 Update Resume', path: '/resume' },
        { label: '🏢 Companies', path: '/companies' },
      ];
    } else if (msg.includes('star')) {
      response = `## 📋 STAR Method Masterclass\n\n### **What is STAR?**\n\`\`\`\nS — Situation: Set the context\nT — Task: Describe your responsibility\nA — Action: Explain what you did\nR — Result: Share the outcome\n\`\`\`\n\n### **Sample STAR Stories to Prepare**\n\n**⚡ Leadership**\n• "I led a team of 5 to build [project], resulting in [metric]"\n\n**🔥 Conflict Resolution**\n• "When team disagreed on [approach], I facilitated [solution]"\n\n**🚀 Bug Fix**\n• "Identified critical bug causing [impact], fixed it by [action]"\n\n**💡 Innovation**\n• "Proposed [solution] that improved [metric] by X%"\n\n### **Company Prep**\n${Object.entries(knowledgeBase['interview-prep'].companies).map(([c, desc]) => `• **${c.charAt(0).toUpperCase() + c.slice(1)}**: ${desc}`).join('\n')}`;
      actions = [
        { label: '🎤 Start Mock Interview', path: '/interview' },
        { label: '🏢 Company Guides', path: '/companies' },
      ];
    } else if (msg.includes('why should we hire')) {
      response = `## 🎯 "Why Should We Hire You?"\n\n### **Winning Response Structure**\n\n**1️⃣ I have the skills**\n"Based on the job description, I see you need [skill]. I have [X years/X projects] experience in this."\n\n**2️⃣ I have the results**\n"In my previous [role/project], I [quantified achievement]. I can bring this same impact here."\n\n**3️⃣ I'm a great fit**\n"Your company culture of [value] resonates with me because [reason]. I'm excited to contribute."\n\n### **Pro Tips**\n• Research the company beforehand\n• Use keywords from the job description\n• Be specific — generic answers don't stand out\n• Show enthusiasm, not desperation`;
      actions = [
        { label: '🎤 Mock Interview', path: '/interview' },
        { label: '🏢 Companies', path: '/companies' },
      ];
    } else {
      response = `## 🎤 Interview Preparation Guide\n\n### **${knowledgeBase['interview-prep'].rounds.join(' → ')}**\n\n### **Phase 1: Resume + Technical**\n• ${knowledgeBase['interview-prep'].star}\n• Focus on DSA + System Design + Language specifics\n\n### **Phase 2: Behavioral Questions**\nCommon questions to prepare:\n• Tell me about yourself\n• Why do you want to work here?\n• What are your strengths/weaknesses?\n• Tell me about a time you faced a challenge\n• Where do you see yourself in 5 years?\n\n### **Phase 3: Company-Specific Prep**\n${Object.entries(knowledgeBase['interview-prep'].companies).map(([c, desc]) => `• **${c.charAt(0).toUpperCase() + c.slice(1)}**: ${desc}`).join('\n')}\n\n### **Quick Tips**\n• Communication matters as much as technical skills\n• Use the STAR format for all behavioral answers\n• Practice with our Mock Interview simulator!`;
      actions = [
        { label: '🎤 Mock Interview', path: '/interview' },
        { label: '📝 Update Resume', path: '/resume' },
        { label: '📊 Track Progress', path: '/analytics' },
      ];
    }
    return { response, actions, category: primaryCategory };
  }

  // Mock Tests / Aptitude
  if (msg.includes('mock') || msg.includes('aptitude') || msg.includes('test') || msg.includes('mcq') || msg.includes('quant') || msg.includes('logical') || msg.includes('verbal') || msg.includes('exam')) {
    primaryCategory = 'mock-tests';
    response = `## 📝 Mock Tests & Aptitude Preparation\n\n### **Test Strategy**\n\`\`\`\n${knowledgeBase['mock-tests'].strategy}\n\`\`\`\n\n### **Aptitude Sections**\n${knowledgeBase['mock-tests'].aptitude.map(a => `• ${a}`).join('\n')}\n\n### **Quick Formulas**\n\`\`\`\nProfit % = (Profit / CP) × 100\nSimple Interest = P × R × T / 100\nCompound Interest = P(1 + R/100)^T - P\nProbability = Favourable / Total\n\`\`\`\n\n### **Pro Tips**\n• Solve at least 30 aptitude questions daily\n• Time management: Quant (30 min), Logical (25 min), Verbal (25 min)\n• Review negative marking policy before guessing\n• Take full-length mocks in exam-like conditions\n• Analyze mistakes after — this is where you improve most!`;
    actions = [
      { label: '📝 Take Mock Test', path: '/mock-tests' },
      { label: '▶ Practice Problems', path: '/practice' },
      { label: '📊 View Analytics', path: '/analytics' },
    ];
    return { response, actions, category: primaryCategory };
  }

  // Resume
  if (msg.includes('resume') || msg.includes('cv') || msg.includes('ats') || msg.includes('build resume') || msg.includes('resume review') || msg.includes('link')) {
    primaryCategory = 'resume';
    if (msg.includes('ats') || msg.includes('optimiz')) {
      response = `## 🔍 ATS Optimization Guide\n\n### **What ATS Looks For**\n1. **Keyword Match** — 70%+ of job description keywords in your resume\n2. **Formatting** — Clean, non-tabular, standard fonts (Arial/Calibri)\n3. **Section Headers** — Standard format: Experience, Education, Skills\n4. **File Type** — .docx or .pdf\n\n### **Keyword Strategy**\n\`\`\`\nFrom JD: "Python, AWS, Microservices, Docker"\nResume:  "Python" "AWS Lambda/EC2" "Microservices architecture" "Docker"\n\`\`\`\n\n### **Common Mistakes**\n❌ Using tables, graphics, or images\n❌ Including personal photo or unrelated details\n❌ Creative/colorful formatting\n❌ Submitting without spell-check\n❌ Using the same resume for all applications\n\n### **Must Include**\n✅ Action verbs (Developed, Optimized, Architected, Led)\n✅ Quantified achievements (improved by X%, reduced by Y%)\n✅ Job-specific keywords\n✅ Standard section headers`;
      actions = [
        { label: '📝 Create Resume', path: '/resume' },
        { label: '🏢 Browse Jobs', path: '/companies' },
      ];
    } else {
      response = `## 📄 Resume Building Masterclass\n\n### **Structure (Keep to 1 Page!)**\n${knowledgeBase.resume.structure}\n\n### **Power Verbs — Use These!**\n\`\`\`\n❌ Was responsible for...\n✅ Engineered, Optimized, Architected, Led, Delivered\n\`\`\`\n\n### **Quantify Everything**\n• ❌ "Improved performance"\n• ✅ "Optimized DB queries → reduced latency by 40%"\n• ❌ "Worked on features"\n• ✅ "Led development of 3 features → engagement ↑25%"\n\n### **ATS Tips**\n${knowledgeBase.resume.ats}\n\n### **Pro Tip** 💡\nTailor your resume for each company. Use keywords from the job description! Use our Resume Builder to create and analyze your resume.`;
      actions = [
        { label: '📝 Build Resume', path: '/resume' },
        { label: '🎯 Analyze Resume', path: '/resume' },
        { label: '🏢 Company Prep', path: '/companies' },
      ];
    }
    return { response, actions, category: primaryCategory };
  }

  // Companies
  if (msg.includes('company') || msg.includes('google') || msg.includes('amazon') || msg.includes('microsoft') || msg.includes('meta') || msg.includes('facebook') || msg.includes('faang') || msg.includes('placement') || msg.includes('package')) {
    primaryCategory = 'companies';
    const companyMatch = msg.match(/\b(google|amazon|microsoft|meta|facebook|uber|stripe|apple|netflix)\b/);
    const company = companyMatch ? companyMatch[1] : 'these companies';
    
    response = `## 🏢 Company-Specific Preparation: ${company.charAt(0).toUpperCase() + company.slice(1)}\n\n### **Interview Process (General)**\n1. 📄 Resume shortlisting → ATS filters\n2. 📝 Online Assessment → Coding + Aptitude\n3. 📞 Phone Screen → Technical + Behavioral\n4. 🏢 On-site → 4-5 rounds (Tech, System Design, HR)\n5. ✅ Offer/Rejection → Usually within 2 weeks\n\n### **${company.charAt(0).toUpperCase() + company.slice(1)}-Specific Focus**\n${Object.entries(knowledgeBase['interview-prep'].companies).filter(([c]) => c === company.toLowerCase() || company === 'these companies').map(([c, desc]) => `• **${c.charAt(0).toUpperCase() + c.slice(1)}**: ${desc}`).join('\n') || '• Strong DSA fundamentals required\n• System Design knowledge\n• Behavioral fit with company values'}\n\n### **Preparation Timeline**\n• **1 month before**: Start company-specific problems\n• **2 weeks before**: Take mock tests & mocks interviews\n• **1 week before**: Review weak areas, practice STAR stories\n\n> Check the **Companies** section for detailed guides, previous year questions, and curated problem lists!`;
    actions = [
      { label: '🏢 Explore Companies', path: '/companies' },
      { label: '▶ Practice Problems', path: '/practice' },
      { label: '🎤 Interview Prep', path: '/interview' },
    ];
    return { response, actions, category: primaryCategory };
  }

  // Contests
  if (msg.includes('contest') || msg.includes('competition') || msg.includes('leaderboard') || msg.includes('trophy') || msg.includes('rank') || msg.includes('weekly')) {
    primaryCategory = 'contests';
    response = `## 🏆 Coding Contests\n\n### **Why Participate?**\n• ⏱️ **Time Pressure** — Simulates real interview conditions\n• 👥 **Competition** — Benchmark against 1000+ peers\n• 📈 **Ranking** — Climb the leaderboard\n• 🎁 **Prizes** — Win swag & recognition\n\n### **Strategy**\n\`\`\`\nFirst 5 min  → Read ALL problems (find easiest)\nNext 30 min  → Solve 1-2 easiest problems\nNext 40 min  → Attempt medium problems\nLast 15 min  → Review + attempt brute force for hard\n\`\`\`\n\n### **Types**\n| Type | Duration | Problems |\n|------|:--------:|:--------:|\n| Weekly | 90 min | 3 problems |\n| Bi-Weekly | 2 hrs | 4 problems |\n| Monthly Contest | 3 hrs | 5 problems |\n\nReady to join the next contest? 🚀`;
    actions = [
      { label: '🏆 Join Contest', path: '/contests' },
      { label: '▶ Practice First', path: '/practice' },
      { label: '📊 Track Rank', path: '/analytics' },
    ];
    return { response, actions, category: primaryCategory };
  }

  // Analytics
  if (msg.includes('analytics') || msg.includes('progress') || msg.includes('performance') || msg.includes('chart') || msg.includes('track') || msg.includes('streak') || msg.includes('how am i doing') || msg.includes('my score')) {
    primaryCategory = 'analytics';
    response = `## 📊 Analytics & Progress Tracking\n\n### **What We Track**\n\n\`\`\`\n📈 Daily Activity    → Problems solved per day\n📊 Difficulty Split   → Easy / Medium / Hard ratio\n🎯 Topic Performance  → Your strengths & weaknesses\n📉 Cumulative Progress → Total solved over time\n\`\`\`\n\n### **How to Use This Data**\n1. **Identify weak topics** → Focus more practice there\n2. **Track consistency** → Maintain your daily streak\n3. **Monitor speed** → Average time per problem\n4. **Set goals** → Target X problems per week\n\n### **Target Metrics**\n| Level | Problems | Accuracy | Speed |\n|-------|:--------:|:--------:|:-----:|\n| 🟢 Beginner | 50 solved | ≥60% | ≤30 min |\n| 🟡 Intermediate | 200 solved | ≥75% | ≤20 min |\n| 🔴 Advanced | 500+ solved | ≥85% | ≤15 min |\n\n> 💡 Regular tracking is the key to improvement! Visit the **Analytics** section to see your detailed progress.`;
    actions = [
      { label: '📊 View Analytics', path: '/analytics' },
      { label: '▶ Practice More', path: '/practice' },
      { label: '📝 Take Mock Test', path: '/mock-tests' },
    ];
    return { response, actions, category: primaryCategory };
  }

  // Default / General
  response = `## 🤖 Let me help you with that!\n\nHere's what I can assist you with on **Codex Mentor**:\n\n### **Quick Start Guide**\n\n| Feature | Description | Action |\n|---------|-------------|--------|\n| 📚 **Practice** | 2000+ coding problems | [▶ Start](/practice) |\n| 📝 **Mock Tests** | Aptitude, HR & Coding | [📝 Take Test](/mock-tests) |\n| 🎤 **Interview Prep** | HR & Technical rounds | [🎤 Practice](/interview) |\n| 🏢 **Companies** | Google, Amazon, MS guides | [🏢 Explore](/companies) |\n| 📝 **Resume Builder** | Create & ATS-analyze | [📝 Build](/resume) |\n| 📊 **Analytics** | Track your progress | [📊 View](/analytics) |\n| 🏆 **Contests** | Weekly competitions | [🏆 Join](/contests) |\n\n### **Try asking me:**\n• "How should I prepare for DSA?"\n• "Tips for Google interview"\n• "Resume tips for freshers"\n• "Take me to mock tests"\n• "Explain STAR format"\n• "What's my study plan for 3 months?"\n\nWhat would you like help with? 🚀`;
  actions = [
    { label: '▶ Practice', path: '/practice' },
    { label: '📝 Mock Tests', path: '/mock-tests' },
    { label: '🎤 Interview', path: '/interview' },
    { label: '📝 Resume', path: '/resume' },
    { label: '📊 Analytics', path: '/analytics' },
    { label: '🏆 Contests', path: '/contests' },
  ];

  return { response, actions, category: primaryCategory };
}

const getRoadmapData = () => ({
  steps: [
    { step: 1, title: 'Master DSA Fundamentals', description: 'Arrays, Strings, Linked Lists, Trees', completed: false },
    { step: 2, title: 'Company-Specific Prep', description: 'Google, Amazon, Microsoft guides', completed: false },
    { step: 3, title: 'Mock Tests & Interviews', description: 'Aptitude, HR & Technical mocks', completed: false },
    { step: 4, title: 'Build & Optimize Resume', description: 'ATS-friendly resume creation', completed: false },
    { step: 5, title: 'Apply & Ace Interviews', description: 'Real interviews, real success!', completed: false },
  ]
});

// Helper to get chat storage for a user (demo mode compatible)
const getChatForUser = (userId) => {
  if (isMongoConnected()) {
    return null;
  }
  if (!demoStorage.chats[userId]) {
    demoStorage.chats[userId] = { messages: [], bookmarks: [] };
  }
  return demoStorage.chats[userId];
};

const saveChatForUser = (userId, data) => {
  if (!isMongoConnected()) {
    demoStorage.chats[userId] = data;
  }
};

// Detect navigation actions from AI's response
function detectNavigationFromResponse(response) {
  const actions = [];
  const lower = response.toLowerCase();
  
  const navPatterns = [
    { pattern: /\[practice\]/i, path: '/practice', label: '▶ Practice' },
    { pattern: /\[mock test\]/i, path: '/mock-tests', label: '📝 Mock Tests' },
    { pattern: /\[interview\]/i, path: '/interview', label: '🎤 Interview' },
    { pattern: /\[companies\]/i, path: '/companies', label: '🏢 Companies' },
    { pattern: /\[resume\]/i, path: '/resume', label: '📝 Resume' },
    { pattern: /\[analytics\]/i, path: '/analytics', label: '📊 Analytics' },
    { pattern: /\[contests?\]/i, path: '/contests', label: '🏆 Contests' },
    { pattern: /\[dashboard\]/i, path: '/dashboard', label: '📋 Dashboard' },
  ];

  navPatterns.forEach(({ pattern, path, label }) => {
    if (pattern.test(response)) {
      actions.push({ label, path });
    }
  });

  // Detect "take me to" type suggestions
  if (lower.includes('practice problem') || lower.includes('start practicing')) {
    actions.push({ label: '▶ Start Practicing', path: '/practice' });
  }
  if (lower.includes('mock test') || lower.includes('take a mock')) {
    actions.push({ label: '📝 Take Mock Test', path: '/mock-tests' });
  }
  if (lower.includes('resume') || lower.includes('build your resume')) {
    actions.push({ label: '📝 Build Resume', path: '/resume' });
  }
  if (lower.includes('interview prep') || lower.includes('mock interview')) {
    actions.push({ label: '🎤 Interview Prep', path: '/interview' });
  }
  if (lower.includes('company guide') || lower.includes('explore compan')) {
    actions.push({ label: '🏢 Explore Companies', path: '/companies' });
  }
  if (lower.includes('analytics') || lower.includes('track your progress')) {
    actions.push({ label: '📊 View Analytics', path: '/analytics' });
  }

  // Deduplicate
  const seen = new Set();
  return actions.filter(a => {
    if (seen.has(a.path)) return false;
    seen.add(a.path);
    return true;
  });
}

// Detect category from response content
function detectCategory(message) {
  const msg = message.toLowerCase();
  if (msg.includes('dsa') || msg.includes('algorithm') || msg.includes('data structure') || msg.includes('leetcode')) return 'dsa';
  if (msg.includes('system design') || msg.includes('architecture')) return 'system-design';
  if (msg.includes('interview') || msg.includes('hr') || msg.includes('behavioral') || msg.includes('star')) return 'interview-prep';
  if (msg.includes('mock') || msg.includes('aptitude') || msg.includes('test')) return 'mock-tests';
  if (msg.includes('resume') || msg.includes('cv') || msg.includes('ats')) return 'resume';
  if (msg.includes('company') || msg.includes('google') || msg.includes('amazon')) return 'companies';
  if (msg.includes('contest') || msg.includes('competition')) return 'contests';
  if (msg.includes('analytics') || msg.includes('progress')) return 'analytics';
  return 'general';
}

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const userId = req.user.id;
    let messages = [];

    if (isMongoConnected()) {
      let chat = await AIMentorChat.findOne({ user: userId });
      if (!chat) {
        chat = await AIMentorChat.create({ user: userId, messages: [] });
      }
      messages = chat.messages;
    } else {
      const chat = getChatForUser(userId);
      messages = chat.messages;
    }

    let response = '';
    let actions = [];
    let category = detectCategory(message);
    let aiSource = null;

    // Prepare conversation history (last 10 messages)
    const recentHistory = messages.slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Try OpenAI first (most capable)
    if (isOpenAIConfigured()) {
      try {
        response = await callOpenAI(message, recentHistory);
        actions = detectNavigationFromResponse(response);
        aiSource = 'openai';
        console.log('✅ OpenAI response generated successfully');
      } catch (openaiError) {
        console.error('OpenAI failed:', openaiError.message);
        // Fall through to Gemini
      }
    }

    // If OpenAI didn't work, try Gemini
    if (!response && isGeminiConfigured()) {
      try {
        response = await callGemini(message, recentHistory);
        actions = detectNavigationFromResponse(response);
        aiSource = 'gemini';
        console.log('✅ Gemini response generated successfully');
      } catch (geminiError) {
        console.error('Gemini failed:', geminiError.message);
        // Fall through to local
      }
    }

    // If neither API worked, use local response generator
    if (!response) {
      console.log('ℹ️ Using local response generator');
      const localResult = generateContextualResponse(message, messages);
      response = localResult.response;
      actions = localResult.actions;
      category = localResult.category;
    }

    // Save to storage
    const newUserMsg = { role: 'user', content: message, timestamp: new Date(), _id: `u_${Date.now()}` };
    const newAssistantMsg = { role: 'assistant', content: response, timestamp: new Date(), _id: `a_${Date.now()}` };

    if (isMongoConnected()) {
      let chat = await AIMentorChat.findOne({ user: userId });
      chat.messages.push(newUserMsg, newAssistantMsg);
      await chat.save();
    } else {
      const chat = getChatForUser(userId);
      chat.messages.push(newUserMsg, newAssistantMsg);
      saveChatForUser(userId, chat);
    }

    res.json({
      reply: response,
      category,
      actions: actions || [],
      roadmap: getRoadmapData(),
      aiPowered: !!aiSource,
      aiSource: aiSource,
    });
  } catch (error) {
    console.error('Chat error:', error);
    const { message } = req.body;
    if (message) {
      const { response, actions } = generateContextualResponse(message, []);
      return res.json({
        reply: response,
        category: 'general',
        actions: actions || [],
        roadmap: getRoadmapData(),
        aiPowered: false,
        aiSource: null,
      });
    }
    res.status(500).json({ message: error.message || 'Failed to generate response' });
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    let history = [];

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      history = chat?.messages || [];
    } else {
      const chat = getChatForUser(userId);
      history = chat.messages || [];
    }

    res.json({
      history,
      roadmap: getRoadmapData(),
      aiPowered: isOpenAIConfigured() || isGeminiConfigured(),
      aiSource: isOpenAIConfigured() ? 'openai' : isGeminiConfigured() ? 'gemini' : null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.clearChat = async (req, res) => {
  try {
    const userId = req.user.id;

    if (isMongoConnected()) {
      await AIMentorChat.findOneAndDelete({ user: userId });
    } else {
      demoStorage.chats[userId] = { messages: [], bookmarks: demoStorage.chats[userId]?.bookmarks || [] };
    }

    res.json({ message: 'Chat cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.bookmarkMessage = async (req, res) => {
  try {
    const { messageId, note } = req.body;
    if (!messageId) return res.status(400).json({ message: 'Message ID is required' });

    const userId = req.user.id;
    let bookmarks = [];

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      if (!chat) return res.status(404).json({ message: 'No chat found' });

      const message = chat.messages.id(messageId);
      if (!message) return res.status(404).json({ message: 'Message not found' });

      if (!chat.bookmarks) chat.bookmarks = [];
      const existing = chat.bookmarks.find(b => b.messageId && b.messageId.toString() === messageId);
      if (existing) {
        return res.json({ message: 'Already bookmarked', bookmarks: chat.bookmarks });
      }

      chat.bookmarks.push({
        messageId: message._id,
        role: message.role,
        content: message.content.substring(0, 200),
        note: note || '',
        timestamp: new Date(),
      });
      await chat.save();
      bookmarks = chat.bookmarks;
    } else {
      const chat = getChatForUser(userId);
      const message = chat.messages.find(m => m._id === messageId);
      if (!message) return res.status(404).json({ message: 'Message not found' });

      const existing = chat.bookmarks.find(b => b.messageId === messageId);
      if (existing) {
        return res.json({ message: 'Already bookmarked', bookmarks: chat.bookmarks });
      }

      chat.bookmarks.push({
        messageId: message._id,
        role: message.role,
        content: message.content.substring(0, 200),
        note: note || '',
        timestamp: new Date(),
      });
      saveChatForUser(userId, chat);
      bookmarks = chat.bookmarks;
    }

    res.json({ message: 'Bookmarked successfully', bookmarks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBookmarks = async (req, res) => {
  try {
    const userId = req.user.id;
    let bookmarks = [];

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      bookmarks = chat?.bookmarks || [];
    } else {
      const chat = getChatForUser(userId);
      bookmarks = chat.bookmarks || [];
    }

    res.json({ bookmarks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBookmark = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    let bookmarks = [];

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      if (!chat) return res.status(404).json({ message: 'No chat found' });
      chat.bookmarks = chat.bookmarks.filter(b => b._id.toString() !== id);
      await chat.save();
      bookmarks = chat.bookmarks;
    } else {
      const chat = getChatForUser(userId);
      chat.bookmarks = chat.bookmarks.filter(b => b._id !== id);
      saveChatForUser(userId, chat);
      bookmarks = chat.bookmarks;
    }

    res.json({ message: 'Bookmark removed', bookmarks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rateMessage = async (req, res) => {
  try {
    const { messageId, rating } = req.body;
    if (!messageId || !rating) return res.status(400).json({ message: 'Message ID and rating are required' });

    const userId = req.user.id;
    const clampedRating = Math.min(5, Math.max(1, rating));

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      if (!chat) return res.status(404).json({ message: 'No chat found' });
      const message = chat.messages.id(messageId);
      if (!message) return res.status(404).json({ message: 'Message not found' });
      message.rating = clampedRating;
      await chat.save();
    } else {
      const chat = getChatForUser(userId);
      const message = chat.messages.find(m => m._id === messageId);
      if (!message) return res.status(404).json({ message: 'Message not found' });
      message.rating = clampedRating;
      saveChatForUser(userId, chat);
    }

    res.json({ message: 'Rating saved', rating: clampedRating });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchHistory = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Search query is required' });

    const userId = req.user.id;
    let messages = [];

    if (isMongoConnected()) {
      const chat = await AIMentorChat.findOne({ user: userId });
      messages = chat?.messages || [];
    } else {
      const chat = getChatForUser(userId);
      messages = chat.messages || [];
    }

    const query = q.toLowerCase();
    const results = messages
      .filter(m => m.content && m.content.toLowerCase().includes(query))
      .map(m => ({
        _id: m._id,
        role: m.role,
        snippet: m.content.substring(0, 150),
        timestamp: m.timestamp,
      }))
      .slice(-20);

    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateStudyPlan = async (req, res) => {
  try {
    const { topic, duration } = req.body;
    const planTopic = topic || 'DSA';
    const planDuration = duration || 12;

    // Try OpenAI first
    if (isOpenAIConfigured()) {
      try {
        const prompt = `Generate a detailed ${planDuration}-week study plan for ${planTopic} placement preparation. 
Include:
- Weekly breakdown with specific topics and goals
- Daily practice recommendations
- Resources and problem counts
- Milestones and checkpoints
Format it in clean markdown with headers, bullet points, and tables where appropriate.
Make it specific and actionable for a student preparing for tech company placements.`;

        const response = await callOpenAI(prompt, [], {
          temperature: 0.7,
          maxOutputTokens: 4096,
        });

        return res.json({
          plan: {
            title: `📚 ${planDuration}-Week ${planTopic} Study Plan`,
            aiGenerated: true,
            aiSource: 'openai',
            content: response,
          }
        });
      } catch (err) {
        console.error('OpenAI study plan failed:', err.message);
      }
    }

    // Try Gemini as fallback
    if (isGeminiConfigured()) {
      try {
        const prompt = `Generate a detailed ${planDuration}-week study plan for ${planTopic} placement preparation. 
Include:
- Weekly breakdown with specific topics and goals
- Daily practice recommendations
- Resources and problem counts
- Milestones and checkpoints
Format it in clean markdown with headers, bullet points, and tables where appropriate.
Make it specific and actionable for a student preparing for tech company placements.`;

        const response = await callGemini(prompt, [], {
          temperature: 0.7,
          maxOutputTokens: 4096,
        });

        return res.json({
          plan: {
            title: `📚 ${planDuration}-Week ${planTopic} Study Plan`,
            aiGenerated: true,
            aiSource: 'gemini',
            content: response,
          }
        });
      } catch (err) {
        console.error('Gemini study plan failed:', err.message);
      }
    }

    // Fallback to local study plan
    const plans = {
      dsa: {
        title: `📚 ${planDuration}-Week DSA Mastery Plan`,
        weeks: Array.from({ length: Math.min(planDuration, 12) }, (_, i) => {
          const topics = [
            { week: 1, topics: 'Arrays, Strings, Two Pointers', problems: 15 },
            { week: 2, topics: 'Hashing, Prefix Sum, Sliding Window', problems: 15 },
            { week: 3, topics: 'Recursion, Backtracking', problems: 12 },
            { week: 4, topics: 'Sorting, Searching, Binary Search', problems: 12 },
            { week: 5, topics: 'Linked Lists, Stacks, Queues', problems: 15 },
            { week: 6, topics: 'Trees — DFS, BFS, BST', problems: 15 },
            { week: 7, topics: 'Heaps, Tries, Union-Find', problems: 12 },
            { week: 8, topics: 'Graphs — Dijkstra, Topological Sort', problems: 12 },
            { week: 9, topics: 'Dynamic Programming — Basics', problems: 15 },
            { week: 10, topics: 'DP — Advanced (LCS, LIS, Knapsack)', problems: 15 },
            { week: 11, topics: 'System Design Fundamentals', problems: 5 },
            { week: 12, topics: 'Mock Interviews & Revision', problems: 20 },
          ];
          return topics[i] || { week: i + 1, topics: 'Review & Practice', problems: 10 };
        }),
        dailyGoal: '2 new problems + 1 revision',
        totalProblems: Math.min(planDuration, 12) * 15,
        aiGenerated: false,
      },
      'interview-prep': {
        title: `🎤 ${planDuration}-Week Interview Preparation Plan`,
        weeks: Array.from({ length: Math.min(planDuration, 8) }, (_, i) => ({
          week: i + 1,
          topics: ['STAR stories', 'Behavioral questions', 'Company research', 'Mock interviews'][i % 4],
          problems: 5,
        })),
        dailyGoal: 'Practice 2 questions + 1 STAR story',
        totalProblems: Math.min(planDuration, 8) * 5,
        aiGenerated: false,
      },
      'mock-tests': {
        title: `📝 ${planDuration}-Week Mock Test Preparation Plan`,
        weeks: Array.from({ length: Math.min(planDuration, 6) }, (_, i) => ({
          week: i + 1,
          topics: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Full Mock Tests', 'Weak Area Focus', 'Final Revision'][i % 6],
          problems: 20,
        })),
        dailyGoal: '30 aptitude questions + 1 mock test per week',
        totalProblems: Math.min(planDuration, 6) * 20,
        aiGenerated: false,
      },
    };

    const plan = plans[planTopic.toLowerCase()] || plans.dsa;
    res.json({ plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};