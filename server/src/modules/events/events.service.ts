import prisma from '../../config/database.js';
import { EventCategory, EventStatus, Prisma } from '@prisma/client';
import { CreateEventInput, UpdateEventInput, EventFiltersInput } from './events.validation.js';

export class EventsService {
    async getEvents(filters: EventFiltersInput, publicOnly = true) {
        const where: Prisma.EventWhereInput = {};

        // Category filter
        if (filters.category) {
            where.category = { slug: filters.category };
        }

        // Status filter
        if (filters.status) {
            where.status = filters.status as EventStatus;
        }

        // Approval filter (public users only see approved events)
        if (publicOnly) {
            where.isApproved = true;
        } else if (filters.approved !== undefined) {
            where.isApproved = filters.approved;
        }

        // Date range filter
        if (filters.fromDate || filters.toDate) {
            where.eventDate = {};
            if (filters.fromDate) {
                where.eventDate.gte = filters.fromDate;
            }
            if (filters.toDate) {
                where.eventDate.lte = filters.toDate;
            }
        }

        const skip = (filters.page - 1) * filters.limit;

        const [events, total] = await Promise.all([
            prisma.event.findMany({
                where,
                include: {
                    category: true,
                    createdBy: {
                        select: { id: true, name: true },
                    },
                    results: {
                        where: publicOnly ? { isApproved: true } : {},
                        orderBy: { position: 'asc' },
                    },
                },
                orderBy: { eventDate: filters.status === 'completed' ? 'desc' : 'asc' },
                skip,
                take: filters.limit,
            }),
            prisma.event.count({ where }),
        ]);

        return { events, total, page: filters.page, limit: filters.limit };
    }

    async getEventById(id: string, includeUnapproved = false) {
        return prisma.event.findUnique({
            where: { id },
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
                approvedBy: {
                    select: { id: true, name: true },
                },
                results: {
                    where: includeUnapproved ? {} : { isApproved: true },
                    orderBy: { position: 'asc' },
                    include: {
                        createdBy: {
                            select: { id: true, name: true },
                        },
                    },
                },
            },
        });
    }

    async createEvent(input: CreateEventInput, createdById: string) {
        return prisma.event.create({
            data: {
                categoryId: input.categoryId,
                createdById,
                title: input.title,
                description: input.description,
                eventDate: input.eventDate,
                startTime: input.startTime,
                endTime: input.endTime,
                venue: input.venue,
                status: 'upcoming',
                isApproved: false,
            },
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async updateEvent(id: string, input: UpdateEventInput) {
        return prisma.event.update({
            where: { id },
            data: {
                ...input,
                updatedAt: new Date(),
            },
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async deleteEvent(id: string) {
        return prisma.event.delete({
            where: { id },
        });
    }

    async getPendingEvents(category?: EventCategory) {
        const where: Prisma.EventWhereInput = {
            isApproved: false,
        };

        if (category) {
            where.category = { slug: category };
        }

        return prisma.event.findMany({
            where,
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async approveEvent(id: string, approverId: string) {
        return prisma.event.update({
            where: { id },
            data: {
                isApproved: true,
                approvedById: approverId,
                approvedAt: new Date(),
            },
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
                approvedBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async rejectEvent(id: string) {
        // Rejecting an event just keeps it unapproved
        // The approval record is created separately
        return prisma.event.findUnique({
            where: { id },
            include: {
                category: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async getEventsByCreator(creatorId: string, filters: EventFiltersInput) {
        const where: Prisma.EventWhereInput = {
            createdById: creatorId,
        };

        if (filters.status) {
            where.status = filters.status as EventStatus;
        }

        const skip = (filters.page - 1) * filters.limit;

        const [events, total] = await Promise.all([
            prisma.event.findMany({
                where,
                include: {
                    category: true,
                    results: {
                        orderBy: { position: 'asc' },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: filters.limit,
            }),
            prisma.event.count({ where }),
        ]);

        return { events, total, page: filters.page, limit: filters.limit };
    }
}

export const eventsService = new EventsService();
