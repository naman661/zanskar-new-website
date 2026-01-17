import prisma from '../../config/database.js';
import { CreateResultInput, UpdateResultInput } from './results.validation.js';

export class ResultsService {
    async getResultsByEvent(eventId: string, includeUnapproved = false) {
        return prisma.result.findMany({
            where: {
                eventId,
                ...(includeUnapproved ? {} : { isApproved: true }),
            },
            include: {
                createdBy: {
                    select: { id: true, name: true },
                },
                approvedBy: {
                    select: { id: true, name: true },
                },
            },
            orderBy: { position: 'asc' },
        });
    }

    async getResultById(id: string) {
        return prisma.result.findUnique({
            where: { id },
            include: {
                event: {
                    include: { category: true },
                },
                createdBy: {
                    select: { id: true, name: true },
                },
                approvedBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async createResult(eventId: string, input: CreateResultInput, createdById: string) {
        return prisma.result.create({
            data: {
                eventId,
                createdById,
                position: input.position,
                participantName: input.participantName,
                achievement: input.achievement,
                remarks: input.remarks,
                isApproved: false,
            },
            include: {
                event: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async updateResult(id: string, input: UpdateResultInput) {
        return prisma.result.update({
            where: { id },
            data: input,
            include: {
                event: true,
                createdBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async deleteResult(id: string) {
        return prisma.result.delete({
            where: { id },
        });
    }

    async approveResult(id: string, approverId: string) {
        return prisma.result.update({
            where: { id },
            data: {
                isApproved: true,
                approvedById: approverId,
                approvedAt: new Date(),
            },
            include: {
                event: true,
                createdBy: {
                    select: { id: true, name: true },
                },
                approvedBy: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    async getPendingResults(categorySlug?: string) {
        return prisma.result.findMany({
            where: {
                isApproved: false,
                ...(categorySlug ? {
                    event: {
                        category: { slug: categorySlug },
                    },
                } : {}),
            },
            include: {
                event: {
                    include: { category: true },
                },
                createdBy: {
                    select: { id: true, name: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}

export const resultsService = new ResultsService();
