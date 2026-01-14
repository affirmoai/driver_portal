'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';

interface Task {
    id: number;
    task_type: string;
    title: string;
    description?: string;
    status: string;
    priority: string;
    due_date?: string;
    created_at: string;
}

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const loadTasks = useCallback(async () => {
        setIsLoading(true);
        try {
            const status = activeTab === 'pending' ? 'pending' : 'completed';
            const data = await api.getTasks(status);
            setTasks(data);
        } catch (err) {
            console.error('Failed to load tasks:', err);
        } finally {
            setIsLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    const handleAcknowledge = async (taskId: number) => {
        setActionLoading(taskId);
        try {
            await api.acknowledgeTask(taskId);
            await loadTasks();
        } catch (err) {
            console.error('Failed to acknowledge task:', err);
        } finally {
            setActionLoading(null);
        }
    };

    const handleComplete = async (taskId: number) => {
        setActionLoading(taskId);
        try {
            await api.completeTask(taskId);
            await loadTasks();
        } catch (err) {
            console.error('Failed to complete task:', err);
        } finally {
            setActionLoading(null);
        }
    };

    const getTaskTypeIcon = (type: string) => {
        const icons: Record<string, string> = {
            acknowledgment: '✋',
            write_up: '📝',
            training: '📚',
            schedule_acceptance: '📅',
            document: '📄',
        };
        return icons[type.toLowerCase()] || '✓';
    };

    const getPriorityColor = (priority: string) => {
        const colors: Record<string, string> = {
            high: 'text-red-600 bg-red-50 border-red-200',
            medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
            low: 'text-green-600 bg-green-50 border-green-200',
        };
        return colors[priority.toLowerCase()] || 'text-gray-600 bg-gray-50 border-gray-200';
    };

    return (
        <div className="min-h-screen">
            <Header title="Tasks" showScan={false} />

            <main className="p-4">
                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`flex-1 py-2 rounded-xl font-medium transition-colors ${activeTab === 'pending'
                                ? 'bg-teal-600 text-white'
                                : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                    >
                        Open
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`flex-1 py-2 rounded-xl font-medium transition-colors ${activeTab === 'completed'
                                ? 'bg-teal-600 text-white'
                                : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                    >
                        Completed
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="text-center py-10">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-gray-400 text-2xl">
                                {activeTab === 'pending' ? '✅' : '📋'}
                            </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {activeTab === 'pending' ? 'All Caught Up!' : 'No Completed Tasks'}
                        </h3>
                        <p className="text-gray-500">
                            {activeTab === 'pending'
                                ? 'You have no pending tasks.'
                                : 'Completed tasks will appear here.'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {tasks.map((task) => (
                            <div
                                key={task.id}
                                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <span className="text-xl">{getTaskTypeIcon(task.task_type)}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getPriorityColor(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                        </div>
                                        {task.description && (
                                            <p className="text-sm text-gray-500 line-clamp-2">{task.description}</p>
                                        )}
                                        {task.due_date && (
                                            <p className="text-xs text-gray-400 mt-2">
                                                Due: {new Date(task.due_date).toLocaleDateString()}
                                            </p>
                                        )}

                                        {/* Action Buttons */}
                                        {activeTab === 'pending' && (
                                            <div className="flex gap-2 mt-3">
                                                {task.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleAcknowledge(task.id)}
                                                        disabled={actionLoading === task.id}
                                                        className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg transition-colors"
                                                    >
                                                        {actionLoading === task.id ? 'Loading...' : 'Acknowledge'}
                                                    </button>
                                                )}
                                                {task.status === 'acknowledged' && (
                                                    <button
                                                        onClick={() => handleComplete(task.id)}
                                                        disabled={actionLoading === task.id}
                                                        className="px-4 py-2 bg-slate-800 hover:bg-slate-900 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg transition-colors"
                                                    >
                                                        {actionLoading === task.id ? 'Loading...' : 'Mark Complete'}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
