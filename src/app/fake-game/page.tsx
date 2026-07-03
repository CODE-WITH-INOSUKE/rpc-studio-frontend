'use client';

import { useEffect, useState, useCallback } from 'react';
import { api, clearToken } from '@/lib/api';
import type { FakeGame, DetectableGame } from '@/lib/types';

export default function FakeGamePage() {
  const [myGames, setMyGames] = useState<FakeGame[]>([]);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<DetectableGame[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);

  useEffect(() => {
    loadMyGames();
  }, []);

  const loadMyGames = async () => {
    try {
      const data = await api.games.getMy();
      setMyGames(data);
    } catch (err: any) {
      if (err.message?.includes('401')) {
        clearToken();
        window.location.href = '/';
      }
    }
  };

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      const data = await api.games.syncDetectable();
      alert(`Synced ${data.count} games from Discord!`);
    } catch (err: any) {
      alert('Sync failed: ' + err.message);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSearch = useCallback(async (q: string) => {
    setSearch(q);
    if (q.length < 2) { setResults([]); return; }
    setSearching(true);
    try {
      const data = await api.games.searchDetectable(q);
      setResults(data);
    } catch { setResults([]); }
    finally { setSearching(false); }
  }, []);

  const handleAdd = async (game: DetectableGame) => {
    const exe = game.executables?.find((e) => !e.is_launcher && e.os === 'win32') || game.executables?.[0];
    setAdding(true);
    try {
      await api.games.add(game.id, game.name, exe?.name);
      await loadMyGames();
      setShowAddModal(false);
      setSearch('');
      setResults([]);
    } catch (err: any) {
      alert(err.message);
    } finally { setAdding(false); }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.games.toggle(id);
      await loadMyGames();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await api.games.remove(id);
      await loadMyGames();
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="p-4 md:p-8 lg:p-xl max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-heading-lg text-ink">Fake Game RPC</h1>
        <button onClick={handleSync} disabled={syncLoading} className="btn-ghost-sm px-3 text-body-md">
          {syncLoading ? 'Syncing...' : 'Sync Game List'}
        </button>
      </div>
      <p className="mono-eyebrow text-mute mb-8">
        Add games to show as &quot;Playing&quot; on your Discord profile
      </p>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-heading-md text-ink">My Games ({myGames.length})</h2>
          <button onClick={() => setShowAddModal(true)} className="btn-primary-sm px-3 text-body-md">+ Add Game</button>
        </div>

        {myGames.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-body-md text-body mb-1">No games added yet</p>
            <p className="text-body-sm text-mute">
              Click &quot;Add Game&quot; to search Discord&apos;s detectable games
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {myGames.map((game) => (
              <div key={game.id} className="flex items-center justify-between p-3 bg-canvas rounded-sm border border-hairline">
                <div className="min-w-0 flex-1">
                  <p className="text-body-md text-ink truncate">{game.game_name}</p>
                  {game.executable && <p className="text-body-sm text-mute font-mono truncate">{game.executable}</p>}
                </div>
                <div className="flex items-center gap-3 ml-3 shrink-0">
                  <button
                    onClick={() => handleToggle(game.id)}
                  className={`btn-category-pill text-body-sm ${
                    game.is_running
                      ? 'btn-category-pill-link-active'
                      : ''
                  }`}
                  >
                    {game.is_running ? 'Playing' : 'Idle'}
                  </button>
                  <button onClick={() => handleRemove(game.id)} className="text-body-sm text-error hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="mono-eyebrow text-ink mb-3">How it works</h3>
        <ul className="space-y-1.5 text-body-md text-body">
          <li className="flex items-start gap-2">
            <span className="text-mute mt-0.5">•</span>
            <span>Sync Discord&apos;s official game list using the button above</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-mute mt-0.5">•</span>
            <span>Search and add games to your library</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-mute mt-0.5">•</span>
            <span>Click &quot;Playing&quot; to show the game on your profile</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-mute mt-0.5">•</span>
            <span>Make sure you&apos;re connected via the Dashboard</span>
          </li>
        </ul>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <div className="fixed inset-0 bg-black/30" onClick={() => setShowAddModal(false)} />
          <div className="relative w-full max-w-lg bg-canvas-elevated rounded-md shadow-lg border border-hairline max-h-[70vh] flex flex-col">
            <div className="p-4 border-b border-hairline">
              <h3 className="text-heading-md text-ink">Add Game</h3>
              <input
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="input-field mt-3"
                placeholder="Search for a game..."
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
              {searching ? (
                <p className="text-center text-mute py-4">Searching...</p>
              ) : results.length === 0 && search.length >= 2 ? (
                <p className="text-center text-mute py-4">No games found</p>
              ) : (
                results.map((game) => {
                  const exe = game.executables?.find((e) => !e.is_launcher && e.os === 'win32') || game.executables?.[0];
                  return (
                    <button
                      key={game.id}
                      onClick={() => handleAdd(game)}
                      disabled={adding}
                      className="w-full text-left p-3 rounded-sm hover:bg-hairline-soft transition-colors disabled:opacity-50"
                    >
                      <p className="text-body-md text-ink">{game.name}</p>
                      {exe && <p className="text-body-sm text-mute">{exe.name}</p>}
                    </button>
                  );
                })
              )}
              {search.length < 2 && (
                <p className="text-center text-mute py-4">Type at least 2 characters to search</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
