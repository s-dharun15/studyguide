'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, FileCheck2, BarChart3, User } from 'lucide-react';

export default function BottomNav({ board = 'TN' }: { board?: string }) {
  const pathname = usePathname();
  const isCbse = board === 'CBSE' || pathname.startsWith('/cbse');
  const homePath = isCbse ? '/cbse/home' : '/home';

  const navItems = [
    { href: homePath, label: 'Home', icon: Home },
    { href: `${homePath}#subjects`, label: 'Subjects', icon: BookOpen },
    { href: '/mock', label: 'Mock Test', icon: FileCheck2 },
    { href: '/progress', label: 'Progress', icon: BarChart3 },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-2xl items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== homePath && pathname.startsWith(item.href.split('#')[0]));

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium transition ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
