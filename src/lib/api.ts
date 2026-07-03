const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const urlToken = params.get('token');
  if (urlToken) {
    localStorage.setItem('token', urlToken);
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
  }
  return localStorage.getItem('token');
}

export function setToken(token: string): void {
  localStorage.setItem('token', token);
}

export function clearToken(): void {
  localStorage.removeItem('token');
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  auth: {
    login: () => request('/auth/login'),
    me: () => request('/auth/me'),
  },
  users: {
    updateStatus: (status: string, status_message: string, status_emoji?: string) =>
      request('/users/status', { method: 'PATCH', body: JSON.stringify({ status, status_message, status_emoji }) }),
    updateBio: (bio: string) =>
      request('/users/bio', { method: 'PATCH', body: JSON.stringify({ bio }) }),
    connect: () => request('/users/connect', { method: 'POST' }),
    disconnect: () => request('/users/disconnect', { method: 'POST' }),
    updatePresence: () => request('/users/presence/update', { method: 'POST' }),
  },
  presence: {
    getAll: () => request('/presence'),
    saveRichPresence: (data: any) =>
      request('/presence/rich-presence', { method: 'POST', body: JSON.stringify(data) }),
    updateRichPresence: (id: number, data: any) =>
      request(`/presence/rich-presence/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteRichPresence: (id: number) =>
      request(`/presence/rich-presence/${id}`, { method: 'DELETE' }),
    saveSpotify: (data: any) =>
      request('/presence/spotify', { method: 'POST', body: JSON.stringify(data) }),
    saveCustomStatus: (data: any) =>
      request('/presence/custom-status', { method: 'POST', body: JSON.stringify(data) }),
  },
  games: {
    syncDetectable: () => request('/games/detectable'),
    searchDetectable: (q: string) => request(`/games/detectable/search?q=${encodeURIComponent(q)}`),
    getMy: () => request('/games/my'),
    add: (game_id: string, game_name: string, executable?: string) =>
      request('/games/add', { method: 'POST', body: JSON.stringify({ game_id, game_name, executable })}),
    toggle: (id: number) => request(`/games/${id}/toggle`, { method: 'POST' }),
    remove: (id: number) => request(`/games/${id}`, { method: 'DELETE' }),
  },
};
