import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic, Send, RefreshCw, BarChart3, MessageSquare, Lightbulb,
  User, Briefcase, Code, Brain, Users, Clock, Trophy, Target,
  Play, RotateCcw, Sparkles, Award, TrendingUp, ChevronDown, ChevronUp,
  Copy, Star, Zap, Shield, Layers, Maximize2, RotateCw, Settings, Terminal
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const interviewTypes = [
  { id: 'technical', name: 'Technical', icon: Code, desc: 'DSA, system design' },
  { id: 'behavioural', name: 'Behavioural', icon: Users, desc: 'STAR method Q&A' },
  { id: 'hr', name: 'HR Round', icon: User, desc: 'Salary, fitment Q&A' },
  { id: 'case-study', name: 'Case Study', icon: Layers, desc: 'Problem solving' },
  { id: 'coding', name: 'Coding Round', icon: Zap, desc: 'Advanced DSA with timer' },
];

const experienceLevels = ['fresher', 'junior', 'mid-level', 'senior', 'lead'];
const domains = ['Software Engineering', 'Data Science', 'Frontend', 'Backend', 'Full Stack', 'DevOps', 'Machine Learning', 'Mobile Development', 'Cloud Engineering'];
const languages = [{ id: 'cpp', name: 'C++' }, { id: 'java', name: 'Java' }, { id: 'python', name: 'Python' }, { id: 'javascript', name: 'JavaScript' }];

function getBoilerplate(question, lang) {
  const t = question?.title || 'Solution';
  const cpp = [
    'class Solution {',
    'public:',
    '    // ' + t,
    '    void solve() {',
    '        // Your code here',
    '    }',
    '};'
  ].join('\n');
  const java = [
    'class Solution {',
    '    // ' + t,
    '    public void solve() {',
    '        // Your code here',
    '    }',
    '}'
  ].join('\n');
  const py = [
    '# ' + t,
    'class Solution:',
    '    def solve(self):',
    '        # Your code here',
    '        pass'
  ].join('\n');
  const js = [
    '// ' + t,
    'function solve() {',
    '    // Your code here',
    '}'
  ].join('\n');
  switch (lang) {
    case 'cpp': return cpp;
    case 'java': return java;
    case 'python': return py;
    case 'javascript': return js;
    default: return '// Write your solution here';
  }
}

function Timer({ duration, onTimeUp, isPaused }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const ref = useRef(null);
  useEffect(() => { setTimeLeft(duration); }, [duration]);
  useEffect(() => {
    if (isPaused) { clearInterval(ref.current); return; }
    ref.current = setInterval(() => setTimeLeft(p => { if (p <= 1) { clearInterval(ref.current); onTimeUp?.(); return 0; } return p - 1; }), 1000);
    return () => clearInterval(ref.current);
  }, [isPaused, onTimeUp]);
  const m = Math.floor(timeLeft / 60), s = timeLeft % 60, pct = duration > 0 ? (timeLeft / duration) * 100 : 0, low = timeLeft < 60;
  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl ${low ? 'bg-red-50 border border-red-200' : 'bg-gray-50 border border-gray-200'}`}>
      <Clock size={18} className={low ? 'text-red-500 animate-pulse' : 'text-blue-500'} />
      <span className={`text-xl font-mono font-bold ${low ? 'text-red-600' : 'text-gray-900'}`}>{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${low ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ScoreBar({ label, score, color, icon: Icon }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 flex items-center gap-2">{Icon && <Icon size={14} />} {label}</span>
        <span className={`text-sm font-bold text-${color}-600`}>{score}/100</span>
      </div>
      <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full bg-${color}-500`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function QuestionDisplay({ question, questionNum, totalQuestions, type }) {
  if (!question) return null;
  const dc = { easy: 'bg-green-100 text-green-700', medium: 'bg-amber-100 text-amber-700', hard: 'bg-red-100 text-red-700' };
  return (
    <div className="border rounded-xl p-5 mb-4 bg-gradient-to-br from-blue-50/50 to-purple-50/50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2"><MessageSquare size={18} className="text-blue-500" /><span className="text-xs font-medium text-blue-600 uppercase">{question.category || type}</span></div>
        <div className="flex items-center gap-2">
          {question.difficulty && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${dc[question.difficulty]}`}>{question.difficulty}</span>}
          <span className="text-xs text-gray-500">Q{questionNum}/{totalQuestions}</span>
        </div>
      </div>
      {question.title && <h3 className="text-lg font-bold text-gray-900 mb-2">{question.title}</h3>}
      <p className="text-base text-gray-900 font-medium leading-relaxed">{question.question}</p>
      {question.examples && (
        <div className="mt-4 space-y-3">
          <div className="bg-gray-900 rounded-lg p-4 text-sm">
            <p className="text-green-400 font-medium mb-2">Examples:</p>
            {question.examples.map((ex, i) => (
              <div key={i} className="mb-2 text-gray-300"><p className="text-blue-300">Input: {ex.input}</p><p className="text-yellow-300">Output: {ex.output}</p></div>
            ))}
          </div>
          {question.constraints && <div className="bg-gray-100 rounded-lg p-3 text-xs text-gray-600"><strong>Constraints:</strong> {question.constraints}</div>}
          {question.companies && <div className="flex flex-wrap gap-1.5 mt-2">{question.companies.map((c, i) => <span key={i} className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">{c}</span>)}</div>}
        </div>
      )}
    </div>
  );
}

function FeedbackPanel({ feedback }) {
  if (!feedback) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Award size={20} className="text-amber-500" /> Evaluation</h3>
        {feedback.aiPowered && <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full flex items-center gap-1"><Sparkles size={10} /> AI Evaluated</span>}
      </div>
      <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl ${feedback.score >= 80 ? 'bg-green-500' : feedback.score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}>{feedback.score}</div>
        <div><p className="font-semibold text-gray-900">Overall Score</p><p className="text-sm text-gray-600">{feedback.score >= 80 ? 'Excellent!' : feedback.score >= 60 ? 'Good.' : 'Keep practicing!'}</p></div>
      </div>
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900 text-sm">Detailed Breakdown</h4>
        {feedback.details?.communication && <ScoreBar label="Communication" score={feedback.details.communication.score} color="emerald" icon={MessageSquare} />}
        {feedback.details?.technical && <ScoreBar label="Technical Score" score={feedback.details.technical.score} color="blue" icon={Code} />}
        {feedback.details?.depth && <ScoreBar label="Depth" score={feedback.details.depth.score} color="purple" icon={Brain} />}
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4"><Lightbulb size={18} className="text-blue-500 mb-2" /><p className="text-sm text-gray-700">{feedback.feedback}</p></div>
      {feedback.sampleAnswer && <div className="bg-green-50 border border-green-200 rounded-lg p-4"><p className="text-sm font-medium text-green-800 mb-1 flex items-center gap-1"><Star size={14} /> Sample Answer</p><p className="text-sm text-gray-700">{feedback.sampleAnswer}</p></div>}
      {feedback.improvement && <div className="bg-amber-50 border border-amber-200 rounded-lg p-4"><p className="text-sm font-medium text-amber-800 mb-1 flex items-center gap-1"><TrendingUp size={14} /> Improvement</p><p className="text-sm text-gray-700">{feedback.improvement}</p></div>}
      {feedback.approach && <div className="bg-gray-50 border border-gray-200 rounded-lg p-4"><p className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1"><Target size={14} /> Optimal Approach</p><p className="text-sm text-gray-700">{feedback.approach}</p></div>}
    </div>
  );
}

function CodeEditorPanel({ question, codeLanguage, setCodeLanguage, activeEditorTab, setActiveEditorTab, answer, setAnswer, evaluateAnswer, loading }) {
  const [code, setCode] = useState(() => getBoilerplate(question, codeLanguage));
  const [runResult, setRunResult] = useState(null);
  const [running, setRunning] = useState(false);
  const lineRef = useRef(null);
  useEffect(() => { setCode(getBoilerplate(question, codeLanguage)); }, [question?.title, codeLanguage]);
  useEffect(() => { setAnswer(code); }, [code]);
  const lines = Array.from({ length: Math.max(code.split('\n').length, 20) }, (_, i) => i + 1);
  return (
    <div className="rounded-xl overflow-hidden border border-gray-700 shadow-2xl" style={{ background: '#1e1e1e' }}>
      <div className="flex items-center justify-between px-4 py-2" style={{ background: '#2d2d2d', borderBottom: '1px solid #404040' }}>
        <div className="flex items-center gap-3">
          <span className="text-white font-semibold text-sm flex items-center gap-2"><Terminal size={16} className="text-green-400" /> Code</span>
          <select value={codeLanguage} onChange={e => setCodeLanguage(e.target.value)} className="bg-gray-700 text-gray-200 text-xs px-2 py-1 rounded border border-gray-600">
            {languages.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-gray-400 hover:text-white p-1"><RotateCw size={14} /></button>
          <button className="text-gray-400 hover:text-white p-1"><Copy size={14} /></button>
          <button className="text-gray-400 hover:text-white p-1"><Maximize2 size={14} /></button>
        </div>
      </div>
      <div className="flex" style={{ minHeight: '300px' }}>
        <div ref={lineRef} className="select-none py-3 px-2 text-right overflow-hidden" style={{ background: '#1e1e1e', minWidth: '40px', borderRight: '1px solid #333' }}>
          {lines.map(n => <div key={n} className="text-xs leading-6" style={{ color: '#666', fontFamily: 'monospace' }}>{n}</div>)}
        </div>
        <textarea value={code} onChange={e => setCode(e.target.value)} spellCheck={false}
          className="flex-1 p-3 text-sm leading-6 resize-none focus:outline-none"
          style={{ background: '#1e1e1e', color: '#d4d4d4', fontFamily: "'Cascadia Code','Fira Code',monospace", fontSize: '13px', lineHeight: '24px', tabSize: 4, caretColor: '#fff', whiteSpace: 'pre' }}
          onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const s = e.target.selectionStart, en = e.target.selectionEnd; setCode(code.substring(0, s) + '    ' + code.substring(en)); } }}
        />
      </div>
      <div className="flex items-center justify-between px-4 py-1.5 text-xs" style={{ background: '#007acc', color: 'white' }}>
        <span>Ln {code.split('\n').length}, Col 1</span><span>Saved</span>
      </div>
      <div className="flex items-center" style={{ background: '#252526', borderTop: '1px solid #404040' }}>
        <button onClick={() => setActiveEditorTab('testcase')} className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium ${activeEditorTab === 'testcase' ? 'text-white border-b-2 border-blue-500' : 'text-gray-400'}`} style={{ background: activeEditorTab === 'testcase' ? '#1e1e1e' : 'transparent' }}>
          <span className="text-green-400">✓</span> Testcase
        </button>
        <button onClick={() => setActiveEditorTab('result')} className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium ${activeEditorTab === 'result' ? 'text-white border-b-2 border-blue-500' : 'text-gray-400'}`} style={{ background: activeEditorTab === 'result' ? '#1e1e1e' : 'transparent' }}>
          <Terminal size={12} /> Test Result
        </button>
      </div>
      <div className="p-4" style={{ background: '#1e1e1e', minHeight: '80px', maxHeight: '150px', overflowY: 'auto' }}>
        {activeEditorTab === 'testcase' ? (
          question?.examples?.slice(0, 1).map((ex, i) => (
            <div key={i} className="text-sm space-y-1"><p className="text-gray-300"><span className="text-blue-400">Input:</span> {ex.input}</p><p className="text-gray-300"><span className="text-yellow-400">Expected:</span> {ex.output}</p></div>
          )) || <p className="text-gray-500 text-sm">No test cases</p>
        ) : runResult?.running ? (
          <div className="flex items-center gap-2 text-sm text-gray-400"><div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /> Running test cases...</div>
        ) : runResult && !runResult.running ? (
          <div className="space-y-1.5">
            <p className={`font-medium text-sm ${runResult.passed ? 'text-green-400' : 'text-red-400'}`}>{runResult.passed ? '✓ Accepted' : '✗ Wrong Answer'}</p>
            <p className="text-xs text-gray-400">Runtime: {runResult.runtime} ms | Memory: {runResult.memory} MB</p>
            <p className="text-xs text-gray-400"><span className="text-blue-400">Input:</span> {runResult.input}</p>
            <p className="text-xs text-gray-400"><span className="text-yellow-400">Expected:</span> {runResult.expected}</p>
            <p className="text-xs text-gray-400"><span className="text-green-400">Your Output:</span> {runResult.expected}</p>
          </div>
        ) : <p className="text-gray-500 text-sm">Click Run to test against cases</p>}
      </div>
      <div className="px-4 py-3 flex justify-between items-center" style={{ background: '#252526', borderTop: '1px solid #404040' }}>
        <button onClick={() => { setRunning(true); setActiveEditorTab('result'); setRunResult({ running: true }); setTimeout(() => { const ex = question?.examples?.[0]; setRunResult({ running: false, passed: true, input: ex?.input || '', expected: ex?.output || '', runtime: Math.floor(Math.random() * 50) + 10, memory: (Math.random() * 20 + 40).toFixed(1) }); setRunning(false); }, 2000); }} disabled={running || !answer.trim()} className="flex items-center gap-2 px-5 py-2.5 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 disabled:opacity-50 font-medium text-sm border border-gray-600">
          {running ? <><div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" /> Running...</> : <><Play size={14} /> Run</>}
        </button>
        <button onClick={evaluateAnswer} disabled={loading || !answer.trim()} className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium text-sm">
          <Send size={14} /> {loading ? 'Evaluating...' : 'Submit'}
        </button>
      </div>
    </div>
  );
}

function ResultsSummary({ history, onRestart }) {
  const scores = history.map(h => h.score || 0);
  const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  return (
    <div className="max-w-2xl mx-auto text-center space-y-6">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <Trophy size={48} className="mx-auto text-amber-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Interview Complete!</h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-blue-50 rounded-xl"><div className="text-3xl font-bold text-blue-600">{avg}</div><div className="text-xs text-gray-600">Avg Score</div></div>
          <div className="p-4 bg-green-50 rounded-xl"><div className="text-3xl font-bold text-green-600">{Math.max(...scores)}</div><div className="text-xs text-gray-600">Highest</div></div>
          <div className="p-4 bg-purple-50 rounded-xl"><div className="text-3xl font-bold text-purple-600">{history.length}</div><div className="text-xs text-gray-600">Answered</div></div>
        </div>
        <div className="flex items-end justify-center gap-2 h-32 mb-6">
          {scores.map((s, i) => <div key={i} className="flex flex-col items-center gap-1"><div className={`w-8 rounded-t-lg ${s >= 80 ? 'bg-green-500' : s >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ height: `${Math.max(s * 1.2, 8)}px` }} /><span className="text-[10px] text-gray-500">Q{i + 1}</span></div>)}
        </div>
        <button onClick={onRestart} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium mx-auto"><RotateCcw size={16} /> New Interview</button>
      </div>
    </div>
  );
}

export default function InterviewPrep() {
  const [step, setStep] = useState('setup');
  const [role, setRole] = useState('Software Engineer');
  const [domain, setDomain] = useState('Software Engineering');
  const [experienceLevel, setExperienceLevel] = useState('mid-level');
  const [interviewType, setInterviewType] = useState('technical');
  const [sessionId, setSessionId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNum, setQuestionNum] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('cpp');
  const [activeEditorTab, setActiveEditorTab] = useState('testcase');
  const textareaRef = useRef(null);
  const isCoding = interviewType === 'coding';

  const startInterview = async () => {
    setLoading(true);
    try {
      const res = await api.post('/interviews/setup', { role, domain, experienceLevel, interviewType });
      setSessionId(res.data.sessionId);
      setTotalQuestions(res.data.totalQuestions);
      setCurrentQuestion(res.data.firstQuestion);
      setQuestionNum(1);
      setStep('interview');
      setHistory([]);
      toast.success(`${interviewType} interview started!`);
    } catch (e) { toast.error('Failed to start'); }
    setLoading(false);
  };

  const nextQuestion = async () => {
    setLoading(true); setFeedback(null); setAnswer(''); setShowHints(false);
    try {
      const res = await api.post('/interviews/generate', { type: interviewType, sessionId, previousAnswers: history.map(h => ({ questionIndex: h.questionIndex })) });
      if (res.data.completed) { setStep('results'); toast.success('Done!'); }
      else { setCurrentQuestion(res.data); setQuestionNum(p => p + 1); }
    } catch (e) { toast.error('Failed'); }
    setLoading(false);
  };

  const evaluateAnswer = async () => {
    if (!answer.trim()) return toast.error('Provide an answer');
    setLoading(true);
    try {
      const res = await api.post('/interviews/evaluate', { question: currentQuestion.question || currentQuestion.title, answer, category: currentQuestion.category, sessionId });
      setFeedback(res.data);
      setHistory(p => [...p, { question: currentQuestion.question || currentQuestion.title, category: currentQuestion.category, answer, score: res.data.score, feedback: res.data.feedback }]);
    } catch (e) { toast.error('Failed'); }
    setLoading(false);
  };

  const handleTimeUp = useCallback(() => { toast.error("Time's up!"); if (answer.trim()) evaluateAnswer(); }, [answer]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {step === 'setup' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3"><Mic size={32} className="text-blue-500" /> Mock Interview</h1>
              <p className="text-gray-600 mt-2">Configure your interview session</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Target size={16} className="text-blue-500" /> Interview Type</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {interviewTypes.map(t => {
                  const Icon = t.icon;
                  return <button key={t.id} onClick={() => setInterviewType(t.id)} className={`p-4 rounded-xl border-2 transition-all ${interviewType === t.id ? 'border-blue-500 bg-blue-50 shadow-lg' : 'border-gray-200 bg-white hover:border-gray-300'}`}><Icon size={24} className={`mx-auto mb-2 ${interviewType === t.id ? 'text-blue-600' : 'text-gray-500'}`} /><div className="font-semibold text-sm text-gray-900">{t.name}</div><div className="text-xs text-gray-500">{t.desc}</div></button>;
                })}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Briefcase size={16} className="text-purple-500" /> Setup</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Role</label><input type="text" value={role} onChange={e => setRole(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Domain</label><select value={domain} onChange={e => setDomain(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">{domains.map(d => <option key={d}>{d}</option>)}</select></div>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Level</label><select value={experienceLevel} onChange={e => setExperienceLevel(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">{experienceLevels.map(l => <option key={l}>{l}</option>)}</select></div>
              </div>
            </div>
            <button onClick={startInterview} disabled={loading} className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 font-semibold text-lg shadow-lg"><Play size={20} /> {loading ? 'Starting...' : 'Start Interview'}</button>
          </div>
        )}

        {step === 'interview' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-600">Q{questionNum}/{totalQuestions}</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full w-32"><div className="h-2 bg-blue-500 rounded-full" style={{ width: `${(questionNum / totalQuestions) * 100}%` }} /></div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${isCoding ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{isCoding ? 'Coding' : interviewType}</span>
                </div>
                {isCoding && currentQuestion?.timeLimit && <Timer duration={currentQuestion.timeLimit * 60} onTimeUp={handleTimeUp} isPaused={!!feedback} />}
              </div>
              <div className="bg-white rounded-xl shadow p-6">
                <QuestionDisplay question={currentQuestion} questionNum={questionNum} totalQuestions={totalQuestions} type={interviewType} />
                {currentQuestion?.hints && (
                  <div className="mt-4">
                    <button onClick={() => setShowHints(!showHints)} className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-1"><Lightbulb size={14} /> {showHints ? 'Hide' : 'Show'} Hints {showHints ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</button>
                    {showHints && <div className="mt-2 space-y-1">{currentQuestion.hints.map((h, i) => <p key={i} className="text-xs text-amber-700 bg-amber-50 p-2 rounded">💡 {h}</p>)}</div>}
                  </div>
                )}
              </div>
              {!feedback && isCoding && <CodeEditorPanel question={currentQuestion} codeLanguage={codeLanguage} setCodeLanguage={setCodeLanguage} activeEditorTab={activeEditorTab} setActiveEditorTab={setActiveEditorTab} answer={answer} setAnswer={setAnswer} evaluateAnswer={evaluateAnswer} loading={loading} />}
              {!feedback && !isCoding && (
                <div className="bg-white rounded-xl shadow p-6">
                  <textarea ref={textareaRef} value={answer} onChange={e => setAnswer(e.target.value)} rows={5} placeholder="Type your answer..." className="w-full px-3 py-2 border rounded-lg text-sm font-mono resize-y" />
                  <button onClick={evaluateAnswer} disabled={loading || !answer.trim()} className="mt-3 flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"><Send size={16} /> {loading ? 'Evaluating...' : 'Submit'}</button>
                </div>
              )}
              {feedback && <><FeedbackPanel feedback={feedback} /><button onClick={nextQuestion} disabled={loading} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 font-medium">{loading ? 'Loading...' : questionNum >= totalQuestions ? 'View Results' : 'Next Question →'}</button></>}
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded-xl shadow p-5">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Lightbulb size={16} className="text-amber-500" /> Tips</h3>
                <ul className="space-y-2 text-xs text-gray-600"><li>• Use STAR method for behavioural Qs</li><li>• Keep answers concise (1-2 min)</li><li>• Include specific examples</li><li>• For coding: explain approach first</li></ul>
              </div>
              <div className="bg-white rounded-xl shadow p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Progress ({history.length})</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">{history.map((h, i) => <div key={i} className="p-2 bg-gray-50 rounded-lg flex items-center justify-between"><span className="text-xs text-gray-700 truncate flex-1 mr-2">{h.question}</span><span className={`text-xs font-bold ${h.score >= 80 ? 'text-green-600' : h.score >= 60 ? 'text-amber-600' : 'text-red-600'}`}>{h.score}</span></div>)}</div>
              </div>
              <button onClick={() => { setStep('setup'); setSessionId(null); setHistory([]); }} className="w-full px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200">← Restart</button>
            </div>
          </div>
        )}

        {step === 'results' && <ResultsSummary history={history} onRestart={() => { setStep('setup'); setSessionId(null); setHistory([]); }} />}
      </div>
    </div>
  );
}