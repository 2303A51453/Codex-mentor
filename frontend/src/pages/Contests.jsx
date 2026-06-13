import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy, Clock, Users, Calendar, ChevronRight, ExternalLink,
  RefreshCw, Filter, Search, Zap, Sparkles, Target, Code,
  Monitor, Brain, Loader2, Terminal, BookOpen, CheckCircle2,
  AlertCircle, ChevronLeft, ChevronDown, Bell, Star, Timer,
  Volume2, X, PartyPopper
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const platformConfig = {
  leetcode: { name: 'LeetCode', icon: '💻', color: 'from-yellow-500 to-orange-500', bgColor: 'bg-yellow-50 dark:bg-yellow-900/10', borderColor: 'border-yellow-200 dark:border-yellow-700', textColor: 'text-yellow-600 dark:text-yellow-400' },
  codechef: { name: 'CodeChef', icon: '🍳', color: 'from-orange-600 to-red-600', bgColor: 'bg-orange-50 dark:bg-orange-900/10', borderColor: 'border-orange-200 dark:border-orange-700', textColor: 'text-orange-600 dark:text-orange-400' },
  geeksforgeeks: { name: 'GeeksforGeeks', icon: '📚', color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-50 dark:bg-green-900/10', borderColor: 'border-green-200 dark:border-green-700', textColor: 'text-green-600 dark:text-green-400' },
  codeforces: { name: 'Codeforces', icon: '⚡', color: 'from-blue-500 to-cyan-500', bgColor: 'bg-blue-50 dark:bg-blue-900/10', borderColor: 'border-blue-200 dark:border-blue-700', textColor: 'text-blue-600 dark:text-blue-400' },
  hackerrank: { name: 'HackerRank', icon: '🏆', color: 'from-green-400 to-emerald-600', bgColor: 'bg-green-50 dark:bg-green-900/10', borderColor: 'border-green-200 dark:border-green-700', textColor: 'text-green-600 dark:text-green-400' },
  hackereath: { name: 'HackerEarth', icon: '🌍', color: 'from-gray-700 to-gray-900', bgColor: 'bg-gray-50 dark:bg-gray-800/30', borderColor: 'border-gray-200 dark:border-gray-600', textColor: 'text-gray-600 dark:text-gray-400' },
  topcoder: { name: 'TopCoder', icon: '🔝', color: 'from-orange-400 to-orange-600', bgColor: 'bg-orange-50 dark:bg-orange-900/10', borderColor: 'border-orange-200 dark:border-orange-700', textColor: 'text-orange-600 dark:text-orange-400' },
  atcoder: { name: 'AtCoder', icon: '🇯🇵', color: 'from-gray-800 to-black', bgColor: 'bg-gray-50 dark:bg-gray-800/30', borderColor: 'border-gray-200 dark:border-gray-600', textColor: 'text-gray-700 dark:text-gray-300' },
  spoj: { name: 'SPOJ', icon: '🔵', color: 'from-blue-600 to-blue-800', bgColor: 'bg-blue-50 dark:bg-blue-900/10', borderColor: 'border-blue-200 dark:border-blue-700', textColor: 'text-blue-600 dark:text-blue-400' },
  code360: { name: 'Code 360', icon: '🎯', color: 'from-pink-500 to-rose-600', bgColor: 'bg-pink-50 dark:bg-pink-900/10', borderColor: 'border-pink-200 dark:border-pink-700', textColor: 'text-pink-600 dark:text-pink-400' },
  kaggle: { name: 'Kaggle', icon: '🧠', color: 'from-sky-400 to-blue-500', bgColor: 'bg-sky-50 dark:bg-sky-900/10', borderColor: 'border-sky-200 dark:border-sky-700', textColor: 'text-sky-600 dark:text-sky-400' },
  meta: { name: 'Meta Hacker Cup', icon: '📘', color: 'from-blue-600 to-indigo-700', bgColor: 'bg-blue-50 dark:bg-blue-900/10', borderColor: 'border-blue-200 dark:border-blue-700', textColor: 'text-blue-600 dark:text-blue-400' },
  google: { name: 'Google Code Jam', icon: '🔴', color: 'from-red-500 to-blue-500', bgColor: 'bg-red-50 dark:bg-red-900/10', borderColor: 'border-red-200 dark:border-red-700', textColor: 'text-red-600 dark:text-red-400' },
};

const statusConfig = {
  upcoming: { label: 'Upcoming', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  ongoing: { label: 'LIVE 🔴', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 animate-pulse' },
  past: { label: 'Past', color: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' },
};

// Live Contest Alert Component
function LiveContestAlert({ contest, onDismiss, onParticipate }) {
  const config = platformConfig[contest.platformId] || platformConfig.leetcode;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slideUp">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-2 border-red-400 dark:border-red-600 p-5 max-w-sm w-full relative overflow-hidden">
        {/* Animated background pulse */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent" />
        
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition z-10"
        >
          <X size={16} className="text-gray-400" />
        </button>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center animate-pulse">
              <PartyPopper size={20} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                LIVE NOW!
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{config.name} Contest</p>
            </div>
          </div>
          
          <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-2 line-clamp-2">{contest.title}</h4>
          
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3">
            <span className="flex items-center gap-1"><Timer size={12} /> Ended in</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onParticipate(contest)}
              className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all flex items-center justify-center gap-1 animate-pulse"
            >
              <ExternalLink size={12} />
              Join Now
            </button>
            <button
              onClick={onDismiss}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-xl text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CountdownTimer({ endTime }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      const target = new Date(endTime).getTime();
      const diff = target - now;

      if (diff <= 0) { setTimeLeft('Started'); return; }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) setTimeLeft(`${days}d ${hours}h left`);
      else setTimeLeft(`${hours}h ${minutes}m left`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
      <Clock size={12} />
      {timeLeft}
    </span>
  );
}

function PlatformFilter({ platforms, activePlatform, onFilterChange }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onFilterChange('all')}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
          activePlatform === 'all'
            ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-md'
            : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-orange-300 dark:hover:border-orange-700'
        }`}
      >
        <Zap size={16} />
        All Platforms
      </button>
      {Object.entries(platformConfig).map(([key, config]) => (
        <button
          key={key}
          onClick={() => onFilterChange(key)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
            activePlatform === key
              ? `${config.color} text-white shadow-md`
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-orange-300 dark:hover:border-orange-700'
          }`}
        >
          <span>{config.icon}</span>
          {config.name}
        </button>
      ))}
    </div>
  );
}

function ContestCard({ contest, onRegister }) {
  const config = platformConfig[contest.platformId] || platformConfig.leetcode;
  const statusStyle = statusConfig[contest.status] || statusConfig.upcoming;
  const isOngoing = contest.status === 'ongoing';
  const startDate = new Date(contest.startTime);
  const formattedDate = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formattedTime = startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`group relative overflow-hidden rounded-2xl border ${config.borderColor} ${config.bgColor} hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}>
      <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${config.color}`} />
      
      <div className="p-5 pl-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center text-white text-lg shadow-md`}>
              {config.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">{contest.title}</h3>
                {isOngoing && <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />}
              </div>
              <p className={`text-xs font-medium ${config.textColor}`}>{config.name}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusStyle.color}`}>
            {statusStyle.label}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-2.5 text-center">
            <Calendar size={16} className={`mx-auto mb-1 ${config.textColor}`} />
            <p className="text-[10px] text-gray-500 dark:text-gray-400">Date</p>
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{formattedDate}</p>
            <p className="text-[10px] text-gray-400">{formattedTime}</p>
          </div>
          <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-2.5 text-center">
            <Timer size={16} className={`mx-auto mb-1 ${config.textColor}`} />
            <p className="text-[10px] text-gray-500 dark:text-gray-400">Duration</p>
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              {contest.duration >= 1440 ? `${Math.round(contest.duration / 1440)}d` : `${contest.duration} min`}
            </p>
          </div>
          <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-2.5 text-center">
            <Users size={16} className={`mx-auto mb-1 ${config.textColor}`} />
            <p className="text-[10px] text-gray-500 dark:text-gray-400">Status</p>
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 capitalize">{contest.status}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          {contest.status === 'upcoming' && <CountdownTimer endTime={contest.startTime} />}
          {isOngoing && <CountdownTimer endTime={contest.endTime} />}
          {contest.status === 'past' && <span className="text-xs text-gray-400">Ended</span>}
        </div>

        <div className="flex gap-2">
          <a
            href={contest.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:scale-[1.02] transition-all shadow-md"
          >
            {isOngoing ? '▶ Participate' : 'View Details'}
            <ExternalLink size={14} />
          </a>
          <button
            onClick={() => onRegister(contest)}
            className="px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium hover:bg-orange-50 dark:hover:bg-orange-900/20 hover:border-orange-300 dark:hover:border-orange-700 transition-all flex items-center gap-2"
          >
            <Bell size={14} />
            Remind
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Contests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activePlatform, setActivePlatform] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [liveAlert, setLiveAlert] = useState(null);
  const [stats, setStats] = useState({ total: 0, upcoming: 0, ongoing: 0, past: 0 });
  const searchRef = useRef(null);
  const prevContestsRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => { fetchContests(); }, []);

  // Poll for new live contests every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      checkForNewLiveContests();
    }, 30000);
    return () => clearInterval(interval);
  }, [contests]);

  const checkForNewLiveContests = () => {
    const prevIds = new Set(prevContestsRef.current.map(c => `${c.platformId}-${c.slug}`));
    const currentOngoing = contests.filter(c => c.status === 'ongoing');
    
    // Find contests that just started (not in previous fetch)
    const newlyLive = currentOngoing.filter(c => {
      const id = `${c.platformId}-${c.slug}`;
      return !prevIds.has(id);
    });

    if (newlyLive.length > 0 && !liveAlert) {
      // Show alert for the first newly live contest
      setLiveAlert(newlyLive[0]);
      // Play notification sound
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.5);
      } catch (e) { /* Audio not supported */ }
    }
    
    prevContestsRef.current = contests;
  };

  const fetchContests = async () => {
    try {
      setLoading(true);
      const params = activePlatform !== 'all' ? `?platform=${activePlatform}` : '';
      const res = await api.get(`/contests${params}`);
      const data = res.data.contests || [];
      
      // Store previous state for comparison
      if (contests.length > 0) {
        prevContestsRef.current = contests;
      }
      
      setContests(data);
      setStats({
        total: data.length,
        upcoming: data.filter(c => c.status === 'upcoming').length,
        ongoing: data.filter(c => c.status === 'ongoing').length,
        past: data.filter(c => c.status === 'past').length,
      });
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch contests');
    } finally {
      setLoading(false);
    }
  };

  const refreshContests = async () => {
    try {
      setRefreshing(true);
      // Force a fresh fetch
      const res = await api.get('/contests/refresh');
      const data = res.data.contests || [];
      setContests(data);
      setStats({
        total: data.length,
        upcoming: data.filter(c => c.status === 'upcoming').length,
        ongoing: data.filter(c => c.status === 'ongoing').length,
        past: data.filter(c => c.status === 'past').length,
      });
      toast.success(`Found ${data.length} contests!`);
    } catch (error) {
      toast.error('Failed to refresh');
    } finally {
      setRefreshing(false);
    }
  };

  const handleParticipate = (contest) => {
    window.open(contest.url, '_blank', 'noopener,noreferrer');
    setLiveAlert(null);
    toast.success(`Opening ${platformConfig[contest.platformId]?.name || contest.platformId}...`);
  };

  const handleRegister = (contest) => {
    const url = contest.url;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    toast.success(`Opening ${platformConfig[contest.platformId]?.name || 'platform'}...`);
  };

  const handleFilterChange = (platform) => {
    setActivePlatform(platform);
  };

  // Filter contests
  let filteredContests = contests;
  if (activePlatform !== 'all') {
    filteredContests = filteredContests.filter(c => c.platformId === activePlatform);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredContests = filteredContests.filter(c => 
      c.title.toLowerCase().includes(q) || 
      (platformConfig[c.platformId]?.name || '').toLowerCase().includes(q)
    );
  }

  const ongoingContests = filteredContests.filter(c => c.status === 'ongoing');
  const upcomingContests = filteredContests.filter(c => c.status === 'upcoming');
  const pastContests = filteredContests.filter(c => c.status === 'past');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-yellow-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      {/* Live Contest Alert */}
      {liveAlert && (
        <LiveContestAlert
          contest={liveAlert}
          onDismiss={() => setLiveAlert(null)}
          onParticipate={handleParticipate}
        />
      )}

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-red-600 to-yellow-600">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-300/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Trophy size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                    Coding Contests
                    {stats.ongoing > 0 && (
                      <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-medium animate-pulse">
                        ● {stats.ongoing} LIVE
                      </span>
                    )}
                  </h1>
                  <p className="text-orange-100 text-sm">Live contests from 13+ coding platforms worldwide</p>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button
                onClick={refreshContests}
                disabled={refreshing}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white"
                title="Refresh contests"
              >
                <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
              </button>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
                <p className="text-white/60 text-xs">Total</p>
                <p className="text-white font-semibold text-lg">{stats.total}</p>
              </div>
              <div className="bg-green-500/20 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
                <p className="text-green-200 text-xs">Live</p>
                <p className="text-green-300 font-semibold text-lg">{stats.ongoing}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-xs">All Contests</p>
              <p className="text-white font-bold text-xl">{stats.total}</p>
            </div>
            <div className="bg-green-500/20 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-green-200 text-xs">Live Now</p>
              <p className="text-green-300 font-bold text-xl">{stats.ongoing}</p>
            </div>
            <div className="bg-blue-500/20 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-blue-200 text-xs">Upcoming</p>
              <p className="text-blue-300 font-bold text-xl">{stats.upcoming}</p>
            </div>
            <div className="bg-purple-500/20 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-purple-200 text-xs">Platforms</p>
              <p className="text-purple-300 font-bold text-xl">{Object.keys(platformConfig).length}</p>
            </div>
            <div className="bg-yellow-500/20 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-yellow-200 text-xs">Search</p>
              <p className="text-yellow-300 font-bold text-xl">🔍</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search contests by name or platform..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm shadow-sm"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-500 hover:text-orange-500 hover:border-orange-300 transition"
            >
              <Filter size={18} />
            </button>
          </div>

          <PlatformFilter
            platforms={Object.values(platformConfig)}
            activePlatform={activePlatform}
            onFilterChange={handleFilterChange}
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-600 rounded-2xl rotate-12 flex items-center justify-center shadow-lg">
                <Loader2 size={32} className="text-white animate-spin" />
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400">Fetching live contests from all platforms...</p>
          </div>
        ) : (
          <>
            {ongoingContests.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Live Now</h2>
                  <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">{ongoingContests.length}</span>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ongoingContests.map((contest, idx) => (
                    <ContestCard key={`${contest.platformId}-${contest.slug}-${idx}`} contest={contest} onRegister={handleRegister} />
                  ))}
                </div>
              </div>
            )}

            {upcomingContests.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Calendar size={18} className="text-blue-500" />
                  Upcoming Contests
                  <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">{upcomingContests.length}</span>
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingContests.map((contest, idx) => (
                    <ContestCard key={`${contest.platformId}-${contest.slug}-${idx}`} contest={contest} onRegister={handleRegister} />
                  ))}
                </div>
              </div>
            )}

            {pastContests.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Clock size={18} className="text-gray-400" />
                  Past Contests
                  <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full font-medium">{pastContests.length}</span>
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pastContests.map((contest, idx) => (
                    <ContestCard key={`${contest.platformId}-${contest.slug}-${idx}`} contest={contest} onRegister={handleRegister} />
                  ))}
                </div>
              </div>
            )}

            {filteredContests.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="relative mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-2xl rotate-12 flex items-center justify-center shadow-lg">
                    <Trophy size={32} className="text-white" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No contests found</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Try changing the platform filter or search query</p>
                <button onClick={refreshContests} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all">
                  <RefreshCw size={16} />
                  Refresh Contests
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Sparkles size={14} className="text-yellow-500" />
              Contests are fetched live from platform APIs. You'll be notified when a contest goes live!
              {stats.ongoing > 0 && (
                <span className="inline-flex items-center gap-1 text-red-500 font-medium animate-pulse">
                  ● {stats.ongoing} live now
                </span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Bell size={12} />
                Live alerts active
              </span>
              <button
                onClick={refreshContests}
                disabled={refreshing}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}