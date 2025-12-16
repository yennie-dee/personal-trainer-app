// Spotify Web Playback SDK integration
// Requires Spotify Premium account

declare global {
  interface Window {
    Spotify: any;
    onSpotifyWebPlaybackSDKReady: () => void;
  }
}

export interface SpotifyPlayer {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  addListener: (event: string, callback: (state: any) => void) => void;
  removeListener: (event: string, callback: (state: any) => void) => void;
  getCurrentState: () => Promise<any>;
  setName: (name: string) => Promise<void>;
  getVolume: () => Promise<number>;
  setVolume: (volume: number) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  togglePlay: () => Promise<void>;
}

class SpotifyService {
  private player: SpotifyPlayer | null = null;
  private deviceId: string | null = null;
  private accessToken: string | null = null;
  private isReady: boolean = false;
  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.5;

  // Get access token from Spotify (requires user to authorize)
  async getAccessToken(): Promise<string | null> {
    // For client-side only, we'll use implicit grant flow
    // User needs to authorize manually
    const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';
    if (!clientId) {
      console.warn('Spotify Client ID not configured. Set VITE_SPOTIFY_CLIENT_ID in .env.local');
      return null;
    }

    // Check if we have a stored token
    const storedToken = localStorage.getItem('spotify_access_token');
    const tokenExpiry = localStorage.getItem('spotify_token_expiry');
    
    if (storedToken && tokenExpiry && Date.now() < parseInt(tokenExpiry)) {
      return storedToken;
    }

    // Redirect to Spotify authorization
    const redirectUri = window.location.origin;
    const scopes = 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state';
    const authUrl = `https://accounts.spotify.com/authorize?client_id=${clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&show_dialog=true`;
    
    window.location.href = authUrl;
    return null;
  }

  // Extract token from URL hash (after redirect)
  extractTokenFromUrl(): string | null {
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const token = params.get('access_token');
    const expiresIn = params.get('expires_in');
    
    if (token && expiresIn) {
      const expiryTime = Date.now() + (parseInt(expiresIn) * 1000);
      localStorage.setItem('spotify_access_token', token);
      localStorage.setItem('spotify_token_expiry', expiryTime.toString());
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return token;
    }
    
    return null;
  }

  async initialize(): Promise<boolean> {
    // Check for token in URL first (after redirect)
    const urlToken = this.extractTokenFromUrl();
    if (urlToken) {
      this.accessToken = urlToken;
    } else {
      // Try to get stored token
      const token = await this.getAccessToken();
      if (!token) {
        return false;
      }
      this.accessToken = token;
    }

    return new Promise((resolve) => {
      if (window.Spotify) {
        this.createPlayer();
        resolve(this.isReady);
      } else {
        window.onSpotifyWebPlaybackSDKReady = () => {
          this.createPlayer();
          resolve(this.isReady);
        };
      }
    });
  }

  private createPlayer(): void {
    if (!this.accessToken) return;

    try {
      this.player = new window.Spotify.Player({
        name: 'Personal Trainer Workout',
        getOAuthToken: (cb: (token: string) => void) => {
          cb(this.accessToken!);
        },
        volume: this.isMuted ? 0 : this.volume,
      });

      if (this.player) {
        this.player.addListener('ready', ({ device_id }: { device_id: string }) => {
          console.log('Spotify player ready with device ID:', device_id);
          this.deviceId = device_id;
          this.isReady = true;
        });

        this.player.addListener('not_ready', ({ device_id }: { device_id: string }) => {
          console.log('Spotify player not ready:', device_id);
          this.isReady = false;
        });

        this.player.addListener('player_state_changed', (state: any) => {
          if (state) {
            this.isPlaying = !state.paused;
          }
        });

        this.player.connect();
      }
    } catch (error) {
      console.error('Error creating Spotify player:', error);
      this.isReady = false;
    }
  }

  async playWorkoutPlaylist(playlistUri?: string): Promise<boolean> {
    if (!this.isReady || !this.deviceId || !this.accessToken) {
      return false;
    }

    // Popular workout playlists on Spotify
    const defaultPlaylists = [
      'spotify:playlist:37i9dQZF1DX76Wlfd25jvT', // Beast Mode
      'spotify:playlist:37i9dQZF1DWUVpAXiEPk8T', // Power Workout
      'spotify:playlist:37i9dQZF1DX70RN3TfWWJh', // Workout Motivation
      'spotify:playlist:37i9dQZF1DX76t638V6CA8', // Workout
      'spotify:playlist:37i9dQZF1DX1s9knjP51Oa', // Cardio
    ];

    const uri = playlistUri || defaultPlaylists[Math.floor(Math.random() * defaultPlaylists.length)];

    try {
      const response = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          context_uri: uri,
        }),
      });

      if (response.ok) {
        this.isPlaying = true;
        return true;
      } else {
        const errorText = await response.text();
        console.error('Failed to play playlist:', response.status, errorText);
        return false;
      }
    } catch (error) {
      console.error('Error playing playlist:', error);
      return false;
    }
  }

  async pause(): Promise<void> {
    if (!this.isReady || !this.player) return;
    try {
      await this.player.pause();
      this.isPlaying = false;
    } catch (error) {
      console.error('Error pausing:', error);
    }
  }

  async resume(): Promise<void> {
    if (!this.isReady || !this.player) return;
    try {
      await this.player.resume();
      this.isPlaying = true;
    } catch (error) {
      console.error('Error resuming:', error);
    }
  }

  async setMuted(muted: boolean): Promise<void> {
    this.isMuted = muted;
    if (this.player) {
      try {
        await this.player.setVolume(muted ? 0 : this.volume);
      } catch (error) {
        console.error('Error setting volume:', error);
      }
    }
  }

  getIsReady(): boolean {
    return this.isReady;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getIsMuted(): boolean {
    return this.isMuted;
  }

  disconnect(): void {
    if (this.player) {
      this.player.disconnect();
      this.player = null;
      this.isReady = false;
      this.deviceId = null;
    }
  }
}

export const spotifyService = new SpotifyService();

