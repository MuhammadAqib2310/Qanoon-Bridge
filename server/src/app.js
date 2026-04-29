const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const { initSocket } = require('./services/socket.service');

// Import routes (will be created next)
const authRoutes = require('./routes/auth.routes');
const caseRoutes = require('./routes/case.routes');
const userRoutes = require('./routes/user.routes');
const lawyerRoutes = require('./routes/lawyer.routes');
const geofencingRoutes = require('./routes/geofencing.routes');
const aggregationRoutes = require('./routes/aggregation.routes');
const tenantRoutes = require('./routes/tenant.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();
const httpServer = http.createServer(app);

// Security middleware
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Rate limiting - more restrictive for auth endpoints
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased for testing
    message: 'Too many requests from this IP, please try again later.',
});

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // Increased for testing
    message: 'Too many login attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/', limiter);
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Root route
app.get('/', (req, res) => {
    res.json({ 
        message: 'QanoonBridge API Server', 
        version: '1.0.0',
        status: 'running',
        endpoints: {
            health: '/health',
            api: '/api/v1',
            auth: '/api/v1/auth',
            cases: '/api/v1/cases',
            users: '/api/v1/users',
            lawyers: '/api/v1/lawyers'
        },
        timestamp: new Date().toISOString() 
    });
});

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
app.use('/api/v1/ai', aiRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = env.port;

// Initialize Socket.io
initSocket(httpServer);

httpServer.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${env.nodeEnv} mode`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`⚡ Socket.io real-time enabled`);
    console.log(`🤖 AI Legal Assistant enabled`);
});

module.exports = app;
