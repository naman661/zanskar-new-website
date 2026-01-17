'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Calendar, Trophy, Cpu } from 'lucide-react';
import EventCard from '@/components/events/EventCard';
import EventTabs from '@/components/events/EventTabs';
import { api } from '@/lib/api';
import { Event, EventCategory } from '@/types';
import { getCategoryGradient } from '@/lib/utils';

const categoryInfo: Record<EventCategory, { name: string; icon: typeof Calendar; description: string }> = {
    cultural: {
        name: 'Cultural',
        icon: Calendar,
        description: 'Celebrating art, music, dance, and the diverse cultural heritage of our hostel community.',
    },
    sports: {
        name: 'Sports',
        icon: Trophy,
        description: 'Compete, excel, and build team spirit through various sporting events and tournaments.',
    },
    technical: {
        name: 'Technical',
        icon: Cpu,
        description: 'Innovate and learn through hackathons, workshops, tech talks, and hands-on projects.',
    },
};

const tabs = [
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'ongoing', label: 'Ongoing' },
    { id: 'completed', label: 'Past Events' },
];

export default function CategoryPage() {
    const params = useParams();
    const category = params.category as EventCategory;
    const info = categoryInfo[category];
    const Icon = info?.icon || Calendar;

    const [activeTab, setActiveTab] = useState('upcoming');
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            setIsLoading(true);
            try {
                const response = await api.getEvents({
                    category,
                    status: activeTab,
                    approved: 'true',
                });
                if (response.success && response.data) {
                    setEvents(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch events:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, [category, activeTab]);

    if (!info) {
        return <div>Category not found</div>;
    }

    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <section className={`bg-gradient-to-br ${getCategoryGradient(category)} py-16 lg:py-20`}>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Icon className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-white text-center mb-4">
                        {info.name} Events
                    </h1>
                    <p className="text-lg text-white/80 text-center max-w-2xl mx-auto">
                        {info.description}
                    </p>
                </div>
            </section>

            {/* Events List */}
            <section className="py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <EventTabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

                    <div className="mt-8">
                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse" />
                                ))}
                            </div>
                        ) : events.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {events.map((event) => (
                                    <EventCard key={event.id} event={event} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                    <Icon className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
                                <p className="text-gray-500">
                                    {activeTab === 'upcoming'
                                        ? 'No upcoming events at the moment. Check back soon!'
                                        : activeTab === 'ongoing'
                                            ? 'No events happening right now.'
                                            : 'No past events to show.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
