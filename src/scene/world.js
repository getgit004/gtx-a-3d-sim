import * as THREE from 'three';
import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH, TRACK_SEGMENTS, TBM_ZONES, getSuseoFlare } from '../data/gtxa.js?v=86';
import {
  createNatmConcreteTexture,
  createTbmConcreteTexture,
  createSlabTrackTexture,
  createGtxFrontTexture,
  createGtxSideTexture,
  createGtxDoorLeafTexture,
  createStationNamePlaque,
  createSuseoOverheadSignTexture,
  createTransferSignTexture,
  createStopMarkerTexture,
  createHazardChevronTexture,
  createWallLightConeTexture,
  createGreenGlowTexture,
  createWoodCeilingTexture, createGraniteTileTexture, createPlatformWallPanelTexture, createPsdHeaderBannerTexture,
  createPsdDoorTexture,
  createPsdFixedGlassTexture,
  createOpenDoorInteriorTexture
} from './textures.js?v=86';



function buildSingleArmPantograph() {
  const p = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.22, emissive: 0x2c333c, emissiveIntensity: 0.35 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x20252d, metalness: 0.65, roughness: 0.38 });
  const ceramMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, emissive: 0x3b424c, emissiveIntensity: 0.25 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.7 });

  // 베이스 프레임 & 4점 주름 세라믹 애자!
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.38), darkM);
  baseFrame.position.set(0, 3.92, 0); p.add(baseFrame);
  for (const ix of [-0.46, 0.46]) {
    for (const iz of [-0.54, 0.54]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.26, 10), ceramMat);
      ins.position.set(ix, 3.80, iz); p.add(ins);
    }
  }
  // 관절식 하부 튜브 암 (트윈)
  for (const ax of [-0.14, 0.14]) {
    const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 1.25, 8), metal);
    lo.position.set(ax, 4.30, -0.32); lo.rotation.x = -0.66; p.add(lo);
  }
  // 중앙 엘보 힌지 조인트
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 10), darkM);
  hinge.rotation.z = Math.PI * 0.5;
  hinge.position.set(0, 4.62, -0.78); p.add(hinge);
  // 상부 집전 암 (트윈 V자)
  for (const sx of [-1, 1]) {
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.28, 8), metal);
    up.position.set(sx * 0.22, 4.92, -0.26); up.rotation.x = 0.88; up.rotation.z = sx * -0.14; p.add(up);
  }
  // 집전판 (카본 스트립 + 휘어진 양끝 혼 — y=5.15 강체전차선 정확 접촉!)
  const panHead = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 0.16), metal);
  panHead.position.set(0, 5.15, 0.26); p.add(panHead);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.12), carbonMat);
  strip.position.set(0, 5.17, 0.26); p.add(strip);
  for (const hx of [-0.84, 0.84]) {
    const horn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.10), metal);
    horn.position.set(hx, 5.11, 0.26); horn.rotation.z = hx < 0 ? 0.42 : -0.42; p.add(horn);
  }
  return p;
}

function buildGtxBogie() {
  const b = new THREE.Group();
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x16191e, metalness: 0.7, roughness: 0.38 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.85, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.82, roughness: 0.28 }); // IMG_0755 금색 액슬캡!
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.30, 3.2), steelDark);
  frame.position.set(0, 0.56, 0); b.add(frame);
  // 좌/우 에어스프링 벨로우즈
  for (const sx of [-0.95, 0.95]) {
    const airS = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.28, 12), steelDark);
    airS.position.set(sx, 0.88, 0); b.add(airS);
    // 수평 요댐퍼 실린더
    const damp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 8), new THREE.MeshStandardMaterial({ color: 0x262a30, metalness: 0.8, roughness: 0.25 }));
    damp.rotation.x = Math.PI * 0.5;
    damp.position.set(sx * 1.08, 0.58, 0.15); b.add(damp);
  }
  // 전/후 차륜 + 금색 액슬캡
  for (const az of [-1.05, 1.05]) {
    for (const ax of [-0.75, 0.75]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.13, 14), wheelMat);
      wh.rotation.z = Math.PI * 0.5;
      wh.position.set(ax, 0.43, az); b.add(wh);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), goldMat);
      cap.rotation.z = Math.PI * 0.5;
      cap.position.set(ax * 1.48, 0.43, az); b.add(cap);
    }
  }
  return b;
}

export function buildTrackProfile() {
  const step = 10;
  const count = Math.ceil((TRACK_LENGTH + 400) / step) + 1;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const pitches = new Float32Array(count);
  const grades = new Float32Array(count);
  const limits = new Float32Array(count);
  const zones = new Array(count);

  let x = 0, y = 0, yaw = 0, curCurve = 0, curGrade = 0, segIdx = 0;

  for (let i = 0; i < count; i++) {
    const z = i * step;
    while (segIdx < TRACK_SEGMENTS.length - 1 && z > TRACK_SEGMENTS[segIdx].end) segIdx++;
    const seg = TRACK_SEGMENTS[segIdx];
    if (seg.straight) { curCurve = 0; curGrade = 0; }
    else { curCurve += (seg.curve - curCurve) * 0.12; curGrade += (seg.grade - curGrade) * 0.08; }

    xs[i] = x; ys[i] = y;
    pitches[i] = Math.atan(curGrade / 1000);
    grades[i] = curGrade;
    limits[i] = seg.limit;
    zones[i] = seg.zone;

    yaw = Math.max(-0.36, Math.min(0.36, yaw + curCurve * step));
    x += Math.tan(yaw) * step;
    y += Math.tan(pitches[i]) * step;
  }

  return {
    step, count, maxPos: TRACK_LENGTH,
    sample(z) {
      const clamped = Math.max(0, Math.min(TRACK_LENGTH - step - 1, z));
      const f = clamped / step;
      const i = Math.floor(f);
      const t = f - i;
      const dx = xs[i + 1] - xs[i];
      const dy = ys[i + 1] - ys[i];
      return {
        x: xs[i] + dx * t,
        y: ys[i] + dy * t,
        yaw: Math.atan2(dx, step),
        pitch: Math.atan2(dy, Math.hypot(dx, step)),
        grade: grades[i] + (grades[i + 1] - grades[i]) * t,
        limit: limits[i],
        zone: zones[i]
      };
    }
  };
}


function buildFlaredTunnelGeometry(profile, startZ, endZ, stepM = 14, radialSegs = 16, baseRx = 6.35, baseRy = 6.35) {
  const MID = GTX_A_SPEC.oppositeTrackOffset * 0.5;
  const zs = [];
  for (let z = startZ; z < endZ; z += stepM) zs.push(z);
  zs.push(endZ);
  const positions = [];
  const uvs = [];
  const indices = [];
  const ring = radialSegs + 1;
  for (let i = 0; i < zs.length; i++) {
    const z = zs[i];
    const s = profile.sample(z);
    const fl = getSuseoFlare(z);
    const rx = baseRx + fl * 1.25;
    const ry = baseRy + fl * 0.16;
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    const cx = s.x + nx * MID;
    const cz = z + nz * MID;
    const cy = s.y + 3.05;
    const v = (z - startZ) / 14.0;
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      positions.push(cx + nx * lx, cy + ly, cz + nz * lx);
      uvs.push(j / radialSegs, v);
    }
    if (i > 0) {
      const rowA = (i - 1) * ring;
      const rowB = i * ring;
      for (let j = 0; j < radialSegs; j++) {
        indices.push(rowA + j, rowA + j + 1, rowB + j);
        indices.push(rowA + j + 1, rowB + j + 1, rowB + j);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildTrackRibbon(profile, stepM, halfWidth, heightOffset, latOffset = 0, uvMeters = 3.2, flareSign = 0, zStart = 0, zEnd = TRACK_LENGTH) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let row = 0;
  for (let z = zStart; z <= zEnd; z += stepM) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw);
    const nz = -Math.sin(s.yaw);
    const _dynLat = latOffset + flareSign * getSuseoFlare(z);
    const cx = s.x + nx * _dynLat;
    const cz = z + nz * _dynLat;
    const cy = s.y + heightOffset;
    positions.push(
      cx - nx * halfWidth, cy, cz - nz * halfWidth,
      cx + nx * halfWidth, cy, cz + nz * halfWidth
    );
    const v = z / uvMeters;
    uvs.push(0, v, 1, v);
    if (row > 0) {
      const a = (row - 1) * 2, b = a + 1, c = row * 2, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
    row++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 실제 GTX-A A019 EMU-180 단일 객차 (스카이블루 + 흰색 + 마젠타 도어 포인트!)
 */
function buildSingleCar(isFront, mats) {
  const car = new THREE.Group();
  car.rotation.order = 'YXZ';

  // V67: 실차 & IMG_0880 손그림 그대로 — 허리(y=2.05m)에서 꺾이는 샤프한 2면 각진 경사 단면!
  // 하부 y=1.00(±1.42m) --직선 경사--> 허리 y=2.05(±1.55m) --직선 경사--> 상단 y=3.78(±1.39m)
  const barrelHalfW = (y) => {
    if (y <= 2.05) {
      const t = Math.max(0, (y - 1.0) / 1.05);
      return 1.42 + t * 0.13;
    }
    const t = Math.min(1, (y - 2.05) / 1.73);
    return 1.55 - t * 0.16;
  };

  // 좌(+X)·우(-X) 곡면 배럴 측면 패널 (UV 100% 보존 -> 창문/하프톤 왜곡 제로!)
  const makeBarrelSideGeo = (sideSgn) => {
    const yLevels = [1.0, 2.05, 3.78];
    const zHalf = 9.65;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let j = 0; j < yLevels.length; j++) {
      const y = yLevels[j];
      const v = (y - 1.0) / 2.78;
      const x = sideSgn * barrelHalfW(y);
      pos.push(x, y, -zHalf, x, y, zHalf);
      if (sideSgn > 0) { uv.push(1, v, 0, v); }
      else { uv.push(0, v, 1, v); }
    }
    for (let j = 0; j < yLevels.length - 1; j++) {
      const a = j * 2, b = a + 1, c = a + 2, d = a + 3;
      if (sideSgn > 0) { idx.push(a, c, b, b, c, d); }
      else { idx.push(a, b, c, b, d, c); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const sharpSide = geo.toNonIndexed();
    sharpSide.computeVertexNormals();
    return sharpSide;
  };
  car.add(new THREE.Mesh(makeBarrelSideGeo(1), isFront ? mats.sideCabR : mats.side));
  car.add(new THREE.Mesh(makeBarrelSideGeo(-1), isFront ? mats.sideCabL : mats.side));

  // 차체 내부 바닥/끝단 마개 (배럴 단면과 1:1 일치 -> 속이 비어 보이지 않게!)
  const barrelShape = new THREE.Shape();
  barrelShape.moveTo(-1.42, 1.0);
  barrelShape.lineTo(1.42, 1.0);
  barrelShape.lineTo(1.55, 2.05);
  barrelShape.lineTo(1.39, 3.78);
  barrelShape.quadraticCurveTo(0, 4.04, -1.39, 3.78);
  barrelShape.lineTo(-1.55, 2.05);
  barrelShape.closePath();
  const capGeo = new THREE.ShapeGeometry(barrelShape);
  const backCap = new THREE.Mesh(capGeo, mats.blueEnd);
  backCap.position.z = 9.65; car.add(backCap);
  const frontCap = new THREE.Mesh(capGeo, isFront ? mats.blueEnd : mats.blueEnd);
  frontCap.position.z = -9.65; frontCap.rotation.y = Math.PI; car.add(frontCap);
  const floorBase = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.08, 19.3), mats.dark);
  floorBase.position.set(0, 1.02, 0); car.add(floorBase);
  // V18: 차량 간 연결부 검은 아코디언 주름관(관통막) — 빈틈 제로!
  const gangMat = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.85, metalness: 0.15 });
  if (!isFront) {
    const bellows = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.66, 1.35), gangMat);
    bellows.position.set(0, 2.36, -9.95);
    car.add(bellows);
  }

  // V66: 배럴 차체 상단(±1.38m)과 단차 0.000m로 직결되는 유선형 아치 지붕 크라운!
  const crownShape = new THREE.Shape();
  crownShape.moveTo(-1.39, 3.74);
  crownShape.quadraticCurveTo(-1.32, 3.92, -1.04, 3.98);
  crownShape.quadraticCurveTo(0, 4.06, 1.04, 3.98);
  crownShape.quadraticCurveTo(1.32, 3.92, 1.39, 3.74);
  crownShape.lineTo(1.39, 3.68);
  crownShape.lineTo(-1.39, 3.68);
  crownShape.closePath();
  const crownGeo = new THREE.ExtrudeGeometry(crownShape, { depth: 19.32, bevelEnabled: false, curveSegments: 12 });
  crownGeo.translate(0, 0, -9.66);
  car.add(new THREE.Mesh(crownGeo, mats.roof));

  // V25: 실차(IMG_0820) 메탈릭 실버 공조(HVAC) 포드 + 다크 루버 환기구 슬릿!
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.28, emissive: 0x202830, emissiveIntensity: 0.22 });
  const louverMat = new THREE.MeshStandardMaterial({ color: 0x28313d, roughness: 0.65 });
  for (const az of [0]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 4.4), hvacMat);
    pod.position.set(0, 4.00, az);
    car.add(pod);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 4.1), hvacMat);
    cap.position.set(0, 4.12, az);
    car.add(cap);
    for (const lx of [-0.62, 0.62]) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 3.4), louverMat);
      lv.position.set(lx, 4.17, az);
      car.add(lv);
    }
  }

  // 하부 대차/스커트
  // V18: 하부 기기함은 중앙(7.0m)에만 배치 -> 앞/뒤(z=±5.8m) 대차 100% 오픈!
  const underEq = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.52, 6.8), mats.dark);
  underEq.position.set(0, 0.72, 0);
  car.add(underEq);

  if (isFront) {
    // V71: IMG_0883 실차 정측면 사진 1:1 트레이싱 — 진짜 총알형 유선형 GTX-A 전두부!
    // Side-profile in (u = forward distance from -9.65m, v = height y) extruded symmetrically across car width!
    const sideProfile = new THREE.Shape();
    sideProfile.moveTo(0.0, 0.96);
    sideProfile.lineTo(0.0, 4.02);
    // 완만한 지붕 곡선 -> 둥근 이마 -> 유선형 전면 유리 경사 (IMG_0883!)
    sideProfile.quadraticCurveTo(0.58, 4.02, 0.96, 3.55);
    sideProfile.quadraticCurveTo(1.38, 3.05, 1.66, 2.02);
    // 살짝 불룩한 하단 턱(Nosecone) -> 부드럽게 말려 들어감
    sideProfile.quadraticCurveTo(1.80, 1.48, 1.62, 1.00);
    sideProfile.lineTo(0.0, 0.96);
    sideProfile.closePath();

    const sideNoseGeo = new THREE.ExtrudeGeometry(sideProfile, {
      depth: 2.74,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.04,
      bevelSegments: 5,
      curveSegments: 16
    });
    // ExtrudeGeometry는 Z방향(0..2.74)으로 늘어나므로:
    // +X(u: 앞으로) -> -Z방향(rotateY(+Math.PI/2)), Z폭 -> X폭(-1.37..+1.37)으로 중앙 정렬!
    sideNoseGeo.translate(0, 0, -1.37);
    sideNoseGeo.rotateY(Math.PI * 0.5);
    sideNoseGeo.translate(0, 0, -9.65);
    // V73: 전두부 모든 정점의 좌우 폭을 차체 2면 경사 단면(barrelHalfW)에 0.000m 완벽 일치!
    const nPos = sideNoseGeo.attributes.position;
    for (let k = 0; k < nPos.count; k++) {
      const py = nPos.getY(k);
      const px = nPos.getX(k);
      const targetHW = barrelHalfW(Math.min(3.78, Math.max(1.0, py)));
      // 부드러운 지붕 상단(y > 3.78)은 폭 그대로 자연스럽게 아치 수렴
      const roofScale = py > 3.78 ? Math.max(0.75, 1.0 - (py - 3.78) * 0.72) : 1.0;
      nPos.setX(k, px * (targetHW / 1.51) * roofScale);
    }
    nPos.needsUpdate = true;
    sideNoseGeo.computeVertexNormals();
    car.add(new THREE.Mesh(sideNoseGeo, mats.blueEnd));

    // 매끈한 전면 경사 유리 마스크 (7761 GTX-A · 파노라마 유리 · 와이퍼 · A701 · 도트 LED)
    // sideProfile 경사면(u=1.42..2.38, y=3.55..2.02) 중앙(u=1.90 -> z=-11.55, y=2.76)에 기울기 맞춰 딱 밀착!
    // V74: 평면 PlaneGeometry 완전 폐기 -> 노즈 곡선(sideProfile) 12구간을 1:1로 감싸는 진짜 곡면 전면 유리창!
    // sideProfile: p0(1.30, 3.64) -> p1(1.98, 3.05) -> p2(2.46, 1.56) 구간을 따라 바깥 법선으로 +0.045m 밀착!
    const fmSegs = 12;
    const fmPos = [];
    const fmUv = [];
    const fmIdx = [];
    const qVal = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    const qDer = (a, b, c, t) => 2 * (1 - t) * (b - a) + 2 * t * (c - b);
    for (let j = 0; j <= fmSegs; j++) {
      const t = j / fmSegs; // 0 = 지붕 이마(0.92, 3.68), 1 = 블루 U-턱 바로 위(1.76, 1.44)!
      // Piecewise-safe single smooth quadratic hugging BOTH upper windshield AND lower nosecone belly!
      const uu = qVal(0.92, 1.56, 1.72, t);
      const yy = qVal(3.68, 2.72, 1.44, t);
      const du = qDer(0.92, 1.56, 1.72, t);
      const dy = qDer(3.68, 2.72, 1.44, t);
      const ln = Math.hypot(du, dy) || 1;
      const ny = du / ln;
      const nz = dy / ln;
      // 베벨 표면(0.04m) 바깥으로 +0.16m 확보 -> 상단~하단 12구간 전부 파묻힘 0.000%!
      const pz = -9.65 - uu + nz * 0.16;
      const py = yy + ny * 0.16;
      // IMG_0833 그대로: 양옆 얇은 하늘색 볼만 남기고 상단 92% -> 하단 72%로 매끈한 U-테이퍼!
      const taper = 1.0 - Math.max(0, t - 0.45) * 0.34;
      const hw = Math.min(1.32, barrelHalfW(Math.min(3.78, Math.max(1.0, py))) * 0.91) * taper;
      const v = 1.0 - t;
      fmPos.push(hw, py, pz, -hw, py, pz);
      fmUv.push(0, v, 1, v);
    }
    for (let j = 0; j < fmSegs; j++) {
      const a = j * 2, b = a + 1, c = a + 2, d = a + 3;
      fmIdx.push(a, c, b, b, c, d);
    }
    const frontMaskGeo = new THREE.BufferGeometry();
    frontMaskGeo.setAttribute('position', new THREE.Float32BufferAttribute(fmPos, 3));
    frontMaskGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fmUv, 2));
    frontMaskGeo.setIndex(fmIdx);
    frontMaskGeo.computeVertexNormals();
    car.add(new THREE.Mesh(frontMaskGeo, mats.front));

    // IMG_0883 측면 블랙 수직 분리 밴드 + 2분할 사다리꼴 운전실 창문 + 마젠타 시그니처 띠!
    const cabSideGlass = new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.16, metalness: 0.45 });
    const cabFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.4 });
    const cabMagMat = new THREE.MeshBasicMaterial({ color: 0xC8308F });
    // V80: IMG_0758 정방향 사다리꼴 운전실 창 (앞쪽 -Z 빗변이 전면 유리 경사 따라 매끈하게 기울어짐!)
    const cabBandShape = new THREE.Shape();
    cabBandShape.moveTo(0.0, 2.22);      // 뒤쪽 하단 (검은 분리 띠 쪽)
    cabBandShape.lineTo(1.06, 2.22);     // 앞쪽 하단 (노즈 끝 쪽)
    cabBandShape.quadraticCurveTo(0.86, 2.76, 0.58, 2.94); // 앞쪽 빗변 (전면 유리창과 평행!)
    cabBandShape.lineTo(0.0, 2.96);      // 뒤쪽 상단 (직각 모서리)
    cabBandShape.closePath();
    const cabWinGeo = new THREE.ShapeGeometry(cabBandShape);
    for (const sx of [-1, 1]) {
      // 블랙 수직 분리 띠 (IMG_0758!)
      const sep = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.86, 0.14), cabFrameMat);
      sep.position.set(sx * 1.508, 2.40, -10.02);
      car.add(sep);
      // 2분할 사다리꼴 운전실 창문 (+X 회전 +PI/2 -> local +X가 -Z 앞을 향함! / -X는 scale.x=-1로 동일하게 -Z 앞을 향함!)
      const cw = new THREE.Mesh(cabWinGeo, cabSideGlass);
      cw.position.set(sx * 1.512, 0.02, -10.08);
      cw.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      if (sx < 0) { cw.scale.x = -1; }
      car.add(cw);
      // 창문 아래 아이코닉 마젠타 띠 (창문 폭과 1:1!)
      const sm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 1.12), cabMagMat);
      sm.position.set(sx * 1.518, 2.15, -10.62);
      car.add(sm);
    }

    // V80: 선두차 지붕 앞단(z=-9.65..-6.2) 블루 연장 -> 검은 분리선에서 흰 지붕 줄 끊김 완전 제거!
    const roofCabGeo = new THREE.ExtrudeGeometry(crownShape, { depth: 3.65, bevelEnabled: false, curveSegments: 12 });
    roofCabGeo.translate(0, 0, -9.66);
    const roofCabMesh = new THREE.Mesh(roofCabGeo, mats.blueEnd);
    roofCabMesh.position.y = 0.012;
    car.add(roofCabMesh);

    // 하단 다크 그라파이트 곡면 스커트 (IMG_0883!)
    const skirtProfile = new THREE.Shape();
    skirtProfile.moveTo(0.0, 0.58);
    skirtProfile.lineTo(0.0, 1.00);
    skirtProfile.lineTo(1.66, 1.00);
    skirtProfile.quadraticCurveTo(1.62, 0.62, 1.24, 0.58);
    skirtProfile.closePath();
    const darkSkirtGeo = new THREE.ExtrudeGeometry(skirtProfile, { depth: 2.66, bevelEnabled: false, curveSegments: 8 });
    darkSkirtGeo.translate(0, 0, -1.33);
    darkSkirtGeo.rotateY(Math.PI * 0.5);
    darkSkirtGeo.translate(0, 0, -9.65);
    car.add(new THREE.Mesh(darkSkirtGeo, mats.dark));

    // 하단 다크 범퍼 + 블루 C-트림 좌우 고무 범퍼 팟 (IMG_0833!)
    const darkRubberMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.72, metalness: 0.25 });
    const lowerChin = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.38, 0.72), mats.blueEnd);
    lowerChin.position.set(0, 0.92, -11.16);
    car.add(lowerChin);
    for (const bx of [-0.98, 0.98]) {
      const podOuter = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.44, 0.42), mats.blueEnd);
      podOuter.position.set(bx, 0.78, -11.42);
      car.add(podOuter);
      const podRubber = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.14), darkRubberMat);
      podRubber.position.set(bx, 0.78, -11.62);
      car.add(podRubber);
    }

    // 중앙 밀착식 자동연결기 (IMG_0833 정면 노출!)
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.68), mats.dark);
    coupler.position.set(0, 0.78, -11.66);
    car.add(coupler);

    // 실제 전조등 포인트 라이트 (터널 앞을 밝힘!)
    const ptLight = new THREE.PointLight(0xfff4d6, 10, 48, 1.45);
    ptLight.position.set(0, 1.85, -13.4);
    car.add(ptLight);
  }

  return car;
}

export function createWorld(canvas, profile) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141714);
  scene.fog = new THREE.FogExp2(0x161a16, 0.0038);

  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.35, 580);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  // 전조등 스포트라이트
  const headlight = new THREE.SpotLight(0xfff8e6, 125, 290, Math.PI / 4.4, 0.52, 0.85);
  headlight.position.set(0, -0.35, 0);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, -1.0, -90);
  camera.add(headlight);
  camera.add(hlTarget);
  headlight.target = hlTarget;

  // 밝은 NATM 터널 환경광 (IMG_0741처럼 콘크리트 벽과 궤도가 또렷하게 보이게!)
  scene.add(new THREE.HemisphereLight(0xd8e2ec, 0x3b4046, 0.85));
  scene.add(new THREE.AmbientLight(0xdde6f0, 0.42));

  const natmTex = createNatmConcreteTexture();
  const tbmTex = createTbmConcreteTexture();
  const slabTex = createSlabTrackTexture();
  const hazardTex = createHazardChevronTexture();

  const OPP = GTX_A_SPEC.oppositeTrackOffset; // -4.3m (오른쪽 선로 = 진짜 좌측통행!)
  const MID = OPP * 0.5;                      // -2.15m

  // 1. 연속 콘크리트 슬래브 궤도 (uvMeters: 2.6m -> 침목/체결 클립 또렷하게!)
  const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.85, metalness: 0.06 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 1.82, -0.06, 0, 2.6, 1), slabMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 1.82, -0.06, OPP, 2.6, -1), slabMat));

  // 중앙 유지보수 통로 & 양측 비상대피로 (IMG_0741!)
  const walkMat = new THREE.MeshStandardMaterial({ color: 0x7b8088, roughness: 0.88 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.01, MID, 4.0, 0), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.68, 2.85, 4.0, 1), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.68, OPP - 2.85, 4.0, -1), walkMat));

  // 1.5 실제 3D 입체 PC 침목 블록 (InstancedMesh - 180km/h 근접 시차 극대화!)
  const tieStep = 1.4;
  const tieMaxZ = Math.min(TRACK_LENGTH, 14000); // 성능 최적화를 위해 전 구간 대비 적정 밀도 (실제로는 2.1m 간격 전 구간)
  const tiePositions = [];
  for (let z = 0; z < TRACK_LENGTH; z += 2.2) tiePositions.push(z);
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x93989f, roughness: 0.88, metalness: 0.04 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.7, metalness: 0.25 });
  const tieInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.38, 0.09, 0.34), tieMat, tiePositions.length * 2);
  const padInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.11, 0.30), padMat, tiePositions.length * 4);
  const tDummy = new THREE.Object3D();
  let ti = 0, pi = 0;
  for (const z of tiePositions) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const tc of [0, OPP]) {
      const _sgn = tc === 0 ? 1 : -1;
      const _fl = _sgn * getSuseoFlare(z);
      const _dFl = _sgn * (getSuseoFlare(z + 2) - getSuseoFlare(z - 2)) / 4;
      const _flYaw = Math.atan(_dFl);
      tDummy.position.set(s.x + nx * (tc + _fl), s.y + 0.048, z + nz * (tc + _fl));
      tDummy.rotation.order = 'YXZ';
      tDummy.rotation.set(-s.pitch, s.yaw + _flYaw, 0);
      tDummy.updateMatrix();
      tieInst.setMatrixAt(ti++, tDummy.matrix);
      for (const rs of [-0.72, 0.72]) {
        tDummy.position.set(s.x + nx * (tc + _fl + rs), s.y + 0.098, z + nz * (tc + _fl + rs));
        tDummy.updateMatrix();
        padInst.setMatrixAt(pi++, tDummy.matrix);
      }
    }
  }
  scene.add(tieInst);
  scene.add(padInst);

  // 2. 연속 강철 레일 (측면 암색 + 상단 광택 두부!)
  const railWebMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, metalness: 0.75, roughness: 0.52 });
  const railHeadMat = new THREE.MeshStandardMaterial({ color: 0xe5e9f0, metalness: 0.96, roughness: 0.14 });
  for (const tc of [0, OPP]) {
    for (const side of [-0.72, 0.72]) {
      const _fs = tc === 0 ? 1 : -1;
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 4, 0.070, 0.13, tc + side, 4.0, _fs), railWebMat));
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 4, 0.050, 0.21, tc + side, 4.0, _fs), railHeadMat));
    }
  }

  // 3. 전차선 고증 분리 (V35):
  //    운정중앙~수서(0~14600m): R-BAR 강체전차선 (알루미늄 빔 1줄 — 중복 Z-파이팅 제거!)
  //    수서~동탄(14600~종점): 수서평택고속선 공용 가공전차선 (전차선 + 조가선 + 드로퍼!)
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64707d, metalness: 0.72, roughness: 0.35 });
  const catBeamMat = new THREE.MeshStandardMaterial({ color: 0xa4acb6, metalness: 0.78, roughness: 0.24, side: THREE.DoubleSide, emissive: 0x222830, emissiveIntensity: 0.28 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.058, 5.18, 0, 4.0, 1, 0, 14600), catBeamMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.058, 5.18, OPP, 4.0, -1, 0, 14600), catBeamMat));

  const wireMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.85, roughness: 0.20, side: THREE.DoubleSide, emissive: 0x1e2630, emissiveIntensity: 0.32 });
  // 가공전차선: 하부 전차선 (5.18m) + 상부 조가선 (5.84m)
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.022, 5.18, 0, 4.0, 1, 14600, TRACK_LENGTH), wireMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.022, 5.18, OPP, 4.0, -1, 14600, TRACK_LENGTH), wireMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.018, 5.84, 0, 4.0, 1, 14600, TRACK_LENGTH), wireMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.018, 5.84, OPP, 4.0, -1, 14600, TRACK_LENGTH), wireMat));

  // 가공전차선 수직 드로퍼 (16m 간격)
  const dropZs = [];
  for (let dz = 14612; dz < TRACK_LENGTH; dz += 16) dropZs.push(dz);
  const dropInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 6), wireMat, dropZs.length * 2);
  const dDummy = new THREE.Object3D();
  let di = 0;
  for (const dz of dropZs) {
    const ds = profile.sample(dz);
    const dnx = Math.cos(ds.yaw), dnz = -Math.sin(ds.yaw);
    const dfl = getSuseoFlare(dz);
    for (const tc of [0, OPP]) {
      const f = tc === 0 ? dfl : -dfl;
      dDummy.position.set(ds.x + dnx * (tc + f), ds.y + 5.51, dz + dnz * (tc + f));
      dDummy.rotation.set(0, ds.yaw, 0);
      dDummy.updateMatrix();
      dropInst.setMatrixAt(di++, dDummy.matrix);
    }
  }
  scene.add(dropInst);

  // 4. NATM 본선 아치 터널 — V15: 정거장 구간 완전히 비우고 터널 구간만 각각 생성!
  const natmMat = new THREE.MeshStandardMaterial({
    map: natmTex, emissive: 0x161915, emissiveIntensity: 0.36, roughness: 0.90, side: THREE.DoubleSide
  });
  const sortedStops = [...GTX_A_STATIONS].sort((a, b) => a.z - b.z);
  const tunnelSpans = [];
  let cursorZ = 0;
  for (const st of sortedStops) {
    const gapStart = Math.max(0, st.z - 150.5);
    const gapEnd = Math.min(TRACK_LENGTH, st.z + 40.5);
    if (gapStart > cursorZ + 24) tunnelSpans.push({ start: cursorZ, end: gapStart });
    cursorZ = gapEnd;
  }
  if (TRACK_LENGTH > cursorZ + 24) tunnelSpans.push({ start: cursorZ, end: TRACK_LENGTH });

  for (const span of tunnelSpans) {
    scene.add(new THREE.Mesh(buildFlaredTunnelGeometry(profile, span.start, span.end, 14, 16, 6.35, 6.35), natmMat));
    // V20: 터널 전용 아치형 피난연결통로(IMG_0806) & 고속선(수서~동탄 z>=14600) 중앙 트러스 지지대(IMG_0805!)
    const alcoveMat = new THREE.MeshBasicMaterial({ color: 0xdfe6ee });
    const trussMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.25 });
    for (let z = span.start + 120; z < span.end - 80; z += 260) {
      const s = profile.sample(z);
      const alcove = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 2.2), alcoveMat);
      const _afl = getSuseoFlare(z);
      const _arx = 6.35 + _afl * 1.25, _ary = 6.35 + _afl * 0.16;
      const _ady = (1.9 - 3.05) / _ary;
      const _aWall = _arx * Math.sqrt(Math.max(0.05, 1 - _ady * _ady)) - 0.16;
      alcove.position.set(s.x + MID - _aWall, s.y + 1.9, z);
      scene.add(alcove);
    }
    if (span.end >= 14600) {
      for (let z = Math.max(span.start + 40, 14600); z < span.end - 40; z += 65) {
        const s = profile.sample(z);
        const dropL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 0.08), trussMat);
        dropL.position.set(s.x + MID - 0.14, s.y + 5.75, z); scene.add(dropL);
        const dropR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 0.08), trussMat);
        dropR.position.set(s.x + MID + 0.14, s.y + 5.75, z); scene.add(dropR);
        const _tfl = getSuseoFlare(z);
        const xArm = new THREE.Mesh(new THREE.BoxGeometry(4.45 + _tfl * 2, 0.06, 0.06), trussMat);
        xArm.position.set(s.x + MID, s.y + 5.18, z); scene.add(xArm);
      }
    }
  }

  // 한강 하저 Shield TBM 원형 세그먼트 구간 오버레이 (정거장 구간 제외!)
  for (const tz of TBM_ZONES) {
    const pts = [];
    for (let z = tz.start; z <= tz.end; z += 18) {
      if (sortedStops.some((st) => z >= st.z - 146 && z <= st.z + 36)) continue;
      const s = profile.sample(z);
      pts.push(new THREE.Vector3(s.x + MID, s.y + 3.05, z));
    }
    if (pts.length < 2) continue;
    const tbmCurve = new THREE.CatmullRomCurve3(pts);
    const tbmGeo = new THREE.TubeGeometry(tbmCurve, Math.max(4, pts.length), 6.12, 14, false);
    const tbmMat = new THREE.MeshStandardMaterial({
      map: tbmTex, emissive: 0x15181c, emissiveIntensity: 0.38, roughness: 0.88, side: THREE.BackSide
    });
    scene.add(new THREE.Mesh(tbmGeo, tbmMat));
  }

  // 벽면 조명 + V자형 강체전차선 브래킷 + 노랑/검정 위험 표지 + 녹색 유도등 (IMG_0741!)
  const stationZones = GTX_A_STATIONS.map((s) => ({ start: s.z - 156, end: s.z + 46 }));
  const isStationZ = (z) => stationZones.some((sz) => z >= sz.start && z <= sz.end);
  const tunnelSteps = [];
  for (let z = 0; z < TRACK_LENGTH; z += 18) {
    if (!isStationZ(z)) tunnelSteps.push(z);
  }

  const dummy = new THREE.Object3D();
  const lampInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.22, 1.35),
    new THREE.MeshBasicMaterial({ color: 0xfefce8 }),
    tunnelSteps.length * 2
  );
  const greenInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.12, 0.16, 0.4),
    new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    Math.ceil(tunnelSteps.length / 2) * 2
  );
  const hazardInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.08),
    new THREE.MeshBasicMaterial({ map: hazardTex }),
    Math.ceil(tunnelSteps.length / 3) * 2
  );
  const armInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.12, 0.12, 1.35),
    steelMat,
    tunnelSteps.length * 2
  );
  let li = 0, gi = 0, hi = 0, ai = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    const _wfl = getSuseoFlare(z);
    const _rx = 6.35 + _wfl * 1.25;
    const _ry = 6.35 + _wfl * 0.16;
    const _wallAt = (yH, inset) => {
      const dy = (yH - 3.05) / _ry;
      return Math.max(2.0, _rx * Math.sqrt(Math.max(0.05, 1 - dy * dy)) - inset);
    };
    const _lampR = _wallAt(2.45, 0.14);
    const _greenR = _wallAt(1.85, 0.16);
    const _hazR = _wallAt(2.95, 0.16);
    for (const _sgn of [1, -1]) {
      const latLamp = MID + _sgn * _lampR;
      dummy.position.set(s.x + nx * latLamp, s.y + 2.45, z + nz * latLamp);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(-s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      lampInst.setMatrixAt(li++, dummy.matrix);

      if (k % 2 === 0 && gi < greenInst.count) {
        const latG = MID + _sgn * _greenR;
        dummy.position.set(s.x + nx * latG, s.y + 1.85, z + nz * latG);
        dummy.updateMatrix();
        greenInst.setMatrixAt(gi++, dummy.matrix);
      }
      if (k % 3 === 0 && hi < hazardInst.count) {
        const latH = MID + _sgn * _hazR;
        dummy.position.set(s.x + nx * latH, s.y + 2.95, z + nz * latH);
        dummy.updateMatrix();
        hazardInst.setMatrixAt(hi++, dummy.matrix);
      }
    }
    // 운정중앙~수서(z < 14600)만 R-BAR 강체전차선 수직 행거 표시!
    for (const tc of [0, OPP]) {
      if (z >= 14600) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        armInst.setMatrixAt(ai++, dummy.matrix);
        dummy.scale.set(1, 1, 1);
        continue;
      }
      const _cfl = tc === 0 ? _wfl : -_wfl;
      dummy.position.set(s.x + nx * (tc + _cfl), s.y + 5.78, z + nz * (tc + _cfl));
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(Math.PI * 0.5, s.yaw, 0);
      dummy.updateMatrix();
      armInst.setMatrixAt(ai++, dummy.matrix);
    }
  }
  scene.add(lampInst);
  // green dots replaced by proper 3D wayside block signals below
  scene.add(hazardInst);
  scene.add(armInst);

  // V10: IMG_0752 실사 강체전차선 실리콘 애자(주름진 다크 애자) + 알루미늄 클램프 암!
  const insRibMat = new THREE.MeshStandardMaterial({ color: 0x3f3c3a, roughness: 0.55, metalness: 0.15 });
  const armClampMat = new THREE.MeshStandardMaterial({ color: 0xb8bdc2, roughness: 0.35, metalness: 0.72 });
  const catInsInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.62, 8), insRibMat, tunnelSteps.length * 2);
  const catClampInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.10, 0.12), armClampMat, tunnelSteps.length * 2);
  let cii = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    const _ifl = getSuseoFlare(z);
    for (const tc of [0, OPP]) {
      if (z >= 14600) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        catInsInst.setMatrixAt(cii, dummy.matrix);
        catClampInst.setMatrixAt(cii++, dummy.matrix);
        dummy.scale.set(1, 1, 1);
        continue;
      }
      const sign = tc === 0 ? 1 : -1;
      const _tcF = tc + sign * _ifl;
      dummy.position.set(s.x + nx * (_tcF + sign * 0.42), s.y + 5.42, z + nz * (_tcF + sign * 0.42));
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw, sign * 1.15);
      dummy.updateMatrix();
      catInsInst.setMatrixAt(cii, dummy.matrix);

      dummy.position.set(s.x + nx * (_tcF + sign * 0.16), s.y + 5.26, z + nz * (_tcF + sign * 0.16));
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      catClampInst.setMatrixAt(cii++, dummy.matrix);
    }
  }
  scene.add(catInsInst);
  scene.add(catClampInst);

  // V6: 벽면 조명 삼각형 빛줄기(라이트 콘, IMG_0745/0746!) + 녹색 신호 글로우 + 아치 리브!
  const coneTex = createWallLightConeTexture();
  const coneMat = new THREE.MeshBasicMaterial({
    map: coneTex, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const coneInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.6, 2.45), coneMat, tunnelSteps.length * 2);

  const greenGlowTex = createGreenGlowTexture();
  const greenGlowMat = new THREE.MeshBasicMaterial({
    map: greenGlowTex, transparent: true, opacity: 0.88,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const gGlowCount = Math.max(1, Math.ceil(tunnelSteps.length / 36));
  const gGlowInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, 1.9), greenGlowMat, gGlowCount);

  // 콘크리트 아치 리브 (속도감/원근감 극대화!)
  const ribSteps = tunnelSteps.filter((_, idx) => idx % 2 === 0);
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x353934, roughness: 0.9, metalness: 0.1 });
  const ribInst = new THREE.InstancedMesh(new THREE.TorusGeometry(5.95, 0.18, 6, 18, Math.PI * 1.15), ribMat, ribSteps.length);

  let ci = 0, ggi = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    const _cfl = getSuseoFlare(z);
    const _crx = 6.35 + _cfl * 1.25, _cry = 6.35 + _cfl * 0.16;
    const _cdy = (1.52 - 3.05) / _cry;
    const _cWall = _crx * Math.sqrt(Math.max(0.05, 1 - _cdy * _cdy)) - 0.22;
    for (const [_sgn, rotY] of [[1, Math.PI * 0.5], [-1, -Math.PI * 0.5]]) {
      const lat = MID + _sgn * _cWall;
      dummy.position.set(s.x + nx * lat, s.y + 1.52, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw + rotY, 0);
      dummy.updateMatrix();
      coneInst.setMatrixAt(ci++, dummy.matrix);
    }
    if (k > 6 && k % 36 === 0 && ggi < gGlowCount) {
      // 실제 터널 옆면 벽걸이형 블록 신호기 (~650m 간격, 기둥 없음!)
      const _sdy = (3.45 - 3.05) / _cry;
      const wallLat = MID + (_crx * Math.sqrt(Math.max(0.05, 1 - _sdy * _sdy)) - 0.55);
      const sigX = s.x + nx * wallLat;
      const sigZ = z + nz * wallLat;
      const sigGroup = new THREE.Group();
      sigGroup.position.set(sigX, s.y + 3.45, sigZ);
      sigGroup.rotation.y = s.yaw;
      // 벽 고정 브래킷
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.16), steelMat);
      brk.position.set(0.32, 0, 0);
      sigGroup.add(brk);
      // 블랙 하우징 후드
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.88, 0.32), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.6 }));
      sigGroup.add(hood);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), new THREE.MeshBasicMaterial({ color: 0x22ff77 }));
      lens.position.set(0, 0.14, -0.17);
      lens.rotation.y = Math.PI;
      sigGroup.add(lens);
      scene.add(sigGroup);

      dummy.position.set(sigX, s.y + 3.59, sigZ - 0.22);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      gGlowInst.setMatrixAt(ggi++, dummy.matrix);
    }
  }
  for (let r = 0; r < ribSteps.length; r++) {
    const z = ribSteps[r];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    if (getSuseoFlare(z) > 0.15) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      ribInst.setMatrixAt(r, dummy.matrix);
      dummy.scale.set(1, 1, 1);
      continue;
    }
    dummy.position.set(s.x + nx * MID, s.y + 2.35, z + nz * MID);
    dummy.rotation.order = 'YXZ';
    dummy.rotation.set(0, s.yaw, -0.23);
    dummy.updateMatrix();
    ribInst.setMatrixAt(r, dummy.matrix);
  }
  scene.add(coneInst);
  scene.add(gGlowInst);
  scene.add(ribInst);

  // V11: 터널 중앙 콘크리트 배수/점검 통로 턱 + 좌우 케이블 덕트 선반 (IMG_0745/0746!)
  const ductMat = new THREE.MeshStandardMaterial({ color: 0x4b4f4a, roughness: 0.85, metalness: 0.08 });
  const centerSpineInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.34, 18.2), ductMat, tunnelSteps.length);
  const sideLedgeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 0.42, 18.2), ductMat, tunnelSteps.length * 2);
  let sli = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    if (getSuseoFlare(z) > 0.2) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      centerSpineInst.setMatrixAt(k, dummy.matrix);
      sideLedgeInst.setMatrixAt(sli++, dummy.matrix);
      sideLedgeInst.setMatrixAt(sli++, dummy.matrix);
      dummy.scale.set(1, 1, 1);
      continue;
    }
    dummy.position.set(s.x + nx * MID, s.y + 0.08, z + nz * MID);
    dummy.rotation.order = 'YXZ';
    dummy.rotation.set(-s.pitch, s.yaw, 0);
    dummy.updateMatrix();
    centerSpineInst.setMatrixAt(k, dummy.matrix);

    for (const lat of [3.35, OPP - 3.35]) {
      dummy.position.set(s.x + nx * lat, s.y + 1.02, z + nz * lat);
      dummy.rotation.set(-s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      sideLedgeInst.setMatrixAt(sli++, dummy.matrix);
    }
  }
  scene.add(centerSpineInst);
  scene.add(sideLedgeInst);

  // 5. GTX-A 양측 상대식 대심도 정거장 (연신내역 IMG_0743 참고! 좌·우 모두 완전 마감!)
  const stationDoorGroups = {};
  const stopMarkerTex = createStopMarkerTexture();

  for (let stIdx = 0; stIdx < GTX_A_STATIONS.length; stIdx++) {
    const st = GTX_A_STATIONS[stIdx];
    const prevSt = stIdx > 0 ? GTX_A_STATIONS[stIdx - 1] : null;
    const nextSt = stIdx < GTX_A_STATIONS.length - 1 ? GTX_A_STATIONS[stIdx + 1] : null;
    const s = profile.sample(st.z);
    const stGroup = new THREE.Group();
    stGroup.position.set(s.x, s.y, st.z);
    if (st.id === 'suseo') {
      stGroup.rotation.y = s.yaw;
      const len = 190;
      const zCenter = -55;
      const stIdx = GTX_A_STATIONS.indexOf(st);
      const prevSt = stIdx > 0 ? GTX_A_STATIONS[stIdx - 1] : null;
      const nextSt = stIdx < GTX_A_STATIONS.length - 1 ? GTX_A_STATIONS[stIdx + 1] : null;
      const doors = [];
      const sPlatMat = new THREE.MeshStandardMaterial({ map: createGraniteTileTexture(), roughness: 0.38, metalness: 0.14 });
      // V40: 수서역 선로/노반 하부 전체 콘크리트 바닥판 (검은 빈 공간 완전 밀폐!)
      const subFloor = new THREE.Mesh(
        new THREE.BoxGeometry(18.2, 0.32, len + 8),
        new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.92, metalness: 0.05 })
      );
      subFloor.position.set(MID, -0.24, zCenter);
      stGroup.add(subFloor);
      const islFloor = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, len), sPlatMat);
      islFloor.position.set(MID, 1.04, zCenter); stGroup.add(islFloor);

      // 중앙 섬식 천장 + 밝은 매입등
      const islCeil = new THREE.Mesh(
        new THREE.BoxGeometry(17.8, 0.28, len),
        new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.55, emissive: 0x4b5563, emissiveIntensity: 0.45 })
      );
      islCeil.position.set(MID, 5.26, zCenter); stGroup.add(islCeil);
      // V41: 수서역 중앙 섬식 승강장 앞·뒤 끝단 마감 격벽 + 상단 소핏 마감 + 안전난간 + 출발신호등
      const endWallMat = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.72, metalness: 0.18 });
      const endFasciaMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.52, metalness: 0.12 });
      const railMatEnd = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.80, roughness: 0.25 });
      for (const endZ of [zCenter + len * 0.5, zCenter - len * 0.5]) {
        const eTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.15, 0.35), endFasciaMat);
        eTop.position.set(MID, 4.72, endZ);
        stGroup.add(eTop);
        const eBot = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.05, 0.28), endWallMat);
        eBot.position.set(MID, 1.72, endZ);
        stGroup.add(eBot);
        for (const ry of [2.52, 2.86]) {
          const eRail = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.06, 0.06), railMatEnd);
          eRail.position.set(MID, ry, endZ);
          stGroup.add(eRail);
        }
        for (const px of [MID - 3.98, MID + 3.98]) {
          const ePost = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.2, 0.32), endWallMat);
          ePost.position.set(px, 3.16, endZ);
          stGroup.add(ePost);
        }
      }
      const sigBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.24), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.5 }));
      sigBox.position.set(MID + 3.95, 3.45, zCenter + len * 0.5 + 0.16);
      stGroup.add(sigBox);
      const sigLens = new THREE.Mesh(new THREE.CircleGeometry(0.10, 12), new THREE.MeshBasicMaterial({ color: 0x22ff77 }));
      sigLens.position.set(MID + 3.95, 3.60, zCenter + len * 0.5 + 0.03);
      sigLens.rotation.y = Math.PI;
      stGroup.add(sigLens);


      // 외측 노출 콘크리트 벽면 (양 선로 바깥쪽 마감)
      const outerWallMat = new THREE.MeshStandardMaterial({ map: natmTex, roughness: 0.88, emissive: 0x1e2220, emissiveIntensity: 0.35 });
      for (const ox of [MID + 8.6, MID - 8.6]) {
        const ow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, len), outerWallMat);
        ow.position.set(ox, 2.7, zCenter); stGroup.add(ow);
      }

      // IMG_0834 둥근 화이트 타일 기둥 열 (사각 기둥 중복 0개!)
      const roundColMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, emissive: 0x3b424c, emissiveIntensity: 0.36 });
      for (let cz = zCenter - 78; cz <= zCenter + 78; cz += 26) {
        const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 4.15, 20), roundColMat);
        rc.position.set(MID, 3.15, cz); stGroup.add(rc);
      }

      // IMG_0834 상단 블랙 행선 안내판: ← GTX A 성남·동탄 | SRT ↑
      const ohMat = new THREE.MeshBasicMaterial({ map: createSuseoOverheadSignTexture(), side: THREE.DoubleSide });
      for (const oz of [zCenter - 40, zCenter + 20]) {
        const oh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.78, 0.14), ohMat);
        oh.position.set(MID, 4.18, oz); stGroup.add(oh);
      }

      // 중앙 섬식 양측 마주보는 마젠타 PSD 벽 + 상단 헤더(X108 수서 → 성남) + anim 우측 문!
      const psdSlideMat = new THREE.MeshStandardMaterial({ map: createPsdDoorTexture('7-2', true), transparent: true, opacity: 0.96, roughness: 0.22, metalness: 0.35 });
      const psdFixedMat = new THREE.MeshStandardMaterial({ map: createPsdFixedGlassTexture(), transparent: true, opacity: 0.90, roughness: 0.22, metalness: 0.42 });
      const psdHeaderMat = new THREE.MeshBasicMaterial({ map: createPsdHeaderBannerTexture(st, prevSt, nextSt) });
      for (const sCfg of [{ x: MID + 4.02, anim: true }, { x: MID - 4.02, anim: false }]) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, len), psdHeaderMat);
        band.position.set(sCfg.x, 4.02, zCenter); stGroup.add(band);
        const sof = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, len), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, emissive: 0x3b424c, emissiveIntensity: 0.52 }));
        sof.position.set(sCfg.x, 4.82, zCenter); stGroup.add(sof);
        for (let dz = zCenter - 88; dz <= zCenter + 88; dz += 13.5) {
          const fx = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.68, 11.4), psdFixedMat);
          fx.position.set(sCfg.x, 2.45, dz); stGroup.add(fx);
          if (sCfg.anim) {
            const dGeo = new THREE.BoxGeometry(0.12, 2.45, 1.65);
            const dL = new THREE.Mesh(dGeo, psdSlideMat);
            dL.position.set(sCfg.x + 0.05, 2.42, dz - 0.85);
            dL.userData.baseZ = dz - 0.85; dL.userData.dir = -1;
            stGroup.add(dL); doors.push(dL);
            const dR = new THREE.Mesh(dGeo, psdSlideMat);
            dR.position.set(sCfg.x + 0.05, 2.42, dz + 0.85);
            dR.userData.baseZ = dz + 0.85; dR.userData.dir = 1;
            stGroup.add(dR); doors.push(dR);
          }
        }
      }

      // IMG_0835 재정 구간 타원 캡슐 역명판
      const plMat = new THREE.MeshBasicMaterial({ map: createStationNamePlaque(st, prevSt, nextSt), transparent: true, side: THREE.DoubleSide });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), plMat);
      pl.position.set(MID + 8.32, 2.95, zCenter + 16);
      pl.rotation.y = -Math.PI * 0.5;
      stGroup.add(pl);

      // 수서역 8량 정차 표지
      const mMat = new THREE.MeshBasicMaterial({ map: createStopMarkerTexture('8'), side: THREE.DoubleSide });
      const mkr = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.85), mMat);
      mkr.position.set(MID + 3.85, 3.28, 1.5);
      stGroup.add(mkr);

      stationDoorGroups[st.id] = doors;
      scene.add(stGroup);
      continue;
    }

    stGroup.rotation.order = 'YXZ';
    stGroup.rotation.y = s.yaw;

    const len = 190;
    const zCenter = -55;
    const platMat = new THREE.MeshStandardMaterial({ map: createGraniteTileTexture(), roughness: 0.38, metalness: 0.14 });
    const ceilMat = new THREE.MeshStandardMaterial({ map: createWoodCeilingTexture(), roughness: 0.72 });
    const wallMat = new THREE.MeshStandardMaterial({ map: createPlatformWallPanelTexture(), roughness: 0.52, metalness: 0.25 });
    const magentaMat = new THREE.MeshBasicMaterial({ color: 0xB83B8E });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.65, roughness: 0.30 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.30, metalness: 0.7, roughness: 0.1 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfffef8 });

    // V84: 전 역 노반 하부 콘크리트 바닥판 (18.2m -> 선로 아래 검은 구멍 완전 제거!)
    const stSlabMat = new THREE.MeshStandardMaterial({ color: 0x2f343a, roughness: 0.92, emissive: 0x16191d, emissiveIntensity: 0.38 });
    const stSlab = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.32, len + 10), stSlabMat);
    stSlab.position.set(MID, -0.24, zCenter);
    stGroup.add(stSlab);

    // V84: 운정중앙(X101, 0.00km 시종착역) 뒤쪽 마감 콘크리트 벽 + 양선 차막이!
    if (st.id === 'unjeong') {
      const endWall = new THREE.Mesh(new THREE.BoxGeometry(18.6, 6.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x262a2f, roughness: 0.92, emissive: 0x14171a, emissiveIntensity: 0.35 }));
      endWall.position.set(MID, 3.0, zCenter - len * 0.5 - 2.0);
      stGroup.add(endWall);
      const bufMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, emissive: 0x3f0a0a, emissiveIntensity: 0.3 });
      const bufStripe = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      for (const bx of [0, OPP]) {
        const bf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 0.9), bufMat);
        bf.position.set(bx, 0.72, zCenter - len * 0.5 - 0.6);
        stGroup.add(bf);
        const bs = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 0.94), bufStripe);
        bs.position.set(bx, 0.95, zCenter - len * 0.5 - 0.6);
        stGroup.add(bs);

        // V85: 운정중앙 출발점(z=0) 뒤쪽 차막이(z=-150.6)까지 콘크리트 도상 + 침목 + 레일 2가닥 완벽 연장!
        const rLen = 152;
        const rSlab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, rLen), new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.92 }));
        rSlab.position.set(bx, -0.06, -rLen * 0.5);
        stGroup.add(rSlab);
        for (const side of [-0.72, 0.72]) {
          const rw = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, rLen), new THREE.MeshStandardMaterial({ color: 0x3b3530, metalness: 0.6, roughness: 0.55 }));
          rw.position.set(bx + side, 0.13, -rLen * 0.5);
          stGroup.add(rw);
          const rh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, rLen), new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.88, roughness: 0.22 }));
          rh.position.set(bx + side, 0.21, -rLen * 0.5);
          stGroup.add(rh);
        }
        const tieGeoR = new THREE.BoxGeometry(2.2, 0.08, 0.22);
        const tieMatR = new THREE.MeshStandardMaterial({ color: 0x62676d, roughness: 0.9 });
        const tCount = 190;
        const tieInstR = new THREE.InstancedMesh(tieGeoR, tieMatR, tCount);
        const dmyR = new THREE.Object3D();
        for (let ti = 0; ti < tCount; ti++) {
          dmyR.position.set(bx, 0.048, -ti * 0.8);
          dmyR.updateMatrix();
          tieInstR.setMatrixAt(ti, dmyR.matrix);
        }
        tieInstR.instanceMatrix.needsUpdate = true;
        stGroup.add(tieInstR);
      }
    }

    // 양측 승강장 바닥 (+X 왼쪽 = 본선, -X 오른쪽 = 맞은편 상행!)
    const platL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    platL.position.set(4.78, 0.58, zCenter);
    stGroup.add(platL);

    const platR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    platR.position.set(OPP - 4.78, 0.58, zCenter);
    stGroup.add(platR);

    // 노란 안전 점자블록 (양측)
    const yMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const yL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, len), yMat);
    yL.position.set(2.22, 1.17, zCenter);
    stGroup.add(yL);
    const yR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, len), yMat);
    yR.position.set(OPP - 2.22, 1.17, zCenter);
    stGroup.add(yR);

    // 천장 분리: 열차 주행 구간은 어두운 노출 콘크리트, 승강장 안쪽만 밝은 화이트 인테리어 천장 (IMG_0747!)
    const trackCeilMat = new THREE.MeshStandardMaterial({ color: 0x262926, roughness: 0.92 });
    const platCeilMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.45, emissive: 0x24282e, emissiveIntensity: 0.35 });
    const trackCeil = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.48, len), trackCeilMat);
    trackCeil.position.set(MID, 5.82, zCenter);
    stGroup.add(trackCeil);
    const woodCeilMat = new THREE.MeshStandardMaterial({ map: createWoodCeilingTexture(), roughness: 0.70 });
    // 좌측 승강장: PSD 앞 화이트 패널 + 벽 쪽 우드 루버 (IMG_0749/0750!)
    const pCeilLWhite = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.40, len), platCeilMat);
    pCeilLWhite.position.set(3.58, 5.16, zCenter);
    stGroup.add(pCeilLWhite);
    const pCeilLWood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.40, len), woodCeilMat);
    pCeilLWood.position.set(6.58, 5.16, zCenter);
    stGroup.add(pCeilLWood);
    // 우측 승강장: 동일 2단 분리 천장
    const pCeilRWhite = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.40, len), platCeilMat);
    pCeilRWhite.position.set(OPP - 3.58, 5.16, zCenter);
    stGroup.add(pCeilRWhite);
    const pCeilRWood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.40, len), woodCeilMat);
    pCeilRWood.position.set(OPP - 6.58, 5.16, zCenter);
    stGroup.add(pCeilRWood);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallL.position.set(7.6, 2.95, zCenter);
    stGroup.add(wallL);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallR.position.set(OPP - 7.6, 2.95, zCenter);
    stGroup.add(wallR);

    // 승강장 건축 기둥 (양측 상대식, IMG_0740 참고!)
    const colMat = new THREE.MeshStandardMaterial({ color: 0xc4c9d0, roughness: 0.55, metalness: 0.12, emissive: 0x262a30, emissiveIntensity: 0.35 });
    for (let cz = zCenter - 72; cz <= zCenter + 72; cz += 24) {
      const cL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), colMat);
      cL.position.set(5.4, 3.45, cz);
      stGroup.add(cL);
      const cR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), colMat);
      cR.position.set(OPP - 5.4, 3.45, cz);
      stGroup.add(cR);
      // V85: 두 선로 정중앙 슬림 콘크리트 기둥 복구 (실차 역 구조 고증!)
      const cMid = new THREE.Mesh(new THREE.BoxGeometry(0.44, 5.8, 0.56), new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.76, emissive: 0x1c2024, emissiveIntensity: 0.25 }));
      cMid.position.set(MID, 2.95, cz);
      stGroup.add(cMid);
    }
    // V15: 승강장 끝 금속 안전난간 & 출발 녹색 진행신호등 (IMG_0769!)
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 });
    for (const rx of [2.5, OPP - 2.5]) {
      const endRail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.08), railMat);
      endRail.position.set(rx, 1.72, 39.5);
      stGroup.add(endRail);
    }
    const depSig = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.28), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.6 }));
    depSig.position.set(2.1, 3.05, 41.2);
    stGroup.add(depSig);
    const depLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: 0x22ff77 }));
    depLens.position.set(2.1, 3.05, 41.05);
    depLens.rotation.y = Math.PI;
    stGroup.add(depLens);

    // 천장 리니어 LED 스트립
    for (const lx of [3.5, MID, OPP - 3.5]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, len - 8), ledMat);
      strip.position.set(lx, 5.48, zCenter);
      stGroup.add(strip);
    }

    // 밝은 역사 조명
    const l1 = new THREE.PointLight(0xfffaf0, 42, 120, 1.1);
    l1.position.set(MID, 4.6, zCenter + 35);
    stGroup.add(l1);
    const l2 = new THREE.PointLight(0xfffaf0, 42, 120, 1.1);
    l2.position.set(MID, 4.6, zCenter - 35);
    stGroup.add(l2);

    // 양측 풀스크린도어 (IMG_0747/0748 실사 텍스처 + 대기 승객!)
    const doors = [];
    const paxList = [];
    const psdSlideMat = new THREE.MeshStandardMaterial({ map: createPsdDoorTexture('7-2', true), transparent: true, opacity: 0.96, roughness: 0.22, metalness: 0.35 });
    const psdFixedMat = new THREE.MeshStandardMaterial({ map: createPsdFixedGlassTexture(), transparent: true, opacity: 0.90, roughness: 0.22, metalness: 0.42 });
    const coatColors = [0x1e293b, 0x334155, 0x7c2d12, 0x1e3a8a, 0x4c1d95, 0x374151, 0x991b1b, 0x0f766e];
    for (const sideCfg of [{ x: 1.98, anim: true }, { x: OPP - 1.98, anim: false }]) {
      const psdHeaderMat = new THREE.MeshBasicMaterial({ map: createPsdHeaderBannerTexture(st, prevSt, nextSt) });
      const psdBand = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, len), psdHeaderMat);
      psdBand.position.set(sideCfg.x, 4.02, zCenter);
      // V17: PSD 상단 천장 틈 0.86m 완전 봉합 화이트 마감벽!
      const psdSoffit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, len), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, emissive: 0x3b424c, emissiveIntensity: 0.52 }));
      psdSoffit.position.set(sideCfg.x, 4.82, zCenter);
      stGroup.add(psdSoffit);
      stGroup.add(psdBand);

      const redLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, len), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      redLine.position.set(sideCfg.x, 2.15, zCenter);
      stGroup.add(redLine);

      for (let dz = zCenter - 88; dz <= zCenter + 88; dz += 13.5) {
        const fixed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.68, 11.4), psdFixedMat);
        fixed.position.set(sideCfg.x, 2.45, dz);
        stGroup.add(fixed);

        const frm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.28), silverMat);
        frm.position.set(sideCfg.x, 2.50, dz + 5.3);
        stGroup.add(frm);

        if (sideCfg.anim) {
          const dGeo = new THREE.BoxGeometry(0.12, 2.45, 1.65);
          const dL = new THREE.Mesh(dGeo, psdSlideMat);
          dL.position.set(sideCfg.x - 0.05, 2.42, dz - 0.85);
          dL.userData.baseZ = dz - 0.85; dL.userData.dir = -1;
          stGroup.add(dL); doors.push(dL);

          const dR = new THREE.Mesh(dGeo, psdSlideMat);
          dR.position.set(sideCfg.x - 0.05, 2.42, dz + 0.85);
          dR.userData.baseZ = dz + 0.85; dR.userData.dir = 1;
          stGroup.add(dR); doors.push(dR);
        }
      }
    }
    // 대기 승객 3D 실루엣 (승강장 안쪽 대기 -> 문 열리면 탑승 이동!)
    for (let pz = zCenter - 64; pz <= zCenter + 60; pz += 14) {
      const numPax = 1 + (Math.abs(pz) % 2);
      for (let pi = 0; pi < numPax; pi++) {
        const coat = coatColors[Math.abs(pz + pi * 3) % coatColors.length];
        const px = 3.15 + pi * 0.72 + (Math.sin(pz) * 0.25);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.15, 8), new THREE.MeshStandardMaterial({ color: coat, roughness: 0.85 }));
        body.position.set(px, 1.75, pz + (pi - 0.5) * 0.65);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe2c4a8, roughness: 0.7 }));
        head.position.set(px, 2.48, pz + (pi - 0.5) * 0.65);
        body.userData.baseX = px;
        head.userData.baseX = px;
        stGroup.add(body); stGroup.add(head);
        paxList.push(body, head);
      }
    }
    stGroup.userData.pax = paxList;
    stationDoorGroups[st.id] = doors;

    // 연신내역 스타일 역명판 & 갈아타는 곳 안내판
    const plaqueMat = new THREE.MeshBasicMaterial({ map: createStationNamePlaque(st, prevSt, nextSt), transparent: true });
    for (const sz of [zCenter - 32, zCenter + 12, zCenter + 48]) {
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.32), plaqueMat);
      plaque.position.set(7.28, 2.75, sz);
      plaque.rotation.y = -Math.PI * 0.5;
      stGroup.add(plaque);
      const plaqueR = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.32), plaqueMat);
      plaqueR.position.set(OPP - 7.28, 2.75, sz);
      plaqueR.rotation.y = Math.PI * 0.5;
      stGroup.add(plaqueR);
    }
    const trSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.86),
      new THREE.MeshBasicMaterial({ map: createTransferSignTexture(st) })
    );
    trSign.position.set(4.2, 3.65, zCenter + 60);
    trSign.rotation.y = Math.PI;
    stGroup.add(trSign);

    if (st.stop) {
      const stopLine = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.06, 0.5),
        new THREE.MeshBasicMaterial({ color: 0x22f09a })
      );
      stopLine.position.set(0, 0.21, 2.5);
      stGroup.add(stopLine);

      const marker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: stopMarkerTex })
      );
      marker.position.set(1.66, 3.28, 1.5);
      marker.rotation.y = Math.PI;
      stGroup.add(marker);
    }

    // V29: 터널↔승강장 다크 콘크리트 포털 칼라 마감 (칸막이 느낌 제거 + 천장 높이 일치!)
    const portalMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.94, side: THREE.DoubleSide });
    for (const pz of [-150.2, 40.2]) {
      const pTop = new THREE.Mesh(new THREE.BoxGeometry(26.0, 8.6, 2.8), portalMat);
      pTop.position.set(MID, 9.48, pz); stGroup.add(pTop);
      const pSideL = new THREE.Mesh(new THREE.BoxGeometry(8.8, 16.0, 2.8), portalMat);
      pSideL.position.set(7.15, 5.5, pz); stGroup.add(pSideL);
      const pSideR = new THREE.Mesh(new THREE.BoxGeometry(8.8, 16.0, 2.8), portalMat);
      pSideR.position.set(OPP - 7.15, 5.5, pz); stGroup.add(pSideR);
    }
    scene.add(stGroup);
  }

  // 6. 맞은편 GTX-A A019 EMU-180 4량 독립 관절 편성 (오른쪽 선로 -4.3m!)
  const trainMats = {
    front: new THREE.MeshStandardMaterial({ map: createGtxFrontTexture('A701'), metalness: 0.16, roughness: 0.34, emissive: 0x161c22, emissiveIntensity: 0.36 }),
    side: new THREE.MeshStandardMaterial({ map: createGtxSideTexture(false), metalness: 0.15, roughness: 0.36, emissive: 0x1c252e, emissiveIntensity: 0.38 }),
    sideCabR: new THREE.MeshStandardMaterial({ map: createGtxSideTexture('cabR'), metalness: 0.15, roughness: 0.36, emissive: 0x1c252e, emissiveIntensity: 0.38 }),
    sideCabL: new THREE.MeshStandardMaterial({ map: createGtxSideTexture('cabL'), metalness: 0.15, roughness: 0.36, emissive: 0x1c252e, emissiveIntensity: 0.38 }),
    blueEnd: new THREE.MeshStandardMaterial({ color: 0x6a93ad, metalness: 0.15, roughness: 0.36, emissive: 0x1c252e, emissiveIntensity: 0.38 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.15, roughness: 0.45, emissive: 0x262c34, emissiveIntensity: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.45, roughness: 0.65 })
  };

  // V57: 교행열차 & 내 열차 공용 3D GTX-A 출입문 재질/좌표
  // V67: 차체와 똑같이 허리(y=2.05m)에서 꺾여 밀착되는 단개형 경사 플러그 도어 지오메트리!
  const buildAngledDoorGeo = (sideSgn, xOff = 0.036) => {
    const yD = [1.02, 2.05, 3.24];
    const zH = 0.74;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let j = 0; j < yD.length; j++) {
      const y = yD[j];
      const v = (y - 1.02) / (3.24 - 1.02);
      const hw = (y <= 2.05) ? (1.42 + ((y - 1.0) / 1.05) * 0.13) : (1.55 - ((y - 2.05) / 1.73) * 0.16);
      const x = sideSgn * (hw + xOff);
      pos.push(x, y, -zH, x, y, zH);
      if (sideSgn > 0) { uv.push(1, v, 0, v); }
      else { uv.push(0, v, 1, v); }
    }
    for (let j = 0; j < yD.length - 1; j++) {
      const a = j * 2, b = a + 1, c = a + 2, d = a + 3;
      if (sideSgn > 0) { idx.push(a, c, b, b, c, d); }
      else { idx.push(a, b, c, b, d, c); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const sharpGeo = geo.toNonIndexed();
    sharpGeo.computeVertexNormals();
    return sharpGeo;
  };
  const angledDoorGeoR = buildAngledDoorGeo(1, 0.036);
  const angledDoorGeoL = buildAngledDoorGeo(-1, 0.036);
  const angledRecGeoR = buildAngledDoorGeo(1, 0.012);
  const angledRecGeoL = buildAngledDoorGeo(-1, 0.012);
  const doorTex = createGtxDoorLeafTexture();
  const doorLeafMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.28, metalness: 0.16, emissive: 0x1c242e, emissiveIntensity: 0.32, side: THREE.DoubleSide });
  const openIntMat = new THREE.MeshBasicMaterial({ map: createOpenDoorInteriorTexture() });
  const doorCentersZ = [-4.825, 0.0, 4.825];
  const cabDoorCentersZ = [-6.80, 0.0, 4.825];

  const oncomingCars = [];
  for (let i = 0; i < 8; i++) {
    const car = buildSingleCar(i === 0, trainMats);
    // V57: 교행열차 8량 양옆에도 실제 3D GTX-A 출입문 3짝씩 장착!
    for (const sideSgn of [1, -1]) {
      for (const dz of (i === 0 ? cabDoorCentersZ : doorCentersZ)) {
        const dm = new THREE.Mesh(sideSgn > 0 ? angledDoorGeoR : angledDoorGeoL, doorLeafMat);
        dm.position.set(0, 0, dz);
        car.add(dm);
      }
    }
    const ob1 = buildGtxBogie(); ob1.position.set(0, 0, 5.8); car.add(ob1);
    const ob2 = buildGtxBogie(); ob2.position.set(0, 0, -5.8); car.add(ob2);
    if (i === 1 || i === 5) { const pt = buildSingleArmPantograph(); pt.position.set(0, 0, -6.8); car.add(pt); }
    if (i === 7) {
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
      for (const tx of [-0.92, 0.92]) {
        const tl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), tailMat);
        tl.position.set(tx, 1.55, 9.72);
        car.add(tl);
      }
    }
    car.visible = false;
    scene.add(car);
    oncomingCars.push(car);
  }

  // V12/V22: 내 열차 8량 외부 편성 (열차 밖 시점 전용!)
  const playerCars = [];
  const playerDoorMeshesL = [];
  const playerDoorMeshesR = [];
  for (let i = 0; i < 8; i++) {
    const pCar = buildSingleCar(i === 0, trainMats);
    for (const sideSgn of [1, -1]) {
      for (const dz of (i === 0 ? cabDoorCentersZ : doorCentersZ)) {
        const rec = new THREE.Mesh(sideSgn > 0 ? angledRecGeoR : angledRecGeoL, openIntMat);
        rec.position.set(0, 0, dz);
        pCar.add(rec);
        const dm = new THREE.Mesh(sideSgn > 0 ? angledDoorGeoR : angledDoorGeoL, doorLeafMat);
        dm.position.set(0, 0, dz);
        dm.userData.baseZ = dz;
        pCar.add(dm);
        // V27: playerCar는 Y축 180도 회전(rotation.y = Math.PI)이므로 로컬 -X가 화면 왼쪽(상대식), +X가 오른쪽(수서 섬식)!
        if (sideSgn < 0) playerDoorMeshesL.push(dm);
        else playerDoorMeshesR.push(dm);
      }
    }
    if (i === 1 || i === 5) { const pt = buildSingleArmPantograph(); pt.position.set(0, 0, -6.8); pCar.add(pt); }
    const b1 = buildGtxBogie(); b1.position.set(0, 0, 5.8); pCar.add(b1);
    const b2 = buildGtxBogie(); b2.position.set(0, 0, -5.8); pCar.add(b2);
    pCar.visible = false;
    scene.add(pCar);
    playerCars.push(pCar);
  }

  // V12: 객실 내부 3D 모델 (객실 안 시점 전용!)
  const interiorCabin = new THREE.Group();
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x8a929b, roughness: 0.65, emissive: 0x2c3238, emissiveIntensity: 0.55 }));
  cabFloor.position.set(0, 1.22, 0); interiorCabin.add(cabFloor);
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, emissive: 0x9aa4b2, emissiveIntensity: 0.75 }));
  cabCeil.position.set(0, 3.38, 0); interiorCabin.add(cabCeil);
  const cabLed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 14), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  cabLed.position.set(0, 3.28, 0); interiorCabin.add(cabLed);
  // 좌·우 손잡이 봉 & 보라-스카이블루 시트
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.25 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x6ea8d9, roughness: 0.55, emissive: 0x1d4d78, emissiveIntensity: 0.55 });
  const headWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, emissive: 0x525b66, emissiveIntensity: 0.5 });
  const extRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.3 });
  const partBeigeMat = new THREE.MeshStandardMaterial({ color: 0xd6d3c4, roughness: 0.7 });
  const lcdMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const sx of [-1.05, 1.05]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 13.5), seatMat);
    seat.position.set(sx, 1.52, 0); interiorCabin.add(seat);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 14, 8), poleMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(sx * 0.65, 2.86, 0); interiorCabin.add(bar);
    for (let pz = -5; pz <= 5; pz += 2.5) {
      const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), poleMat);
      vp.position.set(sx * 0.72, 2.25, pz); interiorCabin.add(vp);
    }
  }
  // IMG_0753/0756: 좌·우 베이지 격벽 + 빨간 소화기 + 흰색 등받이 시트 + 상단 LCD 노선도!
  for (const sx of [-1.18, 1.18]) {
    const backWhite = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 13.0), headWhiteMat);
    backWhite.position.set(sx, 1.94, 0); interiorCabin.add(backWhite);
    const part = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 0.55), partBeigeMat);
    part.position.set(sx * 0.92, 2.08, -6.9); interiorCabin.add(part);
    const fireExt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 10), extRedMat);
    fireExt.position.set(sx * 0.86, 1.56, -6.58); interiorCabin.add(fireExt);
    // 천장 LCD 노선 안내기
    const lcd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 2.4), lcdMat);
    lcd.position.set(sx * 0.88, 3.04, -3.5); interiorCabin.add(lcd);
  }
  // V16: 객실 앞·뒤 스카이블루 관통문 격벽 + 유리창 + 측면 상부 벽 마감 (뻥 뚫림 제로!)
  const bulkBlue = new THREE.MeshStandardMaterial({ color: 0x6ea8d9, roughness: 0.62 });
  const gangGlass = new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.55, roughness: 0.2, metalness: 0.6 });
  const wallTrim = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.48, emissive: 0x454d58, emissiveIntensity: 0.55 });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.45, metalness: 0.35 });
  const winGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.24, roughness: 0.1, metalness: 0.5 });
  const strapMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  // V17: 세로 창틀 기둥(mullion) + 반투명 유리 + 삼각 손잡이 + 천장 중앙 송풍구!
  for (let wz = -6.0; wz <= 6.0; wz += 3.0) {
    for (const sx of [-1.36, 1.36]) {
      const winMullion = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.12, 0.28), winFrameMat);
      winMullion.position.set(sx, 2.48, wz); interiorCabin.add(winMullion);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.02, 2.65), winGlassMat);
      pane.position.set(sx, 2.48, wz + 1.4); interiorCabin.add(pane);
    }
    for (const sx of [-0.68, 0.68]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.03), strapMat);
      strap.position.set(sx, 2.66, wz); interiorCabin.add(strap);
    }
  }
  const acDuct = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 15.6), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.65 }));
  acDuct.position.set(0, 3.24, 0); interiorCabin.add(acDuct);
  for (const bz of [-8.0, 8.0]) {
    const bulk = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.34, 0.16), bulkBlue);
    bulk.position.set(0, 2.30, bz); interiorCabin.add(bulk);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.98, 0.20), wallTrim);
    doorFrame.position.set(0, 2.15, bz); interiorCabin.add(doorFrame);
    const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.24), gangGlass);
    dWin.position.set(0, 2.48, bz); interiorCabin.add(dWin);
  }
  // 측면 하부 벽체 (창문 아래만 막아 터널/역 바깥 풍경은 보이게!)
  for (const sx of [-1.38, 1.38]) {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 16.0), wallTrim);
    lowWall.position.set(sx, 1.56, 0); interiorCabin.add(lowWall);
    const topWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 16.0), wallTrim);
    topWall.position.set(sx, 3.16, 0); interiorCabin.add(topWall);
  }
  const intLight1 = new THREE.PointLight(0xfffef8, 14, 24, 1.0);
  intLight1.position.set(0, 3.0, -3.5); interiorCabin.add(intLight1);
  const intLight2 = new THREE.PointLight(0xfffef8, 14, 24, 1.0);
  intLight2.position.set(0, 3.0, 3.5); interiorCabin.add(intLight2);
  interiorCabin.visible = false;
  scene.add(interiorCabin);

  function resize() {
    const w = Math.max(1, canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, canvas.clientHeight || window.innerHeight * 0.58);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function setDoorsOpen(stationId, openRatio) {
    const isIsland = stationId === 'suseo';
    for (const dm of playerDoorMeshesL) {
      dm.position.z = dm.userData.baseZ + (isIsland ? 0 : openRatio * 1.24);
    }
    for (const dm of playerDoorMeshesR) {
      dm.position.z = dm.userData.baseZ + (isIsland ? openRatio * 1.24 : 0);
    }
    const doors = stationDoorGroups[stationId];
    if (!doors) return;
    for (const d of doors) {
      d.position.z = d.userData.baseZ + d.userData.dir * openRatio * 1.45;
    }
    const stGroup = doors[0] && doors[0].parent;
    if (stGroup && stGroup.userData.pax) {
      for (const p of stGroup.userData.pax) {
        p.position.x = p.userData.baseX - openRatio * 0.95;
        p.visible = openRatio < 0.88;
      }
    }
  }

  function updateOncoming(oncState) {
    if (!oncState) {
      for (const c of oncomingCars) c.visible = false;
      return;
    }
    const carSpacing = 19.5;
    for (let i = 0; i < oncomingCars.length; i++) {
      const car = oncomingCars[i];
      const cz = oncState.z + i * carSpacing;
      if (cz < 10 || cz > TRACK_LENGTH - 10) { car.visible = false; continue; }
      car.visible = true;
      const os = profile.sample(cz);
      const osF = profile.sample(Math.max(0, cz - 6));
      const osB = profile.sample(Math.min(TRACK_LENGTH, cz + 6));
      const exactPitch = Math.atan2(osB.y - osF.y, 12);
      const nx = Math.cos(os.yaw), nz = -Math.sin(os.yaw);
      const _ofl = OPP - getSuseoFlare(cz);
      car.position.set(os.x + nx * _ofl, os.y, cz + nz * _ofl);
      car.rotation.set(-exactPitch, os.yaw, 0);
    }
  }

  function render(z, speed, cameraMode, t, passShock, headlightOn, extOrbit) {
    const s = profile.sample(z);
    const shake = Math.min(0.045, (speed / 180) * 0.025) + passShock;
    const sx = Math.sin(t * 32.1) * shake;
    const sy = Math.cos(t * 26.4) * shake * 0.7;
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);

    // V14: 딱 3가지 시점만 지원! (0: 운전실, 1: 객실 안, 2: 열차 밖)
    const isCab = cameraMode === 0;
    const isInterior = cameraMode === 1;
    const isExterior = cameraMode === 2;

    interiorCabin.visible = isInterior;
    if (isInterior) {
      interiorCabin.position.set(s.x + nx * getSuseoFlare(z), s.y, z + nz * getSuseoFlare(z));
      interiorCabin.rotation.set(-s.pitch, s.yaw, 0);
    }

    for (let i = 0; i < playerCars.length; i++) {
      const pc = playerCars[i];
      pc.visible = isExterior;
      if (isExterior) {
        const pz = z - i * 19.5;
        const ps = profile.sample(Math.max(0, pz));
        const psF = profile.sample(Math.min(TRACK_LENGTH, Math.max(0, pz + 6)));
        const psB = profile.sample(Math.max(0, pz - 6));
        const exactP = Math.atan2(psB.y - psF.y, 12);
        const _pfl = getSuseoFlare(pz);
        pc.position.set(ps.x + Math.cos(ps.yaw) * _pfl, ps.y, pz - Math.sin(ps.yaw) * _pfl);
        pc.rotation.set(-exactP, ps.yaw + Math.PI, 0);
      }
    }

    if (isCab) {
      // 0: 운전실 (실사 EMU-180 콘솔 뷰)
      const _cf = getSuseoFlare(z);
      camera.position.set(s.x + nx * _cf + sx, s.y + 3.02 + sy, z + nz * _cf);
      const lz = z + 45, ls = profile.sample(lz);
      const _lf = getSuseoFlare(lz);
      camera.lookAt(ls.x + Math.cos(ls.yaw) * _lf, ls.y + 2.44, lz - Math.sin(ls.yaw) * _lf);
      camera.fov = 60 + (speed / 180) * 6;
    } else if (isInterior) {
      // 1: 객실 안 (커브에서도 절대 이탈 안 하는 로컬 회전 좌표!)
      const offZ = -6.0;
      const _if = getSuseoFlare(z);
      const cx = s.x + nx * _if + Math.sin(s.yaw) * offZ;
      const cz = z + nz * _if + Math.cos(s.yaw) * offZ;
      camera.position.set(cx, s.y + 2.38 + sy * 0.3, cz);
      const lookZ = 14.0;
      camera.lookAt(s.x + nx * _if + Math.sin(s.yaw) * lookZ, s.y + 2.22, z + nz * _if + Math.cos(s.yaw) * lookZ);
      camera.fov = 70;
    } else {
      // 2: 열차 밖 자유 360° 궤도 카메라 (드래그 회전 + 휠 줌!)
      const yaw = extOrbit ? extOrbit.yaw : 0.42;
      const pitch = extOrbit ? extOrbit.pitch : 0.14;
      const dist = extOrbit ? extOrbit.dist : 16.5;
      const targetZ = Math.max(4, z - 6.0);
      const ts = profile.sample(targetZ);
      const ox = Math.sin(yaw) * Math.cos(pitch) * dist;
      const oy = Math.max(0.7, Math.sin(pitch) * dist + 1.65);
      const oz = Math.cos(yaw) * Math.cos(pitch) * dist;
      const _ef = getSuseoFlare(targetZ);
      const _tx = ts.x + Math.cos(ts.yaw) * _ef;
      const _tz = targetZ - Math.sin(ts.yaw) * _ef;
      camera.position.set(_tx + ox, ts.y + oy, _tz - oz);
      camera.lookAt(_tx, ts.y + 1.65, _tz);
      camera.fov = 56;
    }

    camera.updateProjectionMatrix();
    headlight.intensity = (headlightOn && isCab) ? 125 : 0;
    renderer.render(scene, camera);
    return s;
  }

  return { resize, render, setDoorsOpen, updateOncoming };
}
