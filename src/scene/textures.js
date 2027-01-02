import * as THREE from 'three';

export function createNatmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#4a5049';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 12000; i++) {
    const v = 52 + Math.floor(Math.random() * 44);
    g.fillStyle = `rgb(${v + 1},${v + 3},${v - 2})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  for (let x = 0; x < 512; x += 64) {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, 'rgba(18,21,18,0.52)');
    grd.addColorStop(0.5, 'rgba(72,78,68,0.05)');
    grd.addColorStop(1, 'rgba(16,19,17,0.56)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 24, 512);
  }

  g.strokeStyle = 'rgba(20,23,20,0.82)';
  g.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }
  g.strokeStyle = 'rgba(28,32,27,0.5)';
  g.lineWidth = 2;
  for (let y = 0; y <= 512; y += 256) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 220);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTbmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#444a52';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8500; i++) {
    const v = 50 + Math.floor(Math.random() * 40);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = '#181c22';
  g.lineWidth = 6;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = '#0f1216';
  for (let y = 24; y < 512; y += 128) {
    for (let x = 24; x < 512; x += 64) {
      g.beginPath(); g.arc(x, y, 5.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + 18, y + 80, 4.5, 0, Math.PI * 2); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 24);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallLightConeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  const grd = g.createRadialGradient(128, 34, 4, 128, 120, 142);
  grd.addColorStop(0.0, 'rgba(255, 253, 232, 0.96)');
  grd.addColorStop(0.24, 'rgba(242, 244, 214, 0.56)');
  grd.addColorStop(0.58, 'rgba(185, 196, 168, 0.16)');
  grd.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(114, 18); g.lineTo(142, 18); g.lineTo(252, 256); g.lineTo(4, 256);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGreenGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(190, 255, 210, 1)');
  grd.addColorStop(0.25, 'rgba(34, 224, 110, 0.80)');
  grd.addColorStop(0.6, 'rgba(16, 185, 85, 0.22)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSlabTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#585d59';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const v = 64 + Math.floor(Math.random() * 42);
    g.fillStyle = `rgb(${v + 1},${v + 2},${v - 1})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  g.fillStyle = '#202421';
  g.fillRect(222, 0, 68, 512);
  g.fillStyle = '#121513';
  g.fillRect(238, 0, 36, 512);

  for (let y = 0; y < 512; y += 128) {
    g.fillStyle = '#717772';
    g.fillRect(14, y + 14, 204, 94);
    g.fillRect(294, y + 14, 204, 94);
    g.strokeStyle = '#191c19';
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, y + 2); g.lineTo(512, y + 2); g.stroke();

    for (const rx of [102, 384]) {
      g.fillStyle = '#101316';
      g.fillRect(rx - 16, y + 28, 58, 66);
      g.fillStyle = '#525b64';
      g.fillRect(rx - 30, y + 45, 16, 30);
      g.fillRect(rx + 38, y + 45, 16, 30);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodCeilingTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#2f2720';
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    g.fillStyle = '#92795a';
    g.fillRect(x + 4, 0, 18, 512);
    g.fillStyle = '#68533b';
    g.fillRect(x + 22, 0, 4, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGtxFrontTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#3c88d6';
  g.fillRect(0, 0, 512, 512);

  const bg = g.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, 'rgba(255,255,255,0.24)');
  bg.addColorStop(0.55, 'rgba(255,255,255,0.0)');
  bg.addColorStop(1, 'rgba(15,23,42,0.32)');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);

  g.fillStyle = '#0a0e15';
  g.beginPath();
  g.moveTo(46, 20);
  g.quadraticCurveTo(256, 6, 466, 20);
  g.quadraticCurveTo(492, 190, 444, 386);
  g.quadraticCurveTo(256, 424, 68, 386);
  g.quadraticCurveTo(20, 190, 46, 20);
  g.closePath();
  g.fill();

  g.fillStyle = '#290d06';
  g.beginPath(); g.roundRect(108, 32, 296, 52, 8); g.fill();
  g.fillStyle = '#ff6a22';
  g.shadowColor = '#ff5a14';
  g.shadowBlur = 10;
  g.font = '800 32px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('7761  GTX A', 256, 59);
  g.shadowBlur = 0;

  const glassG = g.createLinearGradient(80, 96, 432, 286);
  glassG.addColorStop(0, '#3b4d63');
  glassG.addColorStop(0.28, '#1e293b');
  glassG.addColorStop(0.65, '#0b1220');
  glassG.addColorStop(1, '#2a384a');
  g.fillStyle = glassG;
  g.beginPath(); g.roundRect(74, 96, 364, 194, 12); g.fill();

  const refG = g.createLinearGradient(0, 98, 0, 180);
  refG.addColorStop(0, 'rgba(255,255,255,0.24)');
  refG.addColorStop(1, 'rgba(255,255,255,0.0)');
  g.fillStyle = refG;
  g.beginPath(); g.roundRect(84, 102, 344, 80, 8); g.fill();

  g.strokeStyle = '#0f172a';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(252, 288); g.lineTo(142, 134); g.stroke();
  g.strokeStyle = '#64748b';
  g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(252, 288); g.lineTo(142, 134); g.stroke();

  g.fillStyle = '#181e28';
  g.beginPath();
  g.moveTo(88, 314); g.lineTo(424, 314); g.lineTo(398, 366); g.lineTo(114, 366);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(148,163,184,0.38)';
  g.lineWidth = 1.5;
  g.stroke();

  for (const bx of [108, 344]) {
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.beginPath(); g.roundRect(bx - 4, 324, 68, 32, 6); g.fill();
    g.fillStyle = '#ffffff';
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 5; col++) {
        g.beginPath(); g.arc(bx + 6 + col * 12, 332 + r * 9, 3.6, 0, Math.PI * 2); g.fill();
      }
    }
  }
  g.fillStyle = 'rgba(239,68,68,0.75)';
  for (const rx of [178, 312]) {
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 2; col++) {
        g.beginPath(); g.arc(rx + col * 10, 332 + r * 9, 2.8, 0, Math.PI * 2); g.fill();
      }
    }
  }
  g.fillStyle = '#f8fafc';
  g.font = '800 32px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('A701', 256, 342);

  g.fillStyle = '#1f2937';
  g.fillRect(0, 444, 512, 68);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGtxSideTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');

  g.fillStyle = '#eff4f8';
  g.fillRect(0, 0, 1024, 256);

  g.fillStyle = '#5c8ec8';
  g.fillRect(0, 0, 96, 256);
  g.fillRect(928, 0, 96, 256);

  for (let col = 0; col < 10; col++) {
    const sz = Math.max(1.8, 7.2 - col * 0.58);
    g.fillStyle = `rgba(92, 142, 200, ${(0.88 - col * 0.08).toFixed(2)})`;
    for (let row = 0; row < 16; row++) {
      const oy = row * 16 + (col % 2) * 8;
      const lx = 102 + col * 10;
      g.save(); g.translate(lx, oy); g.rotate(Math.PI * 0.25);
      g.fillRect(-sz * 0.5, -sz * 0.5, sz, sz); g.restore();
      const rx = 922 - col * 10;
      g.save(); g.translate(rx, oy); g.rotate(Math.PI * 0.25);
      g.fillRect(-sz * 0.5, -sz * 0.5, sz, sz); g.restore();
    }
  }

  g.save();
  g.fillStyle = 'rgba(255,255,255,0.94)';
  g.font = '900 22px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(48, 128); g.rotate(-Math.PI * 0.5);
  g.fillText('GTX-A', 0, 0);
  g.restore();

  for (const dx of [236, 496, 746]) {
    g.fillStyle = '#B83B8E';
    g.fillRect(dx - 44, 16, 88, 12);
  }

  const winPairs = [[132, 60], [336, 62], [412, 62], [586, 62], [662, 62], [832, 60]];
  for (const [wx, ww] of winPairs) {
    g.fillStyle = '#18202c';
    g.beginPath(); g.roundRect(wx, 64, ww, 76, 8); g.fill();
    const wg = g.createLinearGradient(0, 68, 0, 134);
    wg.addColorStop(0, 'rgba(255,253,242,0.88)');
    wg.addColorStop(0.5, 'rgba(186,216,245,0.50)');
    wg.addColorStop(1, 'rgba(56,140,210,0.68)');
    g.fillStyle = wg;
    g.beginPath(); g.roundRect(wx + 5, 69, ww - 10, 66, 5); g.fill();
  }

  g.fillStyle = 'rgba(15, 23, 42, 0.16)';
  g.fillRect(0, 238, 1024, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStationNamePlaque(station, prevSt = null, nextSt = null) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 240;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 768, 240);

  g.fillStyle = '#33363b';
  g.beginPath(); g.roundRect(0, 44, 210, 144, [10, 0, 0, 10]); g.fill();
  if (prevSt) {
    g.fillStyle = '#1d2024';
    g.beginPath(); g.roundRect(68, 64, 74, 26, 6); g.fill();
    g.fillStyle = '#f8fafc';
    g.font = '800 17px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(prevSt.code, 105, 77);
    g.font = '800 32px Pretendard, sans-serif';
    g.fillText(prevSt.name, 105, 118);
    g.fillStyle = '#cbd5e1';
    g.font = '600 16px Pretendard, sans-serif';
    g.fillText(prevSt.en.split(' ')[0], 105, 152);
  }

  g.fillStyle = '#33363b';
  g.beginPath(); g.roundRect(558, 44, 210, 144, [0, 10, 10, 0]); g.fill();
  if (nextSt) {
    g.fillStyle = '#1d2024';
    g.beginPath(); g.roundRect(616, 64, 74, 26, 6); g.fill();
    g.fillStyle = '#f8fafc';
    g.font = '800 17px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(nextSt.code, 653, 77);
    g.font = '800 32px Pretendard, sans-serif';
    g.fillText(nextSt.name + ' →', 660, 118);
    g.fillStyle = '#cbd5e1';
    g.font = '600 16px Pretendard, sans-serif';
    g.fillText(nextSt.en.split(' ')[0], 653, 152);
  }

  g.fillStyle = '#f8fafc';
  g.strokeStyle = '#9A6292';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(212, 22); g.lineTo(556, 22);
  g.quadraticCurveTo(570, 22, 570, 36);
  g.lineTo(570, 184); g.quadraticCurveTo(570, 198, 556, 198);
  g.lineTo(548, 198); g.lineTo(568, 232); g.lineTo(506, 198);
  g.lineTo(212, 198); g.quadraticCurveTo(198, 198, 198, 184);
  g.lineTo(198, 36); g.quadraticCurveTo(198, 22, 212, 22);
  g.closePath();
  g.fill();
  g.stroke();

  g.fillStyle = '#181a1f';
  g.beginPath(); g.roundRect(334, 42, 100, 34, 8); g.fill();
  g.fillStyle = '#ffffff';
  g.font = '800 22px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(station.code, 384, 59);

  g.fillStyle = '#111827';
  g.font = '900 66px Pretendard, sans-serif';
  g.fillText(station.name, 384, 120);
  g.fillStyle = '#334155';
  g.font = '700 24px Pretendard, sans-serif';
  g.fillText(station.en, 384, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTransferSignTexture(station) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#16181d';
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#facc15';
  g.fillRect(360, 0, 152, 128);
  g.fillStyle = '#f8fafc';
  g.font = '800 42px Pretendard, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('갈아타는 곳', 28, 48);
  g.fillStyle = '#cbd5e1';
  g.font = '600 22px Pretendard, sans-serif';
  g.fillText('Transfer  ' + (station.transfers.map((t) => t.l).join(' · ') || 'Exit'), 28, 94);
  g.fillStyle = '#111827';
  g.font = '800 32px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.fillText('나가는 곳', 436, 48);
  g.font = '800 28px Pretendard, sans-serif';
  g.fillText('Exit', 436, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlatformLedTexture(station, nextSt = null) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#090d14';
  g.fillRect(0, 0, 512, 96);
  g.strokeStyle = '#9A6292';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 508, 92);
  g.fillStyle = '#38bdf8';
  g.font = '800 24px Pretendard, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(`GTX-A ${station.code}`, 18, 30);
  g.fillStyle = '#fb923c';
  g.font = '800 26px Pretendard, sans-serif';
  g.fillText(nextSt ? `행선: ${nextSt.name}` : '동탄 종착', 18, 66);
  g.fillStyle = '#4ade80';
  g.textAlign = 'right';
  g.font = '800 22px monospace';
  g.fillText('8CAR · PSD', 494, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createKmPostTexture(km) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 128, 192);
  g.fillStyle = '#2496DF';
  g.fillRect(0, 0, 128, 44);
  g.fillStyle = '#ffffff';
  g.font = '900 24px sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GTX-A', 64, 23);
  g.fillStyle = '#0f172a';
  g.font = '900 44px monospace';
  g.fillText(km.toFixed(1), 64, 106);
  g.font = '700 22px sans-serif';
  g.fillText('km', 64, 156);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStopMarkerTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#B83B8E'; g.lineWidth = 18;
  g.strokeRect(9, 9, 238, 238);
  g.fillStyle = '#38bdf8';
  g.font = '900 116px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('8', 128, 104);
  g.fillStyle = '#f8fafc';
  g.font = '800 40px Pretendard, sans-serif';
  g.fillText('정차위치', 128, 194);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHazardChevronTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#facc15';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#111827';
  for (let i = -128; i < 256; i += 36) {
    g.beginPath();
    g.moveTo(i, 0); g.lineTo(i + 18, 0); g.lineTo(i - 40, 128); g.lineTo(i - 58, 128);
    g.closePath(); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPsdDoorTexture(doorNum = '7-2', isSliding = true) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(18, 24, 32, 0.72)';
  g.fillRect(0, 0, 256, 512);
  const rg = g.createLinearGradient(0, 0, 256, 280);
  rg.addColorStop(0, 'rgba(220,235,250,0.24)');
  rg.addColorStop(0.5, 'rgba(255,255,255,0.04)');
  rg.addColorStop(1, 'rgba(200,220,240,0.16)');
  g.fillStyle = rg;
  g.fillRect(14, 14, 228, 484);
  g.strokeStyle = '#cbd5e1';
  g.lineWidth = 18;
  g.strokeRect(9, 9, 238, 494);
  if (isSliding) {
    g.fillStyle = '#c86da8';
    g.fillRect(0, 0, 14, 512);
  }
  g.fillStyle = '#9ca3af';
  g.fillRect(18, 260, 220, 42);
  g.fillStyle = '#111827';
  g.font = '800 22px sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(doorNum, 128, 281);
  g.fillStyle = '#dc2626';
  g.fillRect(18, 370, 220, 14);
  if (isSliding) {
    g.fillStyle = '#facc15';
    g.fillRect(26, 424, 204, 60);
    g.strokeStyle = '#111827'; g.lineWidth = 3;
    g.strokeRect(28, 426, 200, 56);
    g.fillStyle = '#111827';
    g.font = '800 22px sans-serif';
    g.fillText('⚠ 발 빠짐 주의', 128, 448);
    g.font = '700 13px sans-serif';
    g.fillText('무리한 승하차 금지', 128, 470);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPsdFixedGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(20, 26, 34, 0.52)';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#cbd5e1';
  for (let x = 0; x <= 512; x += 128) g.fillRect(x - 4, 0, 8, 256);
  g.fillStyle = '#c86da8'; g.fillRect(0, 0, 512, 12);
  g.fillStyle = '#cbd5e1'; g.fillRect(0, 240, 512, 16);
  g.fillStyle = '#dc2626'; g.fillRect(0, 178, 512, 6);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGraniteTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#c8ccd0';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const v = 165 + Math.floor(Math.random() * 55);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(x, y, 2, 2);
  }
  g.strokeStyle = 'rgba(70,76,84,0.34)';
  g.lineWidth = 2;
  for (let p = 0; p <= 512; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 44);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlatformWallPanelTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#9aa0a6';
  g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#4f555c'; g.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = '#eab308';
  g.fillRect(790, 0, 175, 256);
  g.fillStyle = '#18181b';
  g.font = '900 28px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.fillText('나가는 곳', 878, 128);
  g.font = '700 16px Pretendard, sans-serif';
  g.fillText('Exit · B8', 878, 158);
  g.fillStyle = '#ea580c';
  g.fillRect(710, 48, 66, 178);
  g.strokeStyle = '#9a3412'; g.lineWidth = 3;
  g.strokeRect(710, 48, 66, 178);
  g.fillStyle = '#fff7ed';
  g.font = '700 11px Pretendard, sans-serif';
  g.fillText('소화전', 743, 138);
  const topGrad = g.createLinearGradient(0, 0, 0, 38);
  topGrad.addColorStop(0, 'rgba(255,255,255,0.55)');
  topGrad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = topGrad;
  g.fillRect(0, 0, 1024, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPsdHeaderBannerTexture(station, prevSt = null, nextSt = null) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f1f5f9';
  g.fillRect(0, 0, 1024, 106);
  g.fillStyle = '#a85595';
  g.fillRect(0, 106, 1024, 22);
  g.fillStyle = '#1f2937';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (prevSt) {
    g.font = '700 24px Pretendard, sans-serif';
    g.fillText(`← ${prevSt.name}`, 180, 54);
  }
  g.fillStyle = '#9A6292';
  g.beginPath(); g.roundRect(380, 36, 62, 34, 8); g.fill();
  g.fillStyle = '#ffffff';
  g.font = '800 18px Pretendard, sans-serif';
  g.fillText(station.code, 411, 53);
  g.fillStyle = '#111827';
  g.font = '900 44px Pretendard, sans-serif';
  g.fillText(station.name, 535, 56);
  if (nextSt) {
    g.fillStyle = '#1f2937';
    g.font = '700 24px Pretendard, sans-serif';
    g.fillText(`${nextSt.name} →`, 844, 54);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOpenDoorInteriorTexture() {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 256;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#fffef5');
  bg.addColorStop(0.28, '#dbeafe');
  bg.addColorStop(0.62, '#93c5fd');
  bg.addColorStop(0.75, '#475569');
  bg.addColorStop(1, '#64748b');
  g.fillStyle = bg;
  g.fillRect(0, 0, 160, 256);
  g.fillStyle = '#3b82f6';
  g.fillRect(8, 128, 34, 72);
  g.fillRect(118, 128, 34, 72);
  g.fillStyle = '#e2e8f0';
  g.fillRect(76, 16, 8, 224);
  g.fillStyle = '#facc15';
  g.fillRect(0, 236, 160, 12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
