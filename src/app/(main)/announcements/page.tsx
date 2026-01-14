'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';

interface Announcement {
    id: number;
    title: string;
    content: string;
    priority: string;
    published_at: string;
    is_read: boolean;
}

export default function AnnouncementsPage() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadAnnouncements = useCallback(async () => {
        try {
            const data = await api.getAnnouncements();
            setAnnouncements(data);
        } catch (err) {
            console.error('Failed to load announcements:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAnnouncements();
    }, [loadAnnouncements]);

    const handleMarkRead = async (id: number) => {
        try {
            await api.markAnnouncementRead(id);
            setAnnouncements((prev) =>
                prev.map((a) => (a.id === id ? { ...a, is_read: true } : a))
            );
        } catch (err) {
            console.error('Failed to mark as read:', err);
        }
    };

    const getPriorityStyle = (priority: string) => {
        const styles: Record<string, { bg: string; border: string; icon: string }> = {
            high: { bg: 'bg-red-50', border: 'border-red-200', icon: '🚨' },
            medium: { bg: 'bg-yellow-50', border: 'border-yellow-200', icon: '⚠️' },
            low: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'ℹ️' },
        };
        return styles[priority.toLowerCase()] || styles.low;
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    return (
        <div className="min-h-screen">
            <Header title="Announcements" showScan={false} showNotifications={false} />

            <main className="p-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : announcements.length === 0 ? (
                    <div className="text-center py-10">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-gray-400 text-2xl">📢</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Announcements</h3>
                        <p className="text-gray-500">Check back later for updates.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {announcements.map((announcement) => {
                            const style = getPriorityStyle(announcement.priority);
                            return (
                                <div
                                    key={announcement.id}
                                    onClick={() => !announcement.is_read && handleMarkRead(announcement.id)}
                                    className={`rounded-xl p-4 border cursor-pointer transition-colors ${style.bg} ${style.border} ${!announcement.is_read ? 'ring-2 ring-teal-200' : ''
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{style.icon}</span>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-semibold text-gray-900">{announcement.title}</h3>
                                                {!announcement.is_read && (
                                                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-700 mb-2">{announcement.content}</p>
                                            <p className="text-xs text-gray-500">{formatDate(announcement.published_at)}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
