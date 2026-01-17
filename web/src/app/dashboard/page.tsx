'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard, Calendar, FileCheck, History,
    FileText, Users, ChevronRight, Clock, AlertCircle
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { formatRole, getRoleBadgeColor } from '@/lib/utils';

export default function DashboardPage() {
    const router = useRouter();
    const { user, isLoading, isAuthenticated, hasMinRole } = useAuth();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
    }, [isLoading, isAuthenticated, router]);

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!user) return null;

    const quickActions = [
        {
            name: 'My Events',
            href: '/dashboard/events',
            icon: Calendar,
            description: 'View and manage your events',
            color: 'bg-blue-500',
            roles: ['rep', 'secretary'],
        },
        {
            name: 'Pending Approvals',
            href: '/dashboard/approvals/pending',
            icon: Clock,
            description: 'Review items awaiting approval',
            color: 'bg-amber-500',
            roles: ['secretary', 'house_secretary', 'warden'],
        },
        {
            name: 'Approval History',
            href: '/dashboard/approvals/history',
            icon: History,
            description: 'View past approval decisions',
            color: 'bg-green-500',
            roles: ['secretary', 'house_secretary', 'warden'],
        },
        {
            name: 'Audit Logs',
            href: '/dashboard/audit',
            icon: FileText,
            description: 'System activity and changes',
            color: 'bg-purple-500',
            roles: ['house_secretary', 'warden'],
        },
        {
            name: 'User Management',
            href: '/dashboard/users',
            icon: Users,
            description: 'Manage system users',
            color: 'bg-red-500',
            roles: ['warden'],
        },
    ];

    const visibleActions = quickActions.filter(action =>
        action.roles.some(role => hasMinRole(role))
    );

    return (
        <div className="py-8 animate-fade-in">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Welcome, {user.name}!
                            </h1>
                            <div className="flex items-center gap-2">
                                <Badge className={getRoleBadgeColor(user.role)}>
                                    {formatRole(user.role)}
                                </Badge>
                                {user.category && (
                                    <Badge variant={user.category as any}>
                                        {user.category.charAt(0).toUpperCase() + user.category.slice(1)}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleActions.map((action) => {
                            const Icon = action.icon;
                            return (
                                <Link key={action.name} href={action.href}>
                                    <Card variant="hover" padding="md" className="h-full cursor-pointer group">
                                        <div className="flex items-start gap-4">
                                            <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center flex-shrink-0`}>
                                                <Icon className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                    {action.name}
                                                </h3>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {action.description}
                                                </p>
                                            </div>
                                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Create Event CTA (for Rep and Secretary) */}
                {hasMinRole('rep') && !hasMinRole('house_secretary') && (
                    <Card className="bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Create New Event</h3>
                                <p className="text-gray-600">Submit a new event for approval</p>
                            </div>
                            <Link href="/dashboard/events/new">
                                <Button>
                                    Create Event
                                    <ChevronRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}
