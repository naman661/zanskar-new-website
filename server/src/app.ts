import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware.js';
import { auditMiddleware } from './middleware/audit.middleware.js';

// Import routes
import authRoutes from './modules/auth/auth.routes.js';
import eventsRoutes from './modules/events/events.routes.js';
import resultsRoutes from './modules/results/results.routes.js';
import approvalsRoutes from './modules/approvals/approvals.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import categoriesRoutes from './modules/categories/categories.routes.js';

const app = express();

// Middleware
app.use(cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(auditMiddleware);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', categoriesRoutes);
app.use('/api/v1/events', eventsRoutes);
app.use('/api/v1/events/:eventId/results', resultsRoutes);
app.use('/api/v1/approvals', approvalsRoutes);
app.use('/api/v1/audit', auditRoutes);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// Start server
const PORT = env.PORT;

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 API docs: http://localhost:${PORT}/api/v1`);
    console.log(`🌍 Environment: ${env.NODE_ENV}`);
});

export default app;
