import { Router } from 'express';
import { eventsController } from './events.controller.js';
import { authMiddleware, optionalAuthMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole, requireEventAccess, requireApprovalAccess } from '../../middleware/rbac.middleware.js';

const router = Router();

// Public routes (with optional auth for showing more data to logged-in users)
router.get('/', optionalAuthMiddleware, (req, res, next) =>
    eventsController.getEvents(req, res, next)
);
router.get('/pending', authMiddleware, requireApprovalAccess, (req, res, next) =>
    eventsController.getPendingEvents(req, res, next)
);
router.get('/my', authMiddleware, (req, res, next) =>
    eventsController.getMyEvents(req, res, next)
);
router.get('/:id', optionalAuthMiddleware, (req, res, next) =>
    eventsController.getEventById(req, res, next)
);

// Protected routes
router.post('/', authMiddleware, requireRole('rep'), (req, res, next) =>
    eventsController.createEvent(req, res, next)
);
router.patch('/:id', authMiddleware, requireEventAccess, (req, res, next) =>
    eventsController.updateEvent(req, res, next)
);
router.delete('/:id', authMiddleware, requireRole('secretary'), requireEventAccess, (req, res, next) =>
    eventsController.deleteEvent(req, res, next)
);

export default router;
