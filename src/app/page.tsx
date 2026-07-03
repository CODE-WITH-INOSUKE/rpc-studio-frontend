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
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="text-mute">Checking session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas relative overflow-hidden">
      <div className="absolute inset-0 mesh-gradient opacity-80" />

      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm mx-auto text-center">
          <div className="mb-3xl">
            <div className="mx-auto mb-6 text-3xl text-ink font-sans font-medium">
              ✦
            </div>
            <h1 className="text-display-xl text-ink mb-3">
              RPC Studio
            </h1>
            <p className="text-body-lg text-body">
              Customise your Discord presence
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-sm text-body-md text-error bg-error/10 border border-error/30">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="btn-primary-pill w-full h-11 text-button-lg"
          >
            {loading ? 'Connecting...' : (
              <span className="flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 127.14 96.36" fill="currentColor">
                  <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
                </svg>
                Continue with Discord
              </span>
            )}
          </button>

          <p className="mt-4 text-body-sm text-mute">
            You will be redirected to authorise
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-center pb-8 gap-8">
        <div className="flex items-center gap-2 text-body-sm text-mute">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          <span>Rich Presence</span>
        </div>
        <div className="flex items-center gap-2 text-body-sm text-mute">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
          <span>Spotify</span>
        </div>
        <div className="flex items-center gap-2 text-body-sm text-mute">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.5 19H9a7 7 0 117-7v1a3 3 0 003 3h0" />
            <path d="M3 11h4" />
            <path d="M10 11h4" />
          </svg>
          <span>Fake Game</span>
        </div>
      </div>
    </div>
  );
}
