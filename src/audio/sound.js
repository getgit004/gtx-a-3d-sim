export class RailSound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;
    this.lastJoint = 0;
    this.cpTimer = 0;
  }

  init() {
    if (this.ready) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(this.ctx.destination);

      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      const wSrc = this.ctx.createBufferSource();
      wSrc.buffer = this.noiseBuf; wSrc.loop = true;
      this.windF = this.ctx.createBiquadFilter();
      this.windF.type = 'bandpass'; this.windF.frequency.value = 180; this.windF.Q.value = 0.85;
      this.windG = this.ctx.createGain(); this.windG.gain.value = 0;
      wSrc.connect(this.windF).connect(this.windG).connect(this.master);
      wSrc.start();

      this.vOsc1 = this.ctx.createOscillator();
      this.vOsc2 = this.ctx.createOscillator();
      this.vOsc1.type = 'sawtooth'; this.vOsc2.type = 'triangle';
      this.vF = this.ctx.createBiquadFilter();
      this.vF.type = 'bandpass'; this.vF.Q.value = 3.2;
      this.vG = this.ctx.createGain(); this.vG.gain.value = 0;
      this.vOsc1.connect(this.vF); this.vOsc2.connect(this.vF);
      this.vF.connect(this.vG).connect(this.master);
      this.vOsc1.start(); this.vOsc2.start();

      this.hOsc1 = this.ctx.createOscillator();
      this.hOsc2 = this.ctx.createOscillator();
      this.hOsc1.type = 'sawtooth'; this.hOsc2.type = 'sawtooth';
      this.hOsc1.frequency.value = 349.2; this.hOsc2.frequency.value = 440.0;
      const hf = this.ctx.createBiquadFilter();
      hf.type = 'lowpass'; hf.frequency.value = 1150;
      this.hG = this.ctx.createGain(); this.hG.gain.value = 0;
      this.hOsc1.connect(hf); this.hOsc2.connect(hf);
      hf.connect(this.hG).connect(this.master);
      this.hOsc1.start(); this.hOsc2.start();

      this.ready = true;
      return true;
    } catch { return false; }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.05);
  }

  update(speed, notch, z) {
    if (!this.ready || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const v = Math.max(0, speed);

    const wVol = Math.min(0.42, (v / 180) * (v / 180) * 0.36 + v * 0.00045);
    this.windG.gain.setTargetAtTime(wVol, now, 0.08);
    this.windF.frequency.setTargetAtTime(155 + v * 2.0, now, 0.12);

    const freq = v < 18 ? 310 + v * 26 : v < 42 ? 520 + (v - 18) * 14 : v < 85 ? 410 + (v - 42) * 8.5 : 320 + v * 3.1;
    const active = notch !== 0 && v > 1.0 && v < 190;
    const effort = notch > 0 ? notch / 4 : Math.abs(notch) / 5;
    const vVol = active ? Math.min(0.11, 0.028 + effort * 0.072 * Math.max(0.18, 1 - v / 205)) : 0;
    this.vOsc1.frequency.setTargetAtTime(freq, now, 0.06);
    this.vOsc2.frequency.setTargetAtTime(freq * 1.498, now, 0.06);
    this.vF.frequency.setTargetAtTime(freq * 1.8, now, 0.08);
    this.vG.gain.setTargetAtTime(vVol, now, 0.08);

    if (v < 0.8 && !this.muted) {
      this.cpTimer += 0.016;
      if (this.cpTimer > 9.5) {
        this.cpTimer = 0;
        const cp = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        cp.type = 'sawtooth'; cp.frequency.setValueAtTime(64, now);
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.022, now + 0.25);
        cg.gain.linearRampToValueAtTime(0.018, now + 1.4);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        const cf = this.ctx.createBiquadFilter();
        cf.type = 'lowpass'; cf.frequency.value = 180;
        cp.connect(cf).connect(cg).connect(this.master);
        cp.start(now); cp.stop(now + 1.85);
      }
    }

    if (Math.abs(z - this.lastJoint) >= 25) {
      this.lastJoint = z;
      if (!this.muted && v > 8) {
        const vol = Math.min(0.26, (v / 180) * 0.24);
        [0, 0.075].forEach((off) => {
          const s = this.ctx.createBufferSource();
          s.buffer = this.noiseBuf;
          const f = this.ctx.createBiquadFilter();
          f.type = 'lowpass'; f.frequency.value = 520;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(vol, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.055);
          s.connect(f).connect(g).connect(this.master);
          s.start(now + off); s.stop(now + off + 0.065);
        });
      }
    }
  }

  setHorn(on) {
    this.init();
    if (!this.hG || !this.ctx) return;
    this.hG.gain.setTargetAtTime(on && !this.muted ? 0.24 : 0, this.ctx.currentTime, 0.025);
  }

  playBrakeHiss(strength = 0.5) {
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1750;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.14, 0.03 + strength * 0.09), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    s.connect(f).connect(g).connect(this.master);
    s.start(now); s.stop(now + 0.38);
  }

  playChime() {
    this.init();
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
      const g = this.ctx.createGain(); const t = now + i * 0.16;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.7);
    });
  }

  playDoor(opening) {
    this.init();
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    if (opening) {
      const chime = [[784, 0.0, 0.22], [1046.5, 0.16, 0.36]];
      for (const [freq, dt, dur] of chime) {
        const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(freq, now + dt);
        g.gain.setValueAtTime(0.001, now + dt);
        g.gain.linearRampToValueAtTime(0.10, now + dt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + dur);
        o.connect(g).connect(this.master);
        o.start(now + dt); o.stop(now + dt + dur + 0.02);
      }
      const m = this.ctx.createOscillator(); const mg = this.ctx.createGain();
      m.type = 'triangle';
      m.frequency.setValueAtTime(110, now + 0.26);
      m.frequency.linearRampToValueAtTime(175, now + 0.68);
      m.frequency.linearRampToValueAtTime(125, now + 1.15);
      mg.gain.setValueAtTime(0.001, now + 0.26);
      mg.gain.linearRampToValueAtTime(0.05, now + 0.38);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      m.connect(mg).connect(this.master);
      m.start(now + 0.26); m.stop(now + 1.28);
    } else {
      for (let k = 0; k < 3; k++) {
        const t0 = now + k * 0.22;
        const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1046.5, t0);
        g.gain.setValueAtTime(0.07, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        o.connect(g).connect(this.master);
        o.start(t0); o.stop(t0 + 0.16);
      }
      const m = this.ctx.createOscillator(); const mg = this.ctx.createGain();
      m.type = 'triangle';
      m.frequency.setValueAtTime(175, now + 0.55);
      m.frequency.linearRampToValueAtTime(115, now + 1.38);
      mg.gain.setValueAtTime(0.001, now + 0.55);
      mg.gain.linearRampToValueAtTime(0.05, now + 0.68);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 1.48);
      m.connect(mg).connect(this.master);
      m.start(now + 0.55); m.stop(now + 1.5);
      const th = this.ctx.createOscillator(); const tg = this.ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(88, now + 1.46);
      th.frequency.exponentialRampToValueAtTime(42, now + 1.62);
      tg.gain.setValueAtTime(0.11, now + 1.46);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 1.66);
      th.connect(tg).connect(this.master);
      th.start(now + 1.46); th.stop(now + 1.68);
    }
  }

  playWarning() {
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(); o.type = 'square'; o.frequency.value = 980;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    o.connect(g).connect(this.master); o.start(now); o.stop(now + 0.12);
  }

  playClick() {
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    o.connect(g).connect(this.master); o.start(now); o.stop(now + 0.05);
  }

  playPassingWhoosh(relSpeedKmh = 300) {
    if (!this.ready || this.muted || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const dur = 1.15;
    const inten = Math.min(0.85, 0.42 + (relSpeedKmh / 360) * 0.40);
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(140, now);
    bp.frequency.exponentialRampToValueAtTime(760, now + 0.26);
    bp.frequency.exponentialRampToValueAtTime(110, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(inten, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    s.connect(bp).connect(g).connect(this.master);
    s.start(now); s.stop(now + dur + 0.04);
    const sub = this.ctx.createOscillator(); sub.type = 'sine';
    sub.frequency.setValueAtTime(72, now + 0.12);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.58);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now + 0.12);
    sg.gain.linearRampToValueAtTime(0.40, now + 0.25);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    sub.connect(sg).connect(this.master);
    sub.start(now + 0.12); sub.stop(now + 0.66);
  }

  resetPos(z = 0) { this.lastJoint = z; }
}
