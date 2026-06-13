import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Clock, Users, ChevronLeft, Code, CheckCircle, XCircle, Award } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ContestDetail() {
  const { id } = useParams();
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const fetchContest = async () => {
      try {
        const res = await api.get(`/contests/${id}`);
        setContest(res.data);
      } catch (error) {
        toast.error('Failed to load contest');
      } finally {
        setLoading(false);
      }
    };
    fetchContest();
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;

  if (!contest) return null;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/contests" className="flex items-center text-blue-600 hover:text-blue-800 mb-6">
        <ChevronLeft size={20} className="mr-1" /> Back to Contests
      </Link>

      {/* Contest Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{contest.title}</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">{contest.description}</p>
          </div>
          <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 rounded-full text-sm font-medium">
            {contest.status}
          </span>
        </div>
        <div className="flex gap-6 text-sm text-gray-500">
          <div className="flex items-center"><Calendar size={16} className="mr-1" /> {formatDate(contest.startTime)}</div>
          <div className="flex items-center"><Clock size={16} className="mr-1" /> {contest.duration} mins</div>
          <div className="flex items-center"><Users size={16} className="mr-1" /> {contest.participants} participants</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Problems */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center"><Code size={20} className="mr-2" /> Problems</h2>
            {contest.problems?.length > 0 ? (
              <div className="space-y-3">
                {contest.problems.map((problem, idx) => (
                  <div key={problem._id || idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{problem.title}</p>
                        <span className={`text-xs ${
                          problem.difficulty === 'Easy' ? 'text-green-600' :
                          problem.difficulty === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                        }`}>{problem.difficulty}</span>
                      </div>
                    </div>
                    <Link to={`/practice/${problem._id}`}
                      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
                      Solve
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Problems will be available when the contest starts.</p>
            )}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Trophy size={20} className="mr-2 text-yellow-500" /> Leaderboard</h2>
          {leaderboard.length > 0 ? (
            <div className="space-y-2">
              {leaderboard.map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? 'bg-yellow-500 text-white' :
                      idx === 1 ? 'bg-gray-400 text-white' :
                      idx === 2 ? 'bg-orange-400 text-white' : 'bg-gray-200 dark:bg-gray-600'
                    }`}>{idx + 1}</span>
                    <span className="text-sm font-medium">{entry.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-blue-600">{entry.score}</span>
                    <span className="text-xs text-gray-500 ml-2">{entry.problemsSolved} solved</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Award size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 text-sm">No submissions yet. Be the first!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}