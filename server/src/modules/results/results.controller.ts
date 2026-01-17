import { Request, Response, NextFunction } from 'express';
import { resultsService } from './results.service.js';
import { createResultSchema, updateResultSchema } from './results.validation.js';
import { successResponse, notFoundResponse } from '../../shared/utils/response.js';
import { HTTP_STATUS } from '../../shared/constants/index.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';
import { hasMinimumRole } from '../../middleware/rbac.middleware.js';

export class ResultsController {
    // Get results for an event
    async getResults(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { eventId } = req.params;
            const canViewUnapproved = req.user && hasMinimumRole(req.user.role, 'secretary');

            const results = await resultsService.getResultsByEvent(eventId, canViewUnapproved);

            successResponse(res, results);
        } catch (error) {
            next(error);
        }
    }

    // Create result for an event
    async createResult(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { eventId } = req.params;
            const input = createResultSchema.parse(req.body);

            const result = await resultsService.createResult(eventId, input, req.user!.id);

            // Audit log
            await createAuditLog(req, {
                action: 'create',
                entityType: 'result',
                entityId: result.id,
                eventId: result.eventId,
                newValues: result as any,
            });

            successResponse(res, result, HTTP_STATUS.CREATED);
        } catch (error) {
            next(error);
        }
    }

    // Update result
    async updateResult(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const input = updateResultSchema.parse(req.body);

            const oldResult = await resultsService.getResultById(id);
            if (!oldResult) {
                notFoundResponse(res, 'Result not found');
                return;
            }

            const result = await resultsService.updateResult(id, input);

            // Audit log
            await createAuditLog(req, {
                action: 'update',
                entityType: 'result',
                entityId: result.id,
                eventId: result.eventId,
                oldValues: oldResult as any,
                newValues: result as any,
            });

            successResponse(res, result);
        } catch (error) {
            next(error);
        }
    }

    // Delete result
    async deleteResult(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;

            const oldResult = await resultsService.getResultById(id);
            if (!oldResult) {
                notFoundResponse(res, 'Result not found');
                return;
            }

            await resultsService.deleteResult(id);

            // Audit log
            await createAuditLog(req, {
                action: 'delete',
                entityType: 'result',
                entityId: id,
                eventId: oldResult.eventId,
                oldValues: oldResult as any,
            });

            successResponse(res, { message: 'Result deleted successfully' });
        } catch (error) {
            next(error);
        }
    }
}

export const resultsController = new ResultsController();
