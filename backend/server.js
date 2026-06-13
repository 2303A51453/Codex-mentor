require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const problemRoutes = require('./routes/problems');
const submissionRoutes = require('./routes/submissions');
const mocktestRoutes = require('./routes/mocktests');
const interviewRoutes = require('./routes/interviews');
const companyRoutes = require('./routes/companies');
const resumeRoutes = require('./routes/resume');
const contestRoutes = require('./routes/contests');
const analyticsRoutes = require('./routes/analytics');
const aiMentorRoutes = require('./routes/aimentor');
const adminRoutes = require('./routes/admin');
const portfolioRoutes = require('./routes/portfolio');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/mocktests', mocktestRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai-mentor', aiMentorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/portfolio', portfolioRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));