import { useState, useEffect } from 'react';
import { Users, Trash2, Search, Shield, UserX, Plus, Code, AlertCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [problemForm, setProblemForm] = useState({
    title: '', description: '', difficulty: 'Easy', category: '',
    examples: [{ input: '', output: '', explanation: '' }],
    constraints: [''], testCases: [{ input: '', expectedOutput: '' }],
  });

  useEffect(() => {
    if (tab === 'users') fetchUsers();
  }, [tab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users || []);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const createProblem = async (e) => {
    e.preventDefault();
    try {
      const filteredExamples = problemForm.examples.filter(ex => ex.input && ex.output);
      const filteredConstraints = problemForm.constraints.filter(c => c.trim());
      const filteredTestCases = problemForm.testCases.filter(tc => tc.input && tc.expectedOutput);

      await api.post('/admin/problems', {
        ...problemForm,
        examples: filteredExamples,
        constraints: filteredConstraints,
        testCases: filteredTestCases,
      });
      toast.success('Problem created successfully');
      setProblemForm({
        title: '', description: '', difficulty: 'Easy', category: '',
        examples: [{ input: '', output: '', explanation: '' }],
        constraints: [''], testCases: [{ input: '', expectedOutput: '' }],
      });
    } catch (error) {
      toast.error('Failed to create problem');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Shield size={28} className="text-blue-600" /> Admin Dashboard
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <button onClick={() => setTab('users')}
          className={`px-6 py-2 rounded-lg font-medium ${tab === 'users' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow'}`}>
          <Users size={18} className="inline mr-2" /> Users
        </button>
        <button onClick={() => setTab('problems')}
          className={`px-6 py-2 rounded-lg font-medium ${tab === 'problems' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow'}`}>
          <Code size={18} className="inline mr-2" /> Create Problem
        </button>
      </div>

      {tab === 'users' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow">
          <div className="p-6 border-b dark:border-gray-700">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchUsers()}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
              </div>
              <button onClick={fetchUsers} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Search</button>
            </div>
          </div>
          {loading ? (
            <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Joined</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {users.map(user => (
                    <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200' : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                        }`}>{user.role}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button onClick={() => deleteUser(user._id)} className="text-red-600 hover:text-red-800">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'problems' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold mb-6">Create New Problem</h2>
          <form onSubmit={createProblem} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input type="text" required value={problemForm.title} onChange={e => setProblemForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium mb-1">Difficulty</label>
                  <select value={problemForm.difficulty} onChange={e => setProblemForm(prev => ({ ...prev, difficulty: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <input type="text" required value={problemForm.category} onChange={e => setProblemForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description (HTML allowed)</label>
              <textarea required value={problemForm.description} onChange={e => setProblemForm(prev => ({ ...prev, description: e.target.value }))} rows={4}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>

            {/* Examples */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Examples</label>
                <button type="button" onClick={() => setProblemForm(prev => ({ ...prev, examples: [...prev.examples, { input: '', output: '', explanation: '' }] }))}
                  className="text-blue-600 text-sm flex items-center"><Plus size={14} className="mr-1" /> Add Example</button>
              </div>
              {problemForm.examples.map((ex, i) => (
                <div key={i} className="grid grid-cols-3 gap-2 mb-2">
                  <input placeholder="Input" value={ex.input} onChange={e => { const exs = [...problemForm.examples]; exs[i].input = e.target.value; setProblemForm(prev => ({ ...prev, examples: exs })); }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  <input placeholder="Output" value={ex.output} onChange={e => { const exs = [...problemForm.examples]; exs[i].output = e.target.value; setProblemForm(prev => ({ ...prev, examples: exs })); }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  <input placeholder="Explanation" value={ex.explanation} onChange={e => { const exs = [...problemForm.examples]; exs[i].explanation = e.target.value; setProblemForm(prev => ({ ...prev, examples: exs })); }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Constraints</label>
                <button type="button" onClick={() => setProblemForm(prev => ({ ...prev, constraints: [...prev.constraints, ''] }))}
                  className="text-blue-600 text-sm flex items-center"><Plus size={14} className="mr-1" /> Add</button>
              </div>
              {problemForm.constraints.map((c, i) => (
                <div key={i} className="flex gap-2 mb-1">
                  <input value={c} onChange={e => { const cs = [...problemForm.constraints]; cs[i] = e.target.value; setProblemForm(prev => ({ ...prev, constraints: cs })); }}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" placeholder="e.g., 1 <= n <= 10^5" />
                </div>
              ))}
            </div>

            {/* Test Cases */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Test Cases</label>
                <button type="button" onClick={() => setProblemForm(prev => ({ ...prev, testCases: [...prev.testCases, { input: '', expectedOutput: '' }] }))}
                  className="text-blue-600 text-sm flex items-center"><Plus size={14} className="mr-1" /> Add</button>
              </div>
              {problemForm.testCases.map((tc, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 mb-2">
                  <input placeholder="Input" value={tc.input} onChange={e => { const tcs = [...problemForm.testCases]; tcs[i].input = e.target.value; setProblemForm(prev => ({ ...prev, testCases: tcs })); }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  <input placeholder="Expected Output" value={tc.expectedOutput} onChange={e => { const tcs = [...problemForm.testCases]; tcs[i].expectedOutput = e.target.value; setProblemForm(prev => ({ ...prev, testCases: tcs })); }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                </div>
              ))}
            </div>

            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Create Problem</button>
          </form>
        </div>
      )}
    </div>
  );
}