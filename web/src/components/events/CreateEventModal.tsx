'use client';

import { useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';

interface CreateEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
}

export default function CreateEventModal({ isOpen, onClose, onSuccess }: CreateEventModalProps) {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [allCategories, setAllCategories] = useState<Category[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        categoryId: '',
        eventDate: '',
        startTime: '',
        endTime: '',
        venue: '',
    });

    // Filter categories based on user role - secretaries can only see their category
    const categories = useMemo(() => {
        if (!user) return allCategories;

        // Secretaries can only create events for their assigned category
        if (user.role === 'secretary' && user.category) {
            return allCategories.filter(cat => cat.slug === user.category);
        }

        // Other roles can create events for any category
        return allCategories;
    }, [allCategories, user]);

    // Auto-select category if secretary has only one option
    useEffect(() => {
        if (categories.length === 1 && !formData.categoryId) {
            setFormData(prev => ({ ...prev, categoryId: categories[0].id }));
        }
    }, [categories, formData.categoryId]);

    // Fetch categories when modal opens
    useEffect(() => {
        if (isOpen && allCategories.length === 0) {
            fetchCategories();
        }
    }, [isOpen]);

    const fetchCategories = async () => {
        try {
            const response = await api.getCategories();
            if (response.success && response.data) {
                setAllCategories(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    if (!isOpen) return null;

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        }
        if (!formData.categoryId) {
            newErrors.categoryId = 'Category is required';
        }
        if (!formData.eventDate) {
            newErrors.eventDate = 'Event date is required';
        }
        if (!formData.startTime) {
            newErrors.startTime = 'Start time is required';
        }
        if (!formData.venue.trim()) {
            newErrors.venue = 'Venue/Location is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            setIsLoading(true);
            const response = await api.createEvent({
                title: formData.title,
                description: formData.description || undefined,
                categoryId: formData.categoryId,
                eventDate: formData.eventDate,
                startTime: formData.startTime ? `${formData.eventDate}T${formData.startTime}:00` : undefined,
                endTime: formData.endTime ? `${formData.eventDate}T${formData.endTime}:00` : undefined,
                venue: formData.venue,
            });

            if (response.success) {
                // Reset form
                setFormData({
                    title: '',
                    description: '',
                    categoryId: '',
                    eventDate: '',
                    startTime: '',
                    endTime: '',
                    venue: '',
                });
                setErrors({});
                onSuccess();
            }
        } catch (error: any) {
            console.error('Failed to create event:', error);
            setErrors({ submit: error.response?.data?.error?.message || 'Failed to create event' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when field is edited
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 transition-opacity animate-fade-in"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl animate-slide-up">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Create New Event</h2>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
                        {/* Submit error */}
                        {errors.submit && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {errors.submit}
                            </div>
                        )}

                        {/* Title */}
                        <Input
                            id="title"
                            name="title"
                            label="Event Title"
                            placeholder="Enter event title"
                            value={formData.title}
                            onChange={handleChange}
                            error={errors.title}
                        />

                        {/* Description */}
                        <div className="space-y-1">
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                                Description (Optional)
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                placeholder="Enter event description"
                                value={formData.description}
                                onChange={handleChange}
                                className="block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 focus:border-primary-500 focus:ring-primary-200"
                            />
                        </div>

                        {/* Category */}
                        <div className="space-y-1">
                            <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
                                Category
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                className={cn(
                                    "block w-full rounded-lg border px-4 py-2.5 text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0",
                                    errors.categoryId
                                        ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                                        : "border-gray-300 focus:border-primary-500 focus:ring-primary-200"
                                )}
                            >
                                <option value="">Select a category</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.categoryId && <p className="text-sm text-red-600">{errors.categoryId}</p>}
                        </div>

                        {/* Date and Time Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Input
                                id="eventDate"
                                name="eventDate"
                                type="date"
                                label="Event Date"
                                value={formData.eventDate}
                                onChange={handleChange}
                                error={errors.eventDate}
                            />
                            <Input
                                id="startTime"
                                name="startTime"
                                type="time"
                                label="Start Time"
                                value={formData.startTime}
                                onChange={handleChange}
                                error={errors.startTime}
                            />
                            <Input
                                id="endTime"
                                name="endTime"
                                type="time"
                                label="End Time"
                                helperText="Optional"
                                value={formData.endTime}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Venue */}
                        <Input
                            id="venue"
                            name="venue"
                            label="Venue / Location"
                            placeholder="Enter event venue"
                            value={formData.venue}
                            onChange={handleChange}
                            error={errors.venue}
                        />

                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" isLoading={isLoading}>
                                Create Event
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
