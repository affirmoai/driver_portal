/**
 * API Client for Driver Portal
 * Connects to the S-Delivery-System backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface ApiOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: unknown;
    headers?: Record<string, string>;
}

class ApiClient {
    private token: string | null = null;

    setToken(token: string | null) {
        this.token = token;
        if (token) {
            if (typeof window !== 'undefined') {
                localStorage.setItem('driver_token', token);
            }
        } else {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('driver_token');
            }
        }
    }

    getToken(): string | null {
        if (this.token) return this.token;
        if (typeof window !== 'undefined') {
            this.token = localStorage.getItem('driver_token');
        }
        return this.token;
    }

    async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
        const { method = 'GET', body, headers = {} } = options;

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        if (body) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(`${API_BASE}${endpoint}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });

        if (response.status === 401) {
            this.setToken(null);
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
            throw new Error('Unauthorized');
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Request failed' }));
            throw new Error(error.detail || 'Request failed');
        }

        return response.json();
    }

    // Auth endpoints
    async login(emailOrPhone: string, password: string) {
        const data = await this.request<{ access_token: string; user: unknown }>('/api/driver/auth/login', {
            method: 'POST',
            body: { email_or_phone: emailOrPhone, password },
        });
        this.setToken(data.access_token);
        return data;
    }

    async validateInvite(token: string) {
        return this.request<{
            valid: boolean;
            email?: string;
            phone?: string;
            driver_name?: string;
        }>(`/api/driver/auth/invite/${token}`);
    }

    async signup(inviteToken: string, password: string, confirmPassword: string) {
        const data = await this.request<{ access_token: string; user: unknown }>('/api/driver/auth/signup', {
            method: 'POST',
            body: { invite_token: inviteToken, password, confirm_password: confirmPassword },
        });
        this.setToken(data.access_token);
        return data;
    }

    async getProfile() {
        return this.request<{
            user_id: number;
            username: string;
            email: string;
            phone: string;
            driver_id: number;
            driver_name: string;
            organization_id: number;
        }>('/api/driver/auth/me');
    }

    // Schedule endpoints
    async getTodayAssignment() {
        interface Assignment {
            id: number;
            date: string;
            status: string;
            route_number?: string;
            wave?: string;
            staging?: string;
            van_id?: string;
            van_type?: string;
            fuel_card?: string;
            package_count?: number;
            checked_in: boolean;
            checked_out: boolean;
        }

        const response = await this.request<{
            has_assignment: boolean;
            assignment?: Assignment;
        }>('/api/driver/schedule/today');

        // Return the nested assignment or null
        return response.has_assignment ? response.assignment || null : null;
    }

    async getWeeklySchedule(startDate?: string) {
        const params = startDate ? `?start_date=${startDate}` : '';
        const response = await this.request<{
            schedule: Array<{
                date: string;
                day_name: string;
                has_assignment: boolean;
                assignment: {
                    status: string;
                    route_number?: string;
                } | null;
            }>;
        }>(`/api/driver/schedule/week${params}`);

        // Flatten the response for easier frontend consumption
        return response.schedule.map(day => ({
            date: day.date,
            status: day.has_assignment && day.assignment ? day.assignment.status : 'off',
            route_number: day.has_assignment && day.assignment ? day.assignment.route_number : undefined,
        }));
    }

    async checkIn(assignmentId: number) {
        return this.request('/api/driver/schedule/check-in', {
            method: 'POST',
            body: { assignment_id: assignmentId },
        });
    }

    async checkOut(assignmentId: number, signature?: string) {
        return this.request('/api/driver/schedule/check-out', {
            method: 'POST',
            body: { assignment_id: assignmentId, signature },
        });
    }

    // Messages endpoints
    async getConversations() {
        return this.request<Array<{
            id: number;
            subject: string;
            status: string;
            unread_count: number;
            last_message_at: string;
        }>>('/api/driver/messages/conversations');
    }

    async getMessages(conversationId: number) {
        return this.request<Array<{
            id: number;
            sender_type: string;
            sender_name: string;
            message_text: string;
            created_at: string;
        }>>(`/api/driver/messages/conversations/${conversationId}/messages`);
    }

    async sendMessage(conversationId: number, text: string) {
        return this.request(`/api/driver/messages/conversations/${conversationId}/messages`, {
            method: 'POST',
            body: { message_text: text },
        });
    }

    async startConversation(subject: string, message: string) {
        return this.request('/api/driver/messages/conversations', {
            method: 'POST',
            body: { subject, initial_message: message },
        });
    }

    // Tasks endpoints
    async getTasks(status?: string) {
        const params = status ? `?status_filter=${status}` : '';
        return this.request<Array<{
            id: number;
            task_type: string;
            title: string;
            description?: string;
            status: string;
            priority: string;
            due_date?: string;
            created_at: string;
        }>>(`/api/driver/tasks${params}`);
    }

    async getPendingTaskCount() {
        return this.request<{ pending_count: number }>('/api/driver/tasks/pending-count');
    }

    async acknowledgeTask(taskId: number, signature?: string) {
        return this.request(`/api/driver/tasks/${taskId}/acknowledge`, {
            method: 'POST',
            body: { signature },
        });
    }

    async completeTask(taskId: number, notes?: string) {
        return this.request(`/api/driver/tasks/${taskId}/complete`, {
            method: 'POST',
            body: { completion_notes: notes },
        });
    }

    // Onboarding endpoints
    async getOnboardingTasks() {
        return this.request<Array<{
            id: number;
            task_name: string;
            task_category: string;
            description?: string;
            is_completed: boolean;
        }>>('/api/driver/tasks/onboarding');
    }

    async getOnboardingProgress() {
        return this.request<{
            total_tasks: number;
            completed_tasks: number;
            percentage: number;
        }>('/api/driver/tasks/onboarding/progress');
    }

    async completeOnboardingTask(taskId: number) {
        return this.request(`/api/driver/tasks/onboarding/${taskId}/complete`, {
            method: 'POST',
        });
    }

    // Announcements endpoints
    async getAnnouncements() {
        return this.request<Array<{
            id: number;
            title: string;
            content: string;
            priority: string;
            published_at: string;
            is_read: boolean;
        }>>('/api/driver/announcements');
    }

    async markAnnouncementRead(announcementId: number) {
        return this.request(`/api/driver/announcements/${announcementId}/read`, {
            method: 'POST',
        });
    }

    // Performance endpoints
    async getScorecard() {
        return this.request<{
            safety_score?: number;
            quality_score?: number;
            fico?: number;
            delivered_packages?: number;
            overall_standing?: string;
        }>('/api/driver/performance/scorecard');
    }

    // QR Scan endpoints
    async scanQR(qrData: string, assignmentId?: number) {
        return this.request<{
            success: boolean;
            message: string;
            van_id?: string;
            fuel_card?: string;
            package_count?: number;
            auto_checked_in: boolean;
        }>('/api/driver/qr/scan', {
            method: 'POST',
            body: { qr_data: qrData, assignment_id: assignmentId },
        });
    }
}

export const api = new ApiClient();
export default api;
