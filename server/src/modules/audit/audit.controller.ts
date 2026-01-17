import { Request, Response, NextFunction } from 'express';
import { auditService, AuditFilters } from './audit.service.js';
import { successResponse, paginatedResponse } from '../../shared/utils/response.js';
import { AuditAction, EntityType } from '@prisma/client';

export class AuditController {
    async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const filters: AuditFilters = {
                userId: req.query.userId as string,
                eventId: req.query.eventId as string,
                action: req.query.action as AuditAction,
                entityType: req.query.entityType as EntityType,
                fromDate: req.query.fromDate ? new Date(req.query.fromDate as string) : undefined,
                toDate: req.query.toDate ? new Date(req.query.toDate as string) : undefined,
                page: parseInt(req.query.page as string) || 1,
                limit: parseInt(req.query.limit as string) || 20,
            };

            const { logs, total, page, limit } = await auditService.getAuditLogs(filters);

            paginatedResponse(res, logs, page, limit, total);
        } catch (error) {
            next(error);
        }
    }

    async getAuditLogsByEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { eventId } = req.params;
            const logs = await auditService.getAuditLogsByEvent(eventId);

            successResponse(res, logs);
        } catch (error) {
            next(error);
        }
    }
}

export const auditController = new AuditController();
