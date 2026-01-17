import { UserRole, EventCategory, EventStatus, ApprovalAction, AuditAction, EntityType } from '@prisma/client';

// Re-export Prisma enums for convenience
export { UserRole, EventCategory, EventStatus, ApprovalAction, AuditAction, EntityType };

// User types
export interface UserPayload {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    category: EventCategory | null;
}

export interface JwtPayload extends UserPayload {
    iat: number;
    exp: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
    };
    meta?: PaginationMeta;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginationQuery {
    page?: number;
    limit?: number;
}

// Event types
export interface EventFilters extends PaginationQuery {
    category?: EventCategory;
    status?: EventStatus;
    approved?: boolean;
    fromDate?: Date;
    toDate?: Date;
}

export interface CreateEventInput {
    categoryId: string;
    title: string;
    description?: string;
    eventDate: Date;
    startTime?: Date;
    endTime?: Date;
    venue?: string;
}

export interface UpdateEventInput {
    title?: string;
    description?: string;
    eventDate?: Date;
    startTime?: Date;
    endTime?: Date;
    venue?: string;
    status?: EventStatus;
}

// Result types
export interface CreateResultInput {
    position: number;
    participantName: string;
    achievement?: string;
    remarks?: string;
}

export interface UpdateResultInput {
    position?: number;
    participantName?: string;
    achievement?: string;
    remarks?: string;
}

// Approval types
export interface ApprovalInput {
    action: 'approve' | 'reject';
    remarks?: string;
}

// Audit types
export interface AuditLogInput {
    userId?: string;
    eventId?: string;
    action: AuditAction;
    entityType: EntityType;
    entityId: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
}
