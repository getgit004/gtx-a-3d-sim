import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH } from './data/gtxa.js?v=30';
import { TrainPhysics } from './physics/trainPhysics.js?v=30';
import { RailSound } from './audio/sound.js?v=30';
import { buildTrackProfile, createWorld } from './scene/world.js?v=30';

const $ = (id) => document.getElementById(id);

const NOTCHES = [
  { v: 4, l: 'P4' }, { v: 3, l: 'P3' }, { v: 2, l: 'P2' }, { v: 1, l: 'P1' },
  { v: 0, l: 'N' },
  { v: -1, l: 'B1' }, { v: -2, l: 'B2' }, { v: -3, l: 'B3' }, { v: -4, l: 'B4' }, { v: -5, l: 'EB' }
];

const profile = buildTrackProfile();
const canvas = $('c3d');
const world = createWorld(canvas, profile);
const physics = new TrainPhysics(GTX_A_SPEC);
const sound = new RailSound();

const state = {
  mode: 'lobby',
  paused: false,
  ato: false,
  headlight: true,
  cameraMode: 0,
  extOrbit: { yaw: 0.42, pitch: 0.14, dist: 16.5 },
  nextStopIdx: 1,
  stopErrors: [],
  clearedStops: new Set(),
  skippedWarned: new Set(),
  doorRatio: 0,
  activeDoorStationId: null,
  oncoming: null,
  nextOncomingZ: 950,
  passShock: 0,
  prevSpeed: 0,
  lastToast: 0,
  comfort: 100
};

const notchList = $('notchList');
const notchBtns = new Map();
NOTCHES.forEach((n) => {
  const b = document.createElement('button');
  b.className = 'n-btn' + (n.v === -5 ? ' eb' : '');
  b.textContent = n.l;
  b.addEventListener('click', () => {
    sound.init();
    if (state.mode !== 'playing' || state.paused) return;
    if (state.ato) { state.ato = false; $('btnAto').classList.remove('active'); toast('수동 제어로 전환되었습니다'); }
    const res = physics.setNotch(n.v);
    if (res.blocked) { toast('출입문이 열려 있어 출발할 수 없습니다', 'warn'); sound.playWarning(); return; }
    if (res.changed) {
      sound.playClick();
      if (n.v < 0) sound.playBrakeHiss(Math.abs(n.v) / 5);
      if (res.harsh) toast('급제동 주의! 승차감이 저하됩니다', 'warn');
    }
    syncNotchUI();
  });
  notchList.appendChild(b);
  notchBtns.set(n.v, b);
});

function syncNotchUI() {
  const cur = NOTCHES.find((n) => n.v === physics.notch) || NOTCHES[4];
  const lbl = $('notchNow');
  lbl.textContent = cur.l;
  lbl.className = 'n-now ' + (cur.v > 0 ? 'p' : cur.v === -5 ? 'eb' : cur.v < 0 ? 'b' : '');
  notchBtns.forEach((b, v) => {
    b.className = 'n-btn' + (v === -5 ? ' eb' : '');
    if (v === physics.notch) b.classList.add(v > 0 ? 'on-p' : v === 0 ? 'on-n' : v === -5 ? 'on-eb' : 'on-b');
  });
}

function toast(msg, type = '') {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  state.lastToast = performance.now();
}

function getNextStopStation() {
  for (let i = state.nextStopIdx; i < GTX_A_STATIONS.length; i++) {
    if (GTX_A_STATIONS[i].stop) return { idx: i, st: GTX_A_STATIONS[i] };
  }
  return null;
}

function populateStationSelectors() {
  ['selStartStation', 'selWarpStation'].forEach((id) => {
    const sel = $(id);
    if (!sel) return;
    sel.innerHTML = '';
    GTX_A_STATIONS.forEach((st, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${st.code} ${st.name}${st.skip ? ' (통과역)' : ''}`;
      sel.appendChild(opt);
    });
  });
}

function warpToStation(idx) {
  const st = GTX_A_STATIONS[idx] || GTX_A_STATIONS[0];
  physics.reset();
  physics.z = st.z;
  physics.speed = 0;
  physics.notch = 0;
  physics.doorsOpen = false;
  state.doorRatio = 0;
  state.activeDoorStationId = null;
  state.nextStopIdx = Math.min(GTX_A_STATIONS.length - 1, idx + 1);
  state.clearedStops = new Set();
  state.skippedWarned = new Set();
  state.stopErrors = [];
  state.oncoming = null;
  state.nextOncomingZ = st.z + 820;
  state.passShock = 0;
  state.comfort = 100;
  state.prevSpeed = 0;
  world.setDoorsOpen(st.id, 0);
  sound.resetPos(st.z);
  syncNotchUI();
  toast(`${st.name}역으로 이동했습니다`);
}

function startGame() {
  sound.init();
  const selIdx = Number($('selStartStation')?.value || 0);
  const startSt = GTX_A_STATIONS[selIdx] || GTX_A_STATIONS[0];
  $('lobby').classList.add('hidden');
  $('resultModal').classList.add('hidden');
  $('pauseModal').classList.add('hidden');
  warpToStation(selIdx);
  state.mode = 'playing';
  state.paused = false;
  state.ato = false;
  state.headlight = true;
  $('btnAto').classList.remove('active');
  $('btnLight').classList.add('active');
  toast(`${startSt.name}역 출발 · GTX-A 좌측통행`);
}

function finishGame() {
  state.mode = 'result';
  sound.setHorn(false);
  const avgErr = state.stopErrors.length
    ? state.stopErrors.reduce((a, b) => a + b, 0) / state.stopErrors.length
    : 0.25;
  const score = Math.max(0, Math.min(100, Math.round(100 - avgErr * 9 - physics.overspeedSec * 1.4 - physics.harshBrakeCount * 4)));
  const grade = score >= 95 ? 'S' : score >= 85 ? 'A' : score >= 75 ? 'B' : score >= 65 ? 'C' : 'D';
  $('resGrade').textContent = grade;
  $('resErr').textContent = avgErr.toFixed(2) + 'm';
  $('resScore').textContent = score + '점';
  $('resOver').textContent = physics.overspeedSec.toFixed(1) + '초';
  $('resultModal').classList.remove('hidden');
}

function togglePause() {
  if (state.mode !== 'playing') return;
  state.paused = !state.paused;
  $('pauseModal').classList.toggle('hidden', !state.paused);
  if (state.paused) {
    sound.setHorn(false);
    const sel = $('selWarpStation');
    if (sel) sel.value = String(Math.max(0, state.nextStopIdx - 1));
  }
}

$('btnStart').addEventListener('click', startGame);
$('btnRetry').addEventListener('click', startGame);
$('btnRestart').addEventListener('click', startGame);
$('btnPause').addEventListener('click', togglePause);
$('btnResume').addEventListener('click', togglePause);
$('btnPauseRestart').addEventListener('click', startGame);
$('btnPauseLobby').addEventListener('click', () => {
  state.mode = 'lobby';
  state.paused = false;
  $('pauseModal').classList.add('hidden');
  $('lobby').classList.remove('hidden');
});
$('selWarpStation')?.addEventListener('change', (e) => {
  if (state.mode === 'playing') warpToStation(Number(e.target.value));
});

$('btnSound').addEventListener('click', () => {
  sound.init();
  const next = !sound.muted;
  sound.setMuted(next);
  $('btnSound').textContent = next ? '🔇' : '🔊';
});
$('btnLight').addEventListener('click', () => {
  state.headlight = !state.headlight;
  $('btnLight').classList.toggle('active', state.headlight);
});
$('btnAtc').addEventListener('click', () => {
  physics.atcOn = !physics.atcOn;
  $('btnAtc').classList.toggle('active', physics.atcOn);
  toast(physics.atcOn ? 'ATP 자동 보호 ON' : 'ATP 자동 보호 OFF');
});
$('btnAto').addEventListener('click', () => {
  state.ato = !state.ato;
  $('btnAto').classList.toggle('active', state.ato);
  toast(state.ato ? 'ATO 자동 운전 활성화' : '수동 운전 전환');
});
$('btnChime').addEventListener('click', () => {
  sound.playChime();
  const ns = getNextStopStation();
  toast(ns ? `이번 역은 ${ns.st.name}역입니다` : '종착역 안내방송');
});

const camBtn = $('btnCam');
const camNames = ['운전실', '객실내부', '외부3인칭'];
camBtn.addEventListener('click', () => {
  state.cameraMode = (state.cameraMode + 1) % 3;
  camBtn.textContent = camNames[state.cameraMode];
  $('cabOverlay').classList.toggle('hidden', state.cameraMode !== 0);
  toast(`${camNames[state.cameraMode]} 시점`);
});

$('btnRev').addEventListener('click', () => {
  if (physics.speed > 0.5) { toast('정차 후 역전기를 전환하세요', 'warn'); return; }
  physics.reverser *= -1;
  $('btnRev').textContent = physics.reverser > 0 ? '전진 F' : '후진 R';
  sound.playClick();
});

const hornBtn = $('btnHorn');
['pointerdown', 'touchstart'].forEach((ev) => hornBtn.addEventListener(ev, (e) => { e.preventDefault(); sound.setHorn(true); }));
['pointerup', 'pointerleave', 'touchend', 'touchcancel'].forEach((ev) => hornBtn.addEventListener(ev, () => sound.setHorn(false)));

$('btnDoor').addEventListener('click', () => {
  sound.init();
  const ns = getNextStopStation();
  if (!ns) return;
  const dist = Math.abs(ns.st.z - physics.z);
  if (physics.speed > 0.8) { toast('정차 후 출입문을 여세요', 'warn'); sound.playWarning(); return; }
  if (!physics.doorsOpen && dist > 18) { toast('정차 위치가 아닙니다', 'warn'); sound.playWarning(); return; }

  physics.doorsOpen = !physics.doorsOpen;
  state.activeDoorStationId = ns.st.id;
  sound.playDoor(physics.doorsOpen);
  $('btnDoor').classList.toggle('active', physics.doorsOpen);
  if (physics.doorsOpen) {
    toast(`${ns.st.name}역 출입문 열림 · 오차 ${dist.toFixed(2)}m`);
    if (!state.clearedStops.has(ns.st.id)) {
      state.clearedStops.add(ns.st.id);
      state.stopErrors.push(dist);
    }
  } else {
    toast('출입문 닫힘 · 출발 준비 완료');
    if (ns.st.id === 'dongtan') { finishGame(); return; }
    state.nextStopIdx = ns.idx + 1;
  }
});

// 외부 3인칭 카메라 드래그 회전
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (state.cameraMode !== 2) return;
  dragging = true; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!dragging || state.cameraMode !== 2) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  state.extOrbit.yaw -= dx * 0.008;
  state.extOrbit.pitch = Math.max(0.05, Math.min(0.65, state.extOrbit.pitch + dy * 0.006));
});
window.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('wheel', (e) => {
  if (state.cameraMode !== 2) return;
  state.extOrbit.dist = Math.max(6.0, Math.min(44.0, state.extOrbit.dist + e.deltaY * 0.02));
}, { passive: true });
let pinchStartDist = 0;
let pinchStartOrbit = 16.5;
canvas.addEventListener('touchstart', (e) => {
  if (state.cameraMode !== 2 || e.touches.length !== 2) return;
  const dx = e.touches[0].clientX - e.touches[1].clientX;
  const dy = e.touches[0].clientY - e.touches[1].clientY;
  pinchStartDist = Math.hypot(dx, dy);
  pinchStartOrbit = state.extOrbit.dist;
}, { passive: true });
canvas.addEventListener('touchmove', (e) => {
  if (state.cameraMode !== 2 || e.touches.length !== 2 || pinchStartDist <= 10) return;
  const dx = e.touches[0].clientX - e.touches[1].clientX;
  const dy = e.touches[0].clientY - e.touches[1].clientY;
  const scale = pinchStartDist / Math.max(10, Math.hypot(dx, dy));
  state.extOrbit.dist = Math.max(6.0, Math.min(44.0, pinchStartOrbit * scale));
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.mode === 'playing') { physics.setNotch(-5); sound.playBrakeHiss(1); syncNotchUI(); }
  } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
    physics.setNotch(physics.notch + 1); syncNotchUI();
  } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
    physics.setNotch(physics.notch - 1); syncNotchUI();
  } else if (e.code === 'KeyH') {
    sound.setHorn(true);
  } else if (e.code === 'KeyD') {
    $('btnDoor').click();
  } else if (e.code === 'KeyP') {
    togglePause();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyH') sound.setHorn(false);
});

function drawAtpDial(speed, limit) {
  const cv = $('atpDial'); if (!cv) return;
  const g = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  g.fillStyle = '#003580'; g.fillRect(0, 0, w, h);
  const cx = w * 0.5, cy = h * 0.72, r = 42;
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
  const limAng = Math.PI + (Math.min(200, limit) / 200) * Math.PI;
  g.strokeStyle = '#ef4444'; g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, r, limAng, Math.PI * 2); g.stroke();
  const spdAng = Math.PI + (Math.min(200, speed) / 200) * Math.PI;
  g.strokeStyle = '#38bdf8'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(spdAng) * (r - 6), cy + Math.sin(spdAng) * (r - 6)); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '800 18px monospace'; g.textAlign = 'center';
  g.fillText(String(Math.round(speed)).padStart(3, '0'), cx, cy - 6);
}

function drawComfort3d(val, latG) {
  const cv = $('comfort3d'); if (!cv) return;
  const g = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  g.clearRect(0, 0, w, h);
  g.save();
  g.translate(w * 0.5, h * 0.55);
  g.rotate(Math.max(-0.22, Math.min(0.22, latG * 0.16)));
  g.fillStyle = val >= 80 ? '#4ade80' : val >= 55 ? '#facc15' : '#f87171';
  g.beginPath(); g.roundRect(-24, -12, 48, 22, 6); g.fill();
  g.fillStyle = '#0f172a';
  g.fillRect(-16, -8, 12, 8); g.fillRect(4, -8, 12, 8);
  g.restore();
}

function drawCabConsole(speed, limit, bcBar, mrBar, notch, t) {
  const cCctv = $('cabCctv');
  if (cCctv) {
    const g = cCctv.getContext('2d');
    g.fillStyle = '#0a1220'; g.fillRect(0, 0, 160, 88);
    g.strokeStyle = '#334155'; g.strokeRect(2, 2, 156, 84);
    g.fillStyle = '#38bdf8'; g.font = '700 10px monospace';
    g.fillText('PSD CCTV · CAM 1-8', 10, 16);
    g.fillStyle = physics.doorsOpen ? '#facc15' : '#22c55e';
    g.fillText(physics.doorsOpen ? 'DOOR OPEN' : 'ALL CLOSED', 10, 74);
  }
  const cAir = $('cabAirGauge');
  if (cAir) {
    const g = cAir.getContext('2d');
    g.clearRect(0, 0, 84, 84);
    g.fillStyle = '#111827'; g.beginPath(); g.arc(42, 42, 36, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#475569'; g.lineWidth = 3; g.stroke();
    const mrA = -Math.PI * 0.75 + (Math.min(10, mrBar) / 10) * Math.PI * 1.5;
    const bcA = -Math.PI * 0.75 + (Math.min(10, bcBar) / 10) * Math.PI * 1.5;
    g.strokeStyle = '#f87171'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(42, 42); g.lineTo(42 + Math.cos(mrA) * 26, 42 + Math.sin(mrA) * 26); g.stroke();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(42, 42); g.lineTo(42 + Math.cos(bcA) * 22, 42 + Math.sin(bcA) * 22); g.stroke();
  }
  const cTcms = $('cabTcms');
  if (cTcms) {
    const g = cTcms.getContext('2d');
    g.fillStyle = '#0a1220'; g.fillRect(0, 0, 188, 106);
    g.fillStyle = '#38bdf8'; g.font = '800 11px sans-serif';
    g.fillText('TCMS · EMU-180', 10, 18);
    g.fillStyle = '#e2e8f0'; g.font = '700 11px monospace';
    g.fillText(`BC ${bcBar.toFixed(1)}  MR ${mrBar.toFixed(1)}`, 10, 42);
    g.fillText(`POS ${(physics.z / 1000).toFixed(2)} km`, 10, 62);
    g.fillStyle = '#4ade80';
    g.fillText(`ATC ${physics.atcOn ? 'ON' : 'OFF'} · 8CAR`, 10, 86);
  }
  const cAtp = $('cabAtp');
  if (cAtp) {
    const g = cAtp.getContext('2d');
    g.fillStyle = '#0047AB'; g.fillRect(0, 0, 188, 106);
    g.fillStyle = '#fff'; g.font = '900 32px monospace'; g.textAlign = 'center';
    g.fillText(String(Math.round(speed)).padStart(3, '0'), 94, 58);
    g.font = '700 11px sans-serif'; g.fillStyle = '#fde047';
    g.fillText(`LIMIT ${limit} km/h`, 94, 84);
  }
  const cDu = $('cabDu1');
  if (cDu) {
    const g = cDu.getContext('2d');
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, 150, 96);
    g.fillStyle = '#94a3b8'; g.font = '700 10px monospace';
    g.fillText(`TIME ${Math.floor(t)}s`, 10, 22);
    g.fillStyle = '#38bdf8';
    g.fillText(`COMFORT ${Math.round(state.comfort)}%`, 10, 46);
    g.fillStyle = '#a78bfa';
    g.fillText(state.ato ? 'MODE: ATO' : 'MODE: MANUAL', 10, 70);
  }

  const knob = $('cabLeverKnob');
  if (knob) {
    const norm = (4 - notch) / 9;
    knob.style.top = `${Math.round(norm * 58)}px`;
  }
  const nTxt = $('cabNotchTxt');
  const cur = NOTCHES.find((n) => n.v === notch) || NOTCHES[4];
  if (nTxt) nTxt.textContent = cur.l;
}

let atoHoldTimer = 0;
function updateAto(ns) {
  if (!state.ato || !ns || physics.doorsOpen) return;
  const dist = ns.st.z - physics.z;
  const limit = Math.min(GTX_A_SPEC.maxSpeed, profile.sample(physics.z).limit);
  if (dist < 4 && physics.speed < 2.0) { physics.setNotch(-3); syncNotchUI(); return; }
  const nowS = performance.now() / 1000;
  if (nowS < atoHoldTimer) return;
  const targetSpd = dist < 450 ? Math.min(limit, Math.max(8, Math.sqrt(Math.max(0, dist) * 2.2) * 3.1)) : limit - 4;
  let want = 0;
  if (physics.speed < targetSpd - 7) want = 3;
  else if (physics.speed > targetSpd + 5) want = -2;
  if (want !== physics.notch) {
    physics.setNotch(want);
    atoHoldTimer = nowS + 1.2;
    syncNotchUI();
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.mode === 'playing' && !state.paused) {
    const ns = getNextStopStation();
    if (state.ato) updateAto(ns);

    const sample = profile.sample(physics.z);
    const { limit, over, latG } = physics.step(dt, sample);

    const jerk = Math.abs(physics.speed - state.prevSpeed) / Math.max(0.016, dt);
    state.prevSpeed = physics.speed;
    if (jerk > 12 || Math.abs(latG) > 1.2) state.comfort = Math.max(20, state.comfort - dt * 10);
    else state.comfort = Math.min(100, state.comfort + dt * 2.5);

    if (state.activeDoorStationId) {
      const targetR = physics.doorsOpen ? 1 : 0;
      state.doorRatio += (targetR - state.doorRatio) * Math.min(1, dt * 3.5);
      world.setDoorsOpen(state.activeDoorStationId, state.doorRatio);
    }

    if (!state.oncoming && physics.z > state.nextOncomingZ) {
      state.oncoming = { z: physics.z + 520, speed: 165 };
      state.nextOncomingZ = physics.z + 1850 + Math.random() * 900;
    }
    if (state.oncoming) {
      state.oncoming.z -= (state.oncoming.speed / 3.6) * dt;
      if (Math.abs(state.oncoming.z - physics.z) < 18 && !state.oncoming.whooshed) {
        state.oncoming.whooshed = true;
        state.passShock = 0.085;
        sound.playPassingWhoosh(physics.speed + state.oncoming.speed);
      }
      if (state.oncoming.z < physics.z - 220) state.oncoming = null;
    }
    state.passShock = Math.max(0, state.passShock - dt * 0.22);
    world.updateOncoming(state.oncoming);

    world.render(physics.z, physics.speed, state.cameraMode, physics.t, state.passShock, state.headlight, state.extOrbit);
    sound.update(physics.speed, physics.notch, physics.z);

    $('speedVal').textContent = String(Math.round(physics.speed)).padStart(3, '0');
    $('speedFill').style.width = `${Math.min(100, (physics.speed / 200) * 100)}%`;
    $('speedLimitMark').style.left = `${Math.min(100, (limit / 200) * 100)}%`;
    $('limitBadge').textContent = String(limit);
    $('bcVal').textContent = physics.bcBar.toFixed(1);
    $('mrVal').textContent = physics.mrBar.toFixed(1);
    $('gradeVal').textContent = `${sample.grade >= 0 ? '+' : ''}${sample.grade.toFixed(0)}‰`;
    $('zoneChip').textContent = sample.zone;
    $('atcTag').textContent = over ? '과속 경고' : (physics.atcOn ? 'ATP 정상' : 'ATP 해제');
    $('atcTag').className = 'atc-tag' + (over ? ' over' : '');
    $('sigDot').className = 'sig-dot' + (over ? ' red' : physics.speed > limit - 12 ? ' yellow' : '');

    $('comfortVal').textContent = `${Math.round(state.comfort)}%`;
    $('comfortFill').style.width = `${state.comfort}%`;
    $('comfortTag').textContent = state.comfort >= 80 ? '쾌적' : state.comfort >= 55 ? '보통' : '주의';
    drawAtpDial(physics.speed, limit);
    drawComfort3d(state.comfort, latG);
    drawCabConsole(physics.speed, limit, physics.bcBar, physics.mrBar, physics.notch, physics.elapsedSec);

    if (ns) {
      const dist = ns.st.z - physics.z;
      $('nextSt').textContent = `${ns.st.name} · ${dist >= 1000 ? (dist / 1000).toFixed(2) + 'km' : Math.round(dist) + 'm'}`;
      const showGuide = dist < 240 && dist > -40;
      $('stopGuide').classList.toggle('show', showGuide);
      if (showGuide) {
        $('stopDist').textContent = `${dist.toFixed(1)}m`;
        $('stopDist').className = 'stop-dist ' + (Math.abs(dist) < 5 ? 'ok' : dist < -5 ? 'over' : '');
        $('stopBarFill').style.width = `${Math.max(0, Math.min(100, (1 - Math.abs(dist) / 240) * 100))}%`;
      }
    }

    if (performance.now() - state.lastToast > 2600) $('toast').classList.remove('show');
  } else {
    world.render(physics.z, 0, state.cameraMode, performance.now() / 1000, 0, state.headlight, state.extOrbit);
  }
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => world.resize());
populateStationSelectors();
world.resize();
syncNotchUI();
requestAnimationFrame(loop);
