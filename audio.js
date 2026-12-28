class PartyAudio {
  constructor() {
    this.ctx = null;
    this.musicEnabled = false;
    this.sfxEnabled = false;
    this.musicTimer = null;
    this.step = 0;
    this.notes = [220, 330, 440, 523, 175, 262, 349, 440, 262, 392, 523, 659, 196, 294, 392, 494];
  }

  initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMusic() {
    if (!this.track) { this.track = new Audio('./music.mp3'); this.track.loop = true; }
    this.initContext();
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.track.play().catch(() => this.startMusicLoop());
    } else {
      this.track.pause();
      clearInterval(this.musicTimer);
    }
    return this.musicEnabled;
  }

  toggleSfx() {
    this.initContext();
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  startMusicLoop() {
    clearInterval(this.musicTimer);
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.notes[this.step % this.notes.length], now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.15);
      // kick drum on every beat
      const kick = this.ctx.createOscillator(), kg = this.ctx.createGain();
      kick.frequency.setValueAtTime(150, now);
      kick.frequency.exponentialRampToValueAtTime(45, now + 0.15);
      kg.gain.setValueAtTime(0.35, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      kick.connect(kg); kg.connect(this.ctx.destination);
      kick.start(now); kick.stop(now + 0.22);
      this.step++;
    }, 240);
  }

  playFireworkPop() {
    if (!this.sfxEnabled) return;
    this.initContext();
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 0.35);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}

export const partyAudio = new PartyAudio();
