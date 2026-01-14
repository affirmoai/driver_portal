'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';

interface OnboardingTask {
    id: number;
    task_name: string;
    task_category: string;
    description?: string;
    is_completed: boolean;
}

interface Progress {
    total_tasks: number;
    completed_tasks: number;
    percentage: number;
}

export default function OnboardingPage() {
    const [tasks, setTasks] = useState<OnboardingTask[]>([]);
    const [progress, setProgress] = useState<Progress | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const loadData = useCallback(async () => {
        try {
            const [tasksData, progressData] = await Promise.all([
                api.getOnboardingTasks(),
                api.getOnboardingProgress(),
            ]);
            setTasks(tasksData);
            setProgress(progressData);
        } catch (err) {
            console.error('Failed to load onboarding data:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleComplete = async (taskId: number) => {
        setActionLoading(taskId);
        try {
            await api.completeOnboardingTask(taskId);
            await loadData();
        } catch (err) {
            console.error('Failed to complete task:', err);
        } finally {
            setActionLoading(null);
        }
    };

    const getCategoryIcon = (category: string) => {
        const icons: Record<string, string> = {
            documents: '📄',
            training: '📚',
            equipment: '🔧',
            orientation: '🎯',
            paperwork: '✍️',
        };
        return icons[category.toLowerCase()] || '✓';
    };

    // Group tasks by category
    const groupedTasks = tasks.reduce((acc, task) => {
        const category = task.task_category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(task);
        return acc;
    }, {} as Record<string, OnboardingTask[]>);

    return (
        <div className="min-h-screen">
            <Header title="Onboarding" showScan={false} />

            <main className="p-4 space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <>
                        {/* Progress Card */}
                        {progress && (
                            <div className="bg-gradient-to-r from-teal-600 to-teal-500 rounded-2xl p-6 text-white">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <p className="text-teal-100 text-sm">Your Progress</p>
                                        <p className="text-3xl font-bold">{progress.percentage}%</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-teal-100 text-sm">Completed</p>
                                        <p className="text-xl font-semibold">
                                            {progress.completed_tasks}/{progress.total_tasks}
                                        </p>
                                    </div>
                                </div>
                                <div className="w-full bg-teal-700 rounded-full h-3">
                                    <div
                                        className="bg-white rounded-full h-3 transition-all duration-500"
                                        style={{ width: `${progress.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        {/* Tasks by Category */}
                        {Object.entries(groupedTasks).map(([category, categoryTasks]) => (
                            <div key={category} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                                    <span className="text-xl">{getCategoryIcon(category)}</span>
                                    <h3 className="font-semibold text-gray-900 capitalize">{category}</h3>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {categoryTasks.map((task) => (
                                        <div key={task.id} className="p-4 flex items-center gap-3">
                                            {task.is_completed ? (
                                                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-sm">✓</span>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleComplete(task.id)}
                                                    disabled={actionLoading === task.id}
                                                    className="w-6 h-6 border-2 border-gray-300 rounded-full hover:border-teal-500 flex-shrink-0 transition-colors disabled:opacity-50"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <p className={`font-medium ${task.is_completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                                    {task.task_name}
                                                </p>
                                                {task.description && (
                                                    <p className="text-sm text-gray-500">{task.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {tasks.length === 0 && (
                            <div className="text-center py-10">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <span className="text-green-500 text-3xl">🎉</span>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">All Done!</h3>
                                <p className="text-gray-500">You&apos;ve completed all onboarding tasks.</p>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
