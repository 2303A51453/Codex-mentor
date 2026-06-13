import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Code, Award, Target, Calendar, Download } from 'lucide-react';
import api from '../services/api';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchData();
  }, [days]);

  const fetchData = async () => {
    try {
      const res = await api.get(`/analytics/performance?days=${days}`);
      setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Performance Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track your progress and identify areas for improvement</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={days} onChange={e => setDays(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Code size={24} className="text-blue-500" />
            <span className="text-2xl font-bold">{data?.totalSubmissions || 0}</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Total Submissions</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Award size={24} className="text-green-500" />
            <span className="text-2xl font-bold">{data?.acceptedSubmissions || 0}</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Accepted</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <TrendingUp size={24} className="text-yellow-500" />
            <span className="text-2xl font-bold">{data?.totalSubmissions > 0 ? Math.round((data.acceptedSubmissions / data.totalSubmissions) * 100) : 0}%</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Success Rate</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <Target size={24} className="text-purple-500" />
            <span className="text-2xl font-bold">{days}</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Day Streak Tracked</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Daily Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Daily Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.performance || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={val => val?.split('-')[2]} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="solved" stroke="#10B981" name="Solved" strokeWidth={2} />
              <Line type="monotone" dataKey="attempted" stroke="#3B82F6" name="Attempted" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Difficulty Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Difficulty Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={Object.entries(data?.difficultyBreakdown || {}).map(([key, val]) => ({
              difficulty: key,
              Solved: val.solved,
              Attempted: val.total,
            }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="difficulty" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Solved" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Attempted" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cumulative Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4">Cumulative Progress</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data?.performance?.reduce((acc, curr, idx) => {
            const prev = idx > 0 ? acc[idx - 1] : { solved: 0, attempted: 0 };
            acc.push({ date: curr.date, solved: prev.solved + curr.solved, attempted: prev.attempted + curr.attempted });
            return acc;
          }, []) || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={false} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="solved" stroke="#10B981" name="Total Solved" strokeWidth={2} />
            <Line type="monotone" dataKey="attempted" stroke="#3B82F6" name="Total Attempted" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
        <h3 className="text-lg font-semibold p-6">Daily Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Attempted</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Solved</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {data?.performance?.filter(d => d.attempted > 0).map((day, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{day.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{day.attempted}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{day.solved}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`font-medium ${day.attempted > 0 && day.solved / day.attempted >= 0.7 ? 'text-green-600' : 'text-yellow-600'}`}>
                      {day.attempted > 0 ? `${Math.round((day.solved / day.attempted) * 100)}%` : 'N/A'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}