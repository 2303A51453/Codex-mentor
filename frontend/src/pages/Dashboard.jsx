import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { Calendar, Code, Award, TrendingUp, Brain, FileText } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSolved: 0,
    accuracy: 0,
    aptitudeScore: 0,
    mockScore: 0,
    interviewScore: 0,
    ranking: 0,
    recentActivity: [],
    weeklyData: [],
    topicPerformance: [],
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analytics/dashboard');
        setStats(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchStats();
  }, []);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Hello, {user?.name}!</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back to Codex Mentor. Keep up your streak! 🔥</p>
      </div>

      {/* Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Code className="text-blue-500" size={32} />
            <span className="text-2xl font-bold">{stats.totalSolved}</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Problems Solved</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <TrendingUp className="text-green-500" size={32} />
            <span className="text-2xl font-bold">{stats.accuracy}%</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Coding Accuracy</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Award className="text-yellow-500" size={32} />
            <span className="text-2xl font-bold">{stats.mockScore}%</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Mock Test Score</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Brain className="text-purple-500" size={32} />
            <span className="text-2xl font-bold">{stats.interviewScore}%</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Interview Readiness</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Weekly Progress</h3>
          <LineChart width={500} height={300} data={stats.weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="problems" stroke="#3B82F6" />
          </LineChart>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Topic-wise Performance</h3>
          <PieChart width={500} height={300}>
            <Pie data={stats.topicPerformance} dataKey="score" nameKey="topic" cx="50%" cy="50%" outerRadius={100} label>
              {stats.topicPerformance.map((entry, index) => (<Cell key={index} fill={COLORS[index % COLORS.length]} />))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {stats.recentActivity.map((act, idx) => (
            <li key={idx} className="py-3 flex items-center gap-3">
              <Calendar size={16} className="text-gray-400" />
              <span className="text-gray-800 dark:text-gray-200">{act.description}</span>
              <span className="text-sm text-gray-500 ml-auto">{act.timeAgo}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}