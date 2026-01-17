import prisma from '../../config/database.js';
import { AuditAction, EntityType, Prisma } from '@prisma/client';

export interface AuditFilters {
    userId?: string;
    eventId?: string;
    action?: AuditAction;
    entityType?: EntityType;
    fromDate?: Date;
    toDate?: Date;
    page?: number;
    limit?: number;
}

export class AuditService {
    async getAuditLogs(filters: AuditFilters) {
        const { page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;

        const where: Prisma.AuditLogWhereInput = {};

        if (filters.userId) {
            where.userId = filters.userId;
        }
        if (filters.eventId) {
            where.eventId = filters.eventId;
        }
        if (filters.action) {
            where.action = filters.action;
        }
        if (filters.entityType) {
            where.entityType = filters.entityType;
        }
        if (filters.fromDate || filters.toDate) {
            where.createdAt = {};
            if (filters.fromDate) {
                where.createdAt.gte = filters.fromDate;
            }
            if (filters.toDate) {
                where.createdAt.lte = filters.toDate;
            }
        }

        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                include: {
                    user: {
                        select: { id: true, name: true, role: true },
                    },
                    event: {
                        select: { id: true, title: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.auditLog.count({ where }),
        ]);

        return { logs, total, page, limit };
    }

    async getAuditLogsByEvent(eventId: string) {
        return prisma.auditLog.findMany({
            where: { eventId },
            include: {
                user: {
                    select: { id: true, name: true, role: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}

export const auditService = new AuditService();
