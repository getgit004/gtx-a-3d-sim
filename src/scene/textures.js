import * as THREE from 'three';

/**
 * TBM 대심도 콘크리트 세그먼트 텍스처 (세그먼트 이음새 + 볼트 홈 + 미세 노이즈)
 */
export function createTunnelConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#33363c';
  g.fillRect(0, 0, 512, 512);

  // 콘크리트 미세 입자
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 34);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(x, y, 2, 2);
  }

  // 세그먼트 링 이음새
  g.strokeStyle = '#1b1d22';
  g.lineWidth = 4;
  for (let y = 0; y <= 512; y += 128) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }

  // 볼트 체결 홈
  g.fillStyle = '#17191e';
  for (let y = 32; y < 512; y += 128) {
    for (let x = 32; x < 512; x += 64) {
      g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 180);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 콘크리트 슬래브 궤도 텍스처 (배수로 + 체결 패드 + 미세 얼룩)
 */
export function createSlabTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#5c6066';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const v = 78 + Math.floor(Math.random() * 32);
    g.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 중앙 배수로
  g.fillStyle = '#2d3035';
  g.fillRect(236, 0, 40, 512);

  // 침목 패널 줄눈
  g.strokeStyle = '#383b40';
  g.lineWidth = 4;
  for (let y = 0; y <= 512; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }

  // 레일 체결장치 자리 (좌/우 궤간)
  g.fillStyle = '#23262b';
  for (let y = 20; y < 512; y += 64) {
    g.fillRect(112, y, 36, 22);
    g.fillRect(364, y, 36, 22);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 520);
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

  // 다크 슬레이트 배경 + GTX-A 보라색 상단/하단 바
  g.fillStyle = '#12151c';
  g.fillRect(0, 0, 768, 256);
  g.fillStyle = '#9A6292';
  g.fillRect(0, 0, 768, 22);
  g.fillRect(0, 228, 768, 28);

  // 역번호 원형 배지
  g.fillStyle = '#9A6292';
  g.beginPath();
  g.roundRect(38, 66, 118, 66, 33);
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = '800 34px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(station.code, 97, 100);

  // 한글 역명
  g.fillStyle = '#f8fafc';
  g.font = '800 78px Pretendard, sans-serif';
  g.textAlign = 'left';
  g.fillText(station.name, 186, 100);

  // 영문명
  g.fillStyle = '#cbd5e1';
  g.font = '600 32px Pretendard, sans-serif';
  g.fillText(station.en, 188, 174);

  // 환승 배지
  let tx = 500;
  for (const tr of station.transfers.slice(0, 3)) {
    g.fillStyle = tr.c;
    g.beginPath();
    g.roundRect(tx, 150, 78, 42, 10);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '700 22px Pretendard, sans-serif';
    g.textAlign = 'center';
    g.fillText(tr.l, tx + 39, 172);
    tx += 86;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 8량 정차위치 표지판 텍스처
 */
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
  g.font = '900 112px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('8', 128, 106);

  g.fillStyle = '#f8fafc';
  g.font = '800 42px Pretendard, sans-serif';
  g.fillText('정차위치', 128, 196);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * GTX-A 맞은편 열차 LED 행선표시기 텍스처
 */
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
