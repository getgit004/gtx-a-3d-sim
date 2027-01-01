import * as THREE from 'three';

/**
 * TBM 대심도 콘크리트 세그먼트 텍스처 (고대비 이음새 + 볼트 홈 + 배수 얼룩)
 */
export function createTunnelConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#3a3e46';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const v = 42 + Math.floor(Math.random() * 44);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 미세 수직 누수 흔적
  for (let x = 0; x < 512; x += 64) {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, 'rgba(18,20,25,0.28)');
    grd.addColorStop(0.5, 'rgba(18,20,25,0.06)');
    grd.addColorStop(1, 'rgba(18,20,25,0.22)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 14, 512);
  }

  // 세그먼트 링 이음새
  g.strokeStyle = '#181a20';
  g.lineWidth = 5;
  for (let y = 0; y <= 512; y += 128) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }

  // 볼트 체결 포켓
  g.fillStyle = '#12141a';
  for (let y = 32; y < 512; y += 128) {
    for (let x = 32; x < 512; x += 64) {
      g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 240);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 한국 고속철도/GTX 콘크리트 슬래브 궤도 텍스처
 * (침목 패널 + 고무 방진 패드 + 팬드롤 체결 클립 + 중앙 배수로)
 */
export function createSlabTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#5e636b';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const v = 76 + Math.floor(Math.random() * 38);
    g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 중앙 배수 홈
  g.fillStyle = '#252930';
  g.fillRect(232, 0, 48, 512);
  g.fillStyle = '#1a1d22';
  g.fillRect(244, 0, 24, 512);

  // PC 침목 패널 & 줄눈
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = '#6c717a';
    g.fillRect(24, y + 6, 198, 46);
    g.fillRect(290, y + 6, 198, 46);
    g.strokeStyle = '#31353d';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();

    // 레일 체결 패드 & 팬드롤 클립
    for (const rx of [118, 368]) {
      g.fillStyle = '#191c22';
      g.fillRect(rx - 10, y + 14, 46, 30);
      g.fillStyle = '#475569';
      g.fillRect(rx - 16, y + 22, 10, 14);
      g.fillRect(rx + 32, y + 22, 10, 14);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 650);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * GTX-A 역사 벽면/기둥 패널 텍스처
 */
export function createStationWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#282d36';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#181b22';
  g.lineWidth = 4;
  for (let x = 0; x <= 512; x += 64) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }
  for (let y = 0; y <= 512; y += 128) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 GTX-A 스타일 고해상도 역명판 CanvasTexture
 */
export function createStationSignTexture(station) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 256;
  const g = c.getContext('2d');

  g.fillStyle = '#101319';
  g.fillRect(0, 0, 768, 256);
  g.fillStyle = '#9A6292';
  g.fillRect(0, 0, 768, 24);
  g.fillRect(0, 228, 768, 28);

  g.fillStyle = '#9A6292';
  g.beginPath();
  g.roundRect(38, 66, 118, 66, 33);
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = '800 34px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(station.code, 97, 100);

  g.fillStyle = '#f8fafc';
  g.font = '800 76px Pretendard, sans-serif';
  g.textAlign = 'left';
  g.fillText(station.name, 186, 100);

  g.fillStyle = '#cbd5e1';
  g.font = '600 32px Pretendard, sans-serif';
  g.fillText(station.en, 188, 174);

  let tx = 490;
  for (const tr of station.transfers.slice(0, 3)) {
    g.fillStyle = tr.c;
    g.beginPath();
    g.roundRect(tx, 150, 82, 42, 10);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '700 22px Pretendard, sans-serif';
    g.textAlign = 'center';
    g.fillText(tr.l, tx + 41, 172);
    tx += 88;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 승강장 LED 열차도착안내기 텍스처
 */
export function createArrivalBoardTexture(stationName) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#090b10';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#9A6292';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 506, 122);
  g.fillStyle = '#fbbf24';
  g.font = '800 36px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`동탄행 · 곧 도착`, 256, 46);
  g.fillStyle = '#d8b4fe';
  g.font = '700 26px Pretendard, sans-serif';
  g.fillText(`${stationName} · GTX-A (좌측통행)`, 256, 92);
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
  g.strokeStyle = '#9A6292';
  g.lineWidth = 18;
  g.strokeRect(9, 9, 238, 238);

  g.fillStyle = '#38bdf8';
  g.font = '900 116px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('8', 128, 104);

  g.fillStyle = '#f8fafc';
  g.font = '800 40px Pretendard, sans-serif';
  g.fillText('정차위치', 128, 194);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLedSignTexture(text = '운정중앙 · GTX-A') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#07090d';
  g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#e879f9';
  g.font = '800 46px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
