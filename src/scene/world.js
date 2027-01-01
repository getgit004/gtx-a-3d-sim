import * as THREE from 'three';
import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH, TRACK_SEGMENTS } from '../data/gtxa.js?v=3';
import {
  createTunnelConcreteTexture,
  createSlabTrackTexture,
  createStationWallTexture,
  createStationSignTexture,
  createArrivalBoardTexture,
  createStopMarkerTexture,
  createLedSignTexture
} from './textures.js?v=3';

/**
 * z 거리 기반 트랙 샘플 프로파일
 * straight: true 구간(역 구내)에서는 곡률/구배를 즉시 0으로 고정 -> 승강장 100% 평행!
 */
export function buildTrackProfile() {
  const step = 10;
  const count = Math.ceil((TRACK_LENGTH + 400) / step) + 1;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const yaws = new Float32Array(count);
  const pitches = new Float32Array(count);
  const grades = new Float32Array(count);
  const limits = new Float32Array(count);
  const zones = new Array(count);

  let x = 0, y = 0, yaw = 0, curCurve = 0, curGrade = 0, segIdx = 0;

  for (let i = 0; i < count; i++) {
    const z = i * step;
    while (segIdx < TRACK_SEGMENTS.length - 1 && z > TRACK_SEGMENTS[segIdx].end) segIdx++;
    const seg = TRACK_SEGMENTS[segIdx];

    if (seg.straight) {
      curCurve = 0;
      curGrade = 0;
    } else {
      curCurve += (seg.curve - curCurve) * 0.12;
      curGrade += (seg.grade - curGrade) * 0.08;
    }

    xs[i] = x; ys[i] = y;
    pitches[i] = Math.atan(curGrade / 1000);
    grades[i] = curGrade;
    limits[i] = seg.limit;
    zones[i] = seg.zone;

    const nextYaw = Math.max(-0.40, Math.min(0.40, yaw + curCurve * step));
    const dx = Math.tan(nextYaw) * step; // 정확한 접선 방향 (atan2(dx, step) === nextYaw!)
    yaw = nextYaw;
    yaws[i] = yaw;
    x += dx;
    y += Math.tan(pitches[i]) * step;
  }

  return {
    step, count, maxPos: TRACK_LENGTH,
    sample(z) {
      const clamped = Math.max(0, Math.min(TRACK_LENGTH - step - 1, z));
      const f = clamped / step;
      const i = Math.floor(f);
      const t = f - i;
      const dxSeg = xs[i + 1] - xs[i];
      const dySeg = ys[i + 1] - ys[i];
      const trueYaw = Math.atan2(dxSeg, step);
      const truePitch = Math.atan2(dySeg, Math.hypot(dxSeg, step));
      return {
        x: xs[i] + dxSeg * t,
        y: ys[i] + dySeg * t,
        yaw: trueYaw,
        pitch: pitches[i] + (pitches[i + 1] - pitches[i]) * t,
        grade: grades[i] + (grades[i + 1] - grades[i]) * t,
        limit: limits[i],
        zone: zones[i]
      };
    }
  };
}

/**
 * 연속 3D 리본 지오메트리 (찢어짐/이음새 제로)
 */
function buildTrackRibbon(profile, stepM, halfWidth, heightOffset, latOffset = 0, uvScale = 4.0) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let row = 0;

  for (let z = 0; z <= TRACK_LENGTH; z += stepM) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw);
    const nz = -Math.sin(s.yaw);
    const cx = s.x + nx * latOffset;
    const cz = z + nz * latOffset;
    const cy = s.y + heightOffset;

    positions.push(
      cx - nx * halfWidth, cy, cz - nz * halfWidth,
      cx + nx * halfWidth, cy, cz + nz * halfWidth
    );
    const v = z / uvScale;
    uvs.push(0, v, 1, v);

    if (row > 0) {
      const a = (row - 1) * 2;
      const b = a + 1;
      const c = row * 2;
      const d = c + 1;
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
 * GTX-A EMU-180 단일 객차 (개별 선로 위치/각도 정렬 -> 곡선에서도 레일에 칼같이 붙음!)
 */
function buildSingleCar(isFront, mats) {
  const car = new THREE.Group();
  car.rotation.order = 'YXZ';

  // 차체 (실제 19.5m x 3.05m x 3.4m)
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.05, 3.18, 19.3), mats.white);
  body.position.set(0, 2.15, 0);
  car.add(body);

  // GTX-A 보라색 하단/측면 벨트
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.11, 0.50, 19.34), mats.purple);
  stripe.position.set(0, 1.52, 0);
  car.add(stripe);

  // 측면 창문 + 3개 광폭(1.3m) 단문형 플러그인 도어
  for (const side of [-1, 1]) {
    const sx = side * 1.54;
    for (const dz of [-5.8, 0, 5.8]) {
      // 단문형 플러그인 도어 프레임
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 1.32), mats.doorMat);
      door.position.set(sx, 1.98, dz);
      car.add(door);
      const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.78), mats.winGlow);
      dWin.position.set(sx, 2.38, dz);
      car.add(dWin);
    }
    for (const wz of [-8.0, -2.9, 2.9, 8.0]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 2.7), mats.winGlow);
      win.position.set(sx, 2.52, wz);
      car.add(win);
    }
  }

  // 지붕 공조기(HVAC) & 기밀 배기유닛
  for (const az of [-4.6, 4.6]) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.34, 4.6), mats.dark);
    ac.position.set(0, 3.88, az);
    car.add(ac);
  }

  // 하부 대차/차륜 스커트
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.56, 18.2), mats.dark);
  bogie.position.set(0, 0.42, 0);
  car.add(bogie);

  if (isFront) {
    // 유선형 경사 노즈콘 (-Z 방향이 진행방향)
    const nose = new THREE.Mesh(new THREE.BoxGeometry(3.05, 2.78, 2.1), mats.white);
    nose.position.set(0, 1.92, -10.3);
    nose.rotation.x = 0.22;
    car.add(nose);

    // 전면 보라색 노선 띠
    const fStripe = new THREE.Mesh(new THREE.BoxGeometry(3.10, 0.54, 0.24), mats.purple);
    fStripe.position.set(0, 1.48, -11.35);
    car.add(fStripe);

    // 안티클라이머 & 밀착식 자동연결기
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, 0.65), mats.dark);
    coupler.position.set(0, 0.85, -11.5);
    car.add(coupler);

    // 복층 강화유리 전면 운전실 창
    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.18, 0.20), mats.glass);
    fGlass.position.set(0, 2.66, -11.16);
    fGlass.rotation.x = 0.22;
    car.add(fGlass);

    // LED 행선표시기
    const ledSign = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.34), mats.ledMat);
    ledSign.position.set(0, 3.36, -10.92);
    ledSign.rotation.y = Math.PI;
    car.add(ledSign);

    // 듀얼 LED 헤드라이트 + 광원
    const hlGeo = new THREE.SphereGeometry(0.18, 12, 12);
    [-0.86, 0.86].forEach((hx) => {
      const lamp = new THREE.Mesh(hlGeo, mats.headlight);
      lamp.position.set(hx, 1.24, -11.38);
      car.add(lamp);
    });
    const ptLight = new THREE.PointLight(0xfff4d6, 22, 48, 1.4);
    ptLight.position.set(0, 1.85, -13.0);
    car.add(ptLight);
  }

  return car;
}

export function createWorld(canvas, profile) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06080d);
  scene.fog = new THREE.FogExp2(0x0b0f18, 0.0038);

  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.35, 560);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  // 전조등 스포트라이트 (대심도 터널 전방 입체 조명)
  const headlight = new THREE.SpotLight(0xfff7e2, 65, 240, Math.PI / 5.2, 0.55, 1.0);
  headlight.position.set(0, -0.35, 0);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, -1.1, -95);
  camera.add(headlight);
  camera.add(hlTarget);
  headlight.target = hlTarget;

  scene.add(new THREE.HemisphereLight(0xaec4e8, 0x2c303a, 0.80));

  // 텍스처
  const concreteTex = createTunnelConcreteTexture();
  const slabTex = createSlabTrackTexture();
  const stWallTex = createStationWallTexture();

  // 1. 연속 콘크리트 슬래브 궤도 (양선)
  const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.86, metalness: 0.08 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, 0, 4.0), slabMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, GTX_A_SPEC.oppositeTrackOffset, 4.0), slabMat));

  // 중앙 점검 통로 & 좌/우 비상대피로 (GTX 대심도 핵심 디테일)
  const walkMat = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.90 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.02, GTX_A_SPEC.oppositeTrackOffset * 0.5), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.70, 0.72, -2.25), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.70, 0.72, GTX_A_SPEC.oppositeTrackOffset + 2.25), walkMat));

  // 2. 연속 강철 레일 (측면 암색 + 두부 반사광 2중 구조!)
  const railWebMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.55 });
  const railHeadMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.16 });
  for (const tc of [0, GTX_A_SPEC.oppositeTrackOffset]) {
    for (const side of [-0.72, 0.72]) {
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.075, 0.10, tc + side), railWebMat));
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.052, 0.18, tc + side), railHeadMat));
    }
  }

  // 3. 강체전차선 (Rigid Overhead Conductor Rail)
  const conductorMat = new THREE.MeshStandardMaterial({ color: 0x7c8b9e, metalness: 0.78, roughness: 0.30 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.09, 5.18, 0), conductorMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.09, 5.18, GTX_A_SPEC.oppositeTrackOffset), conductorMat));

  // 4. TBM 원형 대심도 터널 튜브
  const archPoints = [];
  for (let z = 0; z <= TRACK_LENGTH; z += 18) {
    const s = profile.sample(z);
    archPoints.push(new THREE.Vector3(s.x + GTX_A_SPEC.oppositeTrackOffset * 0.5, s.y + 3.05, z));
  }
  const tunnelCurve = new THREE.CatmullRomCurve3(archPoints);
  const tubeGeo = new THREE.TubeGeometry(tunnelCurve, Math.floor(TRACK_LENGTH / 22), 6.25, 12, false);
  const tubeMat = new THREE.MeshStandardMaterial({ map: concreteTex, emissive: 0x161b26, emissiveIntensity: 0.55, roughness: 0.86, metalness: 0.08, side: THREE.BackSide });
  scene.add(new THREE.Mesh(tubeGeo, tubeMat));

  // 비상등 & 강체전차선 지지 브래킷 & 애자 InstancedMesh
  const stationZones = GTX_A_STATIONS.slice(1).map((s) => ({ start: s.z - 180, end: s.z + 65 }));
  const isStationZ = (z) => stationZones.some((sz) => z >= sz.start && z <= sz.end);

  const tunnelSteps = [];
  for (let z = 0; z < TRACK_LENGTH; z += 16) {
    if (!isStationZ(z)) tunnelSteps.push(z);
  }

  const dummy = new THREE.Object3D();
  const lampInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.16, 0.18, 1.5),
    new THREE.MeshBasicMaterial({ color: 0xffd58a }),
    tunnelSteps.length * 2
  );
  const brkInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.18, 0.95, 0.18),
    conductorMat,
    tunnelSteps.length * 2
  );
  const insInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 }),
    tunnelSteps.length * 2
  );
  let li = 0, bi = 0;
  for (const z of tunnelSteps) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const lat of [-2.45, GTX_A_SPEC.oppositeTrackOffset + 2.45]) {
      dummy.position.set(s.x + nx * lat, s.y + 3.2, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(-s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      lampInst.setMatrixAt(li++, dummy.matrix);
    }
    for (const lat of [0, GTX_A_SPEC.oppositeTrackOffset]) {
      dummy.position.set(s.x + nx * lat, s.y + 5.72, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      brkInst.setMatrixAt(bi, dummy.matrix);

      dummy.position.set(s.x + nx * lat, s.y + 5.36, z + nz * lat);
      dummy.updateMatrix();
      insInst.setMatrixAt(bi++, dummy.matrix);
    }
  }
  scene.add(lampInst);
  scene.add(brkInst);
  scene.add(insInst);

  // 5. GTX-A 대심도 지하 정거장 (직선 고정 -> 선로와 100.0% 평행!)
  const stationDoorGroups = {};
  const stopMarkerTex = createStopMarkerTexture();

  for (const st of GTX_A_STATIONS) {
    if (st.z === 0) continue;
    const s = profile.sample(st.z);
    const stGroup = new THREE.Group();
    stGroup.position.set(s.x, s.y, st.z);
    stGroup.rotation.order = 'YXZ';
    stGroup.rotation.y = s.yaw;

    const len = 190;
    const zCenter = -55; // 정지선(로컬 z=0) 기준 승강장 뒤쪽으로 150m, 앞으로 40m
    const platMat = new THREE.MeshStandardMaterial({ color: 0x868c96, roughness: 0.68, metalness: 0.12 });
    const wallMat = new THREE.MeshStandardMaterial({ map: stWallTex, roughness: 0.78 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.85 });
    const purpleMat = new THREE.MeshBasicMaterial({ color: 0x9A6292 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xf0f6ff });

    // 승강장 바닥 (왼쪽 진행방향 승강장)
    const plat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    plat.position.set(-4.76, 0.58, zCenter);
    stGroup.add(plat);

    // 노란 안전 점자블록
    const yellow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, len), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    yellow.position.set(-2.18, 1.17, zCenter);
    stGroup.add(yellow);

    // 천장 & 좌/우 건축 벽면
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.45, len), ceilMat);
    ceil.position.set(0.6, 5.75, zCenter);
    stGroup.add(ceil);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallL.position.set(-7.6, 2.95, zCenter);
    stGroup.add(wallL);

    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallR.position.set(8.6, 2.95, zCenter);
    stGroup.add(wallR);

    // 승강장 기둥 (18m 간격)
    const colMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.5, metalness: 0.35 });
    for (let cz = zCenter - 72; cz <= zCenter + 72; cz += 18) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.6, 0.62), colMat);
      col.position.set(-5.2, 3.45, cz);
      stGroup.add(col);
    }

    // 리니어 LED 천장 스트립
    for (const lx of [-3.3, 0.2, 3.6]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, len - 8), ledMat);
      strip.position.set(lx, 5.48, zCenter);
      stGroup.add(strip);
    }

    // 정거장 밝은 조명
    const l1 = new THREE.PointLight(0xf1f6ff, 34, 110, 1.2);
    l1.position.set(-1.0, 4.6, zCenter + 35);
    stGroup.add(l1);
    const l2 = new THREE.PointLight(0xf1f6ff, 34, 110, 1.2);
    l2.position.set(-1.0, 4.6, zCenter - 35);
    stGroup.add(l2);

    // 풀스크린도어 (PSD) + 개폐 애니메이션
    const doors = [];
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.34, metalness: 0.72, roughness: 0.1 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.35 });

    for (let dz = zCenter - 70; dz <= zCenter + 70; dz += 14) {
      const fixed = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.55, 10.6), glassMat);
      fixed.position.set(-1.98, 2.45, dz);
      stGroup.add(fixed);

      const dGeo = new THREE.BoxGeometry(0.12, 2.45, 1.65);
      const dL = new THREE.Mesh(dGeo, glassMat);
      dL.position.set(-1.92, 2.42, dz - 0.85);
      dL.userData.baseZ = dz - 0.85; dL.userData.dir = -1;
      stGroup.add(dL); doors.push(dL);

      const dR = new THREE.Mesh(dGeo, glassMat);
      dR.position.set(-1.92, 2.42, dz + 0.85);
      dR.userData.baseZ = dz + 0.85; dR.userData.dir = 1;
      stGroup.add(dR); doors.push(dR);

      const frm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.75, 0.25), frameMat);
      frm.position.set(-1.98, 2.50, dz + 5.3);
      stGroup.add(frm);
    }
    stationDoorGroups[st.id] = doors;

    // GTX-A 보라색 PSD 상단 바
    const psdBand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, len), purpleMat);
    psdBand.position.set(-1.96, 3.88, zCenter);
    stGroup.add(psdBand);

    // 고해상도 역명판 & 열차 도착안내기
    const signMat = new THREE.MeshBasicMaterial({ map: createStationSignTexture(st) });
    for (const sz of [zCenter - 32, zCenter + 12, zCenter + 48]) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.54), signMat);
      sign.position.set(-2.55, 4.72, sz);
      sign.rotation.y = Math.PI * 0.5;
      stGroup.add(sign);
    }
    const arrBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.8),
      new THREE.MeshBasicMaterial({ map: createArrivalBoardTexture(st.name) })
    );
    arrBoard.position.set(-2.55, 4.55, zCenter + 66);
    arrBoard.rotation.y = Math.PI;
    stGroup.add(arrBoard);

    // 정지선 & 8량 정차위치 표지 (로컬 z=0에 정확히 위치!)
    if (st.stop) {
      const stopLine = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.06, 0.5),
        new THREE.MeshBasicMaterial({ color: 0x22f09a })
      );
      stopLine.position.set(0, 0.20, 0);
      stGroup.add(stopLine);

      const marker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: stopMarkerTex })
      );
      marker.position.set(-2.18, 2.65, 0);
      marker.rotation.y = Math.PI;
      stGroup.add(marker);
    }

    scene.add(stGroup);
  }

  // 6. 맞은편 GTX-A EMU-180 4량 독립 관절 편성 (각 객차가 개별적으로 레일에 칼정렬!)
  const trainMats = {
    white: new THREE.MeshStandardMaterial({ color: 0xe6e8ee, metalness: 0.38, roughness: 0.26 }),
    purple: new THREE.MeshStandardMaterial({ color: 0x9A6292, metalness: 0.25, roughness: 0.34 }),
    doorMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.45, roughness: 0.32 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.88, roughness: 0.12 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.45, roughness: 0.65 }),
    winGlow: new THREE.MeshBasicMaterial({ color: 0xfff3cc }),
    headlight: new THREE.MeshBasicMaterial({ color: 0xfffff0 }),
    ledMat: new THREE.MeshBasicMaterial({ map: createLedSignTexture('운정중앙 · GTX-A') })
  };

  const oncomingCars = [];
  for (let i = 0; i < 4; i++) {
    const car = buildSingleCar(i === 0, trainMats);
    car.visible = false;
    scene.add(car);
    oncomingCars.push(car);
  }

  function resize() {
    const w = Math.max(1, canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, canvas.clientHeight || window.innerHeight * 0.58);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function setDoorsOpen(stationId, openRatio) {
    const doors = stationDoorGroups[stationId];
    if (!doors) return;
    for (const d of doors) {
      d.position.z = d.userData.baseZ + d.userData.dir * openRatio * 1.45;
    }
  }

  function updateOncoming(oncState) {
    if (!oncState) {
      for (const c of oncomingCars) c.visible = false;
      return;
    }
    const carSpacing = 19.9;
    for (let i = 0; i < oncomingCars.length; i++) {
      const car = oncomingCars[i];
      const cz = oncState.z + i * carSpacing;
      if (cz < 10 || cz > TRACK_LENGTH - 10) {
        car.visible = false;
        continue;
      }
      car.visible = true;
      const os = profile.sample(cz);
      const nx = Math.cos(os.yaw), nz = -Math.sin(os.yaw);
      car.position.set(
        os.x + nx * GTX_A_SPEC.oppositeTrackOffset,
        os.y,
        cz + nz * GTX_A_SPEC.oppositeTrackOffset
      );
      // YXZ 오일러 + -pitch: 곡선/구배 위에서 완벽하게 레일과 평행!
      car.rotation.set(-os.pitch, os.yaw, 0);
    }
  }

  function render(z, speed, cameraMode, t, passShock, headlightOn) {
    const s = profile.sample(z);
    const shake = Math.min(0.05, (speed / 180) * 0.028) + passShock;
    const sx = Math.sin(t * 32.1) * shake;
    const sy = Math.cos(t * 26.4) * shake * 0.7;

    const camH = cameraMode === 0 ? 3.05 : 2.35;
    camera.position.set(s.x + sx, s.y + camH + sy, z);

    const lookZ = z + 45;
    const ls = profile.sample(lookZ);
    camera.lookAt(ls.x, ls.y + (cameraMode === 0 ? 2.48 : 2.08), lookZ);
    camera.fov = cameraMode === 0 ? 60 + (speed / 180) * 7 : 54;
    camera.updateProjectionMatrix();

    headlight.intensity = headlightOn ? 65 : 0;
    renderer.render(scene, camera);
    return s;
  }

  return { resize, render, setDoorsOpen, updateOncoming };
}
