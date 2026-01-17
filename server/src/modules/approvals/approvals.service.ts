import prisma from '../../config/database.js';
import { eventsService } from '../events/events.service.js';
import { resultsService } from '../results/results.service.js';
import { ApprovalAction, EntityType } from '@prisma/client';

export class ApprovalsService {
    async getPendingApprovals(categorySlug?: string) {
        const [pendingEvents, pendingResults] = await Promise.all([
            eventsService.getPendingEvents(categorySlug as any),
            resultsService.getPendingResults(categorySlug),
        ]);

        return {
            events: pendingEvents,
            results: pendingResults,
        };
    }

    async getApprovalHistory(filters: { entityType?: EntityType; page?: number; limit?: number }) {
        const { entityType, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;

        const where = entityType ? { entityType } : {};

        const [approvals, total] = await Promise.all([
            prisma.approval.findMany({
                where,
                include: {
                    event: {
                        select: {
                            id: true,
                            title: true,
                            description: true,
                            eventDate: true,
                            startTime: true,
                            endTime: true,
                            venue: true,
                            category: {
                                select: { name: true, slug: true }
                            },
                            createdBy: {
                                select: { id: true, name: true, role: true }
                            }
                        },
                    },
                    result: {
                        select: { id: true, participantName: true, position: true },
                    },
                    approver: {
                        select: { id: true, name: true, role: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.approval.count({ where }),
        ]);

        return { approvals, total, page, limit };
    }

    // Create a pending approval record when event is created
    async createPendingEventApproval(eventId: string, creatorId: string) {
        return prisma.approval.create({
            data: {
                eventId,
                approverId: creatorId, // Creator is "approver" for creation action
                entityType: 'event',
                action: 'pending',
                remarks: 'Event created and pending approval',
            },
        });
    }

    async approveEvent(eventId: string, approverId: string, remarks?: string) {
        // Update event approval status
        const event = await eventsService.approveEvent(eventId, approverId);

        // Create approval record
        await prisma.approval.create({
            data: {
                eventId,
                approverId,
                entityType: 'event',
                action: 'approved',
                remarks,
            },
        });

        return event;
    }

    async rejectEvent(eventId: string, approverId: string, remarks?: string) {
        // Create rejection record (event stays unapproved)
        await prisma.approval.create({
            data: {
                eventId,
                approverId,
                entityType: 'event',
                action: 'rejected',
                remarks,
            },
        });

        return eventsService.getEventById(eventId);
    }

    async approveResult(resultId: string, approverId: string, remarks?: string) {
        const result = await resultsService.approveResult(resultId, approverId);

        await prisma.approval.create({
            data: {
                resultId,
                approverId,
                entityType: 'result',
                action: 'approved',
                remarks,
            },
        });

        return result;
    }

    async rejectResult(resultId: string, approverId: string, remarks?: string) {
        await prisma.approval.create({
            data: {
                resultId,
                approverId,
                entityType: 'result',
                action: 'rejected',
                remarks,
            },
        });

        return resultsService.getResultById(resultId);
    }
}

export const approvalsService = new ApprovalsService();
