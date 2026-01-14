'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import api from '@/lib/api';

interface Scorecard {
    safety_score?: number;
    quality_score?: number;
    fico?: number;
    delivered_packages?: number;
    overall_standing?: string;
}

export default function PerformancePage() {
    const [scorecard, setScorecard] = useState<Scorecard | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadScorecard = useCallback(async () => {
        try {
            const data = await api.getScorecard();
            setScorecard(data);
        } catch (err) {
            console.error('Failed to load scorecard:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadScorecard();
    }, [loadScorecard]);

    const getStandingColor = (standing?: string) => {
        const colors: Record<string, string> = {
            fantastic: 'text-green-600 bg-green-100',
            great: 'text-blue-600 bg-blue-100',
            fair: 'text-yellow-600 bg-yellow-100',
            poor: 'text-red-600 bg-red-100',
        };
        return colors[(standing || '').toLowerCase()] || 'text-gray-600 bg-gray-100';
    };

    const getScoreColor = (score?: number) => {
        if (!score) return 'text-gray-400';
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <div className="min-h-screen">
            <Header title="Performance" showScan={false} />

            <main className="p-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : !scorecard ? (
                    <div className="text-center py-10">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-gray-400 text-2xl">📊</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
                        <p className="text-gray-500">Performance data will appear once available.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Overall Standing */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
                            <p className="text-sm text-gray-500 mb-2">Overall Standing</p>
                            <span className={`px-6 py-2 rounded-full text-lg font-bold ${getStandingColor(scorecard.overall_standing)}`}>
                                {scorecard.overall_standing || 'N/A'}
                            </span>
                        </div>

                        {/* Score Cards Grid */}
                        <div className="grid grid-cols-2 gap-3">
                            <ScoreCard
                                label="Safety Score"
                                value={scorecard.safety_score}
                                icon="🛡️"
                                color={getScoreColor(scorecard.safety_score)}
                            />
                            <ScoreCard
                                label="Quality Score"
                                value={scorecard.quality_score}
                                icon="⭐"
                                color={getScoreColor(scorecard.quality_score)}
                            />
                            <ScoreCard
                                label="FICO Score"
                                value={scorecard.fico}
                                icon="📈"
                                color={getScoreColor(scorecard.fico)}
                            />
                            <ScoreCard
                                label="Packages"
                                value={scorecard.delivered_packages}
                                icon="📦"
                                suffix=""
                                color="text-teal-600"
                            />
                        </div>

                        {/* Info Note */}
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <p className="text-sm text-blue-800">
                                <span className="font-medium">💡 Tip:</span> Scores are updated weekly. Keep up the great work!
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

function ScoreCard({
    label,
    value,
    icon,
    color,
    suffix = '%',
}: {
    label: string;
    value?: number;
    icon: string;
    color: string;
    suffix?: string;
}) {
    return (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{icon}</span>
                <span className="text-sm text-gray-500">{label}</span>
            </div>
            <p className={`text-2xl font-bold ${color}`}>
                {value !== undefined ? `${value}${suffix}` : 'N/A'}
            </p>
        </div>
    );
}
