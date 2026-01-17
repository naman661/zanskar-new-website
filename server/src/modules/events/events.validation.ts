import { z } from 'zod';

// Helper to parse time strings - handles both "HH:mm" and full datetime formats
const parseTimeString = (str: string | undefined) => {
    if (!str) return undefined;
    // If it looks like a full datetime string, parse it directly
    if (str.includes('T') || str.length > 8) {
        const date = new Date(str);
        return isNaN(date.getTime()) ? undefined : date;
    }
    // Otherwise, treat as HH:mm format and create a time-only Date
    const date = new Date(`1970-01-01T${str}:00`);
    return isNaN(date.getTime()) ? undefined : date;
};

export const createEventSchema = z.object({
    categoryId: z.string().uuid('Invalid category ID'),
    title: z.string().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().optional(),
    eventDate: z.string().transform(str => new Date(str)),
    startTime: z.string().optional().transform(parseTimeString),
    endTime: z.string().optional().transform(parseTimeString),
    venue: z.string().max(200).optional(),
});

export const updateEventSchema = z.object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().optional(),
    eventDate: z.string().transform(str => new Date(str)).optional(),
    startTime: z.string().optional().transform(parseTimeString),
    endTime: z.string().optional().transform(parseTimeString),
    venue: z.string().max(200).optional(),
    status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']).optional(),
});

export const eventFiltersSchema = z.object({
    category: z.enum(['cultural', 'sports', 'technical']).optional(),
    status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']).optional(),
    approved: z.enum(['true', 'false']).transform(v => v === 'true').optional(),
    fromDate: z.string().transform(str => new Date(str)).optional(),
    toDate: z.string().transform(str => new Date(str)).optional(),
    page: z.string().transform(Number).default('1'),
    limit: z.string().transform(Number).default('20'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventFiltersInput = z.infer<typeof eventFiltersSchema>;
