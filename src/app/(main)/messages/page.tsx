'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';
import Link from 'next/link';

interface Conversation {
    id: number;
    subject: string;
    status: string;
    unread_count: number;
    last_message_at: string;
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showNewModal, setShowNewModal] = useState(false);

    const loadConversations = useCallback(async () => {
        try {
            const data = await api.getConversations();
            setConversations(data);
        } catch (err) {
            console.error('Failed to load conversations:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    return (
        <div className="min-h-screen">
            <Header title="Messages" showScan={false} />

            <main className="p-4">
                {/* New Message Button */}
                <button
                    onClick={() => setShowNewModal(true)}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl mb-4 transition-colors"
                >
                    + New Message
                </button>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="text-center py-10">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-gray-400 text-2xl">💬</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Messages</h3>
                        <p className="text-gray-500">Start a conversation with your manager.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {conversations.map((conv) => (
                            <Link
                                key={conv.id}
                                href={`/messages/${conv.id}`}
                                className="block bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-gray-900 truncate">{conv.subject}</h3>
                                            {conv.unread_count > 0 && (
                                                <span className="px-2 py-0.5 bg-teal-500 text-white text-xs font-medium rounded-full">
                                                    {conv.unread_count}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500 capitalize mt-1">
                                            {conv.status === 'open' ? '● Active' : '○ Closed'}
                                        </p>
                                    </div>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                                        {formatTime(conv.last_message_at)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>

            {/* New Message Modal */}
            {showNewModal && (
                <NewMessageModal
                    onClose={() => setShowNewModal(false)}
                    onCreated={(id) => {
                        setShowNewModal(false);
                        window.location.href = `/messages/${id}`;
                    }}
                />
            )}
        </div>
    );
}

function NewMessageModal({
    onClose,
    onCreated
}: {
    onClose: () => void;
    onCreated: (id: number) => void;
}) {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject.trim() || !message.trim()) return;

        setIsSubmitting(true);
        setError('');

        try {
            const result = await api.startConversation(subject, message) as { conversation_id: number };
            onCreated(result.conversation_id);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to create conversation');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
            <div className="bg-white w-full rounded-t-3xl p-6 animate-slide-up">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">New Message</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="What's this about?"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type your message..."
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting || !subject.trim() || !message.trim()}
                        className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white font-semibold rounded-xl transition-colors"
                    >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                    </button>
                </form>
            </div>
        </div>
    );
}
