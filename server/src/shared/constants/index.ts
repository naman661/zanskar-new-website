import { UserRole, EventCategory } from '@prisma/client';

// Role hierarchy for permission checks
export const ROLE_HIERARCHY: Record<UserRole, number> = {
    rep: 1,
    secretary: 2,
    house_secretary: 3,
    warden: 4,
    admin: 5,
};

// Permission definitions
export const PERMISSIONS = {
    // Event permissions
    EVENTS_CREATE: 'events:create',
    EVENTS_READ_OWN: 'events:read:own',
    EVENTS_READ_CATEGORY: 'events:read:category',
    EVENTS_READ_ALL: 'events:read:all',
    EVENTS_UPDATE_OWN: 'events:update:own',
    EVENTS_UPDATE_CATEGORY: 'events:update:category',
    EVENTS_DELETE_CATEGORY: 'events:delete:category',
    EVENTS_DELETE_ALL: 'events:delete:all',

    // Result permissions
    RESULTS_CREATE: 'results:create',
    RESULTS_READ_OWN: 'results:read:own',
    RESULTS_READ_CATEGORY: 'results:read:category',
    RESULTS_READ_ALL: 'results:read:all',
    RESULTS_UPDATE_CATEGORY: 'results:update:category',

    // Approval permissions
    APPROVALS_CATEGORY: 'approvals:category',
    APPROVALS_ALL: 'approvals:all',
    APPROVALS_READ_ALL: 'approvals:read:all',

    // Audit permissions
    AUDIT_READ_CATEGORY: 'audit:read:category',
    AUDIT_READ_ALL: 'audit:read:all',

    // User management
    USERS_MANAGE: 'users:manage',
} as const;

// Role to permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
    rep: [
        PERMISSIONS.EVENTS_CREATE,
        PERMISSIONS.EVENTS_READ_OWN,
        PERMISSIONS.EVENTS_UPDATE_OWN,
        PERMISSIONS.RESULTS_CREATE,
        PERMISSIONS.RESULTS_READ_OWN,
    ],
    secretary: [
        PERMISSIONS.EVENTS_CREATE,
        PERMISSIONS.EVENTS_READ_CATEGORY,
        PERMISSIONS.EVENTS_UPDATE_CATEGORY,
        PERMISSIONS.EVENTS_DELETE_CATEGORY,
        PERMISSIONS.RESULTS_CREATE,
        PERMISSIONS.RESULTS_READ_CATEGORY,
        PERMISSIONS.RESULTS_UPDATE_CATEGORY,
        PERMISSIONS.APPROVALS_CATEGORY,
        PERMISSIONS.AUDIT_READ_CATEGORY,
    ],
    house_secretary: [
        PERMISSIONS.EVENTS_READ_ALL,
        PERMISSIONS.RESULTS_READ_ALL,
        PERMISSIONS.APPROVALS_ALL,
        PERMISSIONS.APPROVALS_READ_ALL,
        PERMISSIONS.AUDIT_READ_ALL,
    ],
    warden: [
        PERMISSIONS.EVENTS_READ_ALL,
        PERMISSIONS.EVENTS_DELETE_ALL,
        PERMISSIONS.RESULTS_READ_ALL,
        PERMISSIONS.APPROVALS_ALL,
        PERMISSIONS.APPROVALS_READ_ALL,
        PERMISSIONS.AUDIT_READ_ALL,
        PERMISSIONS.USERS_MANAGE,
    ],
    admin: [
        // Admin has all permissions
        ...Object.values(PERMISSIONS),
    ],
};

// HTTP Status codes
export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_ERROR: 500,
} as const;

// Error codes
export const ERROR_CODES = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    INVALID_TOKEN: 'INVALID_TOKEN',
} as const;

// Category slugs
export const CATEGORY_SLUGS: Record<EventCategory, string> = {
    cultural: 'cultural',
    sports: 'sports',
    technical: 'technical',
};
