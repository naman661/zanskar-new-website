import axios, { AxiosInstance, AxiosError } from 'axios';
import { ApiResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

class ApiClient {
    private client: AxiosInstance;
    private token: string | null = null;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Request interceptor to add auth token
        this.client.interceptors.request.use((config) => {
            if (this.token) {
                config.headers.Authorization = `Bearer ${this.token}`;
            }
            return config;
        });

        // Response interceptor for error handling
        this.client.interceptors.response.use(
            (response) => response,
            async (error: AxiosError<ApiResponse<unknown>>) => {
                if (error.response?.status === 401) {
                    // Token expired, try to refresh
                    const refreshToken = this.getRefreshToken();
                    if (refreshToken) {
                        try {
                            const response = await this.refreshToken(refreshToken);
                            if (response) {
                                this.setTokens(response.token, response.refreshToken);
                                // Retry the original request
                                const config = error.config!;
                                config.headers.Authorization = `Bearer ${response.token}`;
                                return this.client.request(config);
                            }
                        } catch {
                            this.clearTokens();
                        }
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    setToken(token: string | null) {
        this.token = token;
        if (token) {
            if (typeof window !== 'undefined') {
                localStorage.setItem('token', token);
            }
        }
    }

    setTokens(token: string, refreshToken: string) {
        this.setToken(token);
        if (typeof window !== 'undefined') {
            localStorage.setItem('refreshToken', refreshToken);
        }
    }

    getRefreshToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('refreshToken');
        }
        return null;
    }

    clearTokens() {
        this.token = null;
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
        }
    }

    loadStoredToken() {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                this.token = token;
            }
        }
    }

    private async refreshToken(refreshToken: string) {
        const response = await this.client.post<ApiResponse<{ token: string; refreshToken: string }>>(
            '/auth/refresh',
            { refreshToken }
        );
        return response.data.data;
    }

    // Auth endpoints
    async login(email: string, password: string) {
        const response = await this.client.post<ApiResponse<{ user: any; token: string; refreshToken: string }>>(
            '/auth/login',
            { email, password }
        );
        return response.data;
    }

    async logout() {
        await this.client.post('/auth/logout');
        this.clearTokens();
    }

    async getMe() {
        const response = await this.client.get<ApiResponse<{ user: any }>>('/auth/me');
        return response.data;
    }

    // Events endpoints
    async getEvents(params?: Record<string, string>) {
        const response = await this.client.get<ApiResponse<any[]>>('/events', { params });
        return response.data;
    }

    async getEvent(id: string) {
        const response = await this.client.get<ApiResponse<any>>(`/events/${id}`);
        return response.data;
    }

    async createEvent(data: any) {
        const response = await this.client.post<ApiResponse<any>>('/events', data);
        return response.data;
    }

    async updateEvent(id: string, data: any) {
        const response = await this.client.patch<ApiResponse<any>>(`/events/${id}`, data);
        return response.data;
    }

    async deleteEvent(id: string) {
        const response = await this.client.delete<ApiResponse<any>>(`/events/${id}`);
        return response.data;
    }

    async getPendingEvents() {
        const response = await this.client.get<ApiResponse<any[]>>('/events/pending');
        return response.data;
    }

    // Categories endpoint
    async getCategories() {
        const response = await this.client.get<ApiResponse<{ id: string; name: string; slug: string; description?: string }[]>>('/categories');
        return response.data;
    }

    async getMyEvents(params?: Record<string, string>) {
        const response = await this.client.get<ApiResponse<any[]>>('/events/my', { params });
        return response.data;
    }

    // Results endpoints
    async getResults(eventId: string) {
        const response = await this.client.get<ApiResponse<any[]>>(`/events/${eventId}/results`);
        return response.data;
    }

    async createResult(eventId: string, data: any) {
        const response = await this.client.post<ApiResponse<any>>(`/events/${eventId}/results`, data);
        return response.data;
    }

    // Approvals endpoints
    async getPendingApprovals() {
        const response = await this.client.get<ApiResponse<{ events: any[]; results: any[] }>>('/approvals/pending');
        return response.data;
    }

    async getApprovalHistory(params?: Record<string, string>) {
        const response = await this.client.get<ApiResponse<any[]>>('/approvals/history', { params });
        return response.data;
    }

    async approveEvent(id: string, remarks?: string) {
        const response = await this.client.post<ApiResponse<any>>(`/approvals/events/${id}/approve`, { remarks });
        return response.data;
    }

    async rejectEvent(id: string, remarks?: string) {
        const response = await this.client.post<ApiResponse<any>>(`/approvals/events/${id}/reject`, { remarks });
        return response.data;
    }

    async approveResult(id: string, remarks?: string) {
        const response = await this.client.post<ApiResponse<any>>(`/approvals/results/${id}/approve`, { remarks });
        return response.data;
    }

    async rejectResult(id: string, remarks?: string) {
        const response = await this.client.post<ApiResponse<any>>(`/approvals/results/${id}/reject`, { remarks });
        return response.data;
    }

    // Audit endpoints
    async getAuditLogs(params?: Record<string, string>) {
        const response = await this.client.get<ApiResponse<any[]>>('/audit', { params });
        return response.data;
    }

    async getEventAuditLogs(eventId: string) {
        const response = await this.client.get<ApiResponse<any[]>>(`/audit/events/${eventId}`);
        return response.data;
    }
}

export const api = new ApiClient();
