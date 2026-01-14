'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ChevronLeftIcon, PaperAirplaneIcon } from '@heroicons/react/24/solid';

interface Message {
    id: number;
    sender_type: string;
    sender_name: string;
    message_text: string;
    created_at: string;
}

export default function ConversationPage() {
    const params = useParams();
    const router = useRouter();
    const conversationId = parseInt(params.id as string);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);

    const loadMessages = useCallback(async () => {
        try {
            const data = await api.getMessages(conversationId);
            setMessages(data);
        } catch (err) {
            console.error('Failed to load messages:', err);
        } finally {
            setIsLoading(false);
        }
    }, [conversationId]);

    useEffect(() => {
        loadMessages();
        // Poll for new messages every 10 seconds
        const interval = setInterval(loadMessages, 10000);
        return () => clearInterval(interval);
    }, [loadMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        try {
            await api.sendMessage(conversationId, newMessage);
            setNewMessage('');
            await loadMessages();
        } catch (err) {
            console.error('Failed to send message:', err);
        } finally {
            setIsSending(false);
        }
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-100">
            {/* Header */}
            <header className="sticky top-0 bg-slate-900 text-white z-40">
                <div className="flex items-center gap-3 px-4 py-3">
                    <button
                        onClick={() => router.back()}
                        className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <ChevronLeftIcon className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="font-semibold">Conversation</h1>
                        <p className="text-xs text-slate-400">{messages.length} messages</p>
                    </div>
                </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isDriver = msg.sender_type === 'driver';
                        return (
                            <div
                                key={msg.id}
                                className={`flex ${isDriver ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${isDriver
                                            ? 'bg-teal-600 text-white rounded-br-md'
                                            : 'bg-white text-gray-900 rounded-bl-md shadow-sm'
                                        }`}
                                >
                                    {!isDriver && (
                                        <p className="text-xs text-gray-500 mb-1">{msg.sender_name}</p>
                                    )}
                                    <p className="text-sm">{msg.message_text}</p>
                                    <p className={`text-xs mt-1 ${isDriver ? 'text-teal-200' : 'text-gray-400'}`}>
                                        {formatTime(msg.created_at)}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 pb-safe">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!newMessage.trim() || isSending}
                        className="p-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-xl transition-colors"
                    >
                        <PaperAirplaneIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
