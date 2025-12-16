// Upbeat workout music player using Web Audio API
// Creates energetic, motivating beats for workout sessions

class MusicPlayer {
  private audioContext: AudioContext | null = null;
  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  private kickGain: GainNode | null = null;
  private snareGain: GainNode | null = null;
  private hihatGain: GainNode | null = null;
  private bassGain: GainNode | null = null;
  private intervalId: number | null = null;
  private beatCount: number = 0;

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Resume context if suspended (browser autoplay policy)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    }
    return this.audioContext;
  }

  private createKick(time: number): void {
    try {
      const audioContext = this.getAudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.kickGain || audioContext.destination);

      oscillator.frequency.setValueAtTime(60, time);
      oscillator.frequency.exponentialRampToValueAtTime(30, time + 0.15);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.4, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

      oscillator.start(time);
      oscillator.stop(time + 0.2);
    } catch (error) {
      console.warn('Could not create kick:', error);
    }
  }

  private createSnare(time: number): void {
    try {
      const audioContext = this.getAudioContext();
      const noise = audioContext.createBufferSource();
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.1, audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < buffer.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      noise.buffer = buffer;
      const gainNode = audioContext.createGain();
      noise.connect(gainNode);
      gainNode.connect(this.snareGain || audioContext.destination);

      gainNode.gain.setValueAtTime(0.3, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

      noise.start(time);
      noise.stop(time + 0.1);
    } catch (error) {
      console.warn('Could not create snare:', error);
    }
  }

  private createHiHat(time: number): void {
    try {
      const audioContext = this.getAudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.hihatGain || audioContext.destination);

      oscillator.frequency.value = 10000;
      oscillator.type = 'square';

      gainNode.gain.setValueAtTime(0.15, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

      oscillator.start(time);
      oscillator.stop(time + 0.05);
    } catch (error) {
      console.warn('Could not create hihat:', error);
    }
  }

  private createBass(time: number, note: number): void {
    try {
      const audioContext = this.getAudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.bassGain || audioContext.destination);

      oscillator.frequency.value = note;
      oscillator.type = 'sawtooth';

      gainNode.gain.setValueAtTime(0.25, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

      oscillator.start(time);
      oscillator.stop(time + 0.3);
    } catch (error) {
      console.warn('Could not create bass:', error);
    }
  }

  start(): void {
    if (this.isPlaying) return;

    try {
      const audioContext = this.getAudioContext();
      
      // Resume context if suspended
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      // Create gain nodes for mixing
      this.masterGain = audioContext.createGain();
      this.masterGain.connect(audioContext.destination);
      this.masterGain.gain.value = this.isMuted ? 0 : 0.35; // Volume control

      this.kickGain = audioContext.createGain();
      this.snareGain = audioContext.createGain();
      this.hihatGain = audioContext.createGain();
      this.bassGain = audioContext.createGain();

      this.kickGain.connect(this.masterGain);
      this.snareGain.connect(this.masterGain);
      this.hihatGain.connect(this.masterGain);
      this.bassGain.connect(this.masterGain);

      this.isPlaying = true;
      this.beatCount = 0;
      const bpm = 130; // Upbeat workout tempo
      const beatInterval = 60 / bpm * 1000;

      this.intervalId = window.setInterval(() => {
        const time = audioContext.currentTime;
        const beatTime = time + 0.01;

        // Kick drum - every beat
        this.createKick(beatTime);

        // Snare on beats 2 and 4 (off-beats)
        if (this.beatCount % 4 === 2 || this.beatCount % 4 === 0) {
          this.createSnare(beatTime + 0.05);
        }

        // Hi-hat - every beat
        this.createHiHat(beatTime + 0.02);

        // Bass line - simple pattern
        const bassNotes = [80, 90, 100, 90]; // Energetic bass pattern
        if (this.beatCount % 4 === 0) {
          this.createBass(beatTime, bassNotes[(this.beatCount / 4) % 4]);
        }

        this.beatCount++;
      }, beatInterval);
    } catch (error) {
      console.warn('Could not start music:', error);
    }
  }

  stop(): void {
    if (!this.isPlaying) return;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.isPlaying = false;
    this.beatCount = 0;
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.35;
    }
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.35;
    }
  }

  isMusicPlaying(): boolean {
    return this.isPlaying;
  }

  getMuted(): boolean {
    return this.isMuted;
  }
}

export const musicPlayer = new MusicPlayer();

