'use client';

import { useEffect, useState } from 'react';
import { api, setToken } from '@/lib/api';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      setToken(token);
      window.location.href = '/dashboard';
      return;
    }
    const err = params.get('error');
    if (err) {
      setError(err === 'token_exchange_failed' ? 'Authentication failed. Please try again.' :
        err === 'invalid_state' ? 'Invalid state parameter. Please try again.' :
        err === 'missing_code' ? 'Missing authorization code.' :
        err === 'user_fetch_failed' ? 'Failed to fetch user data.' :
        `Error: ${err}`);
      setChecking(false);
      return;
    }
    const stored = localStorage.getItem('token');
    if (stored) {
      api.auth.me().then(() => { window.location.href = '/dashboard'; }).catch(() => {
        localStorage.removeItem('token');
        setChecking(false);
      });
    } else {
      setChecking(false);
    }
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.auth.login();
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message || 'Failed to initiate login');
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
        <div className="text-mute">Checking session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4 relative overflow-hidden">
      {/* Mesh gradient hero */}
      <div className="absolute inset-0 mesh-gradient pointer-events-none" />

      <div className="relative w-full max-w-md text-center">
        <div className="mb-8">
          <div className="text-5xl mb-4">✦</div>
          <h1 className="text-display-xl text-ink mb-3">
            RPC Studio
          </h1>
          <p className="text-body-lg text-body">
            Customise your Discord Rich Presence with style
          </p>
        </div>

        <div className="card text-left mb-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-ink text-white flex items-center justify-center text-body-sm">✓</span>
              <span className="text-body-md text-body">Custom Rich Presence with buttons &amp; images</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-ink text-white flex items-center justify-center text-body-sm">✓</span>
              <span className="text-body-md text-body">Spotify &amp; Custom Status integration</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-ink text-white flex items-center justify-center text-body-sm">✓</span>
              <span className="text-body-md text-body">Fake Game RPC for Discord quests</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-ink text-white flex items-center justify-center text-body-sm">✓</span>
              <span className="text-body-md text-body">Status &amp; presence editor</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error/10 border border-error/30 rounded-sm text-body-md text-error">
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="btn-primary-pill w-full"
        >
          {loading ? 'Connecting...' : 'Login with Discord'}
        </button>

        <p className="mt-6 text-body-sm text-mute">
          You will be redirected to Discord to authorise
        </p>
      </div>
    </div>
  );
}
