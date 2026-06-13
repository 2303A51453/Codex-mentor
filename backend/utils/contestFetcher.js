const axios = require('axios');
const cheerio = require('cheerio');

// Cache for contest data
let cachedContests = [];
let lastFetch = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

// Platform configurations
const PLATFORMS = {
  leetcode: { name: 'LeetCode', color: '#FFA116', icon: '💻', url: 'https://leetcode.com/contest/' },
  codechef: { name: 'CodeChef', color: '#A52A2A', icon: '🍳', url: 'https://www.codechef.com/contests' },
  geeksforgeeks: { name: 'GeeksforGeeks', color: '#2F8D46', icon: '📚', url: 'https://practice.geeksforgeeks.org/events/recruitment' },
  codeforces: { name: 'Codeforces', color: '#1F8ACB', icon: '⚡', url: 'https://codeforces.com/contests' },
  hackerrank: { name: 'HackerRank', color: '#00EA64', icon: '🏆', url: 'https://www.hackerrank.com/contests' },
  hackereath: { name: 'HackerEarth', color: '#323754', icon: '🌍', url: 'https://www.hackerearth.com/challenges/' },
  topcoder: { name: 'TopCoder', color: '#F6931D', icon: '🔝', url: 'https://www.topcoder.com/challenges' },
  atcoder: { name: 'AtCoder', color: '#000000', icon: '🇯🇵', url: 'https://atcoder.jp/contests' },
  spoj: { name: 'SPOJ', color: '#337AB7', icon: '🔵', url: 'https://www.spoj.com/contests/' },
  code360: { name: 'Code 360', color: '#E91E63', icon: '🎯', url: 'https://www.naukri.com/code360/contests' },
  kaggle: { name: 'Kaggle', color: '#20BEFF', icon: '🧠', url: 'https://www.kaggle.com/competitions' },
  meta: { name: 'Meta Hacker Cup', color: '#1877F2', icon: '📘', url: 'https://www.facebook.com/codingcompetitions/hacker-cup' },
  google: { name: 'Google Code Jam', color: '#4285F4', icon: '🔴', url: 'https://codingcompetitions.withgoogle.com/codejam' },
};

// ========== LEETCODE ==========
async function fetchLeetCodeContests() {
  try {
    const query = {
      query: `{
        allContests {
          title
          titleSlug
          startTime
          duration
          description
        }
      }`
    };
    const res = await axios.post('https://leetcode.com/graphql', query, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });
    const contests = res.data?.data?.allContests || [];
    return contests.map(c => {
      const startTime = c.startTime * 1000;
      const now = Date.now();
      const endTime = startTime + c.duration * 1000;
      let status = 'upcoming';
      if (now > startTime && now < endTime) status = 'ongoing';
      else if (now > endTime) status = 'past';
      
      return {
        platformId: 'leetcode',
        title: c.title,
        slug: c.titleSlug,
        url: `https://leetcode.com/contest/${c.titleSlug}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round(c.duration / 60),
        status,
        participants: 0,
        description: c.description || '',
      };
    });
  } catch (error) {
    console.error('LeetCode fetch error:', error.message);
    return [];
  }
}

// ========== CODECHEF ==========
async function fetchCodeChefContests() {
  try {
    const res = await axios.get('https://www.codechef.com/api/list/contests/all', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });
    
    const contests = [];
    const processContest = (c, status) => {
      const startTime = new Date(c.contest_start_date_iso || c.contest_start_date).getTime();
      contests.push({
        platformId: 'codechef',
        title: c.contest_name,
        slug: c.contest_code,
        url: `https://www.codechef.com/${c.contest_code}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(startTime + (parseInt(c.contest_duration) || 180) * 60 * 1000).toISOString(),
        duration: parseInt(c.contest_duration) || 180,
        status,
        participants: 0,
        description: '',
      });
    };

    (res.data?.future_contests || []).forEach(c => processContest(c, 'upcoming'));
    (res.data?.present_contests || []).forEach(c => processContest(c, 'ongoing'));
    return contests;
  } catch (error) {
    console.error('CodeChef fetch error:', error.message);
    return [];
  }
}

// ========== GEEKSFORGEEKS ==========
async function fetchGFGContests() {
  try {
    const res = await axios.get('https://practice.geeksforgeeks.org/contest/upcoming', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const $ = cheerio.load(res.data);
    const contests = [];

    $('.contest-card, .upcoming-contest-card, [class*="contest"]').each((i, el) => {
      const title = $(el).find('.contest-title, h3, [class*="title"]').first().text().trim();
      if (title) {
        const now = Date.now();
        contests.push({
          platformId: 'geeksforgeeks',
          title,
          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          url: `https://practice.geeksforgeeks.org/contest/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          startTime: new Date(now + 2 * 86400000).toISOString(),
          endTime: new Date(now + 2 * 86400000 + 90 * 60000).toISOString(),
          duration: 90,
          status: 'upcoming',
          participants: 0,
          description: 'GFG Coding Contest',
        });
      }
    });

    return contests.length > 0 ? contests : getGFGMockData();
  } catch (error) {
    console.error('GFG fetch error:', error.message);
    return getGFGMockData();
  }
}

function getGFGMockData() {
  const now = Date.now();
  return [
    { platformId: 'geeksforgeeks', title: 'GFG Weekly Coding Contest', slug: 'gfg-weekly-coding-contest', url: 'https://practice.geeksforgeeks.org/contest/gfg-weekly-coding-contest', startTime: new Date(now + 2 * 86400000).toISOString(), endTime: new Date(now + 2 * 86400000 + 90 * 60000).toISOString(), duration: 90, status: 'upcoming', participants: 0, description: 'Weekly coding contest by GeeksforGeeks' },
    { platformId: 'geeksforgeeks', title: 'Problem of the Day Challenge', slug: 'problem-of-the-day', url: 'https://practice.geeksforgeeks.org/problem-of-the-day', startTime: new Date(now + 86400000).toISOString(), endTime: new Date(now + 86400000 + 1440 * 60000).toISOString(), duration: 1440, status: 'upcoming', participants: 0, description: 'Daily coding challenge' },
  ];
}

// ========== CODEFORCES ==========
async function fetchCodeforcesContests() {
  try {
    const res = await axios.get('https://codeforces.com/api/contest.list', { timeout: 10000 });
    const contests = res.data?.result || [];
    const now = Date.now();
    
    return contests.slice(0, 20).map(c => {
      const startTime = c.startTimeSeconds * 1000;
      const endTime = startTime + c.durationSeconds * 1000;
      let status = 'upcoming';
      if (c.phase === 'BEFORE') status = 'upcoming';
      else if (c.phase === 'CODING') status = 'ongoing';
      else status = 'past';

      return {
        platformId: 'codeforces',
        title: c.name,
        slug: c.id.toString(),
        url: `https://codeforces.com/contest/${c.id}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round(c.durationSeconds / 60),
        status,
        participants: 0,
        description: 'Codeforces Round',
      };
    });
  } catch (error) {
    console.error('Codeforces fetch error:', error.message);
    return [];
  }
}

// ========== HACKERRANK ==========
async function fetchHackerRankContests() {
  try {
    const res = await axios.get('https://www.hackerrank.com/rest/contests/upcoming?limit=10', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
      timeout: 10000,
    });
    const models = res.data?.models || [];
    const now = Date.now();

    return models.map(c => {
      const startTime = new Date(c.starttime || c.created).getTime();
      const endTime = new Date(c.endtime || c.starttime).getTime() + 2 * 3600000;
      let status = 'upcoming';
      if (now > startTime && now < endTime) status = 'ongoing';
      else if (now > endTime) status = 'past';

      return {
        platformId: 'hackerrank',
        title: c.name,
        slug: c.slug,
        url: `https://www.hackerrank.com/contests/${c.slug}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round((endTime - startTime) / 60000),
        status,
        participants: 0,
        description: c.description || 'HackerRank Contest',
      };
    });
  } catch (error) {
    console.error('HackerRank fetch error:', error.message);
    // Return mock data
    const now = Date.now();
    return [
      { platformId: 'hackerrank', title: 'HackerRank Week of Code', slug: 'week-of-code', url: 'https://www.hackerrank.com/contests/week-of-code', startTime: new Date(now + 3 * 86400000).toISOString(), endTime: new Date(now + 10 * 86400000).toISOString(), duration: 10080, status: 'upcoming', participants: 0, description: 'Week-long coding challenge' },
      { platformId: 'hackerrank', title: 'ProjectEuler+', slug: 'projecteuler', url: 'https://www.hackerrank.com/contests/projecteuler', startTime: new Date(now + 7 * 86400000).toISOString(), endTime: new Date(now + 30 * 86400000).toISOString(), duration: 43200, status: 'upcoming', participants: 0, description: 'Project Euler series' },
    ];
  }
}

// ========== HACKEREARTH ==========
async function fetchHackerEarthContests() {
  try {
    const res = await axios.get('https://www.hackerearth.com/challenges/', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const $ = cheerio.load(res.data);
    const contests = [];
    
    $('.challenge-card, .upcoming-challenge, [class*="challenge-card"]').each((i, el) => {
      const title = $(el).find('.challenge-name, h3, [class*="name"]').first().text().trim();
      const link = $(el).find('a').first().attr('href') || '';
      if (title) {
        const now = Date.now();
        contests.push({
          platformId: 'hackereath',
          title,
          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          url: link.startsWith('http') ? link : `https://www.hackerearth.com${link}`,
          startTime: new Date(now + 2 * 86400000).toISOString(),
          endTime: new Date(now + 5 * 86400000).toISOString(),
          duration: 4320,
          status: 'upcoming',
          participants: 0,
          description: 'HackerEarth Challenge',
        });
      }
    });

    return contests.length > 0 ? contests : getHackerEarthMockData();
  } catch (error) {
    console.error('HackerEarth fetch error:', error.message);
    return getHackerEarthMockData();
  }
}

function getHackerEarthMockData() {
  const now = Date.now();
  return [
    { platformId: 'hackereath', title: 'HackerEarth Coding Challenge', slug: 'hackerearth-coding-challenge', url: 'https://www.hackerearth.com/challenges/', startTime: new Date(now + 2 * 86400000).toISOString(), endTime: new Date(now + 4 * 86400000).toISOString(), duration: 2880, status: 'upcoming', participants: 0, description: 'Monthly coding challenge' },
    { platformId: 'hackereath', title: 'Data Science Hackathon', slug: 'ds-hackathon', url: 'https://www.hackerearth.com/challenges/', startTime: new Date(now + 5 * 86400000).toISOString(), endTime: new Date(now + 7 * 86400000).toISOString(), duration: 2880, status: 'upcoming', participants: 0, description: 'Data science competition' },
  ];
}

// ========== TOPCODER ==========
async function fetchTopCoderContests() {
  try {
    const res = await axios.get('https://api.topcoder.com/v5/challenges?status=Active&limit=10', {
      timeout: 10000,
    });
    const challenges = Array.isArray(res.data) ? res.data : (res.data?.result || res.data?.content || []);
    const now = Date.now();

    return challenges.map(c => {
      const startTime = new Date(c.registrationStartDate || c.startDate || now).getTime();
      const endTime = new Date(c.submissionEndDate || c.endDate || now + 86400000).getTime();
      let status = 'upcoming';
      if (c.status === 'Active') status = 'ongoing';
      else if (c.status === 'Completed') status = 'past';

      return {
        platformId: 'topcoder',
        title: c.name || c.title || 'TopCoder Challenge',
        slug: (c.id || c.name || '').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        url: `https://www.topcoder.com/challenges/${c.id || ''}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round((endTime - startTime) / 60000),
        status,
        participants: 0,
        description: c.description || 'TopCoder Challenge',
      };
    });
  } catch (error) {
    console.error('TopCoder fetch error:', error.message);
    return [];
  }
}

// ========== ATCODER ==========
async function fetchAtCoderContests() {
  try {
    const res = await axios.get('https://atcoder.jp/contests', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const $ = cheerio.load(res.data);
    const contests = [];

    // Parse upcoming contests table
    $('#contest-table-upcoming tbody tr, #contest-table-recent tbody tr').each((i, el) => {
      const cols = $(el).find('td');
      if (cols.length >= 3) {
        const link = $(cols[1]).find('a');
        const title = link.text().trim();
        const href = link.attr('href') || '';
        const timeText = $(cols[0]).text().trim();
        
        if (title) {
          let startTime = new Date(timeText);
          if (isNaN(startTime.getTime())) startTime = new Date(Date.now() + 86400000);

          contests.push({
            platformId: 'atcoder',
            title,
            slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            url: `https://atcoder.jp${href}`,
            startTime: startTime.toISOString(),
            endTime: new Date(startTime.getTime() + 120 * 60000).toISOString(),
            duration: 120,
            status: 'upcoming',
            participants: 0,
            description: 'AtCoder Contest',
          });
        }
      }
    });

    return contests.length > 0 ? contests : getAtCoderMockData();
  } catch (error) {
    console.error('AtCoder fetch error:', error.message);
    return getAtCoderMockData();
  }
}

function getAtCoderMockData() {
  const now = Date.now();
  return [
    { platformId: 'atcoder', title: 'AtCoder Beginner Contest', slug: 'abc', url: 'https://atcoder.jp/contests/abc', startTime: new Date(now + 3 * 86400000).toISOString(), endTime: new Date(now + 3 * 86400000 + 100 * 60000).toISOString(), duration: 100, status: 'upcoming', participants: 0, description: 'Beginner-friendly contest' },
    { platformId: 'atcoder', title: 'AtCoder Regular Contest', slug: 'arc', url: 'https://atcoder.jp/contests/arc', startTime: new Date(now + 5 * 86400000).toISOString(), endTime: new Date(now + 5 * 86400000 + 120 * 60000).toISOString(), duration: 120, status: 'upcoming', participants: 0, description: 'Regular contest for intermediates' },
  ];
}

// ========== SPOJ ==========
async function fetchSPOJContests() {
  try {
    const res = await axios.get('https://www.spoj.com/contests/', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const $ = cheerio.load(res.data);
    const contests = [];

    $('table tbody tr').each((i, el) => {
      const cols = $(el).find('td');
      if (cols.length >= 4) {
        const link = $(cols[0]).find('a');
        const title = link.text().trim();
        const href = link.attr('href') || '';
        const dateText = $(cols[2]).text().trim();

        if (title && !title.includes('Not')) {
          let startTime = new Date(dateText);
          if (isNaN(startTime.getTime())) startTime = new Date(Date.now() + 86400000);

          contests.push({
            platformId: 'spoj',
            title,
            slug: href.split('/').pop() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            url: `https://www.spoj.com${href}`,
            startTime: startTime.toISOString(),
            endTime: new Date(startTime.getTime() + 7 * 86400000).toISOString(),
            duration: 10080,
            status: 'upcoming',
            participants: 0,
            description: 'SPOJ Contest',
          });
        }
      }
    });

    return contests.length > 0 ? contests : [];
  } catch (error) {
    console.error('SPOJ fetch error:', error.message);
    return [];
  }
}

// ========== CODE 360 (Coding Ninjas) ==========
async function fetchCode360Contests() {
  try {
    const res = await axios.get('https://www.naukri.com/code360/api/v1/public/contests?page=1&size=10', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
      timeout: 10000,
    });
    const contests = res.data?.data?.data || res.data?.contests || [];
    const now = Date.now();

    return contests.map(c => {
      const startTime = new Date(c.registrationStartTime || c.startTime || now).getTime();
      const endTime = new Date(c.endTime || c.registrationEndTime || now + 86400000).getTime();
      let status = 'upcoming';
      if (now > startTime && now < endTime) status = 'ongoing';
      else if (now > endTime) status = 'past';

      return {
        platformId: 'code360',
        title: c.title || c.name || 'Code 360 Contest',
        slug: (c.slug || c.id || '').toString(),
        url: `https://www.naukri.com/code360/contests/${c.slug || ''}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round((endTime - startTime) / 60000),
        status,
        participants: c.totalRegistrations || 0,
        description: c.description || 'Code 360 by Coding Ninjas',
      };
    });
  } catch (error) {
    console.error('Code360 fetch error:', error.message);
    // Mock data
    const now = Date.now();
    return [
      { platformId: 'code360', title: 'Code 360 Weekly Contest', slug: 'code360-weekly', url: 'https://www.naukri.com/code360/contests/weekly', startTime: new Date(now + 4 * 86400000).toISOString(), endTime: new Date(now + 4 * 86400000 + 90 * 60000).toISOString(), duration: 90, status: 'upcoming', participants: 0, description: 'Weekly coding contest' },
    ];
  }
}

// ========== KAGGLE ==========
async function fetchKaggleCompetitions() {
  try {
    const res = await axios.get('https://www.kaggle.com/api/v1/competitions/list', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
      timeout: 10000,
    });
    const competitions = Array.isArray(res.data) ? res.data : [];
    const now = Date.now();

    return competitions.slice(0, 10).map(c => {
      const enabledDate = new Date(c.enabledDate || now).getTime();
      const deadline = new Date(c.deadline || now + 30 * 86400000).getTime();
      const awardDate = new Date(c.awardDate || deadline).getTime();
      let status = 'upcoming';
      if (now > enabledDate && now < deadline) status = 'ongoing';
      else if (now > deadline) status = 'past';

      return {
        platformId: 'kaggle',
        title: c.title || c.name || 'Kaggle Competition',
        slug: c.ref || (c.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        url: `https://www.kaggle.com/competitions/${c.ref || ''}`,
        startTime: new Date(enabledDate).toISOString(),
        endTime: new Date(deadline).toISOString(),
        duration: Math.round((deadline - enabledDate) / 60000),
        status,
        participants: c.totalTeams || 0,
        description: c.description || c.subtitle || 'Kaggle Competition',
      };
    });
  } catch (error) {
    console.error('Kaggle fetch error:', error.message);
    return [];
  }
}

// ========== META HACKER CUP ==========
async function fetchMetaHackerCup() {
  try {
    const res = await axios.get('https://www.facebook.com/api/graphql/', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    // Fall back to mock data since Meta requires authentication
    const now = Date.now();
    const year = new Date().getFullYear();
    return [
      { platformId: 'meta', title: `Meta Hacker Cup ${year} - Round 1`, slug: `hacker-cup-${year}-round-1`, url: 'https://www.facebook.com/codingcompetitions/hacker-cup', startTime: new Date(now + 14 * 86400000).toISOString(), endTime: new Date(now + 15 * 86400000).toISOString(), duration: 1440, status: 'upcoming', participants: 0, description: 'Meta Hacker Cup Round 1' },
      { platformId: 'meta', title: `Meta Hacker Cup ${year} - Round 2`, slug: `hacker-cup-${year}-round-2`, url: 'https://www.facebook.com/codingcompetitions/hacker-cup', startTime: new Date(now + 28 * 86400000).toISOString(), endTime: new Date(now + 29 * 86400000).toISOString(), duration: 1440, status: 'upcoming', participants: 0, description: 'Meta Hacker Cup Round 2' },
      { platformId: 'meta', title: `Meta Hacker Cup ${year} - Finals`, slug: `hacker-cup-${year}-finals`, url: 'https://www.facebook.com/codingcompetitions/hacker-cup', startTime: new Date(now + 60 * 86400000).toISOString(), endTime: new Date(now + 61 * 86400000).toISOString(), duration: 1440, status: 'upcoming', participants: 0, description: 'Meta Hacker Cup Finals' },
    ];
  } catch (error) {
    console.error('Meta Hacker Cup fetch error:', error.message);
    return getMetaMockData();
  }
}

function getMetaMockData() {
  const now = Date.now();
  const year = new Date().getFullYear();
  return [
    { platformId: 'meta', title: `Meta Hacker Cup ${year} - Qualification`, slug: `hacker-cup-${year}-qual`, url: 'https://www.facebook.com/codingcompetitions/hacker-cup', startTime: new Date(now + 7 * 86400000).toISOString(), endTime: new Date(now + 10 * 86400000).toISOString(), duration: 4320, status: 'upcoming', participants: 0, description: 'Qualification Round' },
    { platformId: 'meta', title: `Meta Hacker Cup ${year} - Round 1`, slug: `hacker-cup-${year}-r1`, url: 'https://www.facebook.com/codingcompetitions/hacker-cup', startTime: new Date(now + 14 * 86400000).toISOString(), endTime: new Date(now + 15 * 86400000).toISOString(), duration: 1440, status: 'upcoming', participants: 0, description: 'Round 1' },
  ];
}

// ========== GOOGLE CODE JAM ==========
async function fetchGoogleCodeJam() {
  try {
    const year = new Date().getFullYear();
    // Try Google's coding competitions API
    const res = await axios.get('https://codingcompetitions.withgoogle.com/api/v1/competitions', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
      timeout: 10000,
    });
    const competitions = Array.isArray(res.data) ? res.data : (res.data?.competitions || []);
    
    return competitions.map(c => {
      const startTime = new Date(c.startTime || Date.now() + 86400000).getTime();
      const endTime = new Date(c.endTime || startTime + 3 * 86400000).getTime();
      const now = Date.now();
      let status = 'upcoming';
      if (now > startTime && now < endTime) status = 'ongoing';
      else if (now > endTime) status = 'past';

      return {
        platformId: 'google',
        title: c.title || `Google Code Jam ${year}`,
        slug: c.id || c.slug || `code-jam-${year}`,
        url: `https://codingcompetitions.withgoogle.com/competitions/${c.slug || ''}`,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration: Math.round((endTime - startTime) / 60000),
        status,
        participants: 0,
        description: c.description || 'Google Code Jam',
      };
    });
  } catch (error) {
    console.error('Google Code Jam fetch error:', error.message);
    return getGoogleMockData();
  }
}

function getGoogleMockData() {
  const now = Date.now();
  const year = new Date().getFullYear();
  return [
    { platformId: 'google', title: `Google Code Jam ${year} - Qualification`, slug: `code-jam-${year}-qual`, url: 'https://codingcompetitions.withgoogle.com/codejam', startTime: new Date(now + 30 * 86400000).toISOString(), endTime: new Date(now + 33 * 86400000).toISOString(), duration: 4320, status: 'upcoming', participants: 0, description: 'Qualification Round - 30 hours' },
    { platformId: 'google', title: `Google Code Jam ${year} - Round 1A`, slug: `code-jam-${year}-1a`, url: 'https://codingcompetitions.withgoogle.com/codejam', startTime: new Date(now + 60 * 86400000).toISOString(), endTime: new Date(now + 60 * 86400000 + 150 * 60000).toISOString(), duration: 150, status: 'upcoming', participants: 0, description: 'Round 1A - 2.5 hours' },
  ];
}

// ========== MAIN FETCH FUNCTION ==========
async function fetchAllContests() {
  const now = Date.now();
  
  // Return cached data if still valid
  if (cachedContests.length > 0 && now - lastFetch < CACHE_DURATION) {
    return cachedContests;
  }

  try {
    const results = await Promise.allSettled([
      fetchLeetCodeContests(),
      fetchCodeChefContests(),
      fetchGFGContests(),
      fetchCodeforcesContests(),
      fetchHackerRankContests(),
      fetchHackerEarthContests(),
      fetchTopCoderContests(),
      fetchAtCoderContests(),
      fetchSPOJContests(),
      fetchCode360Contests(),
      fetchKaggleCompetitions(),
      fetchMetaHackerCup(),
      fetchGoogleCodeJam(),
    ]);

    const allContests = [];
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        allContests.push(...result.value);
      }
    });

    // Update statuses based on current time
    const updatedContests = allContests.map(c => {
      const startTime = new Date(c.startTime).getTime();
      const endTime = new Date(c.endTime).getTime();
      const currentTime = Date.now();
      
      let status = c.status;
      if (currentTime > startTime && currentTime < endTime) status = 'ongoing';
      else if (currentTime > endTime) status = 'past';
      else if (currentTime < startTime) status = 'upcoming';
      
      return { ...c, status };
    });

    // Sort: upcoming first, then ongoing, then past
    updatedContests.sort((a, b) => {
      const statusOrder = { upcoming: 0, ongoing: 1, past: 2 };
      const aOrder = statusOrder[a.status] || 3;
      const bOrder = statusOrder[b.status] || 3;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return new Date(a.startTime) - new Date(b.startTime);
    });

    cachedContests = updatedContests;
    lastFetch = now;
    
    return updatedContests;
  } catch (error) {
    console.error('Fetch all contests error:', error.message);
    return cachedContests.length > 0 ? cachedContests : [];
  }
}

// Get a single contest by platform and slug
function findContest(platformId, slug) {
  return cachedContests.find(c => c.platformId === platformId && c.slug === slug) || null;
}

// Get contests that just went live (for notifications)
function getNewlyLiveContests() {
  const now = Date.now();
  const fiveMinutesAgo = now - 5 * 60 * 1000;
  
  return cachedContests.filter(c => {
    const startTime = new Date(c.startTime).getTime();
    return c.status === 'ongoing' && startTime > fiveMinutesAgo && startTime <= now;
  });
}

// Refresh cache
function invalidateCache() {
  lastFetch = 0;
}

module.exports = { fetchAllContests, findContest, getNewlyLiveContests, invalidateCache, PLATFORMS };