'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useTheme } from '@/lib/ThemeProvider';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '◈' },
  { href: '/rich-presence', label: 'Rich Presence', icon: '◉' },
  { href: '/fake-game', label: 'Fake Game', icon: '◐' },
];

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; username: string; global_name?: string; avatar?: string } | null>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    if (pathname !== '/' && typeof window !== 'undefined' && localStorage.getItem('token')) {
      api.auth.me().then(setUser).catch(() => {});
    }
  }, [pathname]);

  if (pathname === '/') return null;

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 w-10 h-10 flex items-center justify-center bg-canvas-elevated border border-hairline rounded-full text-ink lg:hidden"
        aria-label="Toggle menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M3 12h18M3 6h18M3 18h18" />
          )}
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-40 h-full w-64 bg-canvas border-r border-hairline
          flex flex-col transition-transform duration-200
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex items-center gap-3 px-6 h-16 border-b border-hairline">
          <span className="text-heading-md text-ink">✦</span>
          <span className="text-label-sm text-ink">RPC Studio</span>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-sm text-body-md transition-colors
                  ${active ? 'bg-hairline-soft text-ink' : 'text-body hover:text-ink hover:bg-hairline-soft'}
                `}
              >
                <span className="text-heading-md">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-hairline space-y-2">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-sm text-body-md text-body hover:text-ink hover:bg-hairline-soft transition-colors"
          >
            <span className="text-heading-md">
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </span>
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>

          {user && (
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-hairline-soft flex-shrink-0">
                {user.avatar ? (
                  <img
                    src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_') ? 'gif' : 'png'}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-body-sm text-mute">
                    {user.global_name?.[0] || user.username[0] || '?'}
                  </div>
                )}
              </div>
              <span className="text-body-md text-ink truncate">{user.global_name || user.username}</span>
            </div>
          )}
          <Link
            href="/"
            onClick={() => { setOpen(false); localStorage.removeItem('token'); }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-body-md text-body hover:text-error hover:bg-hairline-soft transition-colors"
          >
            <span className="text-heading-md">↩</span>
            Sign Out
          </Link>
        </div>
      </aside>
    </>
  );
}
