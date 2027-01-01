import * as THREE from 'three';
import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH, TRACK_SEGMENTS } from '../data/gtxa.js';
import {
  createTunnelConcreteTexture,
  createSlabTrackTexture,
  createStationSignTexture,
  createStopMarkerTexture,
  createLedSignTexture
} from './textures.js';

/**
 * z 거리 기반 트랙 샘플 프로파일 생성 (곡선/구배/제한속도)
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
    curCurve += (seg.curve - curCurve) * 0.08;
    curGrade += (seg.grade - curGrade) * 0.06;

    xs[i] = x; ys[i] = y; yaws[i] = yaw;
    pitches[i] = Math.atan(curGrade / 1000);
    grades[i] = curGrade;
    limits[i] = seg.limit;
    zones[i] = seg.zone;

    yaw = Math.max(-0.45, Math.min(0.45, yaw + curCurve * step));
    x += Math.sin(yaw) * step;
    y += Math.tan(pitches[i]) * step;
  }

  return {
    step, count, maxPos: TRACK_LENGTH,
    sample(z) {
      const clamped = Math.max(0, Math.min(TRACK_LENGTH - step - 1, z));
      const f = clamped / step;
      const i = Math.floor(f);
      const t = f - i;
      return {
        x: xs[i] + (xs[i + 1] - xs[i]) * t,
        y: ys[i] + (ys[i + 1] - ys[i]) * t,
        yaw: yaws[i] + (yaws[i + 1] - yaws[i]) * t,
        pitch: pitches[i] + (pitches[i + 1] - pitches[i]) * t,
        grade: grades[i] + (grades[i + 1] - grades[i]) * t,
        limit: limits[i],
        zone: zones[i]
      };
    }
  };
}

/**
 * 연속 리본 BufferGeometry 생성 (끊김·찢어짐 제로)
 */
function buildTrackRibbon(profile, stepM, halfWidth, heightOffset, latOffset = 0) {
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
    const v = z / 4.0;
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
 * GTX-A EMU-180 3D 맞은편 열차 생성 (좌측통행 오른쪽 선로)
 */
function buildOncomingGtxTrain() {
  const group = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ee, metalness: 0.35, roughness: 0.28 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: 0x9A6292, metalness: 0.25, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.85, roughness: 0.12 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.4, roughness: 0.7 });
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3cc });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffff0 });

  // 4량 편성 (전두부 + 3객차)
  for (let i = 0; i < 4; i++) {
    const cz = i * 21.2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.08, 3.25, 20.4), whiteMat);
    body.position.set(0, 2.15, cz + 10.2);
    group.add(body);

    // GTX-A 시그니처 보라색 사이드 벨트
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.52, 20.4), purpleMat);
    stripe.position.set(0, 1.55, cz + 10.2);
    group.add(stripe);

    // 측면 조명 창문
    const win = new THREE.Mesh(new THREE.BoxGeometry(3.13, 0.78, 17.5), winGlowMat);
    win.position.set(0, 2.52, cz + 10.2);
    group.add(win);

    // 지붕 에어컨 유닛
    const ac = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 6.0), darkMat);
    ac.position.set(0, 3.92, cz + 10.2);
    group.add(ac);

    // 대차 그림자 스커트
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 19.6), darkMat);
    bogie.position.set(0, 0.4, cz + 10.2);
    group.add(bogie);
  }

  // 전두부 경사 노즈 (EMU-180)
  const frontCab = new THREE.Mesh(new THREE.BoxGeometry(3.08, 3.0, 2.2), whiteMat);
  frontCab.position.set(0, 2.02, -0.8);
  frontCab.rotation.x = 0.16;
  group.add(frontCab);

  const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.58, 0.2), purpleMat);
  frontStripe.position.set(0, 1.52, -1.9);
  group.add(frontStripe);

  // 전면 운전실 유리창
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.15, 0.18), glassMat);
  frontGlass.position.set(0, 2.66, -1.78);
  frontGlass.rotation.x = 0.16;
  group.add(frontGlass);

  // LED 행선표시기
  const ledTex = createLedSignTexture('운정중앙 · GTX-A');
  const ledSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.34),
    new THREE.MeshBasicMaterial({ map: ledTex })
  );
  ledSign.position.set(0, 3.36, -1.55);
  ledSign.rotation.y = Math.PI;
  group.add(ledSign);

  // 듀얼 LED 헤드라이트 + 광원
  const hlGeo = new THREE.SphereGeometry(0.18, 12, 12);
  [-0.85, 0.85].forEach((hx) => {
    const lamp = new THREE.Mesh(hlGeo, headlightMat);
    lamp.position.set(hx, 1.25, -1.92);
    group.add(lamp);
  });
  const oncomingLight = new THREE.PointLight(0xfff4d6, 18, 42, 1.5);
  oncomingLight.position.set(0, 1.8, -3.5);
  group.add(oncomingLight);

  return group;
}

export function createWorld(canvas, profile) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090e);
  scene.fog = new THREE.FogExp2(0x07090e, 0.0052);

  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.35, 520);
  scene.add(camera);

  // 헤드라이트 스포트라이트 (대심도 터널 앞을 입체적으로 비춤!)
  const headlight = new THREE.SpotLight(0xfff7e2, 48, 220, Math.PI / 5.4, 0.58, 1.05);
  headlight.position.set(0, -0.35, 0);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, -1.2, -90);
  camera.add(headlight);
  camera.add(hlTarget);
  headlight.target = hlTarget;

  // 기본 환경광 (어두운 지하에서도 구조가 또렷하게 보이게)
  scene.add(new THREE.HemisphereLight(0x9cb3d9, 0x2a2d36, 0.72));

  // 텍스처
  const concreteTex = createTunnelConcreteTexture();
  const slabTex = createSlabTrackTexture();

  // 1. 연속 콘크리트 슬래브 노반 (양선)
  const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.88, metalness: 0.08 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 1.85, 0.0, 0), slabMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 1.85, 0.0, GTX_A_SPEC.oppositeTrackOffset), slabMat));

  // 중앙 유지보수 통로 바닥
  const midFloor = new THREE.Mesh(
    buildTrackRibbon(profile, 10, 0.8, -0.04, GTX_A_SPEC.oppositeTrackOffset * 0.5),
    new THREE.MeshStandardMaterial({ color: 0x2f333a, roughness: 0.92 })
  );
  scene.add(midFloor);

  // 2. 연속 강철 레일 (표준궤 1.435m, 찢어짐 제로!)
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.22 });
  for (const tc of [0, GTX_A_SPEC.oppositeTrackOffset]) {
    for (const side of [-0.72, 0.72]) {
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.065, 0.16, tc + side), railMat));
    }
  }

  // 3. 강체전차선 (Rigid Overhead Conductor Rail - GTX-A 대심도 실제 사양)
  const conductorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.35 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.08, 5.2, 0), conductorMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.08, 5.2, GTX_A_SPEC.oppositeTrackOffset), conductorMat));

  // 4. TBM 터널 아치 세그먼트 튜브 (InstancedMesh 대신 세그먼트 링으로 초고속 렌더!)
  const stationZones = GTX_A_STATIONS.slice(1).map((s) => ({ start: s.z - 165, end: s.z + 55 }));
  function isStationZ(z) {
    return stationZones.some((sz) => z >= sz.start && z <= sz.end);
  }

  const wallGeo = new THREE.PlaneGeometry(1, 1);
  const tunnelWallMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.92, side: THREE.DoubleSide });
  const emLampGeo = new THREE.BoxGeometry(0.16, 0.18, 1.4);
  const emLampMat = new THREE.MeshBasicMaterial({ color: 0xffd58a });
  const bracketGeo = new THREE.BoxGeometry(0.18, 0.85, 0.18);

  // 터널 연속 박스/아치 벽면 & 비상등 (18m 간격 효율적 배치)
  const dummy = new THREE.Object3D();
  const tunnelSteps = [];
  for (let z = 0; z < TRACK_LENGTH; z += 18) {
    if (!isStationZ(z)) tunnelSteps.push(z);
  }

  const archPoints = [];
  for (let z = 0; z <= TRACK_LENGTH; z += 18) {
    const s = profile.sample(z);
    archPoints.push(new THREE.Vector3(s.x + GTX_A_SPEC.oppositeTrackOffset * 0.5, s.y + 3.0, z));
  }
  const tunnelCurve = new THREE.CatmullRomCurve3(archPoints);
  const tubeGeo = new THREE.TubeGeometry(tunnelCurve, Math.floor(TRACK_LENGTH / 24), 6.2, 10, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    map: concreteTex,
    roughness: 0.92,
    metalness: 0.05,
    side: THREE.BackSide
  });
  const tunnelTube = new THREE.Mesh(tubeGeo, tubeMat);
  scene.add(tunnelTube);

  // 비상등 & 강체전차선 지지 브래킷 InstancedMesh
  const lampInst = new THREE.InstancedMesh(emLampGeo, emLampMat, tunnelSteps.length * 2);
  const brkInst = new THREE.InstancedMesh(bracketGeo, conductorMat, tunnelSteps.length * 2);
  let li = 0, bi = 0;
  for (const z of tunnelSteps) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    // 좌측/우측 비상등
    for (const lat of [-2.4, GTX_A_SPEC.oppositeTrackOffset + 2.4]) {
      dummy.position.set(s.x + nx * lat, s.y + 3.15, z + nz * lat);
      dummy.rotation.set(s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      lampInst.setMatrixAt(li++, dummy.matrix);
    }
    // 전차선 지지대
    for (const lat of [0, GTX_A_SPEC.oppositeTrackOffset]) {
      dummy.position.set(s.x + nx * lat, s.y + 5.65, z + nz * lat);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      brkInst.setMatrixAt(bi++, dummy.matrix);
    }
  }
  scene.add(lampInst);
  scene.add(brkInst);

  // 5. GTX-A 대심도 지하 정거장 (Animated PSD 스크린도어 + 실제 역명판 + LED 천장 조명!)
  const stationDoorGroups = {}; // stationId -> [leftDoor, rightDoor] meshes
  const stopMarkerTex = createStopMarkerTexture();

  for (const st of GTX_A_STATIONS) {
    if (st.z === 0) continue; // 시점 운정중앙 내부는 생략
    const s = profile.sample(st.z - 55);
    const stGroup = new THREE.Group();
    stGroup.position.set(s.x, s.y, st.z - 55);
    stGroup.rotation.y = s.yaw;

    const len = 180;
    const platMat = new THREE.MeshStandardMaterial({ color: 0x7c828c, roughness: 0.72, metalness: 0.08 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x262b35, roughness: 0.8 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.85 });
    const purpleMat = new THREE.MeshBasicMaterial({ color: 0x9A6292 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xeef5ff });

    // 승강장 바닥 (왼쪽 진행방향 승강장)
    const plat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    plat.position.set(-4.6, 0.58, 0);
    stGroup.add(plat);

    // 노란 안전 점자블록 라인
    const yellowLine = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, len), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    yellowLine.position.set(-2.05, 1.17, 0);
    stGroup.add(yellowLine);

    // 역 천장 및 벽
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.45, len), ceilMat);
    ceil.position.set(0.5, 5.75, 0);
    stGroup.add(ceil);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.9, len), wallMat);
    wallL.position.set(-7.5, 2.9, 0);
    stGroup.add(wallL);

    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.9, len), wallMat);
    wallR.position.set(8.2, 2.9, 0);
    stGroup.add(wallR);

    // 천장 리니어 LED 조명 스트립
    const ledL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, len - 8), ledMat);
    ledL.position.set(-3.2, 5.48, 0);
    stGroup.add(ledL);
    const ledR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, len - 8), ledMat);
    ledR.position.set(3.2, 5.48, 0);
    stGroup.add(ledR);

    // 정거장 내부 밝은 조명
    const stLight = new THREE.PointLight(0xeef4ff, 26, 95, 1.2);
    stLight.position.set(-1.0, 4.6, 20);
    stGroup.add(stLight);
    const stLight2 = new THREE.PointLight(0xeef4ff, 26, 95, 1.2);
    stLight2.position.set(-1.0, 4.6, -40);
    stGroup.add(stLight2);

    // 풀스크린도어 (PSD) + GTX-A 보라색 노선 띠 + 애니메이션 도어
    const doors = [];
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1, transparent: true, opacity: 0.32, metalness: 0.7, roughness: 0.1
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });

    for (let dz = -70; dz <= 70; dz += 14) {
      // 고정 유리벽
      const fixed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.55, 10.6), glassMat);
      fixed.position.set(-1.85, 2.45, dz);
      stGroup.add(fixed);

      // 슬라이딩 도어 좌/우 패널 (개폐 애니메이션 대상)
      const dGeo = new THREE.BoxGeometry(0.12, 2.45, 1.65);
      const dL = new THREE.Mesh(dGeo, glassMat);
      dL.position.set(-1.8, 2.42, dz - 0.85);
      dL.userData.baseZ = dz - 0.85;
      dL.userData.dir = -1;
      stGroup.add(dL);
      doors.push(dL);

      const dR = new THREE.Mesh(dGeo, glassMat);
      dR.position.set(-1.8, 2.42, dz + 0.85);
      dR.userData.baseZ = dz + 0.85;
      dR.userData.dir = 1;
      stGroup.add(dR);
      doors.push(dR);

      // 수직 프레임
      const frm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.75, 0.25), frameMat);
      frm.position.set(-1.85, 2.5, dz + 5.3);
      stGroup.add(frm);
    }
    stationDoorGroups[st.id] = doors;

    // PSD 상단 보라색 GTX-A 띠
    const psdBand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, len), purpleMat);
    psdBand.position.set(-1.84, 3.88, 0);
    stGroup.add(psdBand);

    // 고해상도 역명판 (양쪽 시야에 잘 띄게 3개 배치)
    const signTex = createStationSignTexture(st);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    for (const sz of [-30, 15, 50]) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.46), signMat);
      sign.position.set(-2.5, 4.7, sz);
      sign.rotation.y = Math.PI * 0.5;
      stGroup.add(sign);
    }

    // 정차역 정지선 & 8량 정차위치 표지판
    if (st.stop) {
      const stopLine = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.05, 0.45),
        new THREE.MeshBasicMaterial({ color: 0x22f09a })
      );
      stopLine.position.set(0, 0.19, 55);
      stGroup.add(stopLine);

      const marker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({ map: stopMarkerTex })
      );
      marker.position.set(-2.2, 2.6, 55);
      marker.rotation.y = Math.PI;
      stGroup.add(marker);
    }

    scene.add(stGroup);
  }

  // 6. 맞은편 GTX-A EMU-180 3D 열차 (좌측통행 오른쪽 선로)
  const oncomingMesh = buildOncomingGtxTrain();
  oncomingMesh.visible = false;
  scene.add(oncomingMesh);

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
      oncomingMesh.visible = false;
      return;
    }
    oncomingMesh.visible = true;
    const os = profile.sample(oncState.z);
    const nx = Math.cos(os.yaw), nz = -Math.sin(os.yaw);
    oncomingMesh.position.set(
      os.x + nx * GTX_A_SPEC.oppositeTrackOffset,
      os.y,
      oncState.z + nz * GTX_A_SPEC.oppositeTrackOffset
    );
    oncomingMesh.rotation.set(os.pitch, os.yaw, 0);
  }

  function render(z, speed, cameraMode, t, passShock, headlightOn) {
    const s = profile.sample(z);
    const shake = Math.min(0.055, (speed / 180) * 0.032) + passShock;
    const sx = Math.sin(t * 32.1) * shake;
    const sy = Math.cos(t * 26.4) * shake * 0.7;

    const camH = cameraMode === 0 ? 3.05 : 2.35;
    camera.position.set(s.x + sx, s.y + camH + sy, z);

    const lookZ = z + 42;
    const ls = profile.sample(lookZ);
    camera.lookAt(ls.x, ls.y + (cameraMode === 0 ? 2.5 : 2.1), lookZ);
    camera.fov = cameraMode === 0 ? 60 + (speed / 180) * 7 : 54;
    camera.updateProjectionMatrix();

    headlight.intensity = headlightOn ? 52 : 0;
    renderer.render(scene, camera);
    return s;
  }

  return { resize, render, setDoorsOpen, updateOncoming };
}
