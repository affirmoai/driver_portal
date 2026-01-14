'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import AssignmentCard from '@/components/AssignmentCard';
import api from '@/lib/api';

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

export default function TodayPage() {
    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    const loadAssignment = useCallback(async () => {
        try {
            const data = await api.getTodayAssignment();
            setAssignment(data);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to load assignment');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAssignment();
    }, [loadAssignment]);

    const handleCheckIn = async () => {
        if (!assignment) return;
        setActionLoading(true);
        try {
            await api.checkIn(assignment.id);
            await loadAssignment();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Check-in failed');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCheckOut = async () => {
        if (!assignment) return;
        setActionLoading(true);
        try {
            await api.checkOut(assignment.id);
            await loadAssignment();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Check-out failed');
        } finally {
            setActionLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen">
                <Header />
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header />

            <main className="p-4 space-y-4">
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                        {error}
                    </div>
                )}

                {assignment ? (
                    <AssignmentCard
                        assignment={assignment}
                        onCheckIn={handleCheckIn}
                        onCheckOut={handleCheckOut}
                        isLoading={actionLoading}
                    />
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-gray-400 text-2xl">📅</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Assignment Today</h3>
                        <p className="text-gray-500">You don&apos;t have a scheduled shift for today.</p>
                    </div>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3">
                    <QuickAction
                        icon="📊"
                        label="Performance"
                        href="/performance"
                    />
                    <QuickAction
                        icon="✅"
                        label="Tasks"
                        href="/tasks"
                    />
                </div>
            </main>
        </div>
    );
}

function QuickAction({ icon, label, href }: { icon: string; label: string; href: string }) {
    return (
        <a
            href={href}
            className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100 hover:bg-gray-50 transition-colors"
        >
            <span className="text-2xl">{icon}</span>
            <span className="font-medium text-gray-900">{label}</span>
        </a>
    );
}
