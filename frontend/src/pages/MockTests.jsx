import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Award, Brain, ChevronRight } from 'lucide-react';
import api from '../services/api';

export default function MockTests() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('');

  useEffect(() => {
    fetchTests();
  }, [level]);

  const fetchTests = async () => {
    try {
      const params = {};
      if (level) params.level = level;
      const res = await api.get('/mocktests', { params });
      setTests(res.data.tests || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (lvl) => {
    switch (lvl) {
      case 'Easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mock Tests</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Practice aptitude, HR & coding tests for placement preparation</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <select value={level} onChange={e => setLevel(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading tests...</p>
        </div>
      ) : tests.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow">
          <Brain size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">No mock tests available yet.</p>
          <p className="text-sm text-gray-400">Admin needs to create test problems first.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map(test => (
            <div key={test._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 hover:shadow-lg transition">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(test.level)}`}>{test.level}</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{test.title}</h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <Clock size={16} className="mr-2" />
                  Duration: {test.duration} mins
                </div>
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <Award size={16} className="mr-2" />
                  Passing: {test.passingScore || 40}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Sections: {test.sections?.map(s => s.name).join(', ') || 'N/A'}
                </div>
              </div>
              <Link to={`/mock-tests/${test._id}`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium">
                Start Test <ChevronRight size={16} className="ml-1" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}