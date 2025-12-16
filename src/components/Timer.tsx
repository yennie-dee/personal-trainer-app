import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/sounds';
import { spotifyService } from '../services/spotifyService';

interface TimerProps {
  duration: number; // in seconds
  onComplete?: () => void;
  label?: string;
  autoStart?: boolean;
  playMusic?: boolean; // Play music during work sessions
}

export function Timer({ duration, onComplete, label, autoStart = false, playMusic = false }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isMusicMuted, setIsMusicMuted] = useState(spotifyService.getIsMuted());
  const [spotifyReady, setSpotifyReady] = useState(spotifyService.getIsReady());
  const intervalRef = useRef<number | null>(null);
  const hasPlayedStartSound = useRef(false);
  const hasPlayedCountdown = useRef<Set<number>>(new Set());
  const prevDurationRef = useRef(duration);

  // Play start sound when timer starts (3-second warning)
  useEffect(() => {
    if (isRunning && !hasPlayedStartSound.current) {
      // Play start sound immediately
      soundManager.playStart();
      hasPlayedStartSound.current = true;
    } else if (!isRunning) {
      hasPlayedStartSound.current = false;
    }
  }, [isRunning]);

  // Check Spotify connection status
  useEffect(() => {
    const checkSpotify = () => {
      setSpotifyReady(spotifyService.getIsReady());
    };
    checkSpotify();
    const interval = setInterval(checkSpotify, 2000);
    return () => clearInterval(interval);
  }, []);

  // Music control - play Spotify during work sessions when running
  useEffect(() => {
    if (playMusic && isRunning && !isMusicMuted && spotifyReady) {
      spotifyService.setMuted(false);
      spotifyService.playWorkoutPlaylist().catch(console.error);
    } else if (spotifyReady) {
      spotifyService.pause().catch(console.error);
    }
  }, [playMusic, isRunning, isMusicMuted, spotifyReady]);

  // Sync mute state with Spotify
  useEffect(() => {
    if (spotifyReady) {
      spotifyService.setMuted(isMusicMuted);
    }
  }, [isMusicMuted, spotifyReady]);

  // Countdown sounds and timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          
          // Play countdown sounds for last 3 seconds
          if (newTime <= 3 && newTime > 0 && !hasPlayedCountdown.current.has(newTime)) {
            soundManager.playCountdown();
            hasPlayedCountdown.current.add(newTime);
          }

          if (newTime <= 0) {
            setIsRunning(false);
            soundManager.playComplete();
            if (onComplete) {
              setTimeout(onComplete, 100);
            }
            hasPlayedCountdown.current.clear();
            return 0;
          }
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, onComplete]);

  // Reset timer when duration changes (e.g., switching from work to rest)
  useEffect(() => {
    if (prevDurationRef.current !== duration) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setTimeLeft(duration);
      setIsRunning(autoStart);
      hasPlayedStartSound.current = false;
      hasPlayedCountdown.current.clear();
      prevDurationRef.current = duration;
    }
  }, [duration, autoStart]);

  // Reset countdown tracking when timeLeft changes significantly (e.g., on reset)
  useEffect(() => {
    if (timeLeft === duration) {
      hasPlayedCountdown.current.clear();
    }
  }, [duration, timeLeft]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const reset = () => {
    setTimeLeft(duration);
    setIsRunning(false);
    hasPlayedStartSound.current = false;
    hasPlayedCountdown.current.clear();
    soundManager.playStop();
  };

  const toggle = () => {
    if (isRunning) {
      // Pausing
      soundManager.playStop();
    }
    setIsRunning(!isRunning);
  };

  const progress = (duration - timeLeft) / duration * 100;
  const showCountdown = timeLeft <= 3 && timeLeft > 0 && isRunning;

  return (
    <div className="bg-white border border-vercel-gray-200 rounded-lg p-4">
      {label && (
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-medium text-vercel-gray-600 uppercase tracking-wide">{label}</h3>
          {playMusic && (
            <div className="flex items-center gap-2">
              {!spotifyReady && (
                <button
                  onClick={async () => {
                    const initialized = await spotifyService.initialize();
                    if (initialized) {
                      setSpotifyReady(true);
                    }
                  }}
                  className="flex items-center gap-1.5 text-xs text-white bg-green-600 hover:bg-green-700 transition-colors px-2 py-1 rounded font-medium"
                  title="Connect Spotify (requires Premium)"
                >
                  <Volume2 size={12} />
                  <span>Connect</span>
                </button>
              )}
              {spotifyReady && (
                <button
                  onClick={() => setIsMusicMuted(!isMusicMuted)}
                  className="flex items-center gap-1.5 text-xs text-gray-700 hover:text-black transition-colors px-2 py-1 rounded hover:bg-gray-100"
                  title={isMusicMuted ? 'Unmute music' : 'Mute music'}
                >
                  {isMusicMuted ? (
                    <>
                      <VolumeX size={14} />
                      <span className="font-medium">Muted</span>
                    </>
                  ) : (
                    <>
                      <Volume2 size={14} className={isRunning ? 'animate-pulse text-green-600' : ''} />
                      <span className="font-medium">Spotify</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <div className="text-center">
        <div className={`text-5xl font-semibold mb-3 transition-all duration-300 font-mono ${
          showCountdown 
            ? 'text-red-500' 
            : 'text-vercel-black'
        }`}>
          {formatTime(timeLeft)}
        </div>
        {showCountdown && (
          <div className="text-2xl font-semibold text-red-500 mb-2">
            {timeLeft}
          </div>
        )}
        <div className="w-full bg-vercel-gray-100 rounded-full h-1 mb-4">
          <div
            className="bg-vercel-black h-1 rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex gap-2 justify-center">
          <button
            onClick={toggle}
            className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 active:bg-gray-900 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            {isRunning ? <Pause size={14} /> : <Play size={14} />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 bg-white text-black border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

