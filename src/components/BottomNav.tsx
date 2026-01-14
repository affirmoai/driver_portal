'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    HomeIcon,
    CalendarIcon,
    ChatBubbleLeftRightIcon,
    ClipboardDocumentListIcon,
    Cog6ToothIcon
} from '@heroicons/react/24/outline';
import {
    HomeIcon as HomeIconSolid,
    CalendarIcon as CalendarIconSolid,
    ChatBubbleLeftRightIcon as ChatIconSolid,
    ClipboardDocumentListIcon as TasksIconSolid,
    Cog6ToothIcon as SettingsIconSolid,
} from '@heroicons/react/24/solid';

const navItems = [
    { href: '/today', label: 'Today', Icon: HomeIcon, IconActive: HomeIconSolid },
    { href: '/schedule', label: 'Schedule', Icon: CalendarIcon, IconActive: CalendarIconSolid },
    { href: '/messages', label: 'Messages', Icon: ChatBubbleLeftRightIcon, IconActive: ChatIconSolid },
    { href: '/tasks', label: 'Tasks', Icon: ClipboardDocumentListIcon, IconActive: TasksIconSolid },
    { href: '/settings', label: 'Settings', Icon: Cog6ToothIcon, IconActive: SettingsIconSolid },
];

export default function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50">
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                {navItems.map(({ href, label, Icon, IconActive }) => {
                    const isActive = pathname === href || pathname?.startsWith(href + '/');
                    const IconComponent = isActive ? IconActive : Icon;

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive ? 'text-teal-600' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <IconComponent className="w-6 h-6" />
                            <span className="text-xs mt-1 font-medium">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
