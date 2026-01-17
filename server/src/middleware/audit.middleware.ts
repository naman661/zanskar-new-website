import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database.js';
import { AuditAction, EntityType } from '@prisma/client';

export interface AuditContext {
    action: AuditAction;
    entityType: EntityType;
    entityId: string;
    eventId?: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
}

// Utility function to create audit log
export async function createAuditLog(
    req: Request,
    context: AuditContext
): Promise<void> {
    try {
        await prisma.auditLog.create({
            data: {
                userId: req.user?.id,
                eventId: context.eventId,
                action: context.action,
                entityType: context.entityType,
                entityId: context.entityId,
                oldValues: context.oldValues ? JSON.parse(JSON.stringify(context.oldValues)) : null,
                newValues: context.newValues ? JSON.parse(JSON.stringify(context.newValues)) : null,
                ipAddress: req.ip || req.socket.remoteAddress,
                userAgent: req.get('user-agent'),
            },
        });
    } catch (error) {
        // Log error but don't fail the request
        console.error('Failed to create audit log:', error);
    }
}

// Middleware that attaches audit helper to request
export function auditMiddleware(req: Request, res: Response, next: NextFunction): void {
    // Attach audit function to request for use in controllers
    (req as any).audit = (context: AuditContext) => createAuditLog(req, context);
    next();
}
