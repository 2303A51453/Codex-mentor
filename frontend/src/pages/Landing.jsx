import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Code, Brain, BarChart3, Users, Trophy, FileText } from 'lucide-react';

const features = [
  { icon: <Code />, title: 'Coding Practice', desc: '2000+ problems with hints, solutions & complexity analysis' },
  { icon: <Brain />, title: 'AI Mentor', desc: '24/7 personalized assistant & learning roadmap' },
  { icon: <BarChart3 />, title: 'Analytics', desc: 'Detailed progress tracking & performance reports' },
  { icon: <Users />, title: 'Mock Interviews', desc: 'AI-powered HR & technical interview simulator' },
  { icon: <Trophy />, title: 'Contests', desc: 'Weekly coding challenges & leaderboards' },
  { icon: <FileText />, title: 'Resume Builder', desc: 'ATS-friendly templates & improvement suggestions' },
];

export default function Landing() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-5xl md:text-6xl font-bold mb-6">
            Codex Mentor — Your Complete Placement Preparation Platform
          </motion.h1>
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-xl mb-10 max-w-3xl mx-auto">
            AI-powered coding practice, mock tests, interview training, and career guidance all in one place.
          </motion.p>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }} className="flex gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition">Start Learning</Link>
            <Link to="/mock-tests" className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition">Take Demo Test</Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800 dark:text-white">Everything You Need to Succeed</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, idx) => (
              <motion.div key={idx} whileHover={{ y: -5 }} className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 transition">
                <div className="text-blue-500 mb-4">{f.icon}</div>
                <h3 className="text-xl font-semibold mb-2 dark:text-white">{f.title}</h3>
                <p className="text-gray-600 dark:text-gray-300">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12">Success Stories</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
                <p className="text-gray-600 dark:text-gray-300 mb-4">"Codex Mentor helped me crack Amazon with their company-specific prep and AI mock interviews!"</p>
                <div className="font-semibold">- Student {i}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}