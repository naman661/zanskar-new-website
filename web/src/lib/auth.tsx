'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { api } from '@/lib/api';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    hasRole: (role: string) => boolean;
    hasMinRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ROLE_HIERARCHY: Record<string, number> = {
    rep: 1,
    secretary: 2,
    house_secretary: 3,
    warden: 4,
    admin: 5,
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load user on mount
        const loadUser = async () => {
            api.loadStoredToken();
            try {
                const response = await api.getMe();
                if (response.success && response.data) {
                    setUser(response.data.user);
                }
            } catch {
                api.clearTokens();
            } finally {
                setIsLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (email: string, password: string) => {
        const response = await api.login(email, password);
        if (response.success && response.data) {
            api.setTokens(response.data.token, response.data.refreshToken);
            setUser(response.data.user);
        } else {
            throw new Error(response.error?.message || 'Login failed');
        }
    };

    const logout = async () => {
        try {
            await api.logout();
        } finally {
            api.clearTokens();
            setUser(null);
        }
    };

    const hasRole = (role: string) => {
        return user?.role === role;
    };

    const hasMinRole = (role: string) => {
        if (!user) return false;
        return ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[role];
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                logout,
                hasRole,
                hasMinRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
