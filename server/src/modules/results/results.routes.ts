import { Router } from 'express';
import { resultsController } from './results.controller.js';
import { authMiddleware, optionalAuthMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';

const router = Router({ mergeParams: true }); // To access :eventId from parent router

// Get results for an event (public can see approved only)
router.get('/', optionalAuthMiddleware, (req, res, next) =>
    resultsController.getResults(req, res, next)
);

// Create result (Rep+)
router.post('/', authMiddleware, requireRole('rep'), (req, res, next) =>
    resultsController.createResult(req, res, next)
);

// Update result (Secretary+)
router.patch('/:id', authMiddleware, requireRole('secretary'), (req, res, next) =>
    resultsController.updateResult(req, res, next)
);

// Delete result (Secretary+)
router.delete('/:id', authMiddleware, requireRole('secretary'), (req, res, next) =>
    resultsController.deleteResult(req, res, next)
);

export default router;
