import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH } from './data/gtxa.js?v=52';
import { TrainPhysics } from './physics/trainPhysics.js?v=52';
import { RailSound } from './audio/sound.js?v=52';
import { buildTrackProfile, createWorld } from './scene/world.js?v=52';

const $ = (id) => document.getElementById(id);

const dialCanvas = $('atpDial');
const dctx = dialCanvas ? dialCanvas.getContext('2d') : null;
function drawAtpDial(speed, limit, sigSys, over) {
  if (!dctx) return;
  const w = dialCanvas.width, h = dialCanvas.height;
  // Classic HITACHI deep blue ATP LCD background
  const bg = dctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0047AB');
  bg.addColorStop(1, '#002660');
  dctx.fillStyle = bg;
  dctx.fillRect(0, 0, w, h);

  const cx = 56, cy = 62, r = 42;
  const a0 = Math.PI * 0.78, aSpan = Math.PI * 1.44;
  // Overspeed limit red arc
  const limFrac = Math.min(1, limit / 200);
  dctx.strokeStyle = over ? '#ff3b30' : '#f59e0b';
  dctx.lineWidth = 4;
  dctx.beginPath();
  dctx.arc(cx, cy, r - 2, a0 + aSpan * limFrac, a0 + aSpan);
  dctx.stroke();

  // Radial white ticks (0..200)
  for (let v = 0; v <= 200; v += 20) {
    const a = a0 + aSpan * (v / 200);
    const maj = v % 40 === 0;
    dctx.strokeStyle = v > limit ? '#fca5a5' : '#e0f2fe';
    dctx.lineWidth = maj ? 2 : 1;
    dctx.beginPath();
    dctx.moveTo(cx + Math.cos(a) * (r - (maj ? 11 : 7)), cy + Math.sin(a) * (r - (maj ? 11 : 7)));
    dctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    dctx.stroke();
  }

  // Live rotating needle
  const spdFrac = Math.min(1, Math.max(0, speed / 200));
  const na = a0 + aSpan * spdFrac;
  dctx.strokeStyle = '#ffffff';
  dctx.lineWidth = 2.6;
  dctx.beginPath();
  dctx.moveTo(cx, cy);
  dctx.lineTo(cx + Math.cos(na) * (r - 12), cy + Math.sin(na) * (r - 12));
  dctx.stroke();
  dctx.fillStyle = '#e0f2fe';
  dctx.beginPath(); dctx.arc(cx, cy, 4, 0, Math.PI * 2); dctx.fill();

  // Numeric inside dial
  dctx.fillStyle = '#ffffff';
  dctx.font = '800 13px monospace';
  dctx.textAlign = 'center';
  dctx.fillText(String(Math.round(speed)), cx, cy + 20);

  // Right-side vertical target speed bar (IMG_0745!)
  const bx = 122, by = 14, bw = 16, bh = 78;
  dctx.fillStyle = 'rgba(0,0,0,0.45)';
  dctx.fillRect(bx, by, bw, bh);
  const targetH = Math.max(2, bh * limFrac);
  dctx.fillStyle = '#38bdf8';
  dctx.fillRect(bx + 2, by + bh - targetH, bw - 4, targetH);

  // Header label
  dctx.fillStyle = '#93c5fd';
  dctx.font = '800 9px sans-serif';
  dctx.textAlign = 'left';
  dctx.fillText(sigSys.includes('TVM') ? 'TVM430' : 'HITACHI ATP', 6, 11);
}


const profile = buildTrackProfile();
const physics = new TrainPhysics(GTX_A_SPEC);
const sound = new RailSound();
const world = createWorld($('c3d'), profile);

const state = {
  running: false,
  demo: true,
  paused: false,
  cameraMode: 0,
  headlightOn: true,
  passShock: 0,
  comfort: 100,
  atoOn: false,
  atoDoorTimer: 0,
  atoHoldTimer: 0,
  extOrbit: { yaw: 1.05, pitch: 0.16, dist: 18.0, dragging: false, lastX: 0, lastY: 0 },
  swayX: 0,
  swayZ: 0,
  lastNotch: 0,
  oncoming: null,
  nextOncTimer: 9,
  stations: GTX_A_STATIONS.map((s) => ({ ...s, done: false })),
  nextIdx: 1,
  stopErrorsCm: [],
  chimedFor: -1,
  lastWarn: 0,
  doorRatio: 0,
  activeDoorSt: null
};

const NOTCHES = [
  { v: 4, l: 'P4' }, { v: 3, l: 'P3' }, { v: 2, l: 'P2' }, { v: 1, l: 'P1' },
  { v: 0, l: 'N' },
  { v: -1, l: 'B1' }, { v: -2, l: 'B2' }, { v: -3, l: 'B3' }, { v: -4, l: 'B4' }, { v: -5, l: 'EB' }
];

function toast(msg, kind = '') {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.className = 'toast'; }, 2200);
}

function getNextStop() {
  for (let i = state.nextIdx; i < state.stations.length; i++) {
    if (state.stations[i].stop && !state.stations[i].done) return { st: state.stations[i], idx: i };
  }
  return null;
}

function renderNotches() {
  const list = $('notchList');
  list.innerHTML = '';
  for (const n of NOTCHES) {
    const b = document.createElement('button');
    b.className = 'n-btn' + (n.v === -5 ? ' eb' : '');
    b.textContent = n.l;
    if (physics.notch === n.v) {
      b.classList.add(n.v > 0 ? 'on-p' : n.v === 0 ? 'on-n' : n.v === -5 ? 'on-eb' : 'on-b');
    }
    b.onclick = () => changeNotch(n.v);
    list.appendChild(b);
  }
  const cur = NOTCHES.find((x) => x.v === physics.notch) || NOTCHES[4];
  const ne = $('notchNow');
  ne.textContent = cur.l;
  ne.className = 'n-now ' + (physics.notch > 0 ? 'p' : physics.notch === -5 ? 'eb' : physics.notch < 0 ? 'b' : '');
}

let _lastNotchUi = 999;
function changeNotch(val) {
  sound.init();
  const r = physics.setNotch(val);
  if (r.blocked) {
    if (r.sigEbLocked) {
      toast('과속 비상제동 작동 중! 완전 정차 후 수동 해제 가능', 'err');
    } else {
      toast('스크린도어·출입문을 먼저 닫아주세요!', 'warn');
    }
    sound.playWarning();
    renderNotches();
    return;
  }
  if (r.changed) {
    sound.playClick();
    if (r.next < r.prev && r.next < 0) sound.playBrakeHiss(Math.abs(r.next) / 5);
    if (r.harsh) toast('급제동 주의! 승차감이 저하됩니다', 'warn');
    renderNotches();
  }
}

function toggleDoors() {
  sound.init();
  if (physics.speed > 2.5) {
    toast('정차 후 출입문을 열어주세요!', 'warn');
    sound.playWarning();
    return;
  }
  const ns = getNextStop();
  if (!physics.doorsOpen) {
    const nearSt = state.stations.find((st, idx) => (st.stop || idx === 0) && Math.abs(st.z - physics.z) <= 35);
    if (!nearSt) {
      toast('정지선(±35m) 근처에서 열어주세요!', 'warn');
      return;
    }
    physics.doorsOpen = true;
    state.activeDoorSt = nearSt.id;
    sound.playDoor(true);
    const errCm = Math.round(Math.abs(nearSt.z - physics.z) * 100);
    if (ns && ns.st.id === nearSt.id) state.stopErrorsCm.push(errCm);
    const boardCnt = 48 + Math.floor(Math.random() * 64);
    toast(`${nearSt.name}역 정차 완료 · 오차 ${(errCm / 100).toFixed(2)}m · 승하차 ${boardCnt}명`);
  } else {
    physics.doorsOpen = false;
    sound.playDoor(false);
    if (ns && Math.abs(ns.st.z - physics.z) <= 35) {
      ns.st.done = true;
      state.nextIdx = ns.idx + 1;
      if (!getNextStop()) finishRun();
      else toast(`출입문 닫힘 · 다음 ${getNextStop().st.name}역`);
    }
  }
  $('btnDoor').classList.toggle('active', physics.doorsOpen);
  $('btnDoor').textContent = physics.doorsOpen ? '문닫기' : '출입문';
}

function finishRun() {
  state.running = false;
  state.ato = false;
  const atoBtn = $('btnAto');
  if (atoBtn) { atoBtn.classList.remove('active'); atoBtn.textContent = 'ATO'; }
  sound.playChime();
  const avgCm = state.stopErrorsCm.length
    ? Math.round(state.stopErrorsCm.reduce((a, b) => a + b, 0) / state.stopErrorsCm.length)
    : 999;
  const score = Math.max(20, Math.round(100 - Math.min(45, avgCm / 35) - Math.min(25, physics.overspeedSec * 2.5) - Math.min(20, physics.harshBrakeCount * 6)));
  const grade = score >= 93 ? 'S' : score >= 82 ? 'A' : score >= 68 ? 'B' : score >= 52 ? 'C' : 'D';
  $('resGrade').textContent = grade;
  $('resErr').textContent = (avgCm / 100).toFixed(2) + 'm';
  $('resScore').textContent = score + '점';
  $('resOver').textContent = physics.overspeedSec.toFixed(1) + '초';
  $('resultModal').classList.remove('hidden');
}

function startGame() {
  sound.init();
  physics.reset();
  state.running = true;
  state.demo = false;
  state.paused = false;
  state.stations = GTX_A_STATIONS.map((s) => ({ ...s, done: false }));
  const startEl = document.getElementById('selStartStation');
  const startIdx = startEl ? Number(startEl.value) : 0;
  const startSt = GTX_A_STATIONS[startIdx] || GTX_A_STATIONS[0];
  physics.z = startSt.z;
  state.nextIdx = startIdx + 1;
  state.stopErrorsCm = [];
  state.chimedFor = -1;
  state.doorRatio = 0;
  state.activeDoorSt = null;
  state.announcedIds = new Set();
  state.oncoming = null;
  state.nextOncTimer = 14 + Math.random() * 10;
  sound.resetPos(0);
  $('lobby').classList.add('hidden');
  $('resultModal').classList.add('hidden');
  $('btnDoor').classList.remove('active');
  $('btnDoor').textContent = '출입문';
  renderNotches();
  sound.playChime();
  toast('운정중앙역 출발 · GTX-A 좌측통행');
}

function updateOncoming(dt) {
  if (!state.oncoming) {
    state.nextOncTimer -= dt;
    if (state.nextOncTimer <= 0 && physics.z < TRACK_LENGTH - 900) {
      state.oncoming = { z: physics.z + 460, speed: 155 + Math.random() * 25, cruise: 165, stopTimer: 0, lastStoppedZ: -1, shocked: false };
    }
    world.updateOncoming(null);
    return;
  }
  const oc = state.oncoming;
  // V15: 교행열차도 반대편 승강장에서 감속 -> 정차(10초!) -> 재출발!
  if (oc.stopTimer > 0) {
    oc.stopTimer -= dt;
    oc.speed = 0;
  } else {
    // 진행 방향(-z)으로 가장 가까운 앞 정거장 탐색
    let nearSt = null;
    for (const st of GTX_A_STATIONS) {
      if (st.z === 0 || !st.stop || st.z === oc.lastStoppedZ) continue;
      const oppStopZ = st.z - 156; // 반대편 4량 전체가 승강장 PSD 한가운데 딱 정렬!
      const d = oc.z - oppStopZ;
      if (d > -2 && d < 320) { nearSt = { st, d }; break; }
    }
    if (nearSt) {
      if (nearSt.d <= 3.0) {
        oc.z = nearSt.st.z - 156;
        oc.speed = 0;
        oc.stopTimer = 10.0; // 정확히 10초 정차!
        oc.lastStoppedZ = nearSt.st.z;
      } else {
        const targetV = Math.max(8, Math.sqrt(Math.max(0, nearSt.d) * 2 * 1.8) * 3.6);
        oc.speed += (targetV - oc.speed) * Math.min(1, dt * 3.5);
      }
    } else {
      oc.speed = Math.min(oc.cruise, oc.speed + 24 * dt);
    }
  }
  oc.z -= (oc.speed / 3.6) * dt;
  const dist = oc.z - physics.z;
  if (!oc.shocked && dist < 8 && dist > -8 && oc.speed > 20) {
    oc.shocked = true;
    state.passShock = 0.035 + (physics.speed / 180) * 0.04;
    if (sound.playPassingWhoosh) sound.playPassingWhoosh(physics.speed + oc.speed);
  }
  if (dist < -130) {
    state.oncoming = null;
    state.nextOncTimer = 24 + Math.random() * 14;
    world.updateOncoming(null);
  } else {
    world.updateOncoming(oc);
  }
}

let lastTs = 0;
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  if (state.passShock > 0) state.passShock = Math.max(0, state.passShock - dt * 0.28);

  if (state.demo) {
    physics.t += dt;
    physics.speed = 135 + Math.sin(physics.t * 0.35) * 30;
    physics.z += (physics.speed / 3.6) * dt;
    if (physics.z > TRACK_LENGTH - 1200) physics.z = 220;
    updateOncoming(dt);
  } else if (state.running && !state.paused) {
    const sample = profile.sample(physics.z);
    const { limit, over } = physics.step(dt, sample);
    if (physics.notch !== _lastNotchUi) { _lastNotchUi = physics.notch; renderNotches(); }
    if (over && physics.t - state.lastWarn > 0.7) {
      state.lastWarn = physics.t;
      sound.playWarning();
    }
    // V14: ATO 정밀 자동운전 (180km/h 기준 900m 전부터 제동 곡선 + setNotch!)
    if (state.atoOn && !physics.doorsOpen) {
      const nextS = getNextStop();
      const remD = nextS ? (nextS.st.z - physics.z) : 9999;
      let targetNotch = 0;
      if (remD <= 1.8 && remD >= -12) {
        if (physics.speed <= 1.2) {
          targetNotch = -3;
          toggleDoors();
          state.atoDoorTimer = 10.0;
        } else {
          targetNotch = -4;
        }
      } else if (remD < 900 && remD > 0) {
        // 1.35 m/s² 여유 감속 프로파일 (180km/h -> 약 925m 안전 정지!)
        const safeV = Math.max(0, Math.sqrt(Math.max(0, remD) * 2 * 1.35) * 3.6);
        if (physics.speed > safeV + 10) targetNotch = -5;
        else if (physics.speed > safeV + 5) targetNotch = -4;
        else if (physics.speed > safeV + 2) targetNotch = -3;
        else if (physics.speed > safeV + 0.5) targetNotch = -2;
        else if (physics.speed > safeV - 1.5) targetNotch = 0;
        else if (physics.speed < Math.min(limit - 5, safeV - 4)) targetNotch = 2;
        else targetNotch = 0;
      } else if (remD < -12) {
        targetNotch = -4; // 오버런 시 즉시 정차
      } else {
        // V16: 부드러운 히스테리시스 크루즈 (N↔P2 왔다갔다 방지!)
        if (physics.speed < limit - 12) targetNotch = 4;
        else if (physics.speed < limit - 8) targetNotch = 2;
        else if (physics.speed > limit + 1.5) targetNotch = -1;
        else if (physics.notch > 0 && physics.speed < limit - 2.5) targetNotch = physics.notch;
        else targetNotch = 0;
      }
      state.atoHoldTimer = Math.max(0, (state.atoHoldTimer || 0) - dt);
      const urgentBrake = targetNotch <= -4 || (remD < 25 && physics.speed > 5);
      if (targetNotch !== physics.notch && (urgentBrake || state.atoHoldTimer <= 0)) {
        physics.setNotch(targetNotch);
        state.atoHoldTimer = 1.4; // 최소 1.4초 유지!
        renderNotches();
      }
    } else if (state.atoOn && physics.doorsOpen) {
      state.atoDoorTimer -= dt;
      if (state.atoDoorTimer <= 0) {
        toggleDoors();
        physics.setNotch(3);
        renderNotches();
      }
    }
    const ns = getNextStop();
    if (ns) {
      if (!state.announcedIds) state.announcedIds = new Set();
      const _distAnn = ns.st.z - physics.z;
      if (_distAnn <= 450 && _distAnn > 80 && physics.speed > 15 && !state.announcedIds.has(ns.st.id)) {
        state.announcedIds.add(ns.st.id);
        sound.playAnnouncement(ns.st);
        toast(`안내방송 · 이번 역은 ${ns.st.name}역`);
      }
      const rem = ns.st.z - physics.z;
      if (rem < 520 && rem > 460 && state.chimedFor !== ns.idx) {
        state.chimedFor = ns.idx;
        sound.playChime();
        toast(`잠시 후 ${ns.st.name}역 정차입니다`);
      }
      if (rem < -95) {
        state.stopErrorsCm.push(Math.round(Math.abs(rem) * 100));
        ns.st.done = true;
        state.nextIdx = ns.idx + 1;
        toast(`${ns.st.name}역 정지선 통과!`, 'danger');
        if (!getNextStop()) finishRun();
      }
    }
    updateOncoming(dt);
    sound.update(physics.speed, physics.notch, physics.z);

    // PSD 스크린도어 애니메이션
    if (state.activeDoorSt) {
      const target = physics.doorsOpen ? 1 : 0;
      state.doorRatio += (target - state.doorRatio) * Math.min(1, dt * 3.5);
      world.setDoorsOpen(state.activeDoorSt, state.doorRatio);
    }

    // HUD 업데이트
    $('speedVal').textContent = String(Math.round(physics.speed)).padStart(3, '0');
    $('limitBadge').textContent = Math.round(limit);
    $('speedFill').style.width = `${Math.min(100, (physics.speed / GTX_A_SPEC.maxSpeed) * 100)}%`;
    $('speedLimitMark').style.left = `${Math.min(100, (limit / GTX_A_SPEC.maxSpeed) * 100)}%`;
    $('bcVal').textContent = physics.bcBar.toFixed(1);
    $('mrVal').textContent = physics.mrBar.toFixed(1);
    const g = Math.round(sample.grade);
    $('gradeVal').textContent = `${g > 0 ? '+' : ''}${g}‰`;
    const sNext = profile.sample(Math.min(TRACK_LENGTH, physics.z + 10));
    const dyaw = sNext.yaw - sample.yaw;
    const rad = Math.abs(dyaw) > 0.0005 ? Math.round(10 / Math.abs(dyaw)) : 0;
    const curveTxt = rad > 0 && rad < 5000 ? `R${rad}m ${dyaw > 0 ? '우' : '좌'}` : '직선';
    const gradeTxt = g === 0 ? '평탄 0‰' : `${g > 0 ? '+' : ''}${g}‰`;
    const kmTxt = (physics.z / 1000).toFixed(2);
    $('zoneChip').textContent = `${kmTxt}km · ${gradeTxt} · ${curveTxt}`;
    const sigSys = physics.z >= 14600 ? 'ATC · TVM430' : 'ATP';
    if (state.lastSigSys && state.lastSigSys !== sigSys) {
      sound.playChime();
      toast(sigSys === 'ATP' ? '신호 전환: ATP (운정중앙~수서)' : '신호 전환: ATC TVM430 (수서~동탄 공용구간)');
    }
    state.lastSigSys = sigSys;
    $('atcTag').textContent = over ? `${sigSys} 과속` : (physics.atcOn ? `${sigSys} 정상` : `${sigSys} 해제`);
    $('btnAtc').textContent = physics.z >= 14600 ? 'ATC' : 'ATP';
        // V12: BVE5 스타일 승객 쾌적도 실시간 계산!
    const notchJump = Math.abs(physics.notch - (state.lastNotch ?? 0));
    state.lastNotch = physics.notch;
    if (notchJump >= 3) state.comfort = Math.max(0, (state.comfort ?? 100) - notchJump * 1.4);
    if (physics.notch <= -4 && physics.speed > 20) state.comfort = Math.max(0, (state.comfort ?? 100) - 4.2 * dt);
    if (over) state.comfort = Math.max(0, (state.comfort ?? 100) - 2.8 * dt);
    if (!over && physics.notch >= -3 && physics.notch <= 4) state.comfort = Math.min(100, (state.comfort ?? 100) + 2.8 * dt);
    // 스프링-댐퍼 진자 관성 (부드럽고 유동적인 승객 움직임!)
    const _tgtX = Math.max(-0.85, Math.min(0.85, (state.swayX || 0) * 0.55));
    const _tgtZ = Math.max(-0.85, Math.min(0.85, -(physics.accel || 0) * 0.24));
    state.pendX = state.pendX ?? 0; state.pendZ = state.pendZ ?? 0;
    state.pendVx = state.pendVx ?? 0; state.pendVz = state.pendVz ?? 0;
    const _kSp = 16.0, _cSp = 5.6;
    const _safeDt = Math.min(0.05, dt || 0.016);
    state.pendVx += ((_tgtX - state.pendX) * _kSp - state.pendVx * _cSp) * _safeDt;
    state.pendVz += ((_tgtZ - state.pendZ) * _kSp - state.pendVz * _cSp) * _safeDt;
    state.pendX += state.pendVx * _safeDt;
    state.pendZ += state.pendVz * _safeDt;
    state.comfortSmooth = (state.comfortSmooth ?? 100) + ((state.comfort ?? 100) - (state.comfortSmooth ?? 100)) * Math.min(1, _safeDt * 4.5);
    const cf = Math.round(state.comfortSmooth);
    const cfEl = $('comfortVal'), cfFill = $('comfortFill'), cfTag = $('comfortTag');
    if (cfEl) cfEl.textContent = cf + '%';
    if (cfFill) {
      cfFill.style.width = cf + '%';
      const col = cf >= 80 ? '#4ade80' : cf >= 55 ? '#facc15' : cf >= 30 ? '#fb923c' : '#f87171';
      cfFill.style.background = col;
      if (cfEl) cfEl.style.color = col;
      if (cfTag) { cfTag.style.color = col; cfTag.textContent = cf >= 80 ? '쾌적' : cf >= 55 ? '보통' : cf >= 30 ? '주의' : '불쾌'; }
    state.swayX = (state.swayX || 0) * 0.85 + Math.sin(physics.t * 4.5) * Math.min(0.45, physics.speed / 280) + (state.passShock || 0) * 4.5;
    state.swayZ = (state.swayZ || 0) * 0.82 + (physics.notch > 0 ? -physics.notch * 0.16 : -physics.notch * 0.22);
    drawComfort3D(cf);
    }
    drawAtpDial(physics.speed, limit, sigSys, over);
    if (state.cameraMode === 0) drawCabConsole(physics.speed, limit, sigSys, over, ns ? ns.st.name : '동탄');
    $('atcTag').className = 'atc-tag' + (over ? ' over' : '');
    $('sigDot').className = 'sig-dot' + (over ? ' red' : (limit < 130 ? ' yellow' : ''));

    if (ns) {
      const rem = ns.st.z - physics.z;
      const dTxt = Math.abs(rem) >= 1000 ? `${(rem / 1000).toFixed(2)}km` : `${Math.round(rem)}m`;
      $('nextSt').textContent = `${ns.st.name} · ${dTxt}`;
      const sg = $('stopGuide');
      if (rem < 420 && rem > -40) {
        sg.classList.add('show');
        $('stopTitle').textContent = `${ns.st.name} 8량 정지선`;
        $('stopDist').textContent = `${rem >= 0 ? rem.toFixed(1) : '+' + Math.abs(rem).toFixed(1)}m`;
        $('stopDist').className = 'stop-dist' + (Math.abs(rem) <= 4 ? ' ok' : rem < -4 ? ' over' : '');
        $('stopBarFill').style.width = `${Math.max(0, Math.min(100, ((420 - rem) / 420) * 100))}%`;
        $('btnDoor').classList.toggle('ready', physics.speed < 2.5 && Math.abs(rem) <= 35 && !physics.doorsOpen);
      } else {
        sg.classList.remove('show');
        $('btnDoor').classList.remove('ready');
      }
    }
  }

  world.render(physics.z, physics.speed, state.cameraMode, physics.t, state.passShock, state.headlightOn, state.extOrbit);
  requestAnimationFrame(loop);
}

// 버튼/키보드 이벤트
$('btnStart').onclick = startGame;
$('btnRetry').onclick = startGame;
$('btnHorn').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.setHorn(true); });
$('btnHorn').addEventListener('pointerup', () => sound.setHorn(false));
$('btnHorn').addEventListener('pointerleave', () => sound.setHorn(false));
$('btnDoor').onclick = toggleDoors;
$('btnLight').onclick = () => { state.headlightOn = !state.headlightOn; $('btnLight').classList.toggle('active', state.headlightOn); };
$('btnAtc').onclick = () => { physics.atcOn = !physics.atcOn; $('btnAtc').classList.toggle('active', physics.atcOn); };
if ($('btnAto')) $('btnAto').onclick = () => { state.atoOn = !state.atoOn; $('btnAto').classList.toggle('active', state.atoOn); $('btnAto').textContent = state.atoOn ? 'ATO ON' : 'ATO'; toast(state.atoOn ? 'ATO 자동운전 ON' : 'ATO 자동운전 해제 (수동)'); };
$('btnChime').onclick = () => {
  const ns = getNextStop();
  const target = ns ? ns.st : (state.stations.find((s) => Math.abs(s.z - physics.z) <= 80) || GTX_A_STATIONS[1]);
  sound.playAnnouncement(target);
  toast(`안내방송 · 이번 역은 ${target.name}역`);
};
const CAM_NAMES = ['운전실', '객실 안', '열차 밖'];
$('btnCam').onclick = () => { state.cameraMode = (state.cameraMode + 1) % 3; $('btnCam').textContent = CAM_NAMES[state.cameraMode]; $('cabOverlay').classList.toggle('hidden', state.cameraMode !== 0); };
$('btnSound').onclick = () => { sound.init(); sound.setMuted(!sound.muted); $('btnSound').textContent = sound.muted ? '🔇' : '🔊'; };
$('btnRestart').onclick = startGame;
$('btnRev').onclick = () => {
  sound.init();
  if (physics.speed > 1.5) {
    toast('정차 후에 전진/후진을 전환할 수 있습니다!', 'warn');
    sound.playWarning();
    return;
  }
  physics.reverser = physics.reverser === 1 ? -1 : 1;
  $('btnRev').textContent = physics.reverser === 1 ? '전진 F' : '후진 R';
  $('btnRev').classList.toggle('active', physics.reverser === -1);
  sound.playClick();
  toast(physics.reverser === 1 ? '전진(F) 모드' : '후진(R) 모드 — P노치로 후진');
};

function togglePause(forceState) {
  if (!state.running) return;
  state.paused = typeof forceState === 'boolean' ? forceState : !state.paused;
  $('pauseModal').classList.toggle('hidden', !state.paused);
  if (state.paused) sound.setHorn(false);
}
$('btnPause').onclick = () => togglePause(true);
$('btnResume').onclick = () => togglePause(false);
$('btnPauseRestart').onclick = () => { $('pauseModal').classList.add('hidden'); startGame(); };
$('btnPauseLobby').onclick = () => {
  state.running = false; state.paused = false; state.demo = true;
  $('pauseModal').classList.add('hidden'); $('lobby').classList.remove('hidden');
};


window.addEventListener('keydown', (e) => {
  if (!state.running) return;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeNotch(physics.notch + 1);
  else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeNotch(physics.notch - 1);
  else if (e.key === ' ') { e.preventDefault(); changeNotch(-5); }
  else if (e.key === 'h' || e.key === 'H') sound.setHorn(true);
  else if (e.key === 'd' || e.key === 'D') toggleDoors();
  else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') togglePause();
});
window.addEventListener('keyup', (e) => { if (e.key === 'h' || e.key === 'H') sound.setHorn(false); });

const _safeResize = () => {
  world.resize();
  requestAnimationFrame(() => world.resize());
};
window.addEventListener('resize', _safeResize);
window.addEventListener('orientationchange', () => {
  setTimeout(_safeResize, 120);
  setTimeout(_safeResize, 300);
  setTimeout(_safeResize, 550);
});
if (window.ResizeObserver) {
  const _vpEl = document.querySelector('.viewport');
  if (_vpEl) new ResizeObserver(_safeResize).observe(_vpEl);
}
_safeResize();
renderNotches();
requestAnimationFrame(loop);


function drawCabConsole(speedKmh, limitKmh, sigSys, over, nextStName) {
  // 1) CCTV 4분할 (IMG_0746!)
  const cctv = document.getElementById('cabCctv');
  if (cctv) {
    const g = cctv.getContext('2d');
    const w = cctv.width, h = cctv.height;
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
    for (let q = 0; q < 4; q++) {
      const qx = (q % 2) * (w / 2), qy = Math.floor(q / 2) * (h / 2);
      g.fillStyle = q % 2 === 0 ? '#27303d' : '#1f2937';
      g.fillRect(qx + 2, qy + 2, w / 2 - 4, h / 2 - 4);
      g.strokeStyle = 'rgba(226,232,240,0.55)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(qx + 10, qy + 4); g.lineTo(qx + w / 4, qy + h / 2 - 4); g.stroke();
      g.beginPath(); g.moveTo(qx + w / 2 - 10, qy + 4); g.lineTo(qx + w / 4, qy + h / 2 - 4); g.stroke();
      g.fillStyle = '#38bdf8'; g.font = '700 8px sans-serif';
      g.fillText(`C${q + 1}`, qx + 5, qy + 11);
    }
    g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(0, h - 13, w, 13);
    g.fillStyle = '#e2e8f0'; g.font = '700 8px sans-serif';
    g.fillText(physics.doorsOpen ? '출입문 열림 · 승하차' : 'CCTV 정상 감시 중', 6, h - 4);
  }
  // 2) 아날로그 공기압 게이지 (PRESSURE GAUGE, IMG_0746!)
  const air = document.getElementById('cabAirGauge');
  if (air) {
    const g = air.getContext('2d');
    const r = air.width / 2;
    g.clearRect(0, 0, air.width, air.height);
    g.fillStyle = '#e5e7eb'; g.beginPath(); g.arc(r, r, r - 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      g.strokeStyle = i >= 8 ? '#dc2626' : '#111827'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(r + Math.cos(a) * (r - 12), r + Math.sin(a) * (r - 12));
      g.lineTo(r + Math.cos(a) * (r - 6), r + Math.sin(a) * (r - 6)); g.stroke();
    }
    const mrA = Math.PI * 0.75 + Math.min(1, physics.mrBar / 10) * Math.PI * 1.5;
    g.strokeStyle = '#111827'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(r, r); g.lineTo(r + Math.cos(mrA) * (r - 11), r + Math.sin(mrA) * (r - 11)); g.stroke();
    const bcA = Math.PI * 0.75 + Math.min(1, physics.bcBar / 10) * Math.PI * 1.5;
    g.strokeStyle = '#dc2626'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(r, r); g.lineTo(r + Math.cos(bcA) * (r - 13), r + Math.sin(bcA) * (r - 13)); g.stroke();
  }
  // 3) TCMS 운전 정보 화면 (IMG_0745/0746!)
  const tcms = document.getElementById('cabTcms');
  if (tcms) {
    const g = tcms.getContext('2d');
    g.fillStyle = '#09111f'; g.fillRect(0, 0, tcms.width, tcms.height);
    g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, tcms.width, 18);
    g.fillStyle = '#f8fafc'; g.font = '800 10px sans-serif';
    g.fillText(`TCMS · ${nextStName || '운정중앙'}`, 6, 12);
    g.fillStyle = '#facc15'; g.fillText(physics.reverser < 0 ? '후진 R' : '전진 F', tcms.width - 42, 12);
    const cars = ['TC1','M1','M2','T1','T2','M3','M4','TC2'];
    cars.forEach((lbl, i) => {
      const cx = 6 + i * 22;
      g.fillStyle = physics.doorsOpen ? '#f59e0b' : (physics.notch > 0 ? '#22c55e' : '#38bdf8');
      g.fillRect(cx, 32, 19, 20);
      g.fillStyle = '#020617'; g.font = '800 7px sans-serif';
      g.fillText(lbl, cx + 2, 45);
    });
    g.fillStyle = '#cbd5e1'; g.font = '700 9px sans-serif';
    g.fillText(`전압: 25.0 kV   속도: ${Math.round(speedKmh)} km/h`, 6, 68);
    g.fillStyle = physics.doorsOpen ? '#fbbf24' : '#4ade80';
    g.fillText(`출입문: ${physics.doorsOpen ? 'OPEN' : 'CLOSED'}   신호: ${sigSys.startsWith('ATC') ? 'ATC' : 'ATP'}`, 6, 84);
  }
  // 4) HITACHI 파란 원형 ATP / TVM430 모니터 (IMG_0745/0746!)
  const catp = document.getElementById('cabAtp');
  if (catp) {
    const g = catp.getContext('2d');
    const w = catp.width, h = catp.height;
    g.fillStyle = '#0047AB'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e0f2fe'; g.font = '800 9px sans-serif';
    g.fillText('HITACHI', 6, 12);
    g.fillText(`${Math.round(limitKmh)}`, w - 26, 12);
    const cx = 56, cy = 58, r = 38;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.72, Math.PI * 2.28); g.stroke();
    const ang = Math.PI * 0.72 + Math.min(1, speedKmh / 200) * (Math.PI * 1.56);
    g.strokeStyle = over ? '#f87171' : '#fde047'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6)); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 18px sans-serif'; g.textAlign = 'center';
    g.fillText(String(Math.round(speedKmh)), cx, cy + 16);
    g.textAlign = 'left';
    g.strokeStyle = '#93c5fd'; g.lineWidth = 1.5; g.strokeRect(126, 22, 22, 68);
    const barH = Math.min(66, (speedKmh / 200) * 66);
    g.fillStyle = over ? '#ef4444' : '#38bdf8';
    g.fillRect(127, 89 - barH, 20, barH);
    g.fillStyle = '#facc15'; g.fillRect(122, 89 - (limitKmh / 200) * 66, 30, 3);
  }
  // 5) DU1 견인/제동 메타 (IMG_0745!)
  const du1 = document.getElementById('cabDu1');
  if (du1) {
    const g = du1.getContext('2d');
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, du1.width, du1.height);
    for (let i = 0; i < 3; i++) {
      const cy = 20 + i * 28;
      g.strokeStyle = '#ef4444'; g.lineWidth = 3;
      g.beginPath(); g.arc(24, cy + 6, 12, Math.PI, Math.PI * 2); g.stroke();
    }
    const powerRatio = physics.notch > 0 ? physics.notch / 4 : Math.abs(physics.notch) / 5;
    for (let b = 0; b < 6; b++) {
      const y = 14 + b * 12;
      g.fillStyle = '#1e293b'; g.fillRect(58, y, 82, 8);
      g.fillStyle = physics.notch > 0 ? '#facc15' : (physics.notch < 0 ? '#38bdf8' : '#334155');
      g.fillRect(58, y, Math.min(82, powerRatio * 82), 8);
    }
  }
  // 6) 주간제어기 레버 위치 이동 (P4=상단 .. N=중간 .. EB=하단)
  const knob = document.getElementById('cabLeverKnob');
  const nTxt = document.getElementById('cabNotchTxt');
  const norm = (4 - physics.notch) / 9; // P4(4)->0, N(0)->0.44, EB(-5)->1
  if (knob) knob.style.top = `${Math.round(2 + Math.max(0, Math.min(1, norm)) * 56)}px`;
  const cur = NOTCHES.find((x) => x.v === physics.notch) || NOTCHES[4];
  if (nTxt) nTxt.textContent = cur.label;
}


function drawComfort3D(cf) {
  const c = document.getElementById('comfort3d');
  if (!c) return;
  const g = c.getContext('2d');
  const w = c.width, h = c.height;
  g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 + 4;
  // 3D 원근 기준 바닥 격자
  g.strokeStyle = 'rgba(148,163,184,0.28)'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(cx, cy + 12, 34, 12, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx - 34, cy + 12); g.lineTo(cx + 34, cy + 12); g.stroke();
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + 24); g.stroke();

  const sx = state.pendX ?? (state.swayX || 0);
  const sz = state.pendZ ?? (state.swayZ || 0);
  const px = Math.max(16, Math.min(w - 16, cx + sx * 20));
  const py = Math.max(18, Math.min(h - 10, cy + 4 + sz * 7));
  const col = cf >= 80 ? '#4ade80' : cf >= 55 ? '#facc15' : cf >= 30 ? '#fb923c' : '#f87171';

  // 진자 선 + 입체 쉐이딩 승객 구체
  g.strokeStyle = 'rgba(226,232,240,0.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx, cy + 12); g.lineTo(px, py - 10); g.stroke();
  const grad = g.createRadialGradient(px - 3, py - 14, 2, px, py - 10, 12);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, col);
  grad.addColorStop(1, '#0f172a');
  g.fillStyle = grad;
  g.beginPath(); g.arc(px, py - 10, 11, 0, Math.PI * 2); g.fill();
  // 승객 실루엣 몸통 기울기
  g.strokeStyle = col; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx, cy + 12); g.lineTo(px, py); g.stroke();
}


// V16: 열차 밖 시점 자유 360° 드래그 회전 & 휠 줌!
const cv = $('c3d');
if (cv) {
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', (e) => {
    if (state.cameraMode !== 2) return;
    state.extOrbit.dragging = true;
    state.extOrbit.lastX = e.clientX;
    state.extOrbit.lastY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!state.extOrbit.dragging || state.cameraMode !== 2) return;
    const dx = e.clientX - state.extOrbit.lastX;
    const dy = e.clientY - state.extOrbit.lastY;
    state.extOrbit.lastX = e.clientX;
    state.extOrbit.lastY = e.clientY;
    state.extOrbit.yaw -= dx * 0.008;
    state.extOrbit.pitch = Math.max(-0.08, Math.min(0.85, state.extOrbit.pitch + dy * 0.006));
  });
  window.addEventListener('pointerup', () => { state.extOrbit.dragging = false; });
  window.addEventListener('pointercancel', () => { state.extOrbit.dragging = false; });
  cv.addEventListener('wheel', (e) => {
    if (state.cameraMode !== 2) return;
    state.extOrbit.dist = Math.max(6.0, Math.min(44, state.extOrbit.dist + e.deltaY * 0.02));
  }, { passive: true });
  // V26: 모바일 2손가락 핀치 줌 확대/축소 (전두부 근접 확인 가능!)
  let pinchStartDist = 0;
  let pinchStartOrbit = 18;
  cv.addEventListener('touchstart', (e) => {
    if (state.cameraMode !== 2 || e.touches.length !== 2) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStartDist = Math.hypot(dx, dy);
    pinchStartOrbit = state.extOrbit.dist;
  }, { passive: true });
  cv.addEventListener('touchmove', (e) => {
    if (state.cameraMode !== 2 || e.touches.length !== 2 || pinchStartDist <= 10) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const curDist = Math.hypot(dx, dy);
    const scale = pinchStartDist / Math.max(10, curDist);
    state.extOrbit.dist = Math.max(6.0, Math.min(44, pinchStartOrbit * scale));
  }, { passive: true });
}


// V21: 역 위치 즉시 텔레포트 (운정중앙~동탄 전 역 지원!)
function populateStationSelects() {
  for (const id of ['selStartStation', 'selWarpStation']) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.innerHTML = '';
    GTX_A_STATIONS.forEach((st, idx) => {
      if (!st.stop && idx !== 0) return;
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${st.code} ${st.name} (${(st.z / 1000).toFixed(1)}km)`;
      el.appendChild(opt);
    });
  }
  const ws = document.getElementById('selWarpStation');
  if (ws) ws.onchange = () => {
    const idx = Number(ws.value);
    warpToStation(idx);
    togglePause();
  };
}
function warpToStation(stIdx) {
  const st = state.stations[stIdx] || GTX_A_STATIONS[stIdx];
  if (!st) return;
  physics.z = st.z;
  physics.speed = 0;
  physics.sigEb = false;
  physics.notch = -3;
  physics.bcBar = 2.7;
  physics.doorsOpen = false;
  state.doorRatio = 0;
  state.activeDoorSt = null;
  state.ato = false;
  state.atoHoldTimer = 0;
  state.atoDwell = 0;
  state.pendX = 0; state.pendZ = 0; state.pendVx = 0; state.pendVz = 0;
  state.comfort = 100; state.comfortSmooth = 100;
  const db = $('btnDoor');
  if (db) { db.classList.remove('active'); db.textContent = '출입문'; }
  const ab = $('btnAto');
  if (ab) { ab.classList.remove('active'); ab.textContent = 'ATO'; }
  state.nextIdx = Math.min(state.stations.length - 1, stIdx + 1);
  for (let i = 0; i < state.stations.length; i++) state.stations[i].done = i <= stIdx;
  if (typeof renderNotches === 'function') renderNotches();
  state.oncoming = null;
  state.nextOncTimer = 8;
  renderNotches();
  toast(`${st.name}역으로 이동 완료!`);
}
populateStationSelects();
