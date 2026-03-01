const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

// Import routes (will be created next)
const authRoutes = require('./routes/auth.routes');
const caseRoutes = require('./routes/case.routes');
const userRoutes = require('./routes/user.routes');
const lawyerRoutes = require('./routes/lawyer.routes');
const geofencingRoutes = require('./routes/geofencing.routes');
const aggregationRoutes = require('./routes/aggregation.routes');
const tenantRoutes = require('./routes/tenant.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Health check route
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/cases', caseRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/lawyers', lawyerRoutes);
app.use('/api/v1/geofencing', geofencingRoutes);
app.use('/api/v1/aggregations', aggregationRoutes);
app.use('/api/v1/tenants', tenantRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = env.port;
app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${env.nodeEnv} mode`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
