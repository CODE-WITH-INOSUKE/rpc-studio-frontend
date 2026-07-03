'use client';

import { useEffect, useState } from 'react';
import { api, clearToken } from '@/lib/api';
import type { User } from '@/lib/types';

const statusOptions = ['online', 'idle', 'dnd', 'invisible'];
const statusColors: Record<string, string> = {
  online: 'bg-link',
  idle: 'bg-warning',
  dnd: 'bg-error',
  invisible: 'bg-mute',
};

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('online');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusEmoji, setStatusEmoji] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const data = await api.auth.me();
      setUser(data);
      setStatus(data.status || 'online');
      setStatusMessage(data.status_message || '');
      setStatusEmoji(data.status_emoji || '');
      setConnected(!!data.connected);
    } catch {
      clearToken();
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStatus = async () => {
    setSaving(true);
    try {
      await api.users.updateStatus(status, statusMessage, statusEmoji);
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    try {
      if (connected) {
        await api.users.disconnect();
        setConnected(false);
      } else {
        await api.users.connect();
        setConnected(true);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-mute">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 lg:p-xl max-w-4xl mx-auto">
      <h1 className="text-heading-lg text-ink mb-1">Dashboard</h1>
      <p className="mono-eyebrow text-mute mb-8">Manage your Discord profile &amp; connection</p>

      {/* User Profile Card */}
      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-hairline-soft overflow-hidden flex-shrink-0">
            {user?.avatar ? (
              <img
                src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_') ? 'gif' : 'png'}`}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-heading-md text-mute">
                {user?.global_name?.[0] || user?.username?.[0] || '?'}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-heading-md text-ink">{user?.global_name || user?.username}</h2>
            <p className="text-body-md text-body">@{user?.username}</p>
            <p className="text-body-sm text-mute">ID: {user?.id}</p>
          </div>
          {connected && (
            <span className="ml-auto badge">CONNECTED</span>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-body-sm text-mute mb-1.5">Status</label>
            <div className="flex gap-2 flex-wrap">
              {statusOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`btn-category-pill text-body-md ${
                    status === s
                      ? 'btn-category-pill-active'
                      : ''
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${statusColors[s]} mr-1.5`} />
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-20 shrink-0">
              <label className="block text-body-sm text-mute mb-1.5">Emoji</label>
              <input
                value={statusEmoji}
                onChange={(e) => setStatusEmoji(e.target.value)}
                className="input-field text-center aspect-square"
                placeholder="😋"
                maxLength={32}
              />
            </div>
            <div className="flex-1">
              <label className="block text-body-sm text-mute mb-1.5">Status Message</label>
              <input
                value={statusMessage}
                onChange={(e) => setStatusMessage(e.target.value)}
                className="input-field"
                placeholder="What's on your mind?"
                maxLength={128}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleSaveStatus} disabled={saving} className="btn-primary-sm px-3">
              {saving ? 'Saving...' : 'Save Status'}
            </button>
            <button onClick={handleConnect} className={connected ? 'btn-danger-sm px-3' : 'btn-ghost-sm px-3'}>
              {connected ? 'Disconnect' : 'Connect to Gateway'}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href="/rich-presence"
          className="card flex items-center gap-4 hover:bg-hairline-soft transition-colors cursor-pointer"
        >
          <span className="text-2xl">◉</span>
          <div>
            <h3 className="text-label-sm text-ink">Rich Presence</h3>
            <p className="text-body-md text-body">Custom game activity with images &amp; buttons</p>
          </div>
        </a>
        <a
          href="/fake-game"
          className="card flex items-center gap-4 hover:bg-hairline-soft transition-colors cursor-pointer"
        >
          <span className="text-2xl">◐</span>
          <div>
            <h3 className="text-label-sm text-ink">Fake Game RPC</h3>
            <p className="text-body-md text-body">Spoof game activity for Discord quests</p>
          </div>
        </a>
      </div>
    </div>
  );
}
