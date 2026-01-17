import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatTime(timeString: string): string {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function getStatusColor(status: string): string {
    switch (status) {
        case 'upcoming':
            return 'bg-blue-100 text-blue-800';
        case 'ongoing':
            return 'bg-green-100 text-green-800';
        case 'completed':
            return 'bg-gray-100 text-gray-800';
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

export function getCategoryColor(category: string): string {
    switch (category) {
        case 'cultural':
            return 'bg-amber-500';
        case 'sports':
            return 'bg-emerald-500';
        case 'technical':
            return 'bg-indigo-500';
        default:
            return 'bg-gray-500';
    }
}

export function getCategoryGradient(category: string): string {
    switch (category) {
        case 'cultural':
            return 'from-amber-500 to-orange-600';
        case 'sports':
            return 'from-emerald-500 to-teal-600';
        case 'technical':
            return 'from-indigo-500 to-purple-600';
        default:
            return 'from-gray-500 to-gray-600';
    }
}

export function getRoleBadgeColor(role: string): string {
    switch (role) {
        case 'warden':
            return 'bg-purple-100 text-purple-800';
        case 'house_secretary':
            return 'bg-blue-100 text-blue-800';
        case 'secretary':
            return 'bg-green-100 text-green-800';
        case 'rep':
            return 'bg-gray-100 text-gray-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

export function formatRole(role: string): string {
    switch (role) {
        case 'house_secretary':
            return 'House Secretary';
        case 'rep':
            return 'Representative';
        default:
            return role.charAt(0).toUpperCase() + role.slice(1);
    }
}

export function getApprovalStatusColor(isApproved: boolean): string {
    return isApproved
        ? 'bg-green-100 text-green-800'  // Approved
        : 'bg-amber-100 text-amber-800'; // Pending
}
