import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './components/common/PrivateRoute';
import Navbar from './components/Layout/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Practice from './pages/Practice';
import PracticeProblem from './pages/PracticeProblem';
import MockTests from './pages/MockTests';
import TakeMockTest from './pages/TakeMockTest';
import InterviewPrep from './pages/InterviewPrep';
import Companies from './pages/Companies';
import ResumeBuilder from './pages/ResumeBuilder';
import PortfolioBuilder from './pages/PortfolioBuilder';
import Analytics from './pages/Analytics';
import AIMentor from './pages/AIMentor';
import Contests from './pages/Contests';
import ContestDetail from './pages/ContestDetail';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
            <Toaster position="top-right" toastOptions={{
              className: 'dark:bg-gray-800 dark:text-white',
              duration: 3000,
            }} />
            <Navbar />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/practice" element={<PrivateRoute><Practice /></PrivateRoute>} />
              <Route path="/practice/:id" element={<PrivateRoute><PracticeProblem /></PrivateRoute>} />
              <Route path="/mock-tests" element={<PrivateRoute><MockTests /></PrivateRoute>} />
              <Route path="/mock-tests/:id" element={<PrivateRoute><TakeMockTest /></PrivateRoute>} />
              <Route path="/interview" element={<PrivateRoute><InterviewPrep /></PrivateRoute>} />
              <Route path="/companies" element={<PrivateRoute><Companies /></PrivateRoute>} />
<Route path="/resume" element={<PrivateRoute><ResumeBuilder /></PrivateRoute>} />
<Route path="/portfolio" element={<PrivateRoute><PortfolioBuilder /></PrivateRoute>} />
              <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
              <Route path="/ai-mentor" element={<PrivateRoute><AIMentor /></PrivateRoute>} />
              <Route path="/contests" element={<PrivateRoute><Contests /></PrivateRoute>} />
              <Route path="/contests/:id" element={<PrivateRoute><ContestDetail /></PrivateRoute>} />
              <Route path="/admin/*" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
export default App;