'use client';

import { useState } from 'react';
import { Calendar, MapPin, Clock, Trophy, Eye, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Event } from '@/types';
import { formatDate, formatTime, getStatusColor, getCategoryGradient } from '@/lib/utils';

interface EventCardProps {
    event: Event;
    showCategory?: boolean;
}

export default function EventCard({ event, showCategory = false }: EventCardProps) {
    const [showModal, setShowModal] = useState(false);
    const categoryVariant = event.category.slug as 'cultural' | 'sports' | 'technical';

    return (
        <>
            <Card variant="hover" padding="none" className="overflow-hidden group">
                {/* Category banner */}
                <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(event.category.slug)}`} />

                <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                {showCategory && (
                                    <Badge variant={categoryVariant} size="sm">
                                        {event.category.name}
                                    </Badge>
                                )}
                                <Badge
                                    variant={event.status === 'ongoing' ? 'success' : event.status === 'upcoming' ? 'info' : 'default'}
                                    size="sm"
                                >
                                    {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                                </Badge>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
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

                    {/* Results preview */}
                    {event.status === 'completed' && event.results && event.results.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center text-sm text-gray-600 mb-2">
                                <Trophy className="w-4 h-4 mr-2 text-amber-500" />
                                <span className="font-medium">Results</span>
                            </div>
                            <div className="space-y-1">
                                {event.results.slice(0, 3).map((result) => (
                                    <div key={result.id} className="flex items-center text-sm">
                                        <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-medium mr-2">
                                            {result.position}
                                        </span>
                                        <span className="text-gray-700">{result.participantName}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* View Details button */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowModal(true)}
                            className="text-primary-600 border-primary-300 hover:bg-primary-50"
                        >
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Event Details Modal */}
            {showModal && (
                <EventDetailsModal
                    event={event}
                    onClose={() => setShowModal(false)}
                />
            )}
        </>
    );
}

// Event Details Modal Component
function EventDetailsModal({ event, onClose }: { event: Event; onClose: () => void }) {
    const categoryVariant = event.category.slug as 'cultural' | 'sports' | 'technical';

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
                    <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(event.category.slug)}`} />

                    {/* Header */}
                    <div className="flex items-start justify-between px-6 py-4 border-b border-gray-200">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <Badge variant={categoryVariant} size="sm">
                                    {event.category.name}
                                </Badge>
                                <Badge
                                    variant={event.status === 'ongoing' ? 'success' : event.status === 'upcoming' ? 'info' : 'default'}
                                    size="sm"
                                >
                                    {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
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

                        {/* Results if completed */}
                        {event.status === 'completed' && event.results && event.results.length > 0 && (
                            <div>
                                <div className="flex items-center text-sm text-gray-700 mb-3">
                                    <Trophy className="w-5 h-5 mr-2 text-amber-500" />
                                    <span className="font-medium">Results</span>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                                    {event.results.map((result) => (
                                        <div key={result.id} className="flex items-center">
                                            <span className="w-8 h-8 rounded-full bg-white text-gray-700 flex items-center justify-center text-sm font-semibold mr-3 shadow-sm">
                                                {result.position}
                                            </span>
                                            <span className="text-gray-900 font-medium">{result.participantName}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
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
