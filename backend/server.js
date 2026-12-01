const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');
const placementRoutes = require('./routes/placementRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const alumniRoutes = require('./routes/alumniRoutes');
const eventRoutes = require('./routes/eventRoutes');
const authRoutes = require('./routes/authRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const createApp = () => {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'test') {
          return callback(null, true);
        }
        return callback(new Error(`CORS policy blocked origin: ${origin}`));
      },
      credentials: true,
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Serve uploaded profile photos statically
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      status: 'ok',
      service: 'Student Registration & Management API',
      timestamp: new Date().toISOString(),
    });
  });

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/portfolios', portfolioRoutes);
  app.use('/api/placements', placementRoutes);
  app.use('/api/verifications', verificationRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/assessments', assessmentRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/alumni', alumniRoutes);
  app.use('/api/events', eventRoutes);

  // Error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  try {
    await connectDB();
    const app = createApp();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
