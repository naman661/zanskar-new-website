import { z } from 'zod';

export const createResultSchema = z.object({
    position: z.number().int().positive('Position must be a positive integer'),
    participantName: z.string().min(2, 'Participant name must be at least 2 characters').max(200),
    achievement: z.string().max(200).optional(),
    remarks: z.string().optional(),
});

export const updateResultSchema = z.object({
    position: z.number().int().positive().optional(),
    participantName: z.string().min(2).max(200).optional(),
    achievement: z.string().max(200).optional(),
    remarks: z.string().optional(),
});

export type CreateResultInput = z.infer<typeof createResultSchema>;
export type UpdateResultInput = z.infer<typeof updateResultSchema>;
