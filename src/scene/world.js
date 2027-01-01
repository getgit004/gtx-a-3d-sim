import * as THREE from 'three';
import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH, TRACK_SEGMENTS, TBM_ZONES } from '../data/gtxa.js';
import {
  createNatmConcreteTexture,
  createTbmConcreteTexture,
  createSlabTrackTexture,
  createGtxFrontTexture,
  createGtxSideTexture,
  createStationNamePlaque,
  createTransferSignTexture,
  createStopMarkerTexture,
  createHazardChevronTexture
} from './textures.js';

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

function buildTrackRibbon(profile, stepM, halfWidth, heightOffset, latOffset = 0, uvMeters = 3.2) {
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

  // 측면/상단/하단 머티리얼 매핑 (BoxGeometry: +X, -X, +Y, -Y, +Z, -Z)
  const carMats = [
    mats.side, mats.side, mats.roof, mats.dark, mats.blueEnd, isFront ? mats.front : mats.blueEnd
  ];
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.05, 3.22, 19.3), carMats);
  body.position.set(0, 2.16, 0);
  car.add(body);

  // 지붕 공조기(HVAC) & 기밀 배기유닛
  for (const az of [-4.6, 4.6]) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.36, 4.8), mats.roof);
    ac.position.set(0, 3.92, az);
    car.add(ac);
  }

  // 하부 대차/스커트
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.56, 18.2), mats.dark);
  bogie.position.set(0, 0.42, 0);
  car.add(bogie);

  if (isFront) {
    // 중앙 밀착식 자동연결기
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 0.72), mats.dark);
    coupler.position.set(0, 0.86, -9.95);
    car.add(coupler);

    // 실제 전조등 포인트 라이트 (터널 앞을 밝힘!)
    const ptLight = new THREE.PointLight(0xfff4d6, 26, 52, 1.4);
    ptLight.position.set(0, 1.85, -11.4);
    car.add(ptLight);
  }

  return car;
}

export function createWorld(canvas, profile) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f242c);
  scene.fog = new THREE.FogExp2(0x1d222a, 0.0029);

  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.35, 580);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  // 전조등 스포트라이트
  const headlight = new THREE.SpotLight(0xfff8e6, 80, 260, Math.PI / 4.8, 0.55, 0.9);
  headlight.position.set(0, -0.35, 0);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, -1.0, -90);
  camera.add(headlight);
  camera.add(hlTarget);
  headlight.target = hlTarget;

  // 밝은 NATM 터널 환경광 (IMG_0741처럼 콘크리트 벽과 궤도가 또렷하게 보이게!)
  scene.add(new THREE.HemisphereLight(0xdce6f2, 0x454a54, 1.25));

  const natmTex = createNatmConcreteTexture();
  const tbmTex = createTbmConcreteTexture();
  const slabTex = createSlabTrackTexture();
  const hazardTex = createHazardChevronTexture();

  const OPP = GTX_A_SPEC.oppositeTrackOffset; // -4.3m (오른쪽 선로 = 진짜 좌측통행!)
  const MID = OPP * 0.5;                      // -2.15m

  // 1. 연속 콘크리트 슬래브 궤도 (uvMeters: 2.6m -> 침목/체결 클립 또렷하게!)
  const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.85, metalness: 0.06 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, 0, 2.6), slabMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, OPP, 2.6), slabMat));

  // 중앙 유지보수 통로 & 양측 비상대피로 (IMG_0741!)
  const walkMat = new THREE.MeshStandardMaterial({ color: 0x7b8088, roughness: 0.88 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.05, MID, 4.0), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.85, 0.78, 2.45, 4.0), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.85, 0.78, OPP - 2.45, 4.0), walkMat));

  // 2. 연속 강철 레일 (측면 암색 + 상단 광택 두부!)
  const railWebMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, metalness: 0.75, roughness: 0.52 });
  const railHeadMat = new THREE.MeshStandardMaterial({ color: 0xe5e9f0, metalness: 0.96, roughness: 0.14 });
  for (const tc of [0, OPP]) {
    for (const side of [-0.72, 0.72]) {
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.075, 0.10, tc + side, 4.0), railWebMat));
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.052, 0.19, tc + side, 4.0), railHeadMat));
    }
  }

  // 3. 강체전차선 & 양벽 연속 케이블 트레이 (IMG_0741!)
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64707d, metalness: 0.72, roughness: 0.35 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.09, 5.18, 0, 4.0), steelMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.09, 5.18, OPP, 4.0), steelMat));
  // 좌/우 케이블 트레이
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.28, 3.05, 3.85, 4.0), steelMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.28, 3.05, OPP - 3.85, 4.0), steelMat));

  // 4. NATM 본선 아치 터널 + 한강 하저 Shield TBM 구간 분리!
  const natmPoints = [];
  for (let z = 0; z <= TRACK_LENGTH; z += 18) {
    const s = profile.sample(z);
    natmPoints.push(new THREE.Vector3(s.x + MID, s.y + 3.05, z));
  }
  const natmCurve = new THREE.CatmullRomCurve3(natmPoints);
  const natmGeo = new THREE.TubeGeometry(natmCurve, Math.floor(TRACK_LENGTH / 22), 6.35, 14, false);
  const natmMat = new THREE.MeshStandardMaterial({
    map: natmTex, emissive: 0x262b33, emissiveIntensity: 0.85, roughness: 0.88, side: THREE.BackSide
  });
  scene.add(new THREE.Mesh(natmGeo, natmMat));

  // 한강 하저 Shield TBM 원형 세그먼트 구간 오버레이 (서울역~삼성역)
  for (const tz of TBM_ZONES) {
    const pts = [];
    for (let z = tz.start; z <= tz.end; z += 18) {
      const s = profile.sample(z);
      pts.push(new THREE.Vector3(s.x + MID, s.y + 3.05, z));
    }
    const tbmCurve = new THREE.CatmullRomCurve3(pts);
    const tbmGeo = new THREE.TubeGeometry(tbmCurve, Math.floor((tz.end - tz.start) / 18), 6.12, 14, false);
    const tbmMat = new THREE.MeshStandardMaterial({
      map: tbmTex, emissive: 0x1e2530, emissiveIntensity: 0.85, roughness: 0.86, side: THREE.BackSide
    });
    scene.add(new THREE.Mesh(tbmGeo, tbmMat));
  }

  // 벽면 조명 + V자형 강체전차선 브래킷 + 노랑/검정 위험 표지 + 녹색 유도등 (IMG_0741!)
  const stationZones = GTX_A_STATIONS.slice(1).map((s) => ({ start: s.z - 180, end: s.z + 65 }));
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
    new THREE.BoxGeometry(0.10, 0.10, 2.2),
    steelMat,
    tunnelSteps.length * 2
  );
  let li = 0, gi = 0, hi = 0, ai = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const lat of [3.55, OPP - 3.55]) {
      dummy.position.set(s.x + nx * lat, s.y + 2.45, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(-s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      lampInst.setMatrixAt(li++, dummy.matrix);

      if (k % 2 === 0 && gi < greenInst.count) {
        dummy.position.set(s.x + nx * (lat * 0.92), s.y + 1.85, z + nz * (lat * 0.92));
        dummy.updateMatrix();
        greenInst.setMatrixAt(gi++, dummy.matrix);
      }
      if (k % 3 === 0 && hi < hazardInst.count) {
        dummy.position.set(s.x + nx * (lat * 0.88), s.y + 2.95, z + nz * (lat * 0.88));
        dummy.updateMatrix();
        hazardInst.setMatrixAt(hi++, dummy.matrix);
      }
    }
    // 천장 V자형 강체전차선 행거
    for (const side of [-1, 1]) {
      dummy.position.set(s.x + nx * (MID + side * 0.9), s.y + 5.7, z + nz * (MID + side * 0.9));
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw, side * 0.65);
      dummy.updateMatrix();
      armInst.setMatrixAt(ai++, dummy.matrix);
    }
  }
  scene.add(lampInst);
  scene.add(greenInst);
  scene.add(hazardInst);
  scene.add(armInst);

  // 5. GTX-A 양측 상대식 대심도 정거장 (연신내역 IMG_0743 참고! 좌·우 모두 완전 마감!)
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
    const zCenter = -55;
    const platMat = new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.62, metalness: 0.08 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 0.78 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x454952, roughness: 0.75 });
    const magentaMat = new THREE.MeshBasicMaterial({ color: 0xB83B8E });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.65, roughness: 0.30 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.30, metalness: 0.7, roughness: 0.1 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfffef8 });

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

    // 천장 & 좌/우 역사 외벽 (완전 밀폐!)
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.45, len), ceilMat);
    ceil.position.set(MID, 5.75, zCenter);
    stGroup.add(ceil);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallL.position.set(7.6, 2.95, zCenter);
    stGroup.add(wallL);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallR.position.set(OPP - 7.6, 2.95, zCenter);
    stGroup.add(wallR);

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

    // 양측 풀스크린도어 (실버 프레임 + 마젠타 상단 바 + 적색 안전띠!)
    const doors = [];
    for (const sideCfg of [{ x: 1.98, anim: true }, { x: OPP - 1.98, anim: false }]) {
      const psdBand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, len), magentaMat);
      psdBand.position.set(sideCfg.x, 3.88, zCenter);
      stGroup.add(psdBand);

      const redLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, len), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      redLine.position.set(sideCfg.x, 2.15, zCenter);
      stGroup.add(redLine);

      for (let dz = zCenter - 70; dz <= zCenter + 70; dz += 14) {
        const fixed = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.55, 10.6), glassMat);
        fixed.position.set(sideCfg.x, 2.45, dz);
        stGroup.add(fixed);

        const frm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.28), silverMat);
        frm.position.set(sideCfg.x, 2.50, dz + 5.3);
        stGroup.add(frm);

        if (sideCfg.anim) {
          const dGeo = new THREE.BoxGeometry(0.12, 2.45, 1.65);
          const dL = new THREE.Mesh(dGeo, glassMat);
          dL.position.set(sideCfg.x - 0.05, 2.42, dz - 0.85);
          dL.userData.baseZ = dz - 0.85; dL.userData.dir = -1;
          stGroup.add(dL); doors.push(dL);

          const dR = new THREE.Mesh(dGeo, glassMat);
          dR.position.set(sideCfg.x - 0.05, 2.42, dz + 0.85);
          dR.userData.baseZ = dz + 0.85; dR.userData.dir = 1;
          stGroup.add(dR); doors.push(dR);
        }
      }
    }
    stationDoorGroups[st.id] = doors;

    // 연신내역 스타일 역명판 & 갈아타는 곳 안내판
    const plaqueMat = new THREE.MeshBasicMaterial({ map: createStationNamePlaque(st) });
    for (const sz of [zCenter - 32, zCenter + 12, zCenter + 48]) {
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.84), plaqueMat);
      plaque.position.set(2.05, 4.45, sz);
      plaque.rotation.y = -Math.PI * 0.5;
      stGroup.add(plaque);
    }
    const trSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.86),
      new THREE.MeshBasicMaterial({ map: createTransferSignTexture(st) })
    );
    trSign.position.set(3.2, 4.65, zCenter + 66);
    trSign.rotation.y = Math.PI;
    stGroup.add(trSign);

    if (st.stop) {
      const stopLine = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.06, 0.5),
        new THREE.MeshBasicMaterial({ color: 0x22f09a })
      );
      stopLine.position.set(0, 0.21, 0);
      stGroup.add(stopLine);

      const marker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: stopMarkerTex })
      );
      marker.position.set(2.15, 2.65, 0);
      marker.rotation.y = Math.PI;
      stGroup.add(marker);
    }

    scene.add(stGroup);
  }

  // 6. 맞은편 GTX-A A019 EMU-180 4량 독립 관절 편성 (오른쪽 선로 -4.3m!)
  const trainMats = {
    front: new THREE.MeshStandardMaterial({ map: createGtxFrontTexture('A019'), metalness: 0.35, roughness: 0.28 }),
    side: new THREE.MeshStandardMaterial({ map: createGtxSideTexture(), metalness: 0.32, roughness: 0.30 }),
    blueEnd: new THREE.MeshStandardMaterial({ color: 0x2496DF, metalness: 0.3, roughness: 0.32 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xdbe1e8, metalness: 0.25, roughness: 0.45 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.45, roughness: 0.65 })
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
      if (cz < 10 || cz > TRACK_LENGTH - 10) { car.visible = false; continue; }
      car.visible = true;
      const os = profile.sample(cz);
      const nx = Math.cos(os.yaw), nz = -Math.sin(os.yaw);
      car.position.set(os.x + nx * OPP, os.y, cz + nz * OPP);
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

    headlight.intensity = headlightOn ? 80 : 0;
    renderer.render(scene, camera);
    return s;
  }

  return { resize, render, setDoorsOpen, updateOncoming };
}
