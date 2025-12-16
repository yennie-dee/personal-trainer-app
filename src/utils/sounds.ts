// Sound utility for timer feedback
// Uses Web Audio API to generate sounds without external files

class SoundManager {
  private audioContext: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine'): void {
    try {
      const audioContext = this.getAudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;

      // Fade out to avoid clicks
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Could not play sound:', error);
    }
  }

  playStart(): void {
    // Energetic start sound - two-tone
    this.playTone(600, 0.1, 'sine');
    setTimeout(() => {
      this.playTone(800, 0.15, 'sine');
    }, 100);
  }

  playStop(): void {
    // Lower beep for stop
    this.playTone(400, 0.15, 'sine');
  }

  playComplete(): void {
    // Two-tone completion sound
    this.playTone(600, 0.15, 'sine');
    setTimeout(() => {
      this.playTone(800, 0.2, 'sine');
    }, 150);
  }

  playCountdown(): void {
    // Short beep for countdown (3, 2, 1)
    this.playTone(600, 0.08, 'sine');
  }

  playWarning(): void {
    // Warning beep (for last few seconds)
    this.playTone(500, 0.1, 'sine');
  }
}

export const soundManager = new SoundManager();

