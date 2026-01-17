import { Request, Response, NextFunction } from 'express';
import { eventsService } from './events.service.js';
import { createEventSchema, updateEventSchema, eventFiltersSchema } from './events.validation.js';
import { successResponse, paginatedResponse, notFoundResponse } from '../../shared/utils/response.js';
import { HTTP_STATUS } from '../../shared/constants/index.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';
import { hasMinimumRole } from '../../middleware/rbac.middleware.js';
import { approvalsService } from '../approvals/approvals.service.js';

export class EventsController {
    // Public: Get all approved events
    async getEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const filters = eventFiltersSchema.parse(req.query);
            const isAuthenticated = !!req.user;
            const canViewUnapproved = req.user && hasMinimumRole(req.user.role, 'secretary');

            const { events, total, page, limit } = await eventsService.getEvents(
                filters,
                !canViewUnapproved
            );

            paginatedResponse(res, events, page, limit, total);
        } catch (error) {
            next(error);
        }
    }

    // Public: Get single event by ID
    async getEventById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const canViewUnapproved = req.user && hasMinimumRole(req.user.role, 'secretary');

            const event = await eventsService.getEventById(id, canViewUnapproved);

            if (!event) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            // Public users can only see approved events
            if (!event.isApproved && !canViewUnapproved) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            successResponse(res, event);
        } catch (error) {
            next(error);
        }
    }

    // Protected: Create new event
    async createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const input = createEventSchema.parse(req.body);
            const event = await eventsService.createEvent(input, req.user!.id);

            // Create pending approval record for history tracking
            await approvalsService.createPendingEventApproval(event.id, req.user!.id);

            // Audit log
            await createAuditLog(req, {
                action: 'create',
                entityType: 'event',
                entityId: event.id,
                eventId: event.id,
                newValues: event as any,
            });

            successResponse(res, event, HTTP_STATUS.CREATED);
        } catch (error) {
            next(error);
        }
    }

    // Protected: Update event
    async updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const input = updateEventSchema.parse(req.body);

            const oldEvent = await eventsService.getEventById(id);
            if (!oldEvent) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            const event = await eventsService.updateEvent(id, input);

            // Audit log
            await createAuditLog(req, {
                action: 'update',
                entityType: 'event',
                entityId: event.id,
                eventId: event.id,
                oldValues: oldEvent as any,
                newValues: event as any,
            });

            successResponse(res, event);
        } catch (error) {
            next(error);
        }
    }

    // Protected: Delete event
    async deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;

            const oldEvent = await eventsService.getEventById(id);
            if (!oldEvent) {
                notFoundResponse(res, 'Event not found');
                return;
            }

            await eventsService.deleteEvent(id);

            // Audit log
            await createAuditLog(req, {
                action: 'delete',
                entityType: 'event',
                entityId: id,
                oldValues: oldEvent as any,
            });

            successResponse(res, { message: 'Event deleted successfully' });
        } catch (error) {
            next(error);
        }
    }

    // Protected: Get pending events for approval
    async getPendingEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const user = req.user!;

            // Secretary can only see their category, others see all
            const category = user.role === 'secretary' ? user.category : undefined;

            const events = await eventsService.getPendingEvents(category || undefined);

            successResponse(res, events);
        } catch (error) {
            next(error);
        }
    }

    // Protected: Get user's own events
    async getMyEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const filters = eventFiltersSchema.parse(req.query);
            const { events, total, page, limit } = await eventsService.getEventsByCreator(
                req.user!.id,
                filters
            );

            paginatedResponse(res, events, page, limit, total);
        } catch (error) {
            next(error);
        }
    }
}

export const eventsController = new EventsController();
