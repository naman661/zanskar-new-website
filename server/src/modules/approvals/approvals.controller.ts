import { Request, Response, NextFunction } from 'express';
import { approvalsService } from './approvals.service.js';
import { successResponse, paginatedResponse, notFoundResponse } from '../../shared/utils/response.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';
import { canAccessCategory } from '../../middleware/rbac.middleware.js';
import { eventsService } from '../events/events.service.js';
import { resultsService } from '../results/results.service.js';
import { EventCategory } from '@prisma/client';

export class ApprovalsController {
    // Get all pending items for approval
    async getPending(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const user = req.user!;

            // Secretary can only see their category
            const category = user.role === 'secretary' ? user.category : undefined;

            const pending = await approvalsService.getPendingApprovals(category || undefined);

            successResponse(res, pending);
        } catch (error) {
            next(error);
        }
    }

    // Get approval history
    async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const entityType = req.query.entityType as 'event' | 'result' | undefined;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;

            const { approvals, total } = await approvalsService.getApprovalHistory({
                entityType,
                page,
                limit,
            });

            paginatedResponse(res, approvals, page, limit, total);
        } catch (error) {
            next(error);
        }
    }

    // Approve an event
    async approveEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { remarks } = req.body;
            const user = req.user!;

            // Check if event exists
            const existingEvent = await eventsService.getEventById(id);
            if (!existingEvent) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            // Check category access for secretary
            if (user.role === 'secretary') {
                const eventCategory = existingEvent.category.slug as EventCategory;
                if (!canAccessCategory(user.role, user.category, eventCategory)) {
                    notFoundResponse(res, 'Event not found');
                    return;
                }
            }

            const event = await approvalsService.approveEvent(id, user.id, remarks);

            // Audit log
            await createAuditLog(req, {
                action: 'approve',
                entityType: 'event',
                entityId: id,
                eventId: id,
                oldValues: { isApproved: false },
                newValues: { isApproved: true, approvedById: user.id },
            });

            successResponse(res, event);
        } catch (error) {
            next(error);
        }
    }

    // Reject an event
    async rejectEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { remarks } = req.body;
            const user = req.user!;

            const existingEvent = await eventsService.getEventById(id);
            if (!existingEvent) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            const event = await approvalsService.rejectEvent(id, user.id, remarks);

            // Audit log
            await createAuditLog(req, {
                action: 'reject',
                entityType: 'event',
                entityId: id,
                eventId: id,
                newValues: { rejected: true, remarks },
            });

            successResponse(res, event);
        } catch (error) {
            next(error);
        }
    }

    // Approve a result
    async approveResult(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { remarks } = req.body;
            const user = req.user!;

            const existingResult = await resultsService.getResultById(id);
            if (!existingResult) {
                notFoundResponse(res, 'Result not found');
                return;
            }

            const result = await approvalsService.approveResult(id, user.id, remarks);

            // Audit log
            await createAuditLog(req, {
                action: 'approve',
                entityType: 'result',
                entityId: id,
                eventId: existingResult.eventId,
                oldValues: { isApproved: false },
                newValues: { isApproved: true, approvedById: user.id },
            });

            successResponse(res, result);
        } catch (error) {
            next(error);
        }
    }

    // Reject a result
    async rejectResult(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const { remarks } = req.body;
            const user = req.user!;

            const existingResult = await resultsService.getResultById(id);
            if (!existingResult) {
                notFoundResponse(res, 'Result not found');
                return;
            }

            const result = await approvalsService.rejectResult(id, user.id, remarks);

            // Audit log
            await createAuditLog(req, {
                action: 'reject',
                entityType: 'result',
                entityId: id,
                eventId: existingResult.eventId,
                newValues: { rejected: true, remarks },
            });

            successResponse(res, result);
        } catch (error) {
            next(error);
        }
    }
}

export const approvalsController = new ApprovalsController();
