import { Router } from 'express';
import { approvalsController } from './approvals.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { requireApprovalAccess, requireApprovalActionAccess } from '../../middleware/rbac.middleware.js';

const router = Router();

// All approval routes require at least secretary role for viewing
router.use(authMiddleware, requireApprovalAccess);

// Get pending approvals (secretary+ can view)
router.get('/pending', (req, res, next) =>
    approvalsController.getPending(req, res, next)
);

// Get approval history (secretary+ can view)
router.get('/history', (req, res, next) =>
    approvalsController.getHistory(req, res, next)
);

// Event approvals - only house_secretary+ can approve/reject
router.post('/events/:id/approve', requireApprovalActionAccess, (req, res, next) =>
    approvalsController.approveEvent(req, res, next)
);
router.post('/events/:id/reject', requireApprovalActionAccess, (req, res, next) =>
    approvalsController.rejectEvent(req, res, next)
);

// Result approvals - only house_secretary+ can approve/reject
router.post('/results/:id/approve', requireApprovalActionAccess, (req, res, next) =>
    approvalsController.approveResult(req, res, next)
);
router.post('/results/:id/reject', requireApprovalActionAccess, (req, res, next) =>
    approvalsController.rejectResult(req, res, next)
);

export default router;
