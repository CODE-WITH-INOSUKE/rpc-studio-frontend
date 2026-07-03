export interface User {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string;
  bio: string;
  status: string;
  status_message: string;
  connected: number;
}

export interface RichPresence {
  id: number;
  user_id: string;
  name: string;
  type: string;
  state?: string;
  details?: string;
  large_image?: string;
  large_text?: string;
  small_image?: string;
  small_text?: string;
  party_current?: number;
  party_max?: number;
  start_timestamp?: number;
  end_timestamp?: number;
  button1_name?: string;
  button1_url?: string;
  button2_name?: string;
  button2_url?: string;
  platform: string;
  application_id?: string;
  url?: string;
  is_active: number;
}

export interface SpotifyPresence {
  id: number;
  song_id?: string;
  album_id?: string;
  artist_ids: string;
  song_name?: string;
  album_name?: string;
  artists?: string;
  large_image?: string;
  small_image?: string;
  start_timestamp?: number;
  end_timestamp?: number;
  is_active: number;
}

export interface CustomStatus {
  id: number;
  emoji?: string;
  state?: string;
  is_active: number;
}

export interface FakeGame {
  id: number;
  user_id: string;
  game_id: string;
  game_name: string;
  executable: string;
  is_running: number;
}

export interface DetectableGame {
  id: string;
  name: string;
  executables: { name: string; os: string; is_launcher: boolean }[];
}
