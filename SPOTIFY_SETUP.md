# Spotify Integration Setup

To use real workout music from Spotify, you need to set up a Spotify Developer app.

## Requirements
- **Spotify Premium account** (Web Playback SDK requires Premium)
- Spotify Developer account (free)

## Setup Steps

1. **Create a Spotify Developer App:**
   - Go to https://developer.spotify.com/dashboard
   - Log in with your Spotify account
   - Click "Create an app"
   - Fill in:
     - App name: "Personal Trainer Workout App"
     - App description: "Workout music for personal trainer app"
     - Redirect URI: `http://localhost:5173` (for dev) or your production URL
   - Click "Save"
   - Copy your **Client ID**

2. **Add Client ID to your app:**
   - Create or edit `.env.local` in the project root
   - Add: `VITE_SPOTIFY_CLIENT_ID=your_client_id_here`
   - Restart your dev server

3. **Connect Spotify:**
   - When you start a workout with music enabled, click "Connect Spotify"
   - Authorize the app with your Spotify account
   - You'll be redirected back and Spotify will be connected

4. **Enjoy real workout music!**
   - Music will automatically play during work sessions
   - Use the mute button to toggle music on/off
   - 3-second countdown sounds still work independently

## Note
- You must have Spotify Premium for this to work
- The app will use Spotify's workout playlists automatically
- Your music will pause during rest periods

