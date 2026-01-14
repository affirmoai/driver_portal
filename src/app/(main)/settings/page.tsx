'use client';

import { useAuth } from '@/lib/auth-context';
import Header from '@/components/Header';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SettingsPage() {
    const { driver, logout } = useAuth();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    return (
        <div className="min-h-screen">
            <Header title="Settings" showScan={false} showNotifications={false} />

            <main className="p-4 space-y-4">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                            <span className="text-teal-600 text-2xl font-bold">
                                {driver?.name?.charAt(0).toUpperCase() || 'D'}
                            </span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{driver?.name || 'Driver'}</h2>
                            <p className="text-sm text-gray-500">{driver?.organization_name}</p>
                        </div>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <h3 className="font-semibold text-gray-900">Contact Information</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        <InfoRow label="Email" value={driver?.email || 'Not set'} />
                        <InfoRow label="Phone" value={driver?.phone || 'Not set'} />
                    </div>
                </div>

                {/* Quick Links */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <h3 className="font-semibold text-gray-900">Quick Links</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        <MenuLink href="/onboarding" label="Onboarding Progress" icon="📋" />
                        <MenuLink href="/performance" label="My Performance" icon="📊" />
                        <MenuLink href="/messages" label="Messages" icon="💬" />
                    </div>
                </div>

                {/* App Info */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <h3 className="font-semibold text-gray-900">App</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        <InfoRow label="Version" value={process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'} />
                    </div>
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl border border-red-200 transition-colors"
                >
                    Sign Out
                </button>
            </main>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="px-4 py-3 flex justify-between items-center">
            <span className="text-gray-600">{label}</span>
            <span className="font-medium text-gray-900">{value}</span>
        </div>
    );
}

function MenuLink({ href, label, icon }: { href: string; label: string; icon: string }) {
    return (
        <Link
            href={href}
            className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
            <div className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <span className="text-gray-900">{label}</span>
            </div>
            <span className="text-gray-400">›</span>
        </Link>
    );
}
