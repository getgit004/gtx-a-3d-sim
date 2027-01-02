import * as THREE from 'three';

/**
 * 실제 GTX-A NATM 아치형 콘크리트 라이닝 텍스처 (IMG_0745/0746 철도경제 실사 톤!)
 * - 올리브·차콜 그레이 콘크리트 + 수직 타설 줄눈 + 상부 그을음/누수 얼룩
 */
export function createNatmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#4e534c';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 11000; i++) {
    const v = 56 + Math.floor(Math.random() * 42);
    g.fillStyle = `rgb(${v + 1},${v + 3},${v - 2})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 상·하단 짙은 습기/그을음 얼룩
  for (let x = 0; x < 512; x += 64) {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, 'rgba(22,25,21,0.42)');
    grd.addColorStop(0.5, 'rgba(65,70,62,0.06)');
    grd.addColorStop(1, 'rgba(20,23,20,0.48)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 22, 512);
  }

  // 타설 구획 줄눈
  g.strokeStyle = 'rgba(24,27,23,0.75)';
  g.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }
  g.strokeStyle = 'rgba(30,33,28,0.45)';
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

/**
 * 한강 하저 Shield TBM 프리캐스트 원형 세그먼트 텍스처
 */
export function createTbmConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#474c54';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7500; i++) {
    const v = 54 + Math.floor(Math.random() * 36);
    g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = '#1d2128';
  g.lineWidth = 6;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = '#14171d';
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
 * 실제 GTX-A 벽면 조명 삼각형 빛줄기(라이트 콘) 텍스처 (IMG_0745/0746!)
 */
export function createWallLightConeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');

  g.clearRect(0, 0, 256, 256);
  const grd = g.createRadialGradient(128, 36, 4, 128, 118, 140);
  grd.addColorStop(0.0, 'rgba(255, 253, 232, 0.95)');
  grd.addColorStop(0.22, 'rgba(242, 244, 214, 0.55)');
  grd.addColorStop(0.55, 'rgba(185, 196, 168, 0.16)');
  grd.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(116, 20);
  g.lineTo(140, 20);
  g.lineTo(250, 256);
  g.lineTo(6, 256);
  g.closePath();
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 터널 상부 녹색 유도등/신호등 글로우 텍스처
 */
export function createGreenGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(180, 255, 200, 1)');
  grd.addColorStop(0.25, 'rgba(34, 224, 110, 0.78)');
  grd.addColorStop(0.6, 'rgba(16, 185, 85, 0.22)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 실제 GTX-A 콘크리트 슬래브 궤도 (IMG_0745 실사 대비 톤: 어두운 배수로 + 선명한 침목)
 */
export function createSlabTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  g.fillStyle = '#5c605c';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8000; i++) {
    const v = 68 + Math.floor(Math.random() * 40);
    g.fillStyle = `rgb(${v + 1},${v + 2},${v - 1})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // 중앙 배수 홈 (어둡게 깊이감!)
  g.fillStyle = '#242724';
  g.fillRect(224, 0, 64, 512);
  g.fillStyle = '#151715';
  g.fillRect(238, 0, 36, 512);

  // PC 침목 패널 & 팬드롤 체결 패드
  for (let y = 0; y < 512; y += 128) {
    g.fillStyle = '#6f746f';
    g.fillRect(16, y + 14, 202, 94);
    g.fillRect(294, y + 14, 202, 94);
    g.strokeStyle = '#1d201d';
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, y + 2); g.lineTo(512, y + 2); g.stroke();

    for (const rx of [102, 384]) {
      g.fillStyle = '#121518';
      g.fillRect(rx - 14, y + 30, 54, 62);
      g.fillStyle = '#474f56';
      g.fillRect(rx - 28, y + 46, 16, 28);
      g.fillRect(rx + 36, y + 46, 16, 28);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 연신내역 스타일 우드 루버 천장 텍스처 (IMG_0743!)
 */
export function createWoodCeilingTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#332b24';
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    g.fillStyle = '#8b7355';
    g.fillRect(x + 4, 0, 18, 512);
    g.fillStyle = '#6f5a42';
    g.fillRect(x + 22, 0, 4, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGtxFrontTexture(carNo = 'A701') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');

  // V86: 차체·노즈와 100% 동일한 공식 슬레이트 스틸블루(#6a93ad) 베이스! (파란색 단차 0%!)
  g.fillStyle = '#6a93ad';
  g.fillRect(0, 0, 512, 512);

  // IMG_0833 실차처럼 상단~측면 끝까지 감싸는 풀-위드 글로시 블랙 마스크 (U자 하단만 블루 턱 노출!)
  const mg = g.createLinearGradient(0, 0, 0, 420);
  mg.addColorStop(0.0, '#0d1117');
  mg.addColorStop(0.45, '#161c24');
  mg.addColorStop(1.0, '#0a0d12');
  g.fillStyle = mg;
  g.beginPath();
  g.moveTo(8, 0);
  g.lineTo(504, 0);
  g.quadraticCurveTo(506, 260, 444, 386);
  g.quadraticCurveTo(380, 434, 256, 438);
  g.quadraticCurveTo(132, 434, 68, 386);
  g.quadraticCurveTo(6, 260, 8, 0);
  g.closePath();
  g.fill();

  // 은은한 블랙 마스크 반사 하이라이트
  const sg = g.createLinearGradient(0, 0, 512, 340);
  sg.addColorStop(0.0, 'rgba(255,255,255,0.06)');
  sg.addColorStop(0.5, 'rgba(255,255,255,0.00)');
  sg.addColorStop(1.0, 'rgba(255,255,255,0.05)');
  g.fillStyle = sg;
  g.fill();

  // 상단 LED 행선 표시기 (7761 GTX A)
  g.fillStyle = 'rgba(255, 118, 42, 0.96)';
  g.font = '800 22px Pretendard, monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('7761  GTX A', 256, 52);

  // 넓은 사각 파노라마 전면 유리창 + 슬림 베젤 (IMG_0833!)
  g.strokeStyle = '#2d3540';
  g.lineWidth = 4;
  g.beginPath(); g.roundRect(48, 86, 416, 186, 18); g.stroke();
  const wg = g.createLinearGradient(0, 88, 0, 270);
  wg.addColorStop(0.0, 'rgba(130,152,174,0.34)');
  wg.addColorStop(0.45, 'rgba(42,56,72,0.72)');
  wg.addColorStop(1.0, 'rgba(16,22,30,0.92)');
  g.fillStyle = wg;
  g.beginPath(); g.roundRect(52, 90, 408, 178, 15); g.fill();

  // 대각선 싱글 대형 와이퍼 (IMG_0833 정위치!)
  g.strokeStyle = '#090b0f';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(246, 268); g.lineTo(108, 128); g.stroke();
  g.fillStyle = '#1f2630';
  g.beginPath(); g.arc(246, 268, 8, 0, Math.PI * 2); g.fill();

  // IMG_0833 중앙 가로 슬릿 라이트 하우징 (좌·우 화이트 6x3 도트 LED + 안쪽 레드 미등 + 중앙 가로 루버!)
  g.fillStyle = '#1e242c';
  g.strokeStyle = '#6b7684';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(58, 308);
  g.lineTo(454, 308);
  g.quadraticCurveTo(452, 344, 414, 366);
  g.lineTo(98, 366);
  g.quadraticCurveTo(60, 344, 58, 308);
  g.closePath();
  g.fill(); g.stroke();

  // 중앙 가로 유리/크롬 루버 바
  g.strokeStyle = 'rgba(160,174,188,0.34)';
  g.lineWidth = 1.6;
  for (let ly = 318; ly <= 358; ly += 6) {
    g.beginPath(); g.moveTo(188, ly); g.lineTo(324, ly); g.stroke();
  }

  // 화이트 도트 매트릭스 전조등 (좌·우 6x3!)
  g.fillStyle = '#f8fbff';
  for (const baseX of [86, 364]) {
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 6; col++) {
        g.beginPath();
        g.arc(baseX + col * 11.5, 324 + r * 12, 3.6, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // 안쪽 레드 도트 미등 (좌·우 3x3!)
  g.fillStyle = '#ef4444';
  for (const baseX of [162, 326]) {
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        g.beginPath();
        g.arc(baseX + col * 10, 326 + r * 11, 2.8, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // 중앙 A701 차호 (작고 선명하게)
  g.fillStyle = 'rgba(241,245,249,0.92)';
  g.font = '800 22px Pretendard, sans-serif';
  g.fillText(carNo, 256, 338);

  // 하단 블루 U-턱 (IMG_0833처럼 검은 가로 바 없이 매끈한 슬레이트 스틸블루!)
  g.fillStyle = '#6a93ad';
  g.fillRect(0, 444, 512, 68);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fillRect(0, 444, 512, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGtxSideTexture(mode = false) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');

  const isCab = mode === true || mode === 'cabR' || mode === 'cabL';
  const noseLeft = mode === 'cabL';
  const noseRight = mode === 'cabR' || mode === true;

  // V84: IMG_0758 공식 펄화이트(#f2f2ef) + 슬레이트 스틸블루(#6a93ad)
  // 1호차 비대칭: 앞쪽(전두부)만 192px + GTX-A + Door #1 + 14열 X격자 / 뒤쪽(2호차 연결부)은 2호차와 동일한 96px + 10열!
  const gtxBlue = '#6a93ad';
  g.fillStyle = '#f2f2ef';
  g.fillRect(0, 0, 1024, 256);

  const blueL = noseLeft ? 192 : 96;
  const blueR = noseRight ? 192 : 96;
  g.fillStyle = gtxBlue;
  g.fillRect(0, 0, blueL, 256);
  g.fillRect(1024 - blueR, 0, blueR, 256);

  const drawLattice = (xStart, dir, cols) => {
    const pitchX = 11;
    const pitchY = 16;
    for (let col = 0; col < cols; col++) {
      const f = col / Math.max(1, cols - 1);
      const x = xStart + dir * col * pitchX;
      const sz = Math.max(0.0, (1.0 - f) * 11.4);
      if (sz > 0.8) {
        g.fillStyle = gtxBlue;
        for (let row = -1; row < 18; row++) {
          const oy = row * pitchY + (col % 2) * (pitchY * 0.5);
          g.save();
          g.translate(x, oy);
          g.rotate(Math.PI * 0.25);
          g.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
          g.restore();
        }
      }
      if (f < 0.72) {
        g.strokeStyle = `rgba(242, 242, 239, ${(0.88 * (1.0 - f * 0.9)).toFixed(2)})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x - pitchX * 0.5, 0);
        g.lineTo(x + dir * pitchX * 2.0, 256);
        g.moveTo(x + pitchX * 0.5, 0);
        g.lineTo(x - dir * pitchX * 2.0, 256);
        g.stroke();
      }
    }
  };

  drawLattice(blueL + 2, 1, noseLeft ? 14 : 10);
  drawLattice(1024 - blueR - 2, -1, noseRight ? 14 : 10);

  // 세로 화이트 GTX-A 로고 (전두부 쪽 끝단에만, 아래→위!)
  if (noseLeft) {
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.font = '900 28px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.translate(56, 128); g.rotate(-Math.PI * 0.5);
    g.fillText('GTX-A', 0, 0);
    g.restore();
  }
  if (noseRight) {
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.font = '900 28px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.translate(968, 128); g.rotate(-Math.PI * 0.5);
    g.fillText('GTX-A', 0, 0);
    g.restore();
  }
  if (!isCab) {
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = '900 22px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.translate(48, 128); g.rotate(-Math.PI * 0.5);
    g.fillText('GTX-A', 0, 0);
    g.restore();
  }

  // 객실 창문: 1호차는 앞문(-6.80)↔중간문(0)↔뒷문(+4.825) 사이 정확한 위치!
  //   cabR(nose=1024): Door1=873(834..912), Door2=512(473..551), Door3=256(217..295)
  //   cabL(nose=0):    Door1=151(112..190), Door2=512(473..551), Door3=768(729..807)
  const winPairs = mode === 'cabR'
    ? [[118, 76], [318, 68], [394, 68], [588, 86], [700, 86]]
    : mode === 'cabL'
      ? [[238, 86], [350, 86], [562, 68], [638, 68], [830, 76]]
      : [[128, 74], [310, 72], [392, 70], [562, 70], [642, 72], [822, 74]];

  for (const [wx, ww] of winPairs) {
    g.fillStyle = '#1d242c';
    g.beginPath(); g.roundRect(wx, 94, ww, 62, 8); g.fill();
    const wg = g.createLinearGradient(0, 94, 0, 154);
    wg.addColorStop(0, 'rgba(180,204,224,0.68)');
    wg.addColorStop(0.45, 'rgba(72,100,124,0.52)');
    wg.addColorStop(1, 'rgba(24,38,52,0.88)');
    g.fillStyle = wg;
    g.beginPath(); g.roundRect(wx + 4, 98, ww - 8, 54, 6); g.fill();
  }

  // 하단 A701 차호 (1호차!)
  if (isCab) {
    g.fillStyle = '#1e293b';
    g.font = '700 13px Pretendard, sans-serif';
    g.textAlign = 'center';
    g.fillText('A701', noseRight ? 632 : 392, 198);
  }

  g.fillStyle = 'rgba(15, 23, 42, 0.16)';
  g.fillRect(0, 238, 1024, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStationNamePlaque(station, prevSt, nextSt) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 256);

  // V30: 재정 구간(수서 X108 ~ 동탄 X111)은 IMG_0835 둥근 타원 캡슐 + 다크 차콜 양쪽 바 양식!
  if (station.z >= 14600) {
    // 좌·우 둥근 다크 차콜 바
    g.fillStyle = '#2b2f34';
    g.beginPath(); g.roundRect(14, 78, 250, 100, 50); g.fill();
    g.beginPath(); g.roundRect(760, 78, 250, 100, 50); g.fill();

    // 중앙 굵은 마젠타/플럼 테두리 화이트 타원 캡슐
    g.fillStyle = '#8b3f74';
    g.beginPath(); g.roundRect(228, 36, 568, 184, 92); g.fill();
    g.fillStyle = '#f8fafc';
    g.beginPath(); g.roundRect(244, 52, 536, 152, 76); g.fill();

    // 진보라 원형 역번호 뱃지 (X108 등)
    g.fillStyle = '#632b4f';
    g.beginPath(); g.arc(328, 128, 52, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f8fafc';
    g.font = '800 32px Pretendard, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(station.code, 328, 130);

    // 한글·영문 역명
    g.fillStyle = '#111827';
    g.font = '900 72px Pretendard, sans-serif';
    g.fillText(station.name, 545, 114);
    g.fillStyle = '#374151';
    g.font = '600 28px Pretendard, sans-serif';
    g.fillText(station.en, 545, 168);

    // 좌측 (다음/이전) 안내
    if (nextSt) {
      g.fillStyle = '#e5e7eb';
      g.font = '700 30px Pretendard, sans-serif';
      g.textAlign = 'left';
      g.fillText(`← ${nextSt.name}`, 46, 116);
      g.font = '500 18px Pretendard, sans-serif';
      g.fillStyle = '#9ca3af';
      g.fillText(nextSt.en, 78, 146);
      g.fillStyle = '#e5e7eb';
      g.beginPath(); g.arc(196, 118, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1f2937';
      g.font = '800 14px Pretendard, sans-serif';
      g.textAlign = 'center';
      g.fillText(nextSt.code, 196, 120);
    }
    if (prevSt) {
      g.fillStyle = '#e5e7eb';
      g.font = '700 30px Pretendard, sans-serif';
      g.textAlign = 'right';
      g.fillText(`${prevSt.name} →`, 978, 116);
      g.font = '500 18px Pretendard, sans-serif';
      g.fillStyle = '#9ca3af';
      g.fillText(prevSt.en, 946, 146);
      g.fillStyle = '#e5e7eb';
      g.beginPath(); g.arc(828, 118, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1f2937';
      g.font = '800 14px Pretendard, sans-serif';
      g.textAlign = 'center';
      g.fillText(prevSt.code, 828, 120);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // 민자 구간 (운정중앙 X101 ~ 삼성 X107): 기존 말풍선형 유지!
  g.fillStyle = '#25262a';
  g.fillRect(0, 72, 1024, 114);

  g.fillStyle = '#9A6292';
  g.beginPath();
  g.roundRect(280, 26, 464, 196, 98);
  g.fill();
  g.beginPath();
  g.moveTo(486, 212); g.lineTo(538, 212); g.lineTo(512, 248); g.closePath();
  g.fill();

  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.roundRect(292, 38, 440, 172, 86);
  g.fill();
  g.beginPath();
  g.moveTo(492, 204); g.lineTo(532, 204); g.lineTo(512, 232); g.closePath();
  g.fill();

  g.fillStyle = '#111827';
  g.font = '900 72px Pretendard, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(station.name, 512, 108);
  g.fillStyle = '#475569';
  g.font = '700 26px Pretendard, sans-serif';
  g.fillText(`${station.code} · ${station.en}`, 512, 166);

  g.fillStyle = '#e2e8f0';
  g.font = '700 32px Pretendard, sans-serif';
  g.textAlign = 'left';
  if (prevSt) g.fillText(`← ${prevSt.name}`, 36, 129);
  g.textAlign = 'right';
  if (nextSt) g.fillText(`${nextSt.name} →`, 988, 129);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSuseoOverheadSignTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#202226';
  g.fillRect(0, 0, 1024, 192);
  g.strokeStyle = '#3f444c';
  g.lineWidth = 4;
  g.strokeRect(4, 4, 1016, 184);

  g.fillStyle = '#ffffff';
  g.font = '700 64px Pretendard, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('←', 36, 96);

  // GTX-A 원형 로고
  g.fillStyle = '#9A4882';
  g.beginPath(); g.arc(158, 96, 46, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.font = '900 26px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.fillText('GTX', 158, 84);
  g.font = '800 24px Pretendard, sans-serif';
  g.fillText('A', 158, 114);

  g.textAlign = 'left';
  g.font = '800 46px Pretendard, sans-serif';
  g.fillText('성남 · 동탄', 228, 78);
  g.fillStyle = '#cbd5e1';
  g.font = '500 24px Pretendard, sans-serif';
  g.fillText('Seongnam · Dongtan', 230, 126);

  // SRT 박스 + 화살표
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(816, 62, 106, 68, 8); g.fill();
  g.fillStyle = '#4f1e37';
  g.font = '900 32px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.fillText('SRT', 869, 98);
  g.fillStyle = '#ffffff';
  g.font = '700 62px Pretendard, sans-serif';
  g.fillText('↑', 964, 96);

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

/**
 * 실제 GTX-A 대곡/킨텍스역 스크린도어 텍스처 (IMG_0747 / IMG_0748!)
 */
export function createPsdDoorTexture(doorNum = '7-2', isSliding = true) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');

  // 어두운 유리 배경
  g.fillStyle = 'rgba(18, 24, 32, 0.72)';
  g.fillRect(0, 0, 256, 512);

  // 유리 반사 하이라이트
  const rg = g.createLinearGradient(0, 0, 256, 280);
  rg.addColorStop(0, 'rgba(220,235,250,0.22)');
  rg.addColorStop(0.5, 'rgba(255,255,255,0.04)');
  rg.addColorStop(1, 'rgba(200,220,240,0.16)');
  g.fillStyle = rg;
  g.fillRect(14, 14, 228, 484);

  // 외곽 실버 알루미늄 프레임
  g.strokeStyle = '#cbd5e1';
  g.lineWidth = 18;
  g.strokeRect(9, 9, 238, 494);

  // 핑크-마젠타 수직 포인트 프레임 (IMG_0748!)
  if (isSliding) {
    g.fillStyle = '#c86da8';
    g.fillRect(0, 0, 14, 512);
  }

  // 중앙 회색 안전띠 + 도어 번호
  g.fillStyle = '#9ca3af';
  g.fillRect(18, 260, 220, 42);
  g.fillStyle = '#111827';
  g.font = '800 22px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(doorNum, 128, 281);

  // 적색 비상 가로 띠 (IMG_0748!)
  g.fillStyle = '#dc2626';
  g.fillRect(18, 370, 220, 14);

  // 하단 노란 발 빠짐 주의 / 무리한 승하차 금지 스티커
  if (isSliding) {
    g.fillStyle = '#facc15';
    g.fillRect(26, 424, 204, 60);
    g.strokeStyle = '#111827';
    g.lineWidth = 3;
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

/**
 * 스크린도어 고정 유리벽 전용 텍스처 (가로 늘어남/문 스티커 중복 제로!)
 */
export function createPsdFixedGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(20, 26, 34, 0.52)';
  g.fillRect(0, 0, 512, 256);

  // 수직 알루미늄 멀리언 (4칸 균등 분할)
  g.fillStyle = '#cbd5e1';
  for (let x = 0; x <= 512; x += 128) {
    g.fillRect(x - 4, 0, 8, 256);
  }
  // 상단 핑크-마젠타 / 하단 실버 프레임
  g.fillStyle = '#c86da8';
  g.fillRect(0, 0, 512, 12);
  g.fillStyle = '#cbd5e1';
  g.fillRect(0, 240, 512, 16);
  // 중앙 적색 안전선
  g.fillStyle = '#dc2626';
  g.fillRect(0, 178, 512, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


// V11: 대곡역 승강장 화강석 타일 바닥 (IMG_0749/0750)
export function createGraniteTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#c8ccd0';
  g.fillRect(0, 0, 512, 512);
  // 미세 화강석 반점
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const v = 165 + Math.floor(Math.random() * 55);
    g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    g.fillRect(x, y, 2, 2);
  }
  // 타일 줄눈 (8x8)
  g.strokeStyle = 'rgba(70,76,84,0.32)';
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

// V11: 대곡역 금속 벽면 패널 + 노란 출구 강조벽 / 주황 소화전 (IMG_0749)
export function createPlatformWallPanelTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#9aa0a6';
  g.fillRect(0, 0, 1024, 256);
  // 세로/가로 알루미늄 복합 패널 이음선
  g.strokeStyle = '#4f555c';
  g.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
  }
  // 우측 노란색 '나가는 곳' 포인트 월 (IMG_0749!)
  g.fillStyle = '#eab308';
  g.fillRect(790, 0, 175, 256);
  g.fillStyle = '#18181b';
  g.font = '900 28px Pretendard, sans-serif';
  g.textAlign = 'center';
  g.fillText('나가는 곳', 878, 128);
  g.font = '700 16px Pretendard, sans-serif';
  g.fillText('Exit · B8', 878, 158);
  // 주황색 소화전 캐비닛 (IMG_0749!)
  g.fillStyle = '#ea580c';
  g.fillRect(710, 48, 66, 178);
  g.strokeStyle = '#9a3412';
  g.lineWidth = 3;
  g.strokeRect(710, 48, 66, 178);
  g.fillStyle = '#fff7ed';
  g.font = '700 11px Pretendard, sans-serif';
  g.fillText('소화전', 743, 138);
  // 상단 밝은 간접등 반사
  const topGrad = g.createLinearGradient(0, 0, 0, 38);
  topGrad.addColorStop(0, 'rgba(255,255,255,0.55)');
  topGrad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = topGrad;
  g.fillRect(0, 0, 1024, 38);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// V11: 대곡역 PSD 상단 화이트 역명 헤더 띠 (IMG_0749!)
export function createPsdHeaderBannerTexture(station, prevSt = null, nextSt = null) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f1f5f9';
  g.fillRect(0, 0, 1024, 106);
  // 하단 마젠타 포인트 라인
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
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOpenDoorInteriorTexture() {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 256;
  const g = c.getContext('2d');
  // 밝은 주백색 LED 실내조명 + 천장
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#fffef5');
  bg.addColorStop(0.28, '#dbeafe');
  bg.addColorStop(0.62, '#93c5fd');
  bg.addColorStop(0.75, '#475569');
  bg.addColorStop(1, '#64748b');
  g.fillStyle = bg;
  g.fillRect(0, 0, 160, 256);
  // 좌·우 스카이블루 시트 끝자락
  g.fillStyle = '#3b82f6';
  g.fillRect(8, 128, 34, 72);
  g.fillRect(118, 128, 34, 72);
  // 중앙 스테인리스 손잡이 봉
  g.fillStyle = '#e2e8f0';
  g.fillRect(76, 16, 8, 224);
  // 바닥 안전선
  g.fillStyle = '#facc15';
  g.fillRect(0, 236, 160, 12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// V61: 실차 렌더링(IMG_0871) 1:1 재현 양개형 GTX-A 출입문 텍스처 (256×512)
export function createGtxDoorLeafTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');

  // 다크 차콜 외곽 문틀 프레임 (실차 특유의 슬림한 음영 테두리)
  g.fillStyle = '#252c36';
  g.fillRect(0, 0, 256, 512);

  // 문짝 본체 (부드러운 화이트-실버 메탈)
  const bg = g.createLinearGradient(0, 0, 256, 0);
  bg.addColorStop(0, '#dde4ec');
  bg.addColorStop(0.5, '#f2f6fa');
  bg.addColorStop(1, '#d8e0e8');
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(10, 8, 236, 486, 6); g.fill();

  // 상단 아이코닉 마젠타 헤더 띠 (IMG_0871!)
  const mg = g.createLinearGradient(0, 10, 0, 42);
  mg.addColorStop(0, '#dc359a');
  mg.addColorStop(1, '#a92273');
  g.fillStyle = mg;
  g.fillRect(14, 10, 228, 30);

  // V66: 실차(IMG_0875) 단개형(1짝) 플러그 도어 — 중앙 세로 줄 완전 제거!

  // 좌·우 도어 하단 미세 음영 & 하단 은색 슬라이딩 레일 트랙
  g.fillStyle = '#9aa5b4';
  g.fillRect(4, 492, 248, 12);
  g.fillStyle = '#475569';
  g.fillRect(0, 504, 256, 8);

  // 옆 객실 창문과 수평 일치하는 단일/양개 라운드 코너 반사 유리창 (고무 패킹 + 객실 조명!)
  g.fillStyle = '#1f2937';
  g.beginPath(); g.roundRect(84, 112, 88, 172, 18); g.fill();
  const wg = g.createLinearGradient(80, 114, 176, 280);
  wg.addColorStop(0, 'rgba(220,242,255,0.82)');
  wg.addColorStop(0.38, 'rgba(104,162,210,0.58)');
  wg.addColorStop(0.78, 'rgba(30,54,78,0.88)');
  wg.addColorStop(1, 'rgba(18,32,46,0.94)');
  g.fillStyle = wg;
  g.beginPath(); g.roundRect(92, 120, 72, 156, 13); g.fill();
  // 대각선 유리 하이라이트 반사
  g.strokeStyle = 'rgba(255,255,255,0.34)';
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(92, 158); g.lineTo(122, 126); g.stroke();
  g.beginPath(); g.moveTo(135, 184); g.lineTo(164, 146); g.stroke();

  // 하단 좌측 작은 빨간 비상 개폐 표시 (IMG_0871 디테일!)
  g.fillStyle = '#e11d48';
  g.beginPath(); g.roundRect(24, 434, 14, 22, 3); g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
