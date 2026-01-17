import { Router } from 'express';
import { auditController } from './audit.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';

const router = Router();

// All audit routes require house_secretary or higher
router.use(authMiddleware, requireRole('house_secretary'));

// Get audit logs with filters
router.get('/', (req, res, next) =>
    auditController.getAuditLogs(req, res, next)
);

// Get audit logs for a specific event
router.get('/events/:eventId', (req, res, next) =>
    auditController.getAuditLogsByEvent(req, res, next)
);

export default router;
