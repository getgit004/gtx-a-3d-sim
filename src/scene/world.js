import * as THREE from 'three';
import { GTX_A_SPEC, GTX_A_STATIONS, TRACK_LENGTH, TRACK_SEGMENTS, TBM_ZONES } from '../data/gtxa.js?v=30';
import {
  createNatmConcreteTexture,
  createTbmConcreteTexture,
  createSlabTrackTexture,
  createGtxFrontTexture,
  createGtxSideTexture,
  createStationNamePlaque,
  createTransferSignTexture,
  createPlatformLedTexture,
  createKmPostTexture,
  createStopMarkerTexture,
  createHazardChevronTexture,
  createWallLightConeTexture,
  createGreenGlowTexture,
  createWoodCeilingTexture,
  createGraniteTileTexture,
  createPlatformWallPanelTexture,
  createPsdHeaderBannerTexture,
  createPsdDoorTexture,
  createPsdFixedGlassTexture,
  createOpenDoorInteriorTexture
} from './textures.js?v=30';

function buildSingleArmPantograph() {
  const p = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.20, emissive: 0x2c333c, emissiveIntensity: 0.35 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x20252d, metalness: 0.68, roughness: 0.36 });
  const ceramMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, emissive: 0x3b424c, emissiveIntensity: 0.25 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.72 });

  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.38), darkM);
  baseFrame.position.set(0, 3.92, 0); p.add(baseFrame);
  for (const ix of [-0.46, 0.46]) {
    for (const iz of [-0.54, 0.54]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.26, 10), ceramMat);
      ins.position.set(ix, 3.80, iz); p.add(ins);
    }
  }
  for (const ax of [-0.14, 0.14]) {
    const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 1.25, 8), metal);
    lo.position.set(ax, 4.30, -0.32); lo.rotation.x = -0.66; p.add(lo);
  }
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 10), darkM);
  hinge.rotation.z = Math.PI * 0.5;
  hinge.position.set(0, 4.62, -0.78); p.add(hinge);
  for (const sx of [-1, 1]) {
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.28, 8), metal);
    up.position.set(sx * 0.22, 4.92, -0.26); up.rotation.x = 0.88; up.rotation.z = sx * -0.14; p.add(up);
  }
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
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x16191e, metalness: 0.72, roughness: 0.36 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x525d6b, metalness: 0.88, roughness: 0.22 });
  const discMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.32 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.30, 3.2), steelDark);
  frame.position.set(0, 0.56, 0); b.add(frame);

  for (const sx of [-0.95, 0.95]) {
    const airS = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.28, 12), steelDark);
    airS.position.set(sx, 0.88, 0); b.add(airS);
    const damp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 8), new THREE.MeshStandardMaterial({ color: 0x262a30, metalness: 0.8, roughness: 0.25 }));
    damp.rotation.x = Math.PI * 0.5;
    damp.position.set(sx * 1.08, 0.58, 0.15); b.add(damp);
  }
  for (const az of [-1.05, 1.05]) {
    for (const ax of [-0.75, 0.75]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.13, 16), wheelMat);
      wh.rotation.z = Math.PI * 0.5;
      wh.position.set(ax, 0.43, az); b.add(wh);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.15, 12), discMat);
      disc.rotation.z = Math.PI * 0.5;
      disc.position.set(ax * 0.86, 0.43, az); b.add(disc);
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

function buildSingleCar(isFront, mats) {
  const car = new THREE.Group();
  car.rotation.order = 'YXZ';

  const carMats = [
    mats.side, mats.side, mats.roof, mats.dark, mats.blueEnd, isFront ? mats.front : mats.blueEnd
  ];
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.05, 2.78, 19.3), carMats);
  body.position.set(0, 2.39, 0);
  car.add(body);

  const beltMat = new THREE.MeshStandardMaterial({ color: 0xB83B8E, roughness: 0.35, metalness: 0.25 });
  for (const sx of [-1, 1]) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 19.2), beltMat);
    belt.position.set(sx * 1.54, 1.12, 0);
    car.add(belt);
  }

  const gangMat = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.85, metalness: 0.15 });
  if (!isFront) {
    const bellows = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.66, 1.35), gangMat);
    bellows.position.set(0, 2.36, -9.95);
    car.add(bellows);
  }

  const roofCenter = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.16, 19.32), mats.roof);
  roofCenter.position.set(0, 3.84, 0);
  car.add(roofCenter);
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 19.32), mats.roof);
    shoulder.position.set(sx * 1.35, 3.79, 0);
    shoulder.rotation.z = sx * -0.26;
    car.add(shoulder);
  }

  const hvacMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.68, roughness: 0.26, emissive: 0x202830, emissiveIntensity: 0.22 });
  const louverMat = new THREE.MeshStandardMaterial({ color: 0x28313d, roughness: 0.65 });
  const pod = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 4.4), hvacMat);
  pod.position.set(0, 4.00, 0); car.add(pod);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 4.1), hvacMat);
  cap.position.set(0, 4.12, 0); car.add(cap);
  for (const lx of [-0.62, 0.62]) {
    const lv = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 3.4), louverMat);
    lv.position.set(lx, 4.17, 0); car.add(lv);
  }

  const underEq = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.52, 6.8), mats.dark);
  underEq.position.set(0, 0.72, 0);
  car.add(underEq);
  for (const uz of [-2.1, 0, 2.1]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.36, 0.16), new THREE.MeshStandardMaterial({ color: 0x3b424c, metalness: 0.6, roughness: 0.4 }));
    rib.position.set(0, 0.72, uz);
    car.add(rib);
  }

  if (isFront) {
    const cabNose = new THREE.Mesh(
      new THREE.BoxGeometry(3.04, 3.04, 1.46),
      [mats.blueEnd, mats.blueEnd, mats.roof, mats.dark, mats.blueEnd, mats.front]
    );
    cabNose.position.set(0, 2.16, -10.22);
    cabNose.rotation.x = 0.14;
    car.add(cabNose);

    const cabSideGlass = new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.18, metalness: 0.4 });
    const cabMagMat = new THREE.MeshBasicMaterial({ color: 0xB83B8E });
    for (const sx of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.86), cabSideGlass);
      sw.position.set(sx * 1.53, 2.52, -10.12);
      sw.rotation.y = sx * Math.PI * 0.5;
      car.add(sw);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.11), cabMagMat);
      sm.position.set(sx * 1.535, 2.02, -10.12);
      sm.rotation.y = sx * Math.PI * 0.5;
      car.add(sm);
    }

    const darkRubberMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.72, metalness: 0.25 });
    const lowerChin = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.44, 0.88), mats.blueEnd);
    lowerChin.position.set(0, 0.94, -10.68);
    car.add(lowerChin);
    for (const bx of [-1.06, 1.06]) {
      const podOuter = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.46), mats.blueEnd);
      podOuter.position.set(bx, 0.76, -11.02);
      car.add(podOuter);
      const podRubber = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.30, 0.14), darkRubberMat);
      podRubber.position.set(bx, 0.76, -11.24);
      car.add(podRubber);
    }

    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.72), mats.dark);
    coupler.position.set(0, 0.76, -11.35);
    car.add(coupler);

    const ptLight = new THREE.PointLight(0xfff4d6, 30, 62, 1.3);
    ptLight.position.set(0, 1.85, -12.6);
    car.add(ptLight);
    car.userData.headPointLight = ptLight;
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

  const headlight = new THREE.SpotLight(0xfff8e6, 130, 300, Math.PI / 4.4, 0.52, 0.85);
  headlight.position.set(0, -0.35, 0);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, -1.0, -90);
  camera.add(headlight);
  camera.add(hlTarget);
  headlight.target = hlTarget;

  scene.add(new THREE.HemisphereLight(0xd8e2ec, 0x3b4046, 0.88));
  scene.add(new THREE.AmbientLight(0xdde6f0, 0.44));

  const natmTex = createNatmConcreteTexture();
  const tbmTex = createTbmConcreteTexture();
  const slabTex = createSlabTrackTexture();
  const hazardTex = createHazardChevronTexture();

  const OPP = GTX_A_SPEC.oppositeTrackOffset;
  const MID = OPP * 0.5;

  const slabMat = new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.84, metalness: 0.08 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, 0, 2.6), slabMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 1.85, 0.0, OPP, 2.6), slabMat));

  const walkMat = new THREE.MeshStandardMaterial({ color: 0x7b8088, roughness: 0.88 });
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.72, 0.05, MID, 4.0), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.85, 0.78, 2.45, 4.0), walkMat));
  scene.add(new THREE.Mesh(buildTrackRibbon(profile, 8, 0.85, 0.78, OPP - 2.45, 4.0), walkMat));

  const tiePositions = [];
  for (let z = 0; z < TRACK_LENGTH; z += 2.2) tiePositions.push(z);
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x93989f, roughness: 0.88, metalness: 0.05 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.7, metalness: 0.25 });
  const clipMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.8 });
  const tieInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.38, 0.09, 0.34), tieMat, tiePositions.length * 2);
  const padInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.11, 0.30), padMat, tiePositions.length * 4);
  const clipInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.06, 0.16), clipMat, tiePositions.length * 8);
  const tDummy = new THREE.Object3D();
  let ti = 0, pi = 0, cli = 0;
  for (const z of tiePositions) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const tc of [0, OPP]) {
      tDummy.position.set(s.x + nx * tc, s.y + 0.045, z + nz * tc);
      tDummy.rotation.order = 'YXZ';
      tDummy.rotation.set(-s.pitch, s.yaw, 0);
      tDummy.updateMatrix();
      tieInst.setMatrixAt(ti++, tDummy.matrix);
      for (const rs of [-0.72, 0.72]) {
        tDummy.position.set(s.x + nx * (tc + rs), s.y + 0.055, z + nz * (tc + rs));
        tDummy.updateMatrix();
        padInst.setMatrixAt(pi++, tDummy.matrix);
        for (const cs of [-0.14, 0.14]) {
          tDummy.position.set(s.x + nx * (tc + rs + cs), s.y + 0.11, z + nz * (tc + rs + cs));
          tDummy.updateMatrix();
          clipInst.setMatrixAt(cli++, tDummy.matrix);
        }
      }
    }
  }
  scene.add(tieInst);
  scene.add(padInst);
  scene.add(clipInst);

  const railWebMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, metalness: 0.78, roughness: 0.48 });
  const railHeadMat = new THREE.MeshStandardMaterial({ color: 0xeef2f7, metalness: 0.96, roughness: 0.12 });
  for (const tc of [0, OPP]) {
    for (const side of [-0.72, 0.72]) {
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.075, 0.10, tc + side, 4.0), railWebMat));
      scene.add(new THREE.Mesh(buildTrackRibbon(profile, 5, 0.052, 0.19, tc + side, 4.0), railHeadMat));
    }
  }

  const catBeamMat = new THREE.MeshStandardMaterial({ color: 0xa4acb5, metalness: 0.76, roughness: 0.25, side: THREE.DoubleSide, emissive: 0x222830, emissiveIntensity: 0.28 });
  const contactWireMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.25 });
  for (const tc of [0, OPP]) {
    scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.055, 5.18, tc, 4.0), catBeamMat));
    scene.add(new THREE.Mesh(buildTrackRibbon(profile, 6, 0.015, 5.12, tc, 4.0), contactWireMat));
  }

  const natmMat = new THREE.MeshStandardMaterial({
    map: natmTex, emissive: 0x161915, emissiveIntensity: 0.36, roughness: 0.90, side: THREE.BackSide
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

  const cableTrayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.42 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.45, roughness: 0.55 });
  for (const span of tunnelSpans) {
    const pts = [];
    for (let z = span.start; z <= span.end; z += 18) {
      const s = profile.sample(z);
      pts.push(new THREE.Vector3(s.x + MID, s.y + 3.05, z));
    }
    if (pts.length < 2) continue;
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = Math.max(4, Math.floor((span.end - span.start) / 20));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 6.35, 14, false), natmMat));

    for (const lat of [4.85, OPP - 4.85]) {
      const trayPts = pts.map((p) => {
        const s = profile.sample(p.z);
        const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
        return new THREE.Vector3(s.x + nx * lat, s.y + 3.45, p.z + nz * lat);
      });
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trayPts), segs, 0.14, 6, false), cableTrayMat));
    }
    const pipePts = pts.map((p) => {
      const s = profile.sample(p.z);
      const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
      return new THREE.Vector3(s.x + nx * 4.95, s.y + 2.95, p.z + nz * 4.95);
    });
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pipePts), segs, 0.08, 6, false), pipeMat));

    const alcoveMat = new THREE.MeshBasicMaterial({ color: 0xdfe6ee });
    const trussMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.25 });
    for (let z = span.start + 120; z < span.end - 80; z += 260) {
      const s = profile.sample(z);
      const alcove = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 2.2), alcoveMat);
      alcove.position.set(s.x + OPP - 4.35, s.y + 1.9, z);
      scene.add(alcove);
    }
    if (span.end >= 14600) {
      for (let z = Math.max(span.start + 40, 14600); z < span.end - 40; z += 65) {
        const s = profile.sample(z);
        const dropL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 0.08), trussMat);
        dropL.position.set(s.x + MID - 0.14, s.y + 5.75, z); scene.add(dropL);
        const dropR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 0.08), trussMat);
        dropR.position.set(s.x + MID + 0.14, s.y + 5.75, z); scene.add(dropR);
        const xArm = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.06, 0.06), trussMat);
        xArm.position.set(s.x + MID, s.y + 5.18, z); scene.add(xArm);
      }
    }
  }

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

  const stationZones = GTX_A_STATIONS.map((s) => ({ start: s.z - 156, end: s.z + 46 }));
  const isStationZ = (z) => stationZones.some((sz) => z >= sz.start && z <= sz.end);
  const tunnelSteps = [];
  for (let z = 0; z < TRACK_LENGTH; z += 18) {
    if (!isStationZ(z)) tunnelSteps.push(z);
  }

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64707d, metalness: 0.72, roughness: 0.35 });
  const dummy = new THREE.Object3D();
  const lampInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.22, 1.35), new THREE.MeshBasicMaterial({ color: 0xfefce8 }), tunnelSteps.length * 2);
  const hazardInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.32, 0.08), new THREE.MeshBasicMaterial({ map: hazardTex }), Math.ceil(tunnelSteps.length / 3) * 2);
  const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), steelMat, tunnelSteps.length * 2);
  let li = 0, hi = 0, ai = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const lat of [4.10, OPP - 4.10]) {
      dummy.position.set(s.x + nx * lat, s.y + 2.45, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(-s.pitch, s.yaw, 0);
      dummy.updateMatrix();
      lampInst.setMatrixAt(li++, dummy.matrix);

      if (k % 3 === 0 && hi < hazardInst.count) {
        dummy.position.set(s.x + nx * (lat * 0.88), s.y + 2.95, z + nz * (lat * 0.88));
        dummy.updateMatrix();
        hazardInst.setMatrixAt(hi++, dummy.matrix);
      }
    }
    for (const tc of [0, OPP]) {
      dummy.position.set(s.x + nx * tc, s.y + 5.78, z + nz * tc);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(Math.PI * 0.5, s.yaw, 0);
      dummy.updateMatrix();
      armInst.setMatrixAt(ai++, dummy.matrix);
    }
  }
  scene.add(lampInst);
  scene.add(hazardInst);
  scene.add(armInst);

  for (let z = 500; z < TRACK_LENGTH - 200; z += 500) {
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    const kmPost = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.68),
      new THREE.MeshBasicMaterial({ map: createKmPostTexture(z / 1000) })
    );
    kmPost.position.set(s.x + nx * 3.85, s.y + 2.15, z + nz * 3.85);
    kmPost.rotation.y = s.yaw - Math.PI * 0.5;
    scene.add(kmPost);
  }

  const insRibMat = new THREE.MeshStandardMaterial({ color: 0x3f3c3a, roughness: 0.55, metalness: 0.15 });
  const armClampMat = new THREE.MeshStandardMaterial({ color: 0xb8bdc2, roughness: 0.35, metalness: 0.72 });
  const catInsInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.62, 8), insRibMat, tunnelSteps.length * 2);
  const catClampInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.10, 0.12), armClampMat, tunnelSteps.length * 2);
  let cii = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const tc of [0, OPP]) {
      const sign = tc === 0 ? 1 : -1;
      dummy.position.set(s.x + nx * (tc + sign * 0.42), s.y + 5.42, z + nz * (tc + sign * 0.42));
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw, sign * 1.15);
      dummy.updateMatrix();
      catInsInst.setMatrixAt(cii, dummy.matrix);
      dummy.position.set(s.x + nx * (tc + sign * 0.16), s.y + 5.26, z + nz * (tc + sign * 0.16));
      dummy.rotation.set(0, s.yaw, 0);
      dummy.updateMatrix();
      catClampInst.setMatrixAt(cii++, dummy.matrix);
    }
  }
  scene.add(catInsInst);
  scene.add(catClampInst);

  const coneTex = createWallLightConeTexture();
  const coneMat = new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const coneInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.6, 2.45), coneMat, tunnelSteps.length * 2);

  const greenGlowTex = createGreenGlowTexture();
  const greenGlowMat = new THREE.MeshBasicMaterial({ map: greenGlowTex, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const gGlowCount = Math.max(1, Math.ceil(tunnelSteps.length / 36));
  const gGlowInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, 1.9), greenGlowMat, gGlowCount);

  const ribSteps = tunnelSteps.filter((_, idx) => idx % 2 === 0);
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x353934, roughness: 0.9, metalness: 0.1 });
  const ribInst = new THREE.InstancedMesh(new THREE.TorusGeometry(5.95, 0.18, 6, 18, Math.PI * 1.15), ribMat, ribSteps.length);

  let ci = 0, ggi = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    for (const [lat, rotY] of [[3.62, Math.PI * 0.5], [OPP - 3.62, -Math.PI * 0.5]]) {
      dummy.position.set(s.x + nx * lat, s.y + 1.52, z + nz * lat);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0, s.yaw + rotY, 0);
      dummy.updateMatrix();
      coneInst.setMatrixAt(ci++, dummy.matrix);
    }
    if (k > 6 && k % 36 === 0 && ggi < gGlowCount) {
      const wallLat = 3.28;
      const sigX = s.x + nx * wallLat;
      const sigZ = z + nz * wallLat;
      const sigGroup = new THREE.Group();
      sigGroup.position.set(sigX, s.y + 3.45, sigZ);
      sigGroup.rotation.y = s.yaw;
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.16), steelMat);
      brk.position.set(0.32, 0, 0); sigGroup.add(brk);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.88, 0.32), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.6 }));
      sigGroup.add(hood);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), new THREE.MeshBasicMaterial({ color: 0x22ff77 }));
      lens.position.set(0, 0.14, -0.17); lens.rotation.y = Math.PI;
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
    dummy.position.set(s.x + nx * MID, s.y + 2.35, z + nz * MID);
    dummy.rotation.order = 'YXZ';
    dummy.rotation.set(0, s.yaw, -0.23);
    dummy.updateMatrix();
    ribInst.setMatrixAt(r, dummy.matrix);
  }
  scene.add(coneInst);
  scene.add(gGlowInst);
  scene.add(ribInst);

  const ductMat = new THREE.MeshStandardMaterial({ color: 0x4b4f4a, roughness: 0.85, metalness: 0.08 });
  const centerSpineInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.34, 18.2), ductMat, tunnelSteps.length);
  const sideLedgeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 0.42, 18.2), ductMat, tunnelSteps.length * 2);
  let sli = 0;
  for (let k = 0; k < tunnelSteps.length; k++) {
    const z = tunnelSteps[k];
    const s = profile.sample(z);
    const nx = Math.cos(s.yaw), nz = -Math.sin(s.yaw);
    dummy.position.set(s.x + nx * MID, s.y + 0.14, z + nz * MID);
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

  const stationDoorGroups = {};
  const stationStatusLights = {};
  const stopMarkerTex = createStopMarkerTexture();

  for (let stIdx = 0; stIdx < GTX_A_STATIONS.length; stIdx++) {
    const st = GTX_A_STATIONS[stIdx];
    const prevSt = stIdx > 0 ? GTX_A_STATIONS[stIdx - 1] : null;
    const nextSt = stIdx < GTX_A_STATIONS.length - 1 ? GTX_A_STATIONS[stIdx + 1] : null;
    const s = profile.sample(st.z);
    const stGroup = new THREE.Group();
    stGroup.position.set(s.x, s.y, st.z);
    stGroup.rotation.order = 'YXZ';
    stGroup.rotation.y = s.yaw;

    const len = 190;
    const zCenter = -55;
    const platMat = new THREE.MeshStandardMaterial({ map: createGraniteTileTexture(), roughness: 0.38, metalness: 0.14 });
    const wallMat = new THREE.MeshStandardMaterial({ map: createPlatformWallPanelTexture(), roughness: 0.52, metalness: 0.25 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.65, roughness: 0.30 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfffef8 });

    const platL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    platL.position.set(4.78, 0.58, zCenter); stGroup.add(platL);
    const platR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, len), platMat);
    platR.position.set(OPP - 4.78, 0.58, zCenter); stGroup.add(platR);

    const yMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const yL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, len), yMat);
    yL.position.set(2.22, 1.17, zCenter); stGroup.add(yL);
    const yR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, len), yMat);
    yR.position.set(OPP - 2.22, 1.17, zCenter); stGroup.add(yR);

    const trackCeilMat = new THREE.MeshStandardMaterial({ color: 0x262926, roughness: 0.92 });
    const platCeilMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.45, emissive: 0x24282e, emissiveIntensity: 0.35 });
    const trackCeil = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.48, len), trackCeilMat);
    trackCeil.position.set(MID, 5.82, zCenter); stGroup.add(trackCeil);

    const woodCeilMat = new THREE.MeshStandardMaterial({ map: createWoodCeilingTexture(), roughness: 0.70 });
    const pCeilLWhite = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.40, len), platCeilMat);
    pCeilLWhite.position.set(3.58, 5.16, zCenter); stGroup.add(pCeilLWhite);
    const pCeilLWood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.40, len), woodCeilMat);
    pCeilLWood.position.set(6.58, 5.16, zCenter); stGroup.add(pCeilLWood);
    const pCeilRWhite = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.40, len), platCeilMat);
    pCeilRWhite.position.set(OPP - 3.58, 5.16, zCenter); stGroup.add(pCeilRWhite);
    const pCeilRWood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.40, len), woodCeilMat);
    pCeilRWood.position.set(OPP - 6.58, 5.16, zCenter); stGroup.add(pCeilRWood);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallL.position.set(7.6, 2.95, zCenter); stGroup.add(wallL);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.0, len), wallMat);
    wallR.position.set(OPP - 7.6, 2.95, zCenter); stGroup.add(wallR);

    const colMat = new THREE.MeshStandardMaterial({ color: 0xc4c9d0, roughness: 0.55, metalness: 0.12, emissive: 0x262a30, emissiveIntensity: 0.35 });
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x2496DF, roughness: 0.45, metalness: 0.25 });
    for (let cz = zCenter - 72; cz <= zCenter + 72; cz += 24) {
      const cL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), colMat);
      cL.position.set(5.4, 3.45, cz); stGroup.add(cL);
      const cR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), colMat);
      cR.position.set(OPP - 5.4, 3.45, cz); stGroup.add(cR);
      const cMid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 5.9, 0.76), new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.78 }));
      cMid.position.set(MID, 2.95, cz); stGroup.add(cMid);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.46, 3.4), benchMat);
      bench.position.set(6.4, 1.38, cz + 8); stGroup.add(bench);
    }

    const railMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 });
    for (const rx of [2.5, OPP - 2.5]) {
      const endRail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.08), railMat);
      endRail.position.set(rx, 1.72, 39.5); stGroup.add(endRail);
    }
    const depSig = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.28), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.6 }));
    depSig.position.set(2.1, 3.05, 41.2); stGroup.add(depSig);
    const depLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    depLens.position.set(2.1, 3.05, 41.05); depLens.rotation.y = Math.PI;
    stGroup.add(depLens);

    for (const lx of [3.5, MID, OPP - 3.5]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, len - 8), ledMat);
      strip.position.set(lx, 5.48, zCenter); stGroup.add(strip);
    }

    const l1 = new THREE.PointLight(0xfffaf0, 44, 120, 1.1);
    l1.position.set(MID, 4.6, zCenter + 35); stGroup.add(l1);
    const l2 = new THREE.PointLight(0xfffaf0, 44, 120, 1.1);
    l2.position.set(MID, 4.6, zCenter - 35); stGroup.add(l2);

    const doors = [];
    const statusLights = [];
    const paxList = [];
    const psdSlideMat = new THREE.MeshStandardMaterial({ map: createPsdDoorTexture('7-2', true), transparent: true, opacity: 0.96, roughness: 0.22, metalness: 0.35 });
    const psdFixedMat = new THREE.MeshStandardMaterial({ map: createPsdFixedGlassTexture(), transparent: true, opacity: 0.90, roughness: 0.22, metalness: 0.42 });
    const coatColors = [0x1e293b, 0x334155, 0x7c2d12, 0x1e3a8a, 0x4c1d95, 0x374151, 0x991b1b, 0x0f766e];

    for (const sideCfg of [{ x: 1.98, anim: true }, { x: OPP - 1.98, anim: false }]) {
      const psdHeaderMat = new THREE.MeshBasicMaterial({ map: createPsdHeaderBannerTexture(st, prevSt, nextSt) });
      const psdBand = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, len), psdHeaderMat);
      psdBand.position.set(sideCfg.x, 4.02, zCenter);
      const psdSoffit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, len), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, emissive: 0x3b424c, emissiveIntensity: 0.52 }));
      psdSoffit.position.set(sideCfg.x, 4.82, zCenter);
      stGroup.add(psdSoffit); stGroup.add(psdBand);

      const redLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, len), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      redLine.position.set(sideCfg.x, 2.15, zCenter); stGroup.add(redLine);

      for (let dz = zCenter - 88; dz <= zCenter + 88; dz += 13.5) {
        const fixed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.68, 11.4), psdFixedMat);
        fixed.position.set(sideCfg.x, 2.45, dz); stGroup.add(fixed);
        const frm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.28), silverMat);
        frm.position.set(sideCfg.x, 2.50, dz + 5.3); stGroup.add(frm);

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

          const stMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
          const stLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.48), stMat);
          stLight.position.set(sideCfg.x - 0.12, 3.62, dz);
          stGroup.add(stLight);
          statusLights.push(stMat);
        }
      }
    }

    const ledBoardMat = new THREE.MeshBasicMaterial({ map: createPlatformLedTexture(st, nextSt) });
    for (const lz of [zCenter - 38, zCenter + 22]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 3.6), ledBoardMat);
      board.position.set(2.38, 4.48, lz); stGroup.add(board);
    }

    for (let pz = zCenter - 64; pz <= zCenter + 60; pz += 14) {
      const numPax = 1 + (Math.abs(pz) % 2);
      for (let pi = 0; pi < numPax; pi++) {
        const coat = coatColors[Math.abs(pz + pi * 3) % coatColors.length];
        const px = 3.15 + pi * 0.72 + (Math.sin(pz) * 0.25);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.15, 8), new THREE.MeshStandardMaterial({ color: coat, roughness: 0.85 }));
        body.position.set(px, 1.75, pz + (pi - 0.5) * 0.65);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe2c4a8, roughness: 0.7 }));
        head.position.set(px, 2.48, pz + (pi - 0.5) * 0.65);
        body.userData.baseX = px; head.userData.baseX = px;
        stGroup.add(body); stGroup.add(head);
        paxList.push(body, head);
      }
    }
    stGroup.userData.pax = paxList;
    stationDoorGroups[st.id] = doors;
    stationStatusLights[st.id] = statusLights;

    const plaqueMat = new THREE.MeshBasicMaterial({ map: createStationNamePlaque(st, prevSt, nextSt), transparent: true });
    for (const sz of [zCenter - 32, zCenter + 12, zCenter + 48]) {
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.32), plaqueMat);
      plaque.position.set(7.28, 2.75, sz); plaque.rotation.y = -Math.PI * 0.5; stGroup.add(plaque);
      const plaqueR = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.32), plaqueMat);
      plaqueR.position.set(OPP - 7.28, 2.75, sz); plaqueR.rotation.y = Math.PI * 0.5; stGroup.add(plaqueR);
    }
    const trSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.86), new THREE.MeshBasicMaterial({ map: createTransferSignTexture(st) }));
    trSign.position.set(4.2, 3.65, zCenter + 60); trSign.rotation.y = Math.PI; stGroup.add(trSign);

    if (st.stop) {
      const stopLine = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 0.5), new THREE.MeshBasicMaterial({ color: 0x22f09a }));
      stopLine.position.set(0, 0.21, 2.5); stGroup.add(stopLine);
      const marker = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: stopMarkerTex }));
      marker.position.set(1.66, 3.28, 1.5); marker.rotation.y = Math.PI; stGroup.add(marker);
    }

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

  const trainMats = {
    front: new THREE.MeshStandardMaterial({ map: createGtxFrontTexture('A019'), metalness: 0.22, roughness: 0.32, emissive: 0x162432, emissiveIntensity: 0.45 }),
    side: new THREE.MeshStandardMaterial({ map: createGtxSideTexture(), metalness: 0.18, roughness: 0.34, emissive: 0x222933, emissiveIntensity: 0.42 }),
    blueEnd: new THREE.MeshStandardMaterial({ color: 0x3c88d6, metalness: 0.18, roughness: 0.32, emissive: 0x0f3b5c, emissiveIntensity: 0.45 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.15, roughness: 0.45, emissive: 0x262c34, emissiveIntensity: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.45, roughness: 0.65 })
  };

  const oncomingCars = [];
  for (let i = 0; i < 8; i++) {
    const car = buildSingleCar(i === 0, trainMats);
    const ob1 = buildGtxBogie(); ob1.position.set(0, 0, 5.8); car.add(ob1);
    const ob2 = buildGtxBogie(); ob2.position.set(0, 0, -5.8); car.add(ob2);
    if (i === 1 || i === 5) { const pt = buildSingleArmPantograph(); pt.position.set(0, 0, -6.8); car.add(pt); }
    if (i === 7) {
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
      for (const tx of [-0.92, 0.92]) {
        const tl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), tailMat);
        tl.position.set(tx, 1.55, 9.72); car.add(tl);
      }
    }
    car.visible = false;
    scene.add(car);
    oncomingCars.push(car);
  }

  const playerCars = [];
  const playerDoorMeshesL = [];
  const playerDoorMeshesR = [];
  const extDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 });
  const doorTrimMat = new THREE.MeshStandardMaterial({ color: 0xB83B8E, roughness: 0.35 });
  const openIntMat = new THREE.MeshBasicMaterial({ map: createOpenDoorInteriorTexture() });
  const doorCentersZ = [-4.825, 0.0, 4.825];
  for (let i = 0; i < 8; i++) {
    const pCar = buildSingleCar(i === 0, trainMats);
    for (const sideSgn of [1, -1]) {
      for (const dz of doorCentersZ) {
        const rec = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 2.16), openIntMat);
        rec.position.set(sideSgn * 1.535, 2.26, dz);
        rec.rotation.y = sideSgn > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        pCar.add(rec);
        const dm = new THREE.Group();
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.16, 1.48), new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.32, emissive: 0x20262e, emissiveIntensity: 0.35 }));
        dm.add(leaf);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 1.40), doorTrimMat);
        bar.position.set(sideSgn * 0.01, 0.96, 0); dm.add(bar);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.72), extDoorMat);
        win.position.set(sideSgn * 0.01, 0.18, 0); dm.add(win);
        dm.position.set(sideSgn * 1.56, 2.26, dz);
        dm.userData.baseZ = dz;
        pCar.add(dm);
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

  const interiorCabin = new THREE.Group();
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x8a929b, roughness: 0.65, emissive: 0x2c3238, emissiveIntensity: 0.55 }));
  cabFloor.position.set(0, 1.22, 0); interiorCabin.add(cabFloor);
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, emissive: 0x9aa4b2, emissiveIntensity: 0.75 }));
  cabCeil.position.set(0, 3.38, 0); interiorCabin.add(cabCeil);
  const cabLed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 14), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  cabLed.position.set(0, 3.28, 0); interiorCabin.add(cabLed);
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
    bar.rotation.x = Math.PI * 0.5; bar.position.set(sx * 0.65, 2.86, 0); interiorCabin.add(bar);
    for (let pz = -5; pz <= 5; pz += 2.5) {
      const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), poleMat);
      vp.position.set(sx * 0.72, 2.25, pz); interiorCabin.add(vp);
    }
  }
  for (const sx of [-1.18, 1.18]) {
    const backWhite = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 13.0), headWhiteMat);
    backWhite.position.set(sx, 1.94, 0); interiorCabin.add(backWhite);
    const part = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 0.55), partBeigeMat);
    part.position.set(sx * 0.92, 2.08, -6.9); interiorCabin.add(part);
    const fireExt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 10), extRedMat);
    fireExt.position.set(sx * 0.86, 1.56, -6.58); interiorCabin.add(fireExt);
    const lcd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 2.4), lcdMat);
    lcd.position.set(sx * 0.88, 3.04, -3.5); interiorCabin.add(lcd);
  }
  const bulkBlue = new THREE.MeshStandardMaterial({ color: 0x6ea8d9, roughness: 0.62 });
  const gangGlass = new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.55, roughness: 0.2, metalness: 0.6 });
  const wallTrim = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.48, emissive: 0x454d58, emissiveIntensity: 0.55 });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.45, metalness: 0.35 });
  const winGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.24, roughness: 0.1, metalness: 0.5 });
  const strapMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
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
    for (const dm of playerDoorMeshesL) dm.position.z = dm.userData.baseZ + (isIsland ? 0 : openRatio * 1.24);
    for (const dm of playerDoorMeshesR) dm.position.z = dm.userData.baseZ + (isIsland ? openRatio * 1.24 : 0);

    const lights = stationStatusLights[stationId];
    if (lights) {
      const hex = openRatio > 0.65 ? 0xf59e0b : 0x22c55e;
      for (const m of lights) m.color.setHex(hex);
    }

    const doors = stationDoorGroups[stationId];
    if (!doors) return;
    for (const d of doors) d.position.z = d.userData.baseZ + d.userData.dir * openRatio * 1.45;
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
      car.position.set(os.x + nx * OPP, os.y, cz + nz * OPP);
      car.rotation.set(-exactPitch, os.yaw, 0);
      if (car.userData.headPointLight) car.userData.headPointLight.intensity = 28;
    }
  }

  function render(z, speed, cameraMode, t, passShock, headlightOn, extOrbit) {
    const s = profile.sample(z);
    const shake = Math.min(0.045, (speed / 180) * 0.025) + passShock;
    const sx = Math.sin(t * 32.1) * shake;
    const sy = Math.cos(t * 26.4) * shake * 0.7;

    const isCab = cameraMode === 0;
    const isInterior = cameraMode === 1;
    const isExterior = cameraMode === 2;

    interiorCabin.visible = isInterior;
    if (isInterior) {
      interiorCabin.position.set(s.x, s.y, z);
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
        pc.position.set(ps.x, ps.y, pz);
        pc.rotation.set(-exactP, ps.yaw + Math.PI, 0);
        if (pc.userData.headPointLight) pc.userData.headPointLight.intensity = headlightOn ? 30 : 0;
      }
    }

    if (isCab) {
      camera.position.set(s.x + sx, s.y + 3.02 + sy, z);
      const lz = z + 45, ls = profile.sample(lz);
      camera.lookAt(ls.x, ls.y + 2.44, lz);
      camera.fov = 60 + (speed / 180) * 6;
    } else if (isInterior) {
      const offZ = -6.0;
      const cx = s.x + Math.sin(s.yaw) * offZ;
      const cz = z + Math.cos(s.yaw) * offZ;
      camera.position.set(cx, s.y + 2.38 + sy * 0.3, cz);
      const lookZ = 14.0;
      camera.lookAt(s.x + Math.sin(s.yaw) * lookZ, s.y + 2.22, z + Math.cos(s.yaw) * lookZ);
      camera.fov = 70;
    } else {
      const yaw = extOrbit ? extOrbit.yaw : 0.42;
      const pitch = extOrbit ? extOrbit.pitch : 0.14;
      const dist = extOrbit ? extOrbit.dist : 16.5;
      const targetZ = Math.max(4, z - 6.0);
      const ts = profile.sample(targetZ);
      const ox = Math.sin(yaw) * Math.cos(pitch) * dist;
      const oy = Math.max(0.7, Math.sin(pitch) * dist + 1.65);
      const oz = Math.cos(yaw) * Math.cos(pitch) * dist;
      camera.position.set(ts.x + ox, ts.y + oy, targetZ - oz);
      camera.lookAt(ts.x, ts.y + 1.65, targetZ);
      camera.fov = 56;
    }

    camera.updateProjectionMatrix();
    headlight.intensity = (headlightOn && isCab) ? 130 : 0;
    renderer.render(scene, camera);
    return s;
  }

  return { resize, render, setDoorsOpen, updateOncoming };
}
