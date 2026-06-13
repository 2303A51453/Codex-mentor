import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function TakeMockTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const res = await api.get(`/mocktests/${id}`);
        setTest(res.data);
        setTimeLeft(res.data.duration * 60);
      } catch (error) {
        toast.error('Failed to load test');
        navigate('/mock-tests');
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id, navigate]);

  // Timer
  useEffect(() => {
    if (!test || submitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [test, submitted]);

  const handleAnswer = (value) => {
    const key = `${currentSection}-${currentQuestion}`;
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const getCurrentQuestions = () => {
    if (!test?.sections[currentSection]) return [];
    const section = test.sections[currentSection];
    if (section.type === 'coding') return section.codingQuestions || [];
    return section.questions || [];
  };

  const handleSubmit = useCallback(async () => {
    if (submitted) return;
    setSubmitted(true);
    try {
      const allQuestions = [];
      test.sections.forEach((section, sIdx) => {
        (section.questions || []).forEach((_, qIdx) => {
          const key = `${sIdx}-${qIdx}`;
          allQuestions.push(answers[key] || '');
        });
      });

      const timeSpent = test.duration * 60 - timeLeft;
      const res = await api.post(`/mocktests/${id}/submit`, { answers: allQuestions, timeSpent });
      setResult(res.data);
      toast.success(`Test submitted! Score: ${res.data.percentage}%`);
    } catch (error) {
      toast.error('Failed to submit test');
      setSubmitted(false);
    }
  }, [id, test, answers, timeLeft, submitted]);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;

  if (result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">
          <div className="mb-6">
            {result.passed ? (
              <CheckCircle size={64} className="mx-auto text-green-500" />
            ) : (
              <AlertCircle size={64} className="mx-auto text-yellow-500" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Test Complete!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{result.passed ? 'Congratulations! You passed the test.' : 'Keep practicing! You can retake the test.'}</p>
          <div className="text-5xl font-bold text-blue-600 mb-4">{result.percentage}%</div>
          <p className="text-gray-500 mb-6">Score: {result.result?.score || 0}</p>
          {result.result?.sectionScores && (
            <div className="space-y-3 mb-6">
              {Object.entries(result.result.sectionScores).map(([name, data]) => (
                <div key={name} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                  <span className="font-medium">{name}</span>
                  <span className="text-blue-600 font-bold">{data.percentage}%</span>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => navigate('/mock-tests')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Back to Tests</button>
        </div>
      </div>
    );
  }

  if (!test) return null;

  const currentQuestions = getCurrentQuestions();
  const currentQ = currentQuestions[currentQuestion];
  const formatTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Timer & Progress */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-semibold">{test.title}</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center text-lg font-mono font-bold text-blue-600">
            <Clock size={20} className="mr-2" />
            {formatTime(timeLeft)}
          </div>
          <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Submit Test</button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Question Navigation */}
        <div className="col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <h3 className="font-semibold mb-3">Sections</h3>
          {test.sections?.map((section, sIdx) => (
            <div key={sIdx} className="mb-4">
              <button onClick={() => { setCurrentSection(sIdx); setCurrentQuestion(0); }}
                className={`w-full text-left p-2 rounded text-sm ${currentSection === sIdx ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                {section.name || `Section ${sIdx + 1}`}
              </button>
              <div className="flex flex-wrap gap-1 mt-2">
                {section.questions?.map((_, qIdx) => (
                  <button key={qIdx} onClick={() => { setCurrentSection(sIdx); setCurrentQuestion(qIdx); }}
                    className={`w-8 h-8 rounded text-xs font-medium ${
                      answers[`${sIdx}-${qIdx}`] ? 'bg-green-500 text-white' :
                      sIdx === currentSection && qIdx === currentQuestion ? 'bg-blue-500 text-white' :
                      'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200'
                    }`}>
                    {qIdx + 1}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Question Display */}
        <div className="col-span-3 bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          {currentQ ? (
            <>
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-blue-600">Question {currentQuestion + 1} of {currentQuestions.length}</span>
                </div>
                <p className="text-lg text-gray-900 dark:text-white">{currentQ.question || currentQ.problemId}</p>
              </div>

              {/* MCQ Options */}
              {currentQ.options && (
                <div className="space-y-3">
                  {currentQ.options.map((opt, idx) => (
                    <label key={idx} className={`flex items-center p-3 border rounded-lg cursor-pointer transition ${
                      answers[`${currentSection}-${currentQuestion}`] === opt
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                    }`}>
                      <input type="radio" name="mcq" value={opt} checked={answers[`${currentSection}-${currentQuestion}`] === opt}
                        onChange={() => handleAnswer(opt)} className="mr-3" />
                      <span className="text-gray-700 dark:text-gray-200">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <button onClick={() => {
                  if (currentQuestion > 0) setCurrentQuestion(prev => prev - 1);
                  else if (currentSection > 0) { setCurrentSection(prev => prev - 1); setCurrentQuestion(0); }
                }} disabled={currentSection === 0 && currentQuestion === 0}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <ChevronLeft size={16} className="mr-1" /> Previous
                </button>
                <button onClick={() => {
                  if (currentQuestion < currentQuestions.length - 1) setCurrentQuestion(prev => prev + 1);
                  else if (currentSection < test.sections.length - 1) { setCurrentSection(prev => prev + 1); setCurrentQuestion(0); }
                }} disabled={currentSection === test.sections.length - 1 && currentQuestion === currentQuestions.length - 1}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700">
                  Next <ChevronRight size={16} className="ml-1" />
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No questions in this section.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}