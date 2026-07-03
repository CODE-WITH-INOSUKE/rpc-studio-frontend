'use client';

import { useEffect, useState } from 'react';
import { api, clearToken } from '@/lib/api';
import type { RichPresence, SpotifyPresence } from '@/lib/types';

const activityTypes = ['PLAYING', 'STREAMING', 'LISTENING', 'WATCHING', 'COMPETING'];

export default function RichPresencePage() {
  const [rp, setRp] = useState<Partial<RichPresence>>({
    name: '', type: 'PLAYING', state: '', details: '',
    large_image: '', large_text: '', small_image: '', small_text: '',
    party_current: 1, party_max: 8,
    start_timestamp: Date.now(), end_timestamp: Date.now() + 180000,
    button1_name: '', button1_url: '', button2_name: '', button2_url: '',
    platform: 'desktop', application_id: '', url: '',
  });
  const [sp, setSp] = useState<Partial<SpotifyPresence>>({
    song_id: '', album_id: '', artist_ids: '[]', song_name: '', album_name: '', artists: '',
    large_image: '', start_timestamp: Date.now(), end_timestamp: Date.now() + 180000,
  });
  const [saving, setSaving] = useState('');
  const [activeTab, setActiveTab] = useState<'rich' | 'spotify'>('rich');

  useEffect(() => {
    loadPresences();
  }, []);

  const loadPresences = async () => {
    try {
      const data = await api.presence.getAll();
      if (data.richPresences?.length) {
        const active = data.richPresences.find((p: any) => p.is_active) || data.richPresences[0];
        setRp(active);
      }
      if (data.spotifyPresences?.length) {
        const active = data.spotifyPresences.find((p: any) => p.is_active) || data.spotifyPresences[0];
        setSp({ ...active, artist_ids: typeof active.artist_ids === 'string' ? active.artist_ids : JSON.stringify(active.artist_ids || []) });
      }
    } catch (err: any) {
      if (err.message?.includes('401')) {
        clearToken();
        window.location.href = '/';
      }
    }
  };

  const handleSaveRich = async () => {
    setSaving('rich');
    try {
      if ((rp as any).id) {
        await api.presence.updateRichPresence((rp as any).id, { ...rp, is_active: true });
      } else {
        const data = await api.presence.saveRichPresence(rp);
        setRp((prev) => ({ ...prev, id: data.id }));
      }
      await api.users.updatePresence();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving('');
    }
  };

  const handleSaveSpotify = async () => {
    setSaving('spotify');
    try {
      await api.presence.saveSpotify(sp);
      await api.users.updatePresence();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving('');
    }
  };

  const updateRp = (key: string, value: any) => setRp((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="p-4 md:p-8 lg:p-xl max-w-4xl mx-auto">
      <h1 className="text-heading-lg text-ink mb-1">Rich Presence</h1>
      <p className="mono-eyebrow text-mute mb-8">Customise your Discord activity display</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(['rich', 'spotify'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn-category-pill ${
              activeTab === tab ? 'btn-category-pill-active' : ''
            }`}
          >
            {tab === 'rich' ? 'Game Activity' : 'Spotify'}
          </button>
        ))}
      </div>

      {/* Rich Presence Form */}
      {activeTab === 'rich' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-heading-md text-ink mb-4">Game Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-body-sm text-mute mb-1">Application ID</label>
                <input value={rp.application_id || ''} onChange={(e) => updateRp('application_id', e.target.value)} className="input-field" placeholder="367827983903490050" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Activity Type</label>
                <select value={rp.type} onChange={(e) => updateRp('type', e.target.value)} className="select-field">
                  {activityTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Game Name</label>
                <input value={rp.name || ''} onChange={(e) => updateRp('name', e.target.value)} className="input-field" placeholder="osu!" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">URL (for STREAMING)</label>
                <input value={rp.url || ''} onChange={(e) => updateRp('url', e.target.value)} className="input-field" placeholder="https://twitch.tv/..." />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">State</label>
                <input value={rp.state || ''} onChange={(e) => updateRp('state', e.target.value)} className="input-field" placeholder="Arcade Game" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Details</label>
                <input value={rp.details || ''} onChange={(e) => updateRp('details', e.target.value)} className="input-field" placeholder="MariannE - Yooh" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Party Size (Current)</label>
                <input type="number" value={rp.party_current || ''} onChange={(e) => updateRp('party_current', parseInt(e.target.value) || 0)} className="input-field" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Party Size (Max)</label>
                <input type="number" value={rp.party_max || ''} onChange={(e) => updateRp('party_max', parseInt(e.target.value) || 0)} className="input-field" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Platform</label>
                <select value={rp.platform} onChange={(e) => updateRp('platform', e.target.value)} className="select-field">
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                  <option value="console">Console</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-heading-md text-ink mb-4">Assets &amp; Images</h2>
            <p className="text-body-sm text-mute mb-4">Use Discord asset IDs, external URLs, or `mp:` prefixed paths</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-body-sm text-mute mb-1">Large Image</label>
                <input value={rp.large_image || ''} onChange={(e) => updateRp('large_image', e.target.value)} className="input-field" placeholder="Image ID or URL" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Large Image Text</label>
                <input value={rp.large_text || ''} onChange={(e) => updateRp('large_text', e.target.value)} className="input-field" placeholder="Hover text" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Small Image</label>
                <input value={rp.small_image || ''} onChange={(e) => updateRp('small_image', e.target.value)} className="input-field" placeholder="Image ID or URL" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Small Image Text</label>
                <input value={rp.small_text || ''} onChange={(e) => updateRp('small_text', e.target.value)} className="input-field" placeholder="Hover text" />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-heading-md text-ink mb-4">Buttons</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-body-sm text-mute mb-1">Button 1 Name</label>
                <input value={rp.button1_name || ''} onChange={(e) => updateRp('button1_name', e.target.value)} className="input-field" placeholder="Beatmap" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Button 1 URL</label>
                <input value={rp.button1_url || ''} onChange={(e) => updateRp('button1_url', e.target.value)} className="input-field" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Button 2 Name</label>
                <input value={rp.button2_name || ''} onChange={(e) => updateRp('button2_name', e.target.value)} className="input-field" placeholder="Profile" />
              </div>
              <div>
                <label className="block text-body-sm text-mute mb-1">Button 2 URL</label>
                <input value={rp.button2_url || ''} onChange={(e) => updateRp('button2_url', e.target.value)} className="input-field" placeholder="https://..." />
              </div>
            </div>
          </div>

          <button onClick={handleSaveRich} disabled={saving === 'rich'} className="btn-primary-sm px-4">
            {saving === 'rich' ? 'Saving...' : 'Save &amp; Apply Rich Presence'}
          </button>
        </div>
      )}

      {/* Spotify Form */}
      {activeTab === 'spotify' && (
        <div className="card space-y-4">
          <h2 className="text-heading-md text-ink mb-4">Spotify Presence</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-body-sm text-mute mb-1">Song Name</label>
              <input value={sp.song_name || ''} onChange={(e) => setSp((p) => ({ ...p, song_name: e.target.value }))} className="input-field" placeholder="ロボットハート" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Artists</label>
              <input value={sp.artists || ''} onChange={(e) => setSp((p) => ({ ...p, artists: e.target.value }))} className="input-field" placeholder="Yunomi; Kizuna AI" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Album Name</label>
              <input value={sp.album_name || ''} onChange={(e) => setSp((p) => ({ ...p, album_name: e.target.value }))} className="input-field" placeholder="未来茶屋 (vol.1)" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Song ID</label>
              <input value={sp.song_id || ''} onChange={(e) => setSp((p) => ({ ...p, song_id: e.target.value }))} className="input-field" placeholder="667eE4CFfNtJloC6Lvmgrx" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Album ID</label>
              <input value={sp.album_id || ''} onChange={(e) => setSp((p) => ({ ...p, album_id: e.target.value }))} className="input-field" placeholder="6AAmvxoPoDbJAwbatKwMb9" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Artist IDs (comma separated)</label>
              <input value={(() => { try { return JSON.parse(sp.artist_ids || '[]').join(', '); } catch { return ''; } })()} onChange={(e) => setSp((p) => ({ ...p, artist_ids: JSON.stringify(e.target.value.split(',').map((s) => s.trim()).filter(Boolean)) }))} className="input-field" placeholder="2j00CVYTPx6q9ANbmB2keb" />
            </div>
            <div>
              <label className="block text-body-sm text-mute mb-1">Large Image URL/ID</label>
              <input value={sp.large_image || ''} onChange={(e) => setSp((p) => ({ ...p, large_image: e.target.value }))} className="input-field" placeholder="spotify:ab67616d00001e02..." />
            </div>
          </div>
          <button onClick={handleSaveSpotify} disabled={saving === 'spotify'} className="btn-primary-sm px-4">
            {saving === 'spotify' ? 'Saving...' : 'Save &amp; Apply Spotify'}
          </button>
        </div>
      )}

    </div>
  );
}
