import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Send, Bot, User, Sparkles, Lightbulb, ArrowRight, Trash2, Code,
  GraduationCap, CheckCircle2, Circle, BookOpen, Target, TrendingUp,
  MessageSquare, Clock, Zap, Brain, Trophy, FileText, Monitor,
  ChevronRight, X, Loader2, Bookmark, Search, Download, ThumbsUp,
  ThumbsDown, Mic, MicOff, Calendar, ListChecks, Star, Volume2
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const quickQuestions = [
  'What features do you have?',
  'How should I prepare for DSA?',
  'Tips for system design interviews',
  'How to improve my resume?',
  'How to approach HR interviews?',
  'Tell me about coding contests',
  'How to track my progress?',
  'Company prep for Google/Amazon',
  'Take me to mock tests',
  'Interview preparation strategy',
];

const topicCategories = [
  { name: 'DSA', icon: Code, color: 'from-blue-500 to-cyan-500', desc: 'Data Structures & Algorithms' },
  { name: 'System Design', icon: Monitor, color: 'from-purple-500 to-pink-500', desc: 'Architecture & Scalability' },
  { name: 'Interview Prep', icon: Brain, color: 'from-green-500 to-teal-500', desc: 'HR & Technical Rounds' },
  { name: 'Mock Tests', icon: Target, color: 'from-orange-500 to-red-500', desc: 'Aptitude & Coding Tests' },
  { name: 'Resume', icon: FileText, color: 'from-pink-500 to-rose-500', desc: 'Build & Optimize' },
  { name: 'Companies', icon: Trophy, color: 'from-indigo-500 to-blue-500', desc: 'Google, Amazon & More' },
];

const roadmapSteps = [
  { step: 1, title: 'Master DSA', desc: 'Arrays, Trees, DP, Graphs', icon: Code },
  { step: 2, title: 'Company Prep', desc: 'Google, Amazon guides', icon: Trophy },
  { step: 3, title: 'Mock Tests', desc: 'Aptitude & HR Mocks', icon: Target },
  { step: 4, title: 'Resume Ready', desc: 'ATS-friendly format', icon: FileText },
  { step: 5, title: 'Ace Interviews', desc: 'Real interview prep', icon: Brain },
];

const categoryGradients = {
  dsa: 'from-blue-500 to-cyan-500',
  'system-design': 'from-purple-500 to-pink-500',
  'interview-prep': 'from-green-500 to-teal-500',
  'mock-tests': 'from-orange-500 to-red-500',
  resume: 'from-pink-500 to-rose-500',
  companies: 'from-indigo-500 to-blue-500',
  contests: 'from-yellow-500 to-orange-500',
  analytics: 'from-violet-500 to-purple-500',
  practice: 'from-cyan-500 to-blue-500',
  general: 'from-blue-600 to-purple-600',
};

// Helper to render Markdown-like content as JSX
function MarkdownRenderer({ content, onBookmark, onRate, messageId, rating }) {
  const lines = content.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeBlockContent = '';
  let codeBlockLang = '';
  let inTable = false;
  let tableContent = [];
  let listItems = [];
  let inList = false;

  const processInlineFormatting = (text) => {
    // Bold **text**
    let processed = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Inline code `code`
    processed = processed.replace(/`([^`]+)`/g, '<code class="bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600 dark:text-pink-300">$1</code>');
    return processed;
  };

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="space-y-1 my-2 ml-4">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
              <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(item) }} />
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Handle code blocks
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <div key={idx} className="relative group my-3">
            <div className="flex items-center justify-between bg-gray-800 dark:bg-gray-900 text-gray-300 px-4 py-2 rounded-t-lg text-xs font-mono">
              <span>{codeBlockLang || 'code'}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(codeBlockContent);
                    toast.success('Copied to clipboard!');
                  }}
                  className="hover:text-white transition opacity-0 group-hover:opacity-100"
                  title="Copy code"
                >
                  📋 Copy
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([codeBlockContent], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `code-snippet.${codeBlockLang || 'txt'}`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success('Code downloaded!');
                  }}
                  className="hover:text-white transition opacity-0 group-hover:opacity-100"
                  title="Download code"
                >
                  💾
                </button>
              </div>
            </div>
            <pre className="bg-gray-900 dark:bg-black text-gray-100 p-4 rounded-b-lg overflow-x-auto text-sm leading-relaxed">{codeBlockContent}</pre>
          </div>
        );
        inCodeBlock = false;
        codeBlockContent = '';
        codeBlockLang = '';
      } else {
        flushList();
        inCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim();
        codeBlockContent = '';
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockContent += (codeBlockContent ? '\n' : '') + line;
      return;
    }

    flushList();

    // Empty line
    if (trimmed === '') {
      elements.push(<div key={idx} className="h-2" />);
      return;
    }

    // Table rows
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const cells = trimmed.split('|').filter(c => c.trim());
      const isHeader = line.includes('---') || line.includes(':---');
      if (!inTable) {
        inTable = true;
        tableContent = [];
      }
      if (isHeader) {
        const aligns = cells.map(c => {
          if (c.includes(':---:')) return 'center';
          if (c.startsWith(':')) return 'left';
          if (c.endsWith(':')) return 'right';
          return 'left';
        });
        tableContent.headerAligns = aligns;
      } else {
        tableContent.push(cells.map(c => c.trim()));
      }
      return;
    } else if (inTable) {
      inTable = false;
      if (tableContent.length > 0) {
        elements.push(
          <div key={idx} className="overflow-x-auto my-3">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  {tableContent[0]?.map((cell, i) => (
                    <th key={i} className="px-3 py-2 text-left font-semibold border border-gray-200 dark:border-gray-600">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableContent.slice(1).map((row, ri) => (
                  <tr key={ri} className="even:bg-gray-50 dark:even:bg-gray-800/50">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 border border-gray-200 dark:border-gray-600">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableContent = [];
      }
    }

    // Heading (##)
    const headingMatch = trimmed.match(/^## (.+)/);
    if (headingMatch) {
      elements.push(
        <h2 key={idx} className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-2 flex items-center gap-2">
          {headingMatch[1].includes('🎯') || headingMatch[1].includes('🚀') || headingMatch[1].includes('📊') || headingMatch[1].includes('🏗️') || headingMatch[1].includes('🎤') || headingMatch[1].includes('📝') || headingMatch[1].includes('📄') || headingMatch[1].includes('🔍') || headingMatch[1].includes('🏆') || headingMatch[1].includes('💻') || headingMatch[1].includes('🏢') ? null : <Sparkles size={18} className="text-blue-500" />}
          <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(headingMatch[1]) }} />
        </h2>
      );
      return;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      elements.push(
        <blockquote key={idx} className="border-l-4 border-blue-400 pl-4 py-1 my-2 text-gray-700 dark:text-gray-300 italic bg-blue-50 dark:bg-blue-900/20 rounded-r-lg">
          <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmed.slice(2)) }} />
        </blockquote>
      );
      return;
    }

    // Numbered list
    const numMatch = trimmed.match(/^\d[.)]\s+(.+)/);
    if (numMatch) {
      elements.push(
        <div key={idx} className="flex items-start gap-2 my-1 ml-2">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-bold">
            {trimmed.match(/^(\d)/)?.[1]}
          </span>
          <span className="flex-1" dangerouslySetInnerHTML={{ __html: processInlineFormatting(numMatch[1]) }} />
        </div>
      );
      return;
    }

    // Bullet list (• or -)
    if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
      const content = trimmed.replace(/^[•\-]\s*/, '');
      listItems.push(content);
      inList = true;
      return;
    }

    // Regular paragraph
    elements.push(
      <p key={idx} className="text-gray-700 dark:text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmed) }} />
    );
  });

  // Flush remaining code block or list
  if (inCodeBlock) {
    elements.push(
      <div key="code-end" className="relative group my-3">
        <div className="flex items-center justify-between bg-gray-800 dark:bg-gray-900 text-gray-300 px-4 py-2 rounded-t-lg text-xs font-mono">
          <span>{codeBlockLang || 'code'}</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(codeBlockContent);
              toast.success('Copied to clipboard!');
            }}
            className="hover:text-white transition opacity-0 group-hover:opacity-100"
          >
            📋 Copy
          </button>
        </div>
        <pre className="bg-gray-900 dark:bg-black text-gray-100 p-4 rounded-b-lg overflow-x-auto text-sm leading-relaxed">{codeBlockContent}</pre>
      </div>
    );
  }
  flushList();
  if (inTable && tableContent.length > 0) {
    elements.push(
      <div key="table-end" className="overflow-x-auto my-3">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              {tableContent[0]?.map((cell, i) => (
                <th key={i} className="px-3 py-2 text-left font-semibold border border-gray-200 dark:border-gray-600">{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableContent.slice(1).map((row, ri) => (
              <tr key={ri} className="even:bg-gray-50 dark:even:bg-gray-800/50">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 border border-gray-200 dark:border-gray-600">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return <div className="space-y-0.5">{elements}</div>;
}

// Study Plan Modal Component
function StudyPlanModal({ isOpen, onClose, onGenerate }) {
  const [topic, setTopic] = useState('dsa');
  const [duration, setDuration] = useState(12);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await api.post('/ai-mentor/study-plan', { topic, duration });
      setPlan(res.data.plan);
    } catch (error) {
      toast.error('Failed to generate study plan');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" />
            Generate Study Plan
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {!plan ? (
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topic</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'dsa', label: '📚 DSA', desc: 'Data Structures & Algorithms' },
                  { value: 'interview-prep', label: '🎤 Interview', desc: 'Interview Preparation' },
                  { value: 'mock-tests', label: '📝 Mock Tests', desc: 'Aptitude & Coding' },
                ].map(t => (
                  <button
                    key={t.value}
                    onClick={() => setTopic(t.value)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      topic === t.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                    }`}
                  >
                    <p className="font-semibold text-gray-900 dark:text-white">{t.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Duration: <span className="font-bold text-blue-600">{duration} weeks</span>
              </label>
              <input
                type="range"
                min="4"
                max="24"
                step="2"
                value={duration}
                onChange={e => setDuration(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>4 weeks</span>
                <span>12 weeks</span>
                <span>24 weeks</span>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition shadow-lg flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {loading ? 'Generating...' : 'Generate Study Plan'}
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{plan.title}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1"><Target size={14} /> {plan.dailyGoal}</span>
              <span className="flex items-center gap-1"><ListChecks size={14} /> {plan.totalProblems}+ problems</span>
            </div>

            <div className="space-y-2 mt-4">
              {plan.weeks.map((week) => (
                <div key={week.week} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {week.week}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{week.topics}</p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">{week.problems} problems</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onClose();
                  onGenerate(`Generate a study plan for ${topic}`);
                }}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition"
              >
                Start Learning
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Bookmarks Panel Component
function BookmarksPanel({ isOpen, onClose, bookmarks, onDeleteBookmark, onJumpTo }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Bookmark size={20} className="text-yellow-500" />
            Bookmarks ({bookmarks.length})
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {bookmarks.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Bookmark size={40} className="mx-auto mb-3 opacity-30" />
              <p>No bookmarks yet</p>
              <p className="text-sm">Bookmark helpful responses for later!</p>
            </div>
          ) : (
            bookmarks.map((bm) => (
              <div key={bm._id} className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-100 dark:border-gray-600">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        bm.role === 'assistant' 
                          ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      }`}>
                        {bm.role === 'assistant' ? 'AI' : 'You'}
                      </span>
                      <span className="text-xs text-gray-400">{new Date(bm.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">{bm.content}</p>
                    {bm.note && (
                      <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 italic">📌 {bm.note}</p>
                    )}
                  </div>
                  <button
                    onClick={() => onDeleteBookmark(bm._id)}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-gray-400 hover:text-red-500 transition flex-shrink-0"
                    title="Remove bookmark"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Search Panel Component
function SearchPanel({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await api.get(`/ai-mentor/search?q=${encodeURIComponent(query)}`);
      setResults(res.data.results);
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query.length > 2) {
      const timer = setTimeout(handleSearch, 500);
      return () => clearTimeout(timer);
    }
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[70vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Search your chat history..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                autoFocus
              />
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 size={24} className="animate-spin text-blue-500" />
            </div>
          ) : results.length > 0 ? (
            results.map((r, i) => (
              <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 transition cursor-pointer">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.role === 'assistant'
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}>
                    {r.role === 'assistant' ? 'AI' : 'You'}
                  </span>
                  <span className="text-xs text-gray-400">{new Date(r.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">{r.snippet}...</p>
              </div>
            ))
          ) : query.length > 2 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No results found</p>
          ) : (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8">Type to search through your chat history</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AIMentor() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [actions, setActions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [sessionStats, setSessionStats] = useState({ questions: 0, topics: new Set() });
  const [bookmarks, setBookmarks] = useState([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showStudyPlan, setShowStudyPlan] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ratings, setRatings] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const recognitionRef = useRef(null);

  useEffect(() => {
    fetchHistory();
    fetchBookmarks();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        toast.success('Voice input captured!');
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        toast.error('Voice recognition failed');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast.success('Listening... Speak now!');
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/ai-mentor/history');
      const history = res.data.history || [];
      setMessages(history);
      if (history.length > 0) setShowSuggestions(false);
      // Calculate stats
      const topics = new Set();
      history.forEach(msg => {
        if (msg.role === 'user') {
          const msgLower = msg.content.toLowerCase();
          Object.keys(categoryGradients).forEach(cat => {
            if (msgLower.includes(cat)) topics.add(cat);
          });
        }
      });
      setSessionStats({
        questions: history.filter(m => m.role === 'user').length,
        topics
      });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const res = await api.get('/ai-mentor/bookmarks');
      setBookmarks(res.data.bookmarks || []);
    } catch (error) {
      console.error(error);
    }
  };

  const sendMessage = async (text) => {
    const message = text || input;
    if (!message.trim()) return;

    const userMsg = { role: 'user', content: message, timestamp: new Date(), _id: Date.now().toString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setActions([]);
    setShowSuggestions(false);
    setLoading(true);
    setSessionStats(prev => ({
      ...prev,
      questions: prev.questions + 1,
      topics: new Set([...prev.topics])
    }));

    try {
      const res = await api.post('/ai-mentor/chat', { message });
      const reply = res.data.reply;
      const assistantMsg = { role: 'assistant', content: reply, timestamp: new Date(), _id: (Date.now() + 1).toString() };
      setMessages(prev => [...prev, assistantMsg]);
      if (res.data.actions && res.data.actions.length > 0) {
        setActions(res.data.actions);
      }
    } catch (error) {
      toast.error('Failed to get response');
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await api.delete('/ai-mentor/clear');
      setMessages([]);
      setActions([]);
      setShowSuggestions(true);
      setSessionStats({ questions: 0, topics: new Set() });
      toast.success('Chat cleared!');
    } catch (error) {
      toast.error('Failed to clear chat');
    }
  };

  const handleBookmark = async (messageId, role, content) => {
    try {
      const res = await api.post('/ai-mentor/bookmark', { messageId, note: '' });
      setBookmarks(res.data.bookmarks);
      toast.success('Bookmarked! 📌');
    } catch (error) {
      toast.error('Failed to bookmark');
    }
  };

  const handleDeleteBookmark = async (id) => {
    try {
      const res = await api.delete(`/ai-mentor/bookmark/${id}`);
      setBookmarks(res.data.bookmarks);
      toast.success('Bookmark removed');
    } catch (error) {
      toast.error('Failed to remove bookmark');
    }
  };

  const handleRate = async (messageId, rating) => {
    try {
      await api.post('/ai-mentor/rate', { messageId, rating });
      setRatings(prev => ({ ...prev, [messageId]: rating }));
      toast.success(rating >= 4 ? 'Thanks for the positive feedback! 👍' : 'Thanks for the feedback!');
    } catch (error) {
      toast.error('Failed to save rating');
    }
  };

  const handleDownloadChat = () => {
    if (messages.length === 0) {
      toast.error('No messages to download');
      return;
    }

    let text = '=== Codex Mentor AI Chat Export ===\n';
    text += `Exported on: ${new Date().toLocaleString()}\n`;
    text += `Total messages: ${messages.length}\n\n`;
    text += '='.repeat(50) + '\n\n';

    messages.forEach((msg, i) => {
      const role = msg.role === 'user' ? 'YOU' : 'AI MENTOR';
      const time = new Date(msg.timestamp || Date.now()).toLocaleString();
      text += `[${role}] - ${time}\n`;
      text += '-' .repeat(40) + '\n';
      text += msg.content + '\n\n';
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-mentor-chat-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Chat downloaded!');
  };

  const navigateTo = (path) => {
    navigate(path);
  };

  const quickSend = (q) => {
    sendMessage(q);
  };

  // Calculate total assistant messages and average response length
  const assistantMessages = messages.filter(m => m.role === 'assistant');
  const avgResponseLength = assistantMessages.length > 0
    ? Math.round(assistantMessages.reduce((sum, m) => sum + m.content.length, 0) / assistantMessages.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-300/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Bot size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                    AI Mentor
                    <span className="text-xs bg-green-400 text-green-900 px-2 py-0.5 rounded-full font-medium animate-pulse">● Online</span>
                  </h1>
                  <p className="text-blue-100 text-sm">Your 24/7 placement & career guide</p>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => setShowSearch(true)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white"
                title="Search history"
              >
                <Search size={18} />
              </button>
              <button
                onClick={() => setShowBookmarks(true)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white relative"
                title="Bookmarks"
              >
                <Bookmark size={18} />
                {bookmarks.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[10px] font-bold text-yellow-900">
                    {bookmarks.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setShowStudyPlan(true)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white"
                title="Study Plan"
              >
                <Calendar size={18} />
              </button>
              <button
                onClick={handleDownloadChat}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white"
                title="Download chat"
              >
                <Download size={18} />
              </button>
              <div className="w-px h-6 bg-white/20 mx-1" />
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
                <p className="text-white/60 text-xs">Session</p>
                <p className="text-white font-semibold text-lg">{sessionStats.questions}</p>
              </div>
              <button
                onClick={handleClearChat}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition text-white/80 hover:text-white"
                title="Clear chat"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Main Chat Area */}
          <div className={`flex-1 ${sidebarOpen ? 'lg:w-3/4' : 'w-full'}`}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 flex flex-col h-[calc(100vh-240px)]">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin">
                {messages.length === 0 && !loading ? (
                  <div className="flex flex-col items-center justify-center h-full py-8">
                    <div className="relative mb-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl rotate-12 flex items-center justify-center shadow-lg">
                        <Bot size={40} className="text-white" />
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-400 rounded-full flex items-center justify-center text-white text-xs font-bold shadow">
                        AI
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      Welcome to AI Mentor! 🎉
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-8">
                      Your personal placement assistant. Ask me anything about DSA, interviews, resume, or navigate to any feature!
                    </p>
                    
                    {/* Quick Topics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 max-w-2xl w-full">
                      {topicCategories.map((topic) => (
                        <button
                          key={topic.name}
                          onClick={() => sendMessage(`Tell me about ${topic.name} preparation`)}
                          className="group relative overflow-hidden rounded-xl p-4 text-left transition-all duration-200 hover:scale-105 hover:shadow-lg"
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${topic.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                          <div className="relative">
                            <topic.icon size={20} className="text-blue-600 dark:text-blue-400 mb-2" />
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{topic.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{topic.desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Quick Questions */}
                    <div className="w-full max-w-2xl">
                      <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 text-center">
                        Quick Questions
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {quickQuestions.slice(0, 6).map((q, i) => (
                          <button
                            key={i}
                            onClick={() => sendMessage(q)}
                            className="px-4 py-2 bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-all border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Tools Section */}
                    <div className="w-full max-w-2xl mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 text-center">
                        Tools & Features
                      </p>
                      <div className="flex flex-wrap justify-center gap-3">
                        <button
                          onClick={() => setShowStudyPlan(true)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all shadow-md"
                        >
                          <Calendar size={16} />
                          Generate Study Plan
                        </button>
                        <button
                          onClick={() => setShowBookmarks(true)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all shadow-md"
                        >
                          <Bookmark size={16} />
                          Bookmarks ({bookmarks.length})
                        </button>
                        <button
                          onClick={() => setShowSearch(true)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all shadow-md"
                        >
                          <Search size={16} />
                          Search History
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Message History */}
                    {messages.map((msg, idx) => (
                      <div key={msg._id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                        <div className={`flex gap-3 max-w-[90%] sm:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-br from-blue-500 to-blue-600'
                              : 'bg-gradient-to-br from-purple-500 to-indigo-600'
                          }`}>
                            {msg.role === 'user'
                              ? <User size={16} className="text-white" />
                              : <Bot size={16} className="text-white" />
                            }
                          </div>
                          <div className={`rounded-2xl p-4 relative group ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md'
                              : 'bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white border border-gray-100 dark:border-gray-600 shadow-sm'
                          }`}>
                            {msg.role === 'assistant' ? (
                              <MarkdownRenderer content={msg.content} />
                            ) : (
                              <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                            )}
                            
                            {/* Message Actions */}
                            <div className={`flex items-center gap-2 mt-3 pt-2 border-t ${
                              msg.role === 'user'
                                ? 'border-blue-500/30 justify-start'
                                : 'border-gray-200 dark:border-gray-600 justify-between'
                            }`}>
                              <p className={`text-xs ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'}`}>
                                {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              
                              {msg.role === 'assistant' && (
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {/* Bookmark */}
                                  <button
                                    onClick={() => handleBookmark(msg._id, msg.role, msg.content)}
                                    className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 hover:text-yellow-500 transition"
                                    title="Bookmark"
                                  >
                                    <Bookmark size={12} />
                                  </button>
                                  
                                  {/* Thumbs Up */}
                                  <button
                                    onClick={() => handleRate(msg._id, 5)}
                                    className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition ${
                                      ratings[msg._id] === 5 ? 'text-green-500' : 'text-gray-400 hover:text-green-500'
                                    }`}
                                    title="Helpful"
                                  >
                                    <ThumbsUp size={12} />
                                  </button>
                                  
                                  {/* Thumbs Down */}
                                  <button
                                    onClick={() => handleRate(msg._id, 1)}
                                    className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition ${
                                      ratings[msg._id] === 1 ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                                    }`}
                                    title="Not helpful"
                                  >
                                    <ThumbsDown size={12} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Action Buttons */}
                    {actions.length > 0 && (
                      <div className="flex flex-wrap gap-2 justify-center mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100 dark:border-blue-800/30">
                        <p className="w-full text-xs font-medium text-gray-500 dark:text-gray-400 text-center mb-2">
                          🚀 Quick Actions
                        </p>
                        {actions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={() => navigateTo(action.path)}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-sm font-medium hover:shadow-lg hover:scale-105 transition-all duration-200 shadow-md"
                          >
                            {action.label} <ArrowRight size={14} />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* Typing Indicator */}
                {loading && (
                  <div className="flex justify-start animate-fadeIn">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-sm">
                        <Bot size={16} className="text-white" />
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-600 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Smart Suggestions */}
              {showSuggestions && messages.length > 0 && (
                <div className="px-4 sm:px-6 py-2 border-t dark:border-gray-700">
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                    <Sparkles size={14} className="text-yellow-500 flex-shrink-0" />
                    {['DSA tips', 'Resume review', 'Mock test', 'Company prep', 'Study plan'].map((s, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(s)}
                        className="flex-shrink-0 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition whitespace-nowrap"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="border-t dark:border-gray-700 p-3 sm:p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-b-2xl">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder="Ask me anything about placements, coding, or features..."
                      className="w-full px-4 py-3 pr-10 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500 text-sm shadow-sm"
                    />
                  </div>
                  <button
                    onClick={toggleListening}
                    className={`px-3 py-3 rounded-xl transition-all shadow-sm flex items-center ${
                      isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                    title={isListening ? 'Stop listening' : 'Voice input'}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                  <button
                    onClick={() => sendMessage()}
                    disabled={loading || !input.trim()}
                    className="px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                  >
                    <Send size={16} />
                    <span className="hidden sm:inline text-sm font-medium">Send</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          {sidebarOpen && (
            <div className="hidden lg:block w-80 flex-shrink-0 space-y-4">
              {/* Stats Card */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Sparkles size={16} className="text-yellow-500" />
                  Session Stats
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
                    <MessageSquare size={18} className="text-blue-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{sessionStats.questions}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Questions</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 text-center">
                    <Brain size={18} className="text-purple-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{sessionStats.topics.size}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Topics</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-center">
                    <MessageSquare size={18} className="text-green-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{assistantMessages.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Responses</p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 text-center">
                    <Bookmark size={18} className="text-orange-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{bookmarks.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Bookmarks</p>
                  </div>
                </div>
              </div>

              {/* Placement Roadmap */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Target size={16} className="text-green-500" />
                  Placement Roadmap
                </h3>
                <div className="space-y-0">
                  {roadmapSteps.map((step, i) => (
                    <div key={i} className="relative flex items-start gap-3 pb-4 last:pb-0">
                      {i < roadmapSteps.length - 1 && (
                        <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-600" />
                      )}
                      <div className="relative flex-shrink-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          i === 0
                            ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                        }`}>
                          <step.icon size={14} />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${i === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{step.desc}</p>
                      </div>
                      {i === 0 && (
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
                          Active
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                  <Zap size={16} className="text-yellow-500" />
                  Quick Links
                </h3>
                <div className="space-y-1.5">
                  {[
                    { label: '▶ Practice Problems', path: '/practice', color: 'text-blue-600' },
                    { label: '📝 Mock Tests', path: '/mock-tests', color: 'text-green-600' },
                    { label: '🎤 Interview Prep', path: '/interview', color: 'text-purple-600' },
                    { label: '📊 Analytics', path: '/analytics', color: 'text-orange-600' },
                    { label: '🏆 Contests', path: '/contests', color: 'text-yellow-600' },
                    { label: '📝 Resume Builder', path: '/resume', color: 'text-pink-600' },
                    { label: '🏢 Companies', path: '/companies', color: 'text-indigo-600' },
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={() => navigateTo(item.path)}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700/50 transition flex items-center justify-between group"
                    >
                      <span className={item.color}>{item.label}</span>
                      <ChevronRight size={14} className="text-gray-300 dark:text-gray-600 group-hover:text-gray-500 transition" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Tips Card */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                  <Lightbulb size={16} className="text-yellow-500" />
                  Quick Tips
                </h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    💡 Try saying <span className="font-medium text-blue-600 dark:text-blue-400">"Take me to practice"</span> to navigate instantly
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    🎤 Use the <span className="font-medium text-blue-600 dark:text-blue-400">mic button</span> for voice input
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    📌 Bookmark helpful responses with the bookmark icon
                  </p>
                  {messages.length > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      📊 Generate a <button onClick={() => setShowStudyPlan(true)} className="font-medium text-blue-600 dark:text-blue-400 hover:underline">study plan</button> to stay on track
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-24 right-4 lg:hidden z-40 p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all"
      >
        {sidebarOpen ? <X size={20} /> : <Sparkles size={20} />}
      </button>

      {/* Study Plan Modal */}
      <StudyPlanModal
        isOpen={showStudyPlan}
        onClose={() => setShowStudyPlan(false)}
        onGenerate={(text) => {
          setShowStudyPlan(false);
          sendMessage(text);
        }}
      />

      {/* Bookmarks Panel */}
      <BookmarksPanel
        isOpen={showBookmarks}
        onClose={() => setShowBookmarks(false)}
        bookmarks={bookmarks}
        onDeleteBookmark={handleDeleteBookmark}
      />

      {/* Search Panel */}
      <SearchPanel
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
      />
    </div>
  );
}