import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function PracticeProblem() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('// Write your solution here');
  const [language, setLanguage] = useState('python');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/problems/${id}`).then(res => setProblem(res.data));
  }, [id]);

  const runCode = async () => {
    setLoading(true);
    try {
      const res = await api.post('/submissions/run', { code, language, input: '' });
      setOutput(res.data.output);
    } catch (error) {
      setOutput(error.response?.data?.error || 'Execution error');
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async () => {
    setLoading(true);
    try {
      const res = await api.post('/submissions/submit', { problemId: id, code, language });
      toast.success(`Submission result: ${res.data.submission.status}`);
      setOutput(JSON.stringify(res.data.results, null, 2));
    } catch (error) {
      toast.error('Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (!problem) return <div className="p-8">Loading...</div>;

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <div className="w-1/2 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900 border-r">
          <h1 className="text-2xl font-bold mb-2">{problem.title}</h1>
          <span className={`px-2 py-1 rounded text-sm ${
            problem.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
            problem.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
          }`}>{problem.difficulty}</span>
          <div className="mt-4" dangerouslySetInnerHTML={{ __html: problem.description }} />
          {problem.examples?.map((ex, i) => (
            <div key={i} className="bg-gray-100 dark:bg-gray-800 p-3 rounded mt-2">
              <strong>Input:</strong> {ex.input}<br />
              <strong>Output:</strong> {ex.output}
            </div>
          ))}
        </div>

        {/* Right Panel */}
        <div className="w-1/2 flex flex-col">
          <div className="p-2 bg-gray-100 dark:bg-gray-800 flex gap-2">
            <select value={language} onChange={e => setLanguage(e.target.value)} className="border rounded p-1">
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
            </select>
            <button onClick={runCode} className="bg-gray-600 text-white px-3 py-1 rounded">Run</button>
            <button onClick={submitCode} className="bg-green-600 text-white px-3 py-1 rounded">Submit</button>
          </div>
          <Editor height="50%" language={language} value={code} onChange={setCode} theme="vs-dark" />
          <div className="h-1/3 bg-black text-white p-2 overflow-auto">
            <pre>{output || 'Output will appear here...'}</pre>
            {loading && <div>Running...</div>}
          </div>
        </div>
      </div>
    </div>
  );
}