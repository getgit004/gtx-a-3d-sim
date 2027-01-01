import * as THREE from 'three';

/**
 * 실제 GTX-A NATM 아치형 콘크리트 라이닝 텍스처 (IMG_0741 전기신문 참고)
 * - 매끈한 밝은 회색 콘크리트 + 수직 타설 줄눈 + 미세 수분 얼룩
 */
export function createNatmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#7e838a';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8500; i++) {
    const v = 108 + Math.floor(Math.random() * 40);
    g.fillStyle = `rgb(${v},${v + 2},${v + 1})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 타설 얼룩 그라데이션
  for (let x = 0; x < 512; x += 96) {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, 'rgba(65,68,72,0.22)');
    grd.addColorStop(0.5, 'rgba(130,134,138,0.06)');
    grd.addColorStop(1, 'rgba(60,62,65,0.26)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 26, 512);
  }

  // NATM 타설 구획 줄눈 (볼트 구멍 없음!)
  g.strokeStyle = 'rgba(42,46,50,0.65)';
  g.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(55,58,62,0.35)';
  for (let y = 0; y <= 512; y += 256) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 200);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 한강 하저 Shield TBM 프리캐스트 원형 세그먼트 텍스처
 */
export function createTbmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#6c727d';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = 94 + Math.floor(Math.random() * 38);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = '#2c313b';
  g.lineWidth = 6;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = '#1e232c';
  for (let y = 32; y < 512; y += 128) {
    for (let x = 32; x < 512; x += 64) {
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 24);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 GTX-A 콘크리트 슬래브 궤도 (IMG_0741 참고: 뚜렷한 침목 패널 & 체결장치!)
 */
export function createSlabTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  // 밝은 회색 슬래브 콘크리트
  g.fillStyle = '#8b9096';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const v = 122 + Math.floor(Math.random() * 38);
    g.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 중앙 배수 홈
  g.fillStyle = '#3d4147';
  g.fillRect(228, 0, 56, 512);
  g.fillStyle = '#25292e';
  g.fillRect(242, 0, 28, 512);

  // PC 침목 블록 4단 (고대비!)
  for (let y = 0; y < 512; y += 128) {
    g.fillStyle = '#9aa0a6';
    g.fillRect(18, y + 14, 200, 96);
    g.fillRect(294, y + 14, 200, 96);
    g.strokeStyle = '#32363c';
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, y + 2); g.lineTo(512, y + 2); g.stroke();

    // 레일 체결 방진 패드 & 팬드롤 클립
    for (const rx of [104, 384]) {
      g.fillStyle = '#181c22';
      g.fillRect(rx - 14, y + 32, 52, 60);
      g.fillStyle = '#525b66';
      g.fillRect(rx - 26, y + 48, 16, 28);
      g.fillRect(rx + 34, y + 48, 16, 28);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1); // uvScale을 ribbon에서 직접 제어!
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 GTX-A A019 전두부 텍스처 (IMG_0742 참고!)
 * - 스카이블루(#2496DF) 외곽 + 블랙 사다리꼴 마스크 + 와이퍼 + A019 + 삼각형 LED 전조등
 */
export function createGtxFrontTexture(unitCode = 'A019') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  // GTX-A 시그니처 스카이블루 바디
  g.fillStyle = '#2496DF';
  g.fillRect(0, 0, 512, 512);

  // 하단 회색 범퍼 스커트
  g.fillStyle = '#525b66';
  g.fillRect(0, 428, 512, 84);
  g.fillStyle = '#2496DF';
  g.fillRect(88, 428, 336, 44);

  // 블랙 사다리꼴 전면 마스크
  g.fillStyle = '#12151a';
  g.beginPath();
  g.moveTo(56, 44);
  g.lineTo(456, 44);
  g.lineTo(408, 396);
  g.lineTo(104, 396);
  g.closePath();
  g.fill();

  // 좌우 마젠타 포인트 틱
  g.fillStyle = '#B83B8E';
  g.fillRect(0, 260, 52, 24);
  g.fillRect(460, 260, 52, 24);

  // 상단 행선표시 유리 & 본 유리창
  g.fillStyle = '#070a0f';
  g.beginPath();
  g.roundRect(96, 76, 320, 46, 8);
  g.fill();
  g.fillStyle = '#cbd5e1';
  g.font = '800 26px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('운정중앙 · GTX-A', 256, 100);

  // 대형 복층 강화유리 전면창
  const glassGrd = g.createLinearGradient(0, 134, 0, 310);
  glassGrd.addColorStop(0, '#1e293b');
  glassGrd.addColorStop(0.5, '#0b1220');
  glassGrd.addColorStop(1, '#1e293b');
  g.fillStyle = glassGrd;
  g.beginPath();
  g.moveTo(86, 134);
  g.lineTo(426, 134);
  g.lineTo(392, 306);
  g.lineTo(120, 306);
  g.closePath();
  g.fill();

  // 대각선 와이퍼
  g.strokeStyle = '#0f172a';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(240, 306);
  g.lineTo(356, 196);
  g.stroke();

  // A019 번호
  g.fillStyle = '#f8fafc';
  g.font = '900 32px Pretendard, sans-serif';
  g.fillText(unitCode, 256, 336);

  // 하단 듀얼 LED 전조등 스트립
  g.fillStyle = '#fffef0';
  g.fillRect(128, 354, 72, 22);
  g.fillRect(312, 354, 72, 22);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 GTX-A 측면 도색 텍스처 (IMG_0742 참고!)
 * - 스카이블루 끝단 + 흰색 중앙 + 수평 속도선 그라데이션 + 상단 마젠타 도어 포인트!
 */
export function createGtxSideTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');

  // 기본 흰색 차체
  g.fillStyle = '#f1f5f9';
  g.fillRect(0, 0, 1024, 256);

  // 좌우 스카이블루 수직 기둥
  g.fillStyle = '#2496DF';
  g.fillRect(0, 0, 130, 256);
  g.fillRect(894, 0, 130, 256);

  // 속도선 하프톤 줄무늬
  g.fillStyle = 'rgba(36, 150, 223, 0.35)';
  for (let y = 16; y < 240; y += 16) {
    g.fillRect(130, y, 70, 5);
    g.fillRect(824, y, 70, 5);
  }

  // 광폭 단문형 플러그인 도어 3개 + 마젠타 상단 포인트
  for (const dx of [240, 472, 704]) {
    g.fillStyle = '#e2e8f0';
    g.fillRect(dx, 26, 80, 224);
    g.strokeStyle = '#64748b';
    g.lineWidth = 4;
    g.strokeRect(dx, 26, 80, 224);
    // 마젠타 도어 상단 포인트!
    g.fillStyle = '#B83B8E';
    g.fillRect(dx + 4, 26, 72, 16);
    // 도어 유리창 (실내 밝은 조명)
    g.fillStyle = '#1e293b';
    g.fillRect(dx + 16, 62, 48, 86);
  }

  // 객실 측면 창문
  for (const wx of [146, 336, 568, 800]) {
    g.fillStyle = '#1e293b';
    g.fillRect(wx, 62, 120, 74);
    g.fillStyle = 'rgba(255,244,210,0.45)';
    g.fillRect(wx + 8, 70, 104, 58);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 연신내역 스타일 상단 역명판 & 갈아타는 곳 안내판 (IMG_0743 참고!)
 */
export function createStationNamePlaque(station) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = '#1b2a24';
  g.fillRect(0, 0, 512, 112);
  g.fillStyle = '#B83B8E';
  g.fillRect(0, 0, 512, 14);
  g.fillStyle = '#f8fafc';
  g.font = '800 50px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`${station.name}  ${station.en}`, 256, 64);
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
  g.textAlign = 'left';
  g.textBaseline = 'middle';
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

export function createStopMarkerTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#B83B8E';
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
