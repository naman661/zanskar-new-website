// User types
export type UserRole = 'rep' | 'secretary' | 'house_secretary' | 'warden' | 'admin';
export type EventCategory = 'cultural' | 'sports' | 'technical';
export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    category: EventCategory | null;
}

export interface AuthResponse {
    user: User;
    token: string;
    refreshToken: string;
}

// Event types
export interface Category {
    id: string;
    name: string;
    slug: EventCategory;
    description?: string;
}

export interface Event {
    id: string;
    categoryId: string;
    category: Category;
    createdById?: string;
    createdBy?: { id: string; name: string };
    title: string;
    description?: string;
    eventDate: string;
    startTime?: string;
    endTime?: string;
    venue?: string;
    status: EventStatus;
    isApproved: boolean;
    approvedBy?: { id: string; name: string };
    approvedAt?: string;
    results?: Result[];
    createdAt: string;
    updatedAt: string;
}

export interface Result {
    id: string;
    eventId: string;
    createdById?: string;
    createdBy?: { id: string; name: string };
    position: number;
    participantName: string;
    achievement?: string;
    remarks?: string;
    isApproved: boolean;
    approvedBy?: { id: string; name: string };
    approvedAt?: string;
    createdAt: string;
}

export interface Approval {
    id: string;
    eventId?: string;
    resultId?: string;
    approverId?: string;
    event?: { id: string; title: string };
    result?: { id: string; participantName: string; position: number };
    approver?: { id: string; name: string; role: UserRole };
    entityType: 'event' | 'result';
    action: 'approved' | 'rejected' | 'pending';
    remarks?: string;
    createdAt: string;
}

export interface AuditLog {
    id: string;
    userId?: string;
    eventId?: string;
    user?: { id: string; name: string; role: UserRole };
    event?: { id: string; title: string };
    action: 'create' | 'update' | 'delete' | 'approve' | 'reject';
    entityType: 'event' | 'result';
    entityId: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
    createdAt: string;
}

// API Response types
export interface ApiResponse<T> {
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

// Form input types
export interface LoginInput {
    email: string;
    password: string;
}

export interface CreateEventInput {
    categoryId: string;
    title: string;
    description?: string;
    eventDate: string;
    startTime?: string;
    endTime?: string;
    venue?: string;
}

export interface CreateResultInput {
    position: number;
    participantName: string;
    achievement?: string;
    remarks?: string;
}
