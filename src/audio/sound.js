/**
 * GTX-A EMU-180 절차적 철도 사운드 엔진 (Web Audio API)
 * - SiC-VVVF 인버터 구동음
 * - 대심도 터널 공기 공명/바람 소리
 * - 레일 이음새 덜컹거림
 * - 투톤 에어혼 / 공기제동 쉬익 소리 / 안내방송 차임 / 스크린도어 개폐음
 */
export class RailSound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;
    this.lastJoint = 0;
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
      this.master.gain.value = this.muted ? 0 : 0.38;
      this.master.connect(this.ctx.destination);

      // 화이트 노이즈 버퍼
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      // 대심도 터널 공명 바람
      const wSrc = this.ctx.createBufferSource();
      wSrc.buffer = this.noiseBuf;
      wSrc.loop = true;
      this.windF = this.ctx.createBiquadFilter();
      this.windF.type = 'lowpass';
      this.windF.frequency.value = 140;
      this.windF.Q.value = 0.35;
      this.windG = this.ctx.createGain();
      this.windG.gain.value = 0;
      wSrc.connect(this.windF).connect(this.windG).connect(this.master);
      wSrc.start();

      // V49: 고속 유선형 공력 '쉬익~' 바람 소리 (저음 웅~ 공명 제로! 850~2800Hz 맑은 에어리 노이즈)
      const aSrc = this.ctx.createBufferSource();
      aSrc.buffer = this.noiseBuf;
      aSrc.loop = true;
      this.aeroHP = this.ctx.createBiquadFilter();
      this.aeroHP.type = 'highpass';
      this.aeroHP.frequency.value = 920;
      this.aeroHP.Q.value = 0.35;
      this.aeroLP = this.ctx.createBiquadFilter();
      this.aeroLP.type = 'lowpass';
      this.aeroLP.frequency.value = 2400;
      this.aeroLP.Q.value = 0.4;
      this.aeroG = this.ctx.createGain();
      this.aeroG.gain.value = 0;
      aSrc.connect(this.aeroHP).connect(this.aeroLP).connect(this.aeroG).connect(this.master);
      aSrc.start();

      // V42: 도시바(Toshiba) VVVF-Hybrid SiC 인버터 (GTX-A EMU-180 고증!)
      // 1) 맑은 고주파 SiC 비동기 캐리어 (휘이잉~ 순수 사인파)
      this.sicCar = this.ctx.createOscillator();
      this.sicCar.type = 'sine';
      this.sicG = this.ctx.createGain();
      this.sicG.gain.value = 0;
      this.sicFilter = this.ctx.createBiquadFilter();
      this.sicFilter.type = 'lowpass';
      this.sicFilter.frequency.value = 1050;
      this.sicFilter.Q.value = 0.3;
      this.sicCar.connect(this.sicG);
      this.sicG.connect(this.sicFilter);
      this.sicFilter.connect(this.master);
      this.sicCar.start();

      // 2) 부드러운 동기 견인 모터 허밍 (알스톰 GTO 거친 톱니파 완전 제거 -> 순수 사인파+미세 트라이앵글)
      this.motOsc = this.ctx.createOscillator();
      this.motOsc.type = 'sine';
      this.motHarm = this.ctx.createOscillator();
      this.motHarm.type = 'triangle';
      this.motFilter = this.ctx.createBiquadFilter();
      this.motFilter.type = 'lowpass';
      this.motFilter.frequency.value = 1400;
      this.motG = this.ctx.createGain();
      this.motG.gain.value = 0;
      this.motHarmG = this.ctx.createGain();
      this.motHarmG.gain.value = 0;
      this.motOsc.connect(this.motG);
      this.motHarm.connect(this.motHarmG);
      this.motG.connect(this.motFilter);
      this.motHarmG.connect(this.motFilter);
      this.motFilter.connect(this.master);
      this.motOsc.start();
      this.motHarm.start();

      // GTX-A 투톤 에어혼
      this.hOsc1 = this.ctx.createOscillator();
      this.hOsc2 = this.ctx.createOscillator();
      this.hOsc1.type = 'sawtooth';
      this.hOsc2.type = 'sawtooth';
      this.hOsc1.frequency.value = 349.2; // F4
      this.hOsc2.frequency.value = 440.0; // A4
      const hf = this.ctx.createBiquadFilter();
      hf.type = 'lowpass';
      hf.frequency.value = 1150;
      this.hG = this.ctx.createGain();
      this.hG.gain.value = 0;
      this.hOsc1.connect(hf);
      this.hOsc2.connect(hf);
      hf.connect(this.hG).connect(this.master);
      this.hOsc1.start();
      this.hOsc2.start();

      this.ready = true;
      return true;
    } catch {
      return false;
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.38, this.ctx.currentTime, 0.05);
  }

  update(speed, notch, z) {
    if (!this.ready || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const v = Math.max(0, speed);

    // V46: 진공청소기 웅~ 소리 완전 제거 -> 조용한 흡음 객실 수준(최대 0.028, 고정 필터)
    const wVol = v > 12 ? Math.min(0.012, (v / 180) * (v / 180) * 0.010) : 0;
    this.windG.gain.setTargetAtTime(wVol, now, 0.15);
    this.windF.frequency.setTargetAtTime(220, now, 0.25);
    // V49: 40km/h 이상부터 180km/h까지 부드럽게 커지는 '쉬익~' 고속 풍절음
    const aNorm = Math.max(0, (v - 38) / 142);
    const aVol = Math.min(0.070, aNorm * aNorm * 0.068);
    if (this.aeroG) {
      this.aeroG.gain.setTargetAtTime(aVol, now, 0.12);
      this.aeroHP.frequency.setTargetAtTime(860 + aNorm * 380, now, 0.18);
      this.aeroLP.frequency.setTargetAtTime(2100 + aNorm * 1100, now, 0.18);
    }

    // V42: 도시바 VVVF-Hybrid SiC 구동음
    // - 0~32km/h: 맑은 고주파 SiC 비동기 캐리어 (1180Hz -> 1420Hz) + 미세 측대파 (+210Hz)
    // - 26~65km/h: 거친 계단식 GTO 변조 없이 매끄럽게 동기 모터 음색으로 크로스페이드
    // - 65~198km/h: 저피로 고역 모터 허밍이 터널 바람 아래로 자연스럽게 감쇠
    // - 회생제동(notch<0): 부드러운 역하강 -> 정차 직전 SiC 캐리어로 깔끔하게 마무리
    const active = notch !== 0 && v > 0.6 && v < 198;
    const effort = notch > 0 ? Math.min(1, notch / 4) : Math.min(1, Math.abs(notch) / 4.2);

    const isBraking = notch < 0;
    // V44: 단일 클린 SiC 캐리어 (두 음 간섭/떨림 제거!) + 390kW 흡음 처리된 모터 허밍
    // - 가속/감속 모두 sicSide(간섭 원인) OFF -> 깔끔하고 유리 같은 단일 고주파 SiC 톤
    // - 감속 시 1,300Hz대 캐리어가 일정하고 차분하게 감쇠 -> ABB GTO 느낌 제로!
    // V47: 귀 찌르는 1.3~1.5kHz 고주파 컷! 부드럽고 편안한 680~940Hz 따뜻한 SiC 톤 + 제로 공명 로우패스
    const carFreq = isBraking
      ? 690 + Math.min(110, v * 1.6)
      : (v < 32 ? 660 + v * 5.2 : 826 + Math.min(120, (v - 32) * 1.1));
    const sicEnv = isBraking
      ? (v < 55 ? 0.72 : Math.max(0.10, 0.72 - (v - 55) / 85))
      : (v < 32 ? 0.78 : Math.max(0.06, 0.78 - (v - 32) / 55));
    const sicVol = active ? (0.006 + effort * 0.012) * sicEnv : 0;
    this.sicCar.frequency.setTargetAtTime(carFreq, now, 0.11);
    this.sicFilter.frequency.setTargetAtTime(1050, now, 0.12);
    this.sicG.gain.setTargetAtTime(sicVol, now, 0.10);

    // 2) 흡음 시스템 거친 현대로템 390kW 모터 허밍 (부드러운 로우패스 + 배음 최소화)
    const motFreq = 260 + v * 3.8;
    const motFadeIn = Math.min(1.0, v / 18);
    const motFadeHigh = Math.max(0.20, 1.0 - v / 230);
    const motVol = active
      ? (isBraking ? (0.002 + effort * 0.007) : (0.006 + effort * 0.016)) * motFadeIn * motFadeHigh
      : 0;
    this.motOsc.frequency.setTargetAtTime(motFreq, now, 0.09);
    this.motHarm.frequency.setTargetAtTime(motFreq * 2.0, now, 0.09);
    this.motFilter.frequency.setTargetAtTime(isBraking ? 950 : 1150, now, 0.12);
    this.motG.gain.setTargetAtTime(motVol, now, 0.10);
    this.motHarmG.gain.setTargetAtTime(motVol * 0.05, now, 0.10);

    // V46: GTX-A 장대레일(CWR) 고증 — 본선 25m 이음새 '쿠쿵-쿠쿵' 완전 삭제!
    // 수서역 등 역 분기기(진출·진입) 통과 시에만 1회 가볍게 울림
    this._turnoutZ = this._turnoutZ ?? [14260, 14450, 14640, 14830, 10020, 10180, 22920];
    this._lastTurnout = this._lastTurnout ?? -999;
    if (!this.muted && v > 10) {
      const hitIdx = this._turnoutZ.findIndex((tz) => Math.abs(z - tz) < 8);
      if (hitIdx >= 0 && hitIdx !== this._lastTurnout) {
        this._lastTurnout = hitIdx;
        const vol = Math.min(0.11, (v / 180) * 0.09 + 0.025);
        [0, 0.11].forEach((off) => {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuf;
          const f = this.ctx.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = 460;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(vol, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.05);
          src.connect(f).connect(g).connect(this.master);
          src.start(now + off);
          src.stop(now + off + 0.06);
        });
      } else if (hitIdx < 0 && this._lastTurnout >= 0) {
        const prevTz = this._turnoutZ[this._lastTurnout];
        if (Math.abs(z - prevTz) > 30) this._lastTurnout = -999;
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
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1750;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.14, 0.03 + strength * 0.09), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    s.connect(f).connect(g).connect(this.master);
    s.start(now);
    s.stop(now + 0.38);
  }

  playChime() {
    this.init();
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      const g = this.ctx.createGain();
      const t = now + i * 0.16;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.7);
    });
  }

  playDoor(opening) {
    this.init();
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    if (opening) {
      // 열림: 밝은 안내 차임(띵~동) -> 기밀 락 해제 -> 부드러운 플러그인 모터 슬라이드
      const chime = [[784, 0.0, 0.22], [1046.5, 0.16, 0.36]];
      for (const [freq, dt, dur] of chime) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(freq, now + dt);
        g.gain.setValueAtTime(0.001, now + dt);
        g.gain.linearRampToValueAtTime(0.10, now + dt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + dur);
        o.connect(g).connect(this.master);
        o.start(now + dt); o.stop(now + dt + dur + 0.02);
      }
      // 전기 슬라이드 모터음 (저음 허밍)
      const m = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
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
      // 닫힘: 경고음(띠-띠-띠) -> 슬라이드 모터 -> 기밀 락 '쿵'
      for (let k = 0; k < 3; k++) {
        const t0 = now + k * 0.22;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1046.5, t0);
        g.gain.setValueAtTime(0.07, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        o.connect(g).connect(this.master);
        o.start(t0); o.stop(t0 + 0.16);
      }
      const m = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
      m.type = 'triangle';
      m.frequency.setValueAtTime(175, now + 0.55);
      m.frequency.linearRampToValueAtTime(115, now + 1.38);
      mg.gain.setValueAtTime(0.001, now + 0.55);
      mg.gain.linearRampToValueAtTime(0.05, now + 0.68);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 1.48);
      m.connect(mg).connect(this.master);
      m.start(now + 0.55); m.stop(now + 1.5);
      // 플러그인 기밀 락 쿵!
      const th = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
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
    const o = this.ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = 980;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 0.12);
  }

  playClick() {
    if (!this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 0.05);
  }


  playPassingWhoosh(relSpeedKmh = 300) {
    if (!this.ready || this.muted || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const dur = 1.15;
    const inten = Math.min(0.85, 0.42 + (relSpeedKmh / 360) * 0.40);
    // 1) 부드러운 공기역학적 도플러 풍압음 (쉬이이이잉—후우웅!)
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(140, now);
    bp.frequency.exponentialRampToValueAtTime(760, now + 0.26);
    bp.frequency.exponentialRampToValueAtTime(110, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(inten, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    s.connect(bp).connect(g).connect(this.master);
    s.start(now);
    s.stop(now + dur + 0.04);
    // 2) 부드러운 저주파 터널 기압 파동 (딱밤 소리 X, 묵직한 우웅!)
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(72, now + 0.12);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.58);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now + 0.12);
    sg.gain.linearRampToValueAtTime(0.40, now + 0.25);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    sub.connect(sg).connect(this.master);
    sub.start(now + 0.12);
    sub.stop(now + 0.66);
  }

  resetPos(z = 0) { this.lastJoint = z; }

  // V53: iOS Safari 자동 안내방송용 무음 워밍업 (출발 버튼 클릭 시 1회 호출)
  unlockTTS() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.resume) synth.resume();
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      u.lang = 'ko-KR';
      synth.speak(u);
    } catch {}
  }

  // V53: 부드럽고 자연스러운 톤(볼륨 0.56, 속도 0.90) + iOS 동기식 한/영 GTX-A 안내방송
  playAnnouncement(st) {
    this.init();
    if (!st || this.muted) return;
    this.playChime();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const isRight = st.id === 'suseo';
    const sideKo = isRight ? '오른쪽' : '왼쪽';
    const sideEn = isRight ? 'right' : 'left';
    const isTerm = st.id === 'dongtan';
    const trKo = (st.transfers && st.transfers.length)
      ? ' ' + st.transfers.map((t) => t.l + '호선').join(', ')
          .replace('경의호선', '경의중앙선')
          .replace('서해호선', '서해선')
          .replace('수인호선', '수인분당선')
          .replace('경강호선', '경강선')
          .replace('공항호선', '공항철도')
          .replace('KTX호선', 'KTX')
          .replace('SRT호선', 'SRT') + ' 열차로 갈아타실 수 있습니다.'
      : '';
    const koText = isTerm
      ? `이번 역은 우리 열차의 종착역인 ${st.name}, ${st.name}역입니다. 내리실 문은 ${sideKo}입니다. 안녕히 가십시오.`
      : `이번 역은 ${st.name}, ${st.name}역입니다. 내리실 문은 ${sideKo}입니다.${trKo}`;
    const enText = isTerm
      ? `This station is ${st.en}, ${st.en} station, the final stop. The doors are on your ${sideEn}.`
      : `This station is ${st.en}, ${st.en} station. The doors are on your ${sideEn}.`;

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      if (synth.resume) synth.resume();
      const voices = synth.getVoices ? synth.getVoices() : [];
      const koVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko') && /yuna|sora|enhanced|premium|natural/i.test(v.name || ''))
        || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
      const enVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en') && /samantha|ava|enhanced|premium|natural/i.test(v.name || ''))
        || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us'))
        || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));

      const uKo = new SpeechSynthesisUtterance(koText);
      uKo.lang = 'ko-KR';
      if (koVoice) uKo.voice = koVoice;
      uKo.volume = 0.56;
      uKo.rate = 0.90;
      uKo.pitch = 0.98;

      const uEn = new SpeechSynthesisUtterance(enText);
      uEn.lang = 'en-US';
      if (enVoice) uEn.voice = enVoice;
      uEn.volume = 0.54;
      uEn.rate = 0.89;
      uEn.pitch = 0.99;

      synth.speak(uKo);
      synth.speak(uEn);
    } catch {}
  }
}
