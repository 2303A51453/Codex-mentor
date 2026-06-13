import { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, ChevronRight, DollarSign, ExternalLink } from 'lucide-react';
import api from '../services/api';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const params = {};
        if (search) params.search = search;
        const res = await api.get('/companies', { params });
        setCompanies(res.data.companies || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Company Preparation</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Company-specific interview prep & roadmaps</p>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search companies..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      ) : selectedCompany ? (
        /* Company Detail View */
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow">
          <button onClick={() => setSelectedCompany(null)} className="text-blue-600 hover:text-blue-800 p-4 inline-block">&larr; Back to Companies</button>
          <div className="px-8 pb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-600">{selectedCompany.name[0]}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCompany.name}</h2>
                <p className="text-gray-500">{selectedCompany.industry}</p>
              </div>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">{selectedCompany.description}</p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold mb-3 flex items-center"><MapPin size={16} className="mr-2" /> Locations</h3>
                <ul className="space-y-1">
                  {selectedCompany.locations?.map((loc, i) => <li key={i} className="text-sm text-gray-600 dark:text-gray-300">{loc}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3 flex items-center"><DollarSign size={16} className="mr-2" /> Average Package</h3>
                <p className="text-lg font-bold text-green-600">{selectedCompany.averagePackage}</p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Interview Process</h3>
              <ol className="space-y-2">
                {selectedCompany.interviewProcess?.map((step, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Topics to Focus</h3>
              <div className="flex flex-wrap gap-2">
                {selectedCompany.topics?.map((topic, i) => (
                  <span key={i} className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 rounded-full text-sm">{topic}</span>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Preparation Roadmap</h3>
              <ul className="space-y-2">
                {selectedCompany.roadmap?.map((step, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="text-green-500">✓</span> {step}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Practice Questions</h3>
              <div className="space-y-2">
                {selectedCompany.questions?.map((q, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{q.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>{q.difficulty}</span>
                    </div>
                    <a href={q.link} className="text-blue-600 hover:text-blue-800 text-sm">Practice →</a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Company Grid */
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map(company => (
            <div key={company._id} onClick={() => setSelectedCompany(company)}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 hover:shadow-lg transition cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-xl font-bold text-blue-600">{company.name[0]}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{company.name}</h3>
                  <p className="text-xs text-gray-500">{company.industry}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">{company.description}</p>
              <div className="flex items-center text-sm text-gray-500 mb-3">
                <MapPin size={14} className="mr-1" />
                {company.locations?.[0] || 'Remote'}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-600">{company.averagePackage}</span>
                <span className="text-blue-600 text-sm flex items-center">View Details <ChevronRight size={14} className="ml-1" /></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}