'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';

interface ScheduleDay {
    date: string;
    status: string;
    route_number?: string;
}

export default function SchedulePage() {
    const [schedule, setSchedule] = useState<ScheduleDay[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentWeekStart, setCurrentWeekStart] = useState<string>('');

    const loadSchedule = useCallback(async (startDate?: string) => {
        setIsLoading(true);
        try {
            const data = await api.getWeeklySchedule(startDate);
            setSchedule(data);
            if (data.length > 0) {
                setCurrentWeekStart(data[0].date);
            }
        } catch (err) {
            console.error('Failed to load schedule:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSchedule();
    }, [loadSchedule]);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            date: date.getDate(),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
        };
    };

    const getStatusStyle = (status: string) => {
        const styles: Record<string, string> = {
            rostered: 'bg-blue-500',
            backup: 'bg-yellow-500',
            extra: 'bg-purple-500',
            off: 'bg-gray-300',
            not_available: 'bg-gray-300',
        };
        return styles[status.toLowerCase()] || 'bg-gray-300';
    };

    const navigateWeek = (direction: 'prev' | 'next') => {
        if (!currentWeekStart) return;
        const date = new Date(currentWeekStart);
        date.setDate(date.getDate() + (direction === 'next' ? 7 : -7));
        loadSchedule(date.toISOString().split('T')[0]);
    };

    return (
        <div className="min-h-screen">
            <Header title="Schedule" showScan={false} />

            <main className="p-4">
                {/* Week Navigation */}
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={() => navigateWeek('prev')}
                        className="px-3 py-2 bg-white rounded-lg shadow-sm border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                        ← Prev
                    </button>
                    <span className="font-semibold text-gray-900">
                        {currentWeekStart && new Date(currentWeekStart).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                        })} - Week
                    </span>
                    <button
                        onClick={() => navigateWeek('next')}
                        className="px-3 py-2 bg-white rounded-lg shadow-sm border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                        Next →
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {schedule.map((day) => {
                            const formatted = formatDate(day.date);
                            const isToday = new Date(day.date).toDateString() === new Date().toDateString();

                            return (
                                <div
                                    key={day.date}
                                    className={`bg-white rounded-xl p-4 shadow-sm border ${isToday ? 'border-teal-500 ring-2 ring-teal-100' : 'border-gray-100'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Date */}
                                        <div className="text-center w-14">
                                            <p className="text-xs text-gray-500 uppercase">{formatted.day}</p>
                                            <p className="text-2xl font-bold text-gray-900">{formatted.date}</p>
                                            <p className="text-xs text-gray-500">{formatted.month}</p>
                                        </div>

                                        {/* Divider */}
                                        <div className="w-px h-12 bg-gray-200"></div>

                                        {/* Status */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-3 h-3 rounded-full ${getStatusStyle(day.status)}`}></div>
                                                <span className="font-medium text-gray-900 capitalize">
                                                    {day.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                            {day.route_number && (
                                                <p className="text-sm text-gray-500 mt-1">Route: {day.route_number}</p>
                                            )}
                                        </div>

                                        {/* Today Badge */}
                                        {isToday && (
                                            <span className="px-2 py-1 bg-teal-100 text-teal-700 text-xs font-medium rounded-full">
                                                Today
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {schedule.length === 0 && (
                            <div className="text-center py-10 text-gray-500">
                                No schedule data available for this week.
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
