'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { History, Check, X, Calendar, FileText, Clock, MapPin, Plus, User } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { formatDate, formatTime, formatRole, getCategoryGradient } from '@/lib/utils';

interface ApprovalRecord {
    id: string;
    entityType: 'event' | 'result';
    action: 'approved' | 'rejected' | 'pending';
    remarks?: string;
    createdAt: string;
    event?: {
        id: string;
        title: string;
        description?: string;
        eventDate?: string;
        startTime?: string;
        endTime?: string;
        venue?: string;
        category?: {
            name: string;
            slug: string;
        };
        createdBy?: {
            id: string;
            name: string;
            role: string;
        };
    };
    result?: {
        id: string;
        participantName: string;
        position: number;
    };
    approver?: {
        id: string;
        name: string;
        role: string;
    };
}

export default function ApprovalHistoryPage() {
    const router = useRouter();
    const { user, isLoading: authLoading, isAuthenticated, hasMinRole } = useAuth();
    const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'event' | 'result'>('all');

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
        if (!authLoading && user && !hasMinRole('secretary')) {
            router.push('/dashboard');
        }
    }, [authLoading, isAuthenticated, user, router, hasMinRole]);

    useEffect(() => {
        if (isAuthenticated && hasMinRole('secretary')) {
            fetchApprovalHistory();
        }
    }, [isAuthenticated, hasMinRole, page, filter]);

    const fetchApprovalHistory = async () => {
        try {
            setIsLoading(true);
            const params: Record<string, string> = {
                page: page.toString(),
                limit: '20',
            };
            if (filter !== 'all') {
                params.entityType = filter;
            }
            const response = await api.getApprovalHistory(params);
            if (response.success && response.data) {
                setApprovals(response.data as any);
                setTotal((response as any).total || 0);
            }
        } catch (error) {
            console.error('Failed to fetch approval history:', error);
        } finally {
            setIsLoading(false);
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
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                            <History className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Approval History</h1>
                            <p className="text-gray-600">
                                View event submissions and approval decisions
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6">
                    <div className="flex gap-2">
                        {(['all', 'event', 'result'] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => { setFilter(f); setPage(1); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {f === 'all' ? 'All' : f === 'event' ? 'Events' : 'Results'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Approval History List */}
                {approvals.length === 0 ? (
                    <Card variant="default" padding="lg" className="text-center">
                        <div className="py-12">
                            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                No approval history
                            </h3>
                            <p className="text-gray-600">
                                Event submissions and decisions will appear here
                            </p>
                        </div>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {approvals.map((approval) => (
                            <ApprovalHistoryCard key={approval.id} approval={approval} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {total > 20 && (
                    <div className="mt-6 flex justify-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Previous
                        </Button>
                        <span className="px-4 py-2 text-sm text-gray-600">
                            Page {page} of {Math.ceil(total / 20)}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => p + 1)}
                            disabled={page >= Math.ceil(total / 20)}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

function ApprovalHistoryCard({ approval }: { approval: ApprovalRecord }) {
    const isPending = approval.action === 'pending';
    const isApproved = approval.action === 'approved';
    const isRejected = approval.action === 'rejected';

    const entityName = approval.entityType === 'event'
        ? approval.event?.title
        : `${approval.result?.participantName} (Position ${approval.result?.position})`;

    // Determine icon and colors based on action
    const getActionStyle = () => {
        if (isPending) return { bg: 'bg-blue-100', icon: <Plus className="w-5 h-5 text-blue-600" /> };
        if (isApproved) return { bg: 'bg-green-100', icon: <Check className="w-5 h-5 text-green-600" /> };
        return { bg: 'bg-red-100', icon: <X className="w-5 h-5 text-red-600" /> };
    };

    const getActionBadge = () => {
        if (isPending) return { className: 'bg-blue-100 text-blue-700', label: 'Created' };
        if (isApproved) return { className: 'bg-green-100 text-green-700', label: 'Approved' };
        return { className: 'bg-red-100 text-red-700', label: 'Rejected' };
    };

    const { bg, icon } = getActionStyle();
    const badge = getActionBadge();
    const event = approval.event;
    const categorySlug = event?.category?.slug as 'cultural' | 'sports' | 'technical';

    return (
        <Card variant="hover" padding="none" className="overflow-hidden">
            {/* Category banner for events */}
            {event?.category && (
                <div className={`h-1.5 bg-gradient-to-r ${getCategoryGradient(categorySlug)}`} />
            )}

            <div className="p-4">
                <div className="flex items-start gap-4">
                    {/* Action Icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${bg}`}>
                        {icon}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Badge size="sm" className={badge.className}>
                                {badge.label}
                            </Badge>
                            <Badge size="sm" variant="default">
                                {approval.entityType === 'event' ? 'Event' : 'Result'}
                            </Badge>
                            {event?.category && (
                                <Badge size="sm" variant={categorySlug}>
                                    {event.category.name}
                                </Badge>
                            )}
                        </div>

                        <h3 className="font-semibold text-gray-900 text-lg">
                            {entityName || 'Unknown'}
                        </h3>

                        {/* Event metadata for event type */}
                        {approval.entityType === 'event' && event && (
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                                {event.eventDate && (
                                    <div className="flex items-center">
                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                        <span>{formatDate(event.eventDate)}</span>
                                    </div>
                                )}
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
                                {event.createdBy && isPending && (
                                    <div className="flex items-center">
                                        <User className="w-4 h-4 mr-2 text-gray-400" />
                                        <span>Created by {event.createdBy.name}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {approval.remarks && !isPending && (
                            <p className="text-sm text-gray-600 mt-2">
                                <span className="font-medium">Remarks:</span> {approval.remarks}
                            </p>
                        )}

                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                            {approval.approver && (
                                <span>
                                    {isPending ? 'By' : isApproved ? 'Approved by' : 'Rejected by'} {approval.approver.name} ({formatRole(approval.approver.role)})
                                </span>
                            )}
                            <span className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                {formatDate(approval.createdAt)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
