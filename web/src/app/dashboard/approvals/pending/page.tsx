'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Calendar, MapPin, Clock, AlertCircle, User } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Event } from '@/types';
import { formatDate, formatTime, getCategoryGradient } from '@/lib/utils';

export default function PendingApprovalsPage() {
    const router = useRouter();
    const { user, isLoading: authLoading, isAuthenticated, hasMinRole } = useAuth();
    const [pendingEvents, setPendingEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [remarks, setRemarks] = useState<Record<string, string>>({});

    // Only house_secretary and warden can approve/reject
    const canApprove = hasMinRole('house_secretary');

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
        // Secretary can view pending, but only house_secretary+ can approve
        if (!authLoading && user && !hasMinRole('secretary')) {
            router.push('/dashboard');
        }
    }, [authLoading, isAuthenticated, user, router, hasMinRole]);

    useEffect(() => {
        if (isAuthenticated && hasMinRole('secretary')) {
            fetchPendingApprovals();
        }
    }, [isAuthenticated, hasMinRole]);

    const fetchPendingApprovals = async () => {
        try {
            setIsLoading(true);
            const response = await api.getPendingApprovals();
            if (response.success && response.data) {
                setPendingEvents(response.data.events || []);
            }
        } catch (error) {
            console.error('Failed to fetch pending approvals:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApprove = async (eventId: string) => {
        try {
            setActionLoading(eventId);
            await api.approveEvent(eventId, remarks[eventId]);
            // Remove from list
            setPendingEvents(prev => prev.filter(e => e.id !== eventId));
            setRemarks(prev => ({ ...prev, [eventId]: '' }));
        } catch (error) {
            console.error('Failed to approve event:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (eventId: string) => {
        try {
            setActionLoading(eventId);
            await api.rejectEvent(eventId, remarks[eventId]);
            // Remove from list
            setPendingEvents(prev => prev.filter(e => e.id !== eventId));
            setRemarks(prev => ({ ...prev, [eventId]: '' }));
        } catch (error) {
            console.error('Failed to reject event:', error);
        } finally {
            setActionLoading(null);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!user || !hasMinRole('secretary')) return null;

    return (
        <div className="py-8 animate-fade-in">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <AlertCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
                            <p className="text-gray-600">
                                Review and approve submitted events
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pending Events List */}
                {pendingEvents.length === 0 ? (
                    <Card variant="default" padding="lg" className="text-center">
                        <div className="py-12">
                            <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                All caught up!
                            </h3>
                            <p className="text-gray-600">
                                No pending events waiting for approval
                            </p>
                        </div>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pendingEvents.map((event) => (
                            <PendingEventCard
                                key={event.id}
                                event={event}
                                remarks={remarks[event.id] || ''}
                                onRemarksChange={(value) => setRemarks(prev => ({ ...prev, [event.id]: value }))}
                                onApprove={() => handleApprove(event.id)}
                                onReject={() => handleReject(event.id)}
                                isLoading={actionLoading === event.id}
                                canApprove={canApprove}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

interface PendingEventCardProps {
    event: Event;
    remarks: string;
    onRemarksChange: (value: string) => void;
    onApprove: () => void;
    onReject: () => void;
    isLoading: boolean;
    canApprove: boolean;
}

function PendingEventCard({
    event,
    remarks,
    onRemarksChange,
    onApprove,
    onReject,
    isLoading,
    canApprove
}: PendingEventCardProps) {
    const categoryVariant = event.category?.slug as 'cultural' | 'sports' | 'technical';

    return (
        <Card variant="default" padding="none" className="overflow-hidden">
            {/* Category banner */}
            <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(event.category?.slug || 'cultural')}`} />

            <div className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                    {/* Event Details */}
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            {event.category && (
                                <Badge variant={categoryVariant} size="sm">
                                    {event.category.name}
                                </Badge>
                            )}
                            <Badge className="bg-amber-100 text-amber-700" size="sm">
                                Pending Review
                            </Badge>
                        </div>

                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {event.title}
                        </h3>

                        {event.description && (
                            <p className="text-gray-600 mb-4">{event.description}</p>
                        )}

                        {/* Meta info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-500">
                            <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                <span>{formatDate(event.eventDate)}</span>
                            </div>
                            {event.startTime && (
                                <div className="flex items-center">
                                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                    <span>{formatTime(event.startTime)}</span>
                                    {event.endTime && <span> - {formatTime(event.endTime)}</span>}
                                </div>
                            )}
                            {event.venue && (
                                <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                    <span>{event.venue}</span>
                                </div>
                            )}
                            {event.createdBy && (
                                <div className="flex items-center">
                                    <User className="w-4 h-4 mr-2 text-gray-400" />
                                    <span>Created by {event.createdBy.name}</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-3 text-xs text-gray-400">
                            Submitted: {formatDate(event.createdAt)}
                        </div>
                    </div>

                    {/* Action Panel - only for house_secretary/warden */}
                    {canApprove ? (
                        <div className="lg:w-72 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Remarks (Optional)
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="Add remarks..."
                                    value={remarks}
                                    onChange={(e) => onRemarksChange(e.target.value)}
                                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    onClick={onApprove}
                                    isLoading={isLoading}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                    <Check className="w-4 h-4 mr-1" />
                                    Approve
                                </Button>
                                <Button
                                    onClick={onReject}
                                    variant="outline"
                                    isLoading={isLoading}
                                    className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                                >
                                    <X className="w-4 h-4 mr-1" />
                                    Reject
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="lg:w-56 flex items-center justify-center">
                            <div className="text-center text-sm text-gray-500 p-4 bg-gray-50 rounded-lg">
                                <AlertCircle className="w-5 h-5 mx-auto mb-2 text-gray-400" />
                                Only House Secretary or Warden can approve events
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
}
