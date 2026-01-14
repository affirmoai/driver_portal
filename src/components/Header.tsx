'use client';

import { useAuth } from '@/lib/auth-context';
import { BellIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

interface HeaderProps {
    title?: string;
    showScan?: boolean;
    showNotifications?: boolean;
}

export default function Header({ title, showScan = true, showNotifications = true }: HeaderProps) {
    const { driver } = useAuth();

    return (
        <header className="sticky top-0 bg-slate-900 text-white z-40">
            <div className="flex items-center justify-between px-4 py-3">
                {/* Left: Welcome or Title */}
                <div className="flex-1">
                    {title ? (
                        <h1 className="text-lg font-bold">{title}</h1>
                    ) : (
                        <div>
                            <p className="text-xs text-slate-400">Welcome back</p>
                            <p className="text-base font-semibold">{driver?.name || 'Driver'}</p>
                        </div>
                    )}
                </div>

                {/* Right: Action buttons */}
                <div className="flex items-center gap-3">
                    {showScan && (
                        <Link
                            href="/scan"
                            className="p-2 rounded-lg bg-teal-600 hover:bg-teal-700 transition-colors"
                            aria-label="Scan QR Code"
                        >
                            <QrCodeIcon className="w-6 h-6" />
                        </Link>
                    )}
                    {showNotifications && (
                        <Link
                            href="/announcements"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors relative"
                            aria-label="Notifications"
                        >
                            <BellIcon className="w-6 h-6" />
                            {/* Notification badge - can add count later */}
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
