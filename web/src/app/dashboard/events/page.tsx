'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Calendar, MapPin, Clock, CheckCircle, AlertCircle, Eye, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Event } from '@/types';
import { formatDate, formatTime, getApprovalStatusColor, getCategoryGradient } from '@/lib/utils';
import CreateEventModal from '@/components/events/CreateEventModal';

type TabFilter = 'all' | 'pending' | 'approved';

export default function MyEventsPage() {
    const router = useRouter();
    const { user, isLoading: authLoading, isAuthenticated } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<TabFilter>('all');
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchEvents();
        }
    }, [isAuthenticated]);

    const fetchEvents = async () => {
        try {
            setIsLoading(true);
            const response = await api.getMyEvents();
            if (response.success && response.data) {
                // Sort by ascending occurrence time (earliest first)
                const sortedEvents = [...response.data].sort((a, b) =>
                    new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
                );
                setEvents(sortedEvents);
            }
        } catch (error) {
            console.error('Failed to fetch events:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredEvents = useMemo(() => {
        switch (activeTab) {
            case 'pending':
                return events.filter(e => !e.isApproved);
            case 'approved':
                return events.filter(e => e.isApproved);
            default:
                return events;
        }
    }, [events, activeTab]);

    const tabCounts = useMemo(() => ({
        all: events.length,
        pending: events.filter(e => !e.isApproved).length,
        approved: events.filter(e => e.isApproved).length,
    }), [events]);

    const handleEventCreated = () => {
        setIsModalOpen(false);
        fetchEvents();
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="py-8 animate-fade-in">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">My Events</h1>
                            <p className="text-gray-600 mt-1">
                                Manage and track your submitted events
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tab Filters */}
                <div className="mb-6">
                    <div className="flex gap-2">
                        {(['all', 'pending', 'approved'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === tab
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {tab === 'all' ? 'All' : tab === 'pending' ? 'Pending' : 'Approved'}
                                <span className={`px-1.5 py-0.5 rounded text-xs ${activeTab === tab
                                    ? 'bg-white/20'
                                    : 'bg-gray-200'
                                    }`}>
                                    {tabCounts[tab]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content - Button on left, cards in grid */}
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left Side - Create Button */}
                    <div className="lg:w-72 flex-shrink-0">
                        <Card variant="gradient" padding="lg" className="sticky top-4">
                            <div className="text-center">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mx-auto mb-4">
                                    <Plus className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-2">Create New Event</h3>
                                <p className="text-sm text-gray-600 mb-4">
                                    Submit a new event for approval
                                </p>
                                <Button onClick={() => setIsModalOpen(true)} className="w-full">
                                    <Plus className="w-4 h-4 mr-2" />
                                    New Event
                                </Button>
                            </div>

                            {/* Status Legend */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Status Guide</h4>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                                        <span className="text-gray-600">Pending Approval</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                        <span className="text-gray-600">Approved</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Right Side - Event Cards */}
                    <div className="flex-1">
                        {filteredEvents.length === 0 ? (
                            <Card variant="default" padding="lg" className="text-center">
                                <div className="py-12">
                                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                                        {activeTab === 'all' ? 'No events yet' : `No ${activeTab} events`}
                                    </h3>
                                    <p className="text-gray-600 mb-4">
                                        {activeTab === 'all'
                                            ? 'Create your first event to get started'
                                            : activeTab === 'pending'
                                                ? 'All your events have been reviewed'
                                                : 'No approved events yet'}
                                    </p>
                                    {activeTab === 'all' && (
                                        <Button onClick={() => setIsModalOpen(true)}>
                                            <Plus className="w-4 h-4 mr-2" />
                                            Create Event
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {filteredEvents.map((event) => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        onViewDetails={() => setSelectedEvent(event)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Create Event Modal */}
            <CreateEventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleEventCreated}
            />

            {/* Event Details Modal */}
            {selectedEvent && (
                <EventDetailsModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                />
            )}
        </div>
    );
}

// Event Details Modal
function EventDetailsModal({ event, onClose }: { event: Event; onClose: () => void }) {
    const isApproved = event.isApproved;
    const statusColor = getApprovalStatusColor(isApproved);
    const categoryVariant = event.category?.slug as 'cultural' | 'sports' | 'technical';

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 transition-opacity animate-fade-in"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl animate-slide-up overflow-hidden">
                    {/* Category banner */}
                    <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(event.category?.slug || 'cultural')}`} />

                    {/* Header */}
                    <div className="flex items-start justify-between px-6 py-4 border-b border-gray-200">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                {event.category && (
                                    <Badge variant={categoryVariant} size="sm">
                                        {event.category.name}
                                    </Badge>
                                )}
                                <Badge className={statusColor} size="sm">
                                    <span className="flex items-center gap-1">
                                        {isApproved ? (
                                            <>
                                                <CheckCircle className="w-3 h-3" />
                                                Approved
                                            </>
                                        ) : (
                                            <>
                                                <AlertCircle className="w-3 h-3" />
                                                Pending
                                            </>
                                        )}
                                    </span>
                                </Badge>
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">{event.title}</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-5 space-y-5">
                        {/* Description */}
                        {event.description && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                                <p className="text-gray-600 whitespace-pre-wrap">{event.description}</p>
                            </div>
                        )}

                        {/* Event Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                <Calendar className="w-5 h-5 mr-3 text-primary-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Date</p>
                                    <p className="font-medium text-gray-900">{formatDate(event.eventDate)}</p>
                                </div>
                            </div>

                            {event.startTime && (
                                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                    <Clock className="w-5 h-5 mr-3 text-primary-500" />
                                    <div>
                                        <p className="text-xs text-gray-500">Time</p>
                                        <p className="font-medium text-gray-900">
                                            {formatTime(event.startTime)}
                                            {event.endTime && ` - ${formatTime(event.endTime)}`}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {event.venue && (
                                <div className="flex items-center p-3 bg-gray-50 rounded-lg sm:col-span-2">
                                    <MapPin className="w-5 h-5 mr-3 text-primary-500" />
                                    <div>
                                        <p className="text-xs text-gray-500">Venue</p>
                                        <p className="font-medium text-gray-900">{event.venue}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                        <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                            Close
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Event Card Component with approval status
function EventCard({ event, onViewDetails }: { event: Event; onViewDetails: () => void }) {
    const isApproved = event.isApproved;
    const statusColor = getApprovalStatusColor(isApproved);
    const categoryVariant = event.category?.slug as 'cultural' | 'sports' | 'technical';

    return (
        <Card variant="hover" padding="none" className="overflow-hidden">
            {/* Category banner */}
            <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(event.category?.slug || 'cultural')}`} />

            <div className="p-5">
                {/* Header with Status Badge */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            {event.category && (
                                <Badge variant={categoryVariant} size="sm">
                                    {event.category.name}
                                </Badge>
                            )}
                            {/* Approval Status Badge */}
                            <Badge className={statusColor} size="sm">
                                <span className="flex items-center gap-1">
                                    {isApproved ? (
                                        <>
                                            <CheckCircle className="w-3 h-3" />
                                            Approved
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle className="w-3 h-3" />
                                            Pending
                                        </>
                                    )}
                                </span>
                            </Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {event.title}
                        </h3>
                    </div>
                </div>

                {/* Description */}
                {event.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {event.description}
                    </p>
                )}

                {/* Meta info */}
                <div className="space-y-2 text-sm text-gray-500">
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
                </div>

                {/* Footer with View Details button */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <p className="text-xs text-gray-400">
                        Created: {formatDate(event.createdAt)}
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onViewDetails}
                        className="text-primary-600 border-primary-300 hover:bg-primary-50"
                    >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                    </Button>
                </div>
            </div>
        </Card>
    );
}
