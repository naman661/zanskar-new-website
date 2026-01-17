import { Request, Response, NextFunction } from 'express';
import { UserRole, EventCategory } from '@prisma/client';
import { ROLE_PERMISSIONS, ROLE_HIERARCHY, PERMISSIONS } from '../shared/constants/index.js';
import { forbiddenResponse } from '../shared/utils/response.js';
import prisma from '../config/database.js';

type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Check if user has a specific permission
export function hasPermission(role: UserRole, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[role];
    return permissions.includes(permission);
}

// Check if user role is at least the specified level
export function hasMinimumRole(userRole: UserRole, requiredRole: UserRole): boolean {
    return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

// Check if user can access a specific category
export function canAccessCategory(
    userRole: UserRole,
    userCategory: EventCategory | null,
    targetCategory: EventCategory
): boolean {
    // Warden, House Secretary, and Admin can access all categories
    if (hasMinimumRole(userRole, 'house_secretary')) {
        return true;
    }

    // Secretary and Rep can only access their own category
    return userCategory === targetCategory;
}

// Middleware to require authentication
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
        forbiddenResponse(res, 'Authentication required');
        return;
    }
    next();
}

// Middleware to require a specific role or higher
export function requireRole(...roles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            forbiddenResponse(res, 'Authentication required');
            return;
        }

        const hasRole = roles.some(role => hasMinimumRole(req.user!.role, role));

        if (!hasRole) {
            forbiddenResponse(res, 'Insufficient permissions');
            return;
        }

        next();
    };
}

// Middleware to check specific permission
export function requirePermission(permission: Permission) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            forbiddenResponse(res, 'Authentication required');
            return;
        }

        if (!hasPermission(req.user.role, permission)) {
            forbiddenResponse(res, 'Permission denied');
            return;
        }

        next();
    };
}

// Middleware to check ownership or category access for events
export async function requireEventAccess(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.user) {
            forbiddenResponse(res, 'Authentication required');
            return;
        }

        const eventId = req.params.id || req.params.eventId;
        if (!eventId) {
            forbiddenResponse(res, 'Event ID required');
            return;
        }

        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: { category: true },
        });

        if (!event) {
            forbiddenResponse(res, 'Event not found');
            return;
        }

        const user = req.user;

        // Warden and House Secretary have full access
        if (hasMinimumRole(user.role, 'house_secretary')) {
            next();
            return;
        }

        // Secretary can access events in their category
        if (user.role === 'secretary') {
            if (canAccessCategory(user.role, user.category, event.category.slug as EventCategory)) {
                next();
                return;
            }
        }

        // Rep can only access their own events
        if (user.role === 'rep') {
            if (event.createdById === user.id) {
                next();
                return;
            }
        }

        forbiddenResponse(res, 'Access denied to this event');
    } catch (error) {
        next(error);
    }
}

// Middleware to check if user can approve (Secretary+)
export function requireApprovalAccess(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
        forbiddenResponse(res, 'Authentication required');
        return;
    }

    if (!hasMinimumRole(req.user.role, 'secretary')) {
        forbiddenResponse(res, 'Only secretaries and above can view approvals');
        return;
    }

    next();
}

// Middleware to check if user can perform approval actions (House Secretary+)
export function requireApprovalActionAccess(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
        forbiddenResponse(res, 'Authentication required');
        return;
    }

    if (!hasMinimumRole(req.user.role, 'house_secretary')) {
        forbiddenResponse(res, 'Only House Secretary and Warden can approve or reject');
        return;
    }

    next();
}
