'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
    Home, Calendar, Trophy, Cpu, Users, Utensils, Wrench,
    Menu, X, ChevronRight, LogIn
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import Button from '@/components/ui/Button';

const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Cultural', href: '/cultural', icon: Calendar },
    { name: 'Sports', href: '/sports', icon: Trophy },
    { name: 'Technical', href: '/technical', icon: Cpu },
    { name: 'Alumni', href: '/alumni', icon: Users },
    { name: 'Mess', href: '/mess', icon: Utensils },
    { name: 'Maintenance', href: '/maintenance', icon: Wrench },
];

export default function Header() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200">
            <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-lg">Z</span>
                        </div>
                        <span className="text-xl font-bold text-gray-900">Zanskar</span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden lg:flex lg:items-center lg:space-x-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== '/' && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-primary-50 text-primary-700'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    )}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center space-x-4">
                        {isAuthenticated ? (
                            <div className="hidden lg:flex items-center space-x-4">
                                <Link href="/dashboard">
                                    <Button variant="outline" size="sm">
                                        Dashboard
                                    </Button>
                                </Link>
                                <button
                                    onClick={() => logout()}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link href="/auth/login" className="hidden lg:block">
                                <Button size="sm">
                                    <LogIn className="w-4 h-4 mr-2" />
                                    Login
                                </Button>
                            </Link>
                        )}

                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden py-4 border-t border-gray-100 animate-slide-up">
                        <div className="space-y-1">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={cn(
                                            'flex items-center px-3 py-2 rounded-lg text-base font-medium',
                                            isActive
                                                ? 'bg-primary-50 text-primary-700'
                                                : 'text-gray-600 hover:bg-gray-50'
                                        )}
                                    >
                                        <Icon className="w-5 h-5 mr-3" />
                                        {item.name}
                                        <ChevronRight className="w-4 h-4 ml-auto" />
                                    </Link>
                                );
                            })}
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            {isAuthenticated ? (
                                <div className="space-y-2">
                                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                                        <Button className="w-full" variant="outline">
                                            Dashboard
                                        </Button>
                                    </Link>
                                    <Button className="w-full" variant="ghost" onClick={() => logout()}>
                                        Logout
                                    </Button>
                                </div>
                            ) : (
                                <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                                    <Button className="w-full">
                                        <LogIn className="w-4 h-4 mr-2" />
                                        Login
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
}
