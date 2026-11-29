// A faint lullaby, made from plain WebAudio sine tones — no audio files.
// It plays slowly and only gets quieter as the night deepens.
import { LULLABY } from './config.js';

export class Lullaby {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noteIndex = 0;
    this.timer = null;
    this.baseVolume = 0.11;
    this.dim = 0; // 0 bright .. 1 deep night; volume follows it down
  }
  start() {
    if (this.ctx) { this.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.baseVolume * (1 - this.dim * 0.75);
    this.master.connect(this.ctx.destination);
    this.playNote();
    this.timer = window.setInterval(() => this.playNote(), 1150);
  }
  resume() { if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume(); }
  setDim(dim) {
    this.dim = dim;
    if (this.master && this.ctx) {
      const target = this.muted ? 0 : this.baseVolume * (1 - this.dim * 0.75);
      this.master.gain.linearRampToValueAtTime(Math.max(target, 0.004), this.ctx.currentTime + 2.5);
    }
  }
  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      const target = muted ? 0 : this.baseVolume * (1 - this.dim * 0.75);
      this.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), this.ctx.currentTime + 0.4);
    }
  }
  playNote() {
    if (!this.ctx || !this.master) return;
    const freq = LULLABY[this.noteIndex % LULLABY.length];
    this.noteIndex += 1;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.6);
    // A soft fifth underneath, quieter, every other note.
    if (this.noteIndex % 2 === 0) {
      const low = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      low.type = 'sine';
      low.frequency.value = freq / 2;
      lg.gain.setValueAtTime(0.0001, t);
      lg.gain.exponentialRampToValueAtTime(0.16, t + 0.4);
      lg.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      low.connect(lg); lg.connect(this.master);
      low.start(t); low.stop(t + 1.9);
    }
  }
  chime() {
    // One soft bell when a petal settles — quiet, never startling.
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    for (const [freq, vol] of [[1046.5, 0.28], [1568.0, 0.12]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      osc.connect(gain); gain.connect(this.master);
      osc.start(t); osc.stop(t + 2.3);
    }
  }
  stop() { if (this.timer) window.clearInterval(this.timer); this.timer = null; }
}
