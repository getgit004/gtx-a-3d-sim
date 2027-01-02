/**
 * 국가철도공단 공식 철도거리표 기반 GTX-A 노선 데이터 (V4)
 * Three.js 오른손 좌표계(+Z 전방) 기준:
 *   +X = 화면 왼쪽,  -X = 화면 오른쪽
 * 한국 좌측통행: 본선(우리 열차)은 왼쪽(0), 맞은편 상행 열차는 오른쪽(-4.3m)!
 */
export const GTX_A_SPEC = {
  id: 'gtx_a',
  name: 'GTX-A',
  fullName: '수도권 광역급행철도 A노선',
  trainModel: 'EMU-180 (A019 · 8량 1편성)',
  colorHex: '#2496DF',
  magentaHex: '#B83B8E',
  maxSpeed: 180,
  designMaxSpeed: 198,
  accel: 1.95,
  powerSpeed: 105,
  brakeDecel: 2.05,
  ebDecel: 2.85,
  dragA: 0.012,
  dragB: 0.00032,
  dragC: 0.000018,
  leftHandTraffic: true,
  oppositeTrackOffset: -4.3 // +Z 전방 기준 -X가 오른쪽 = 진짜 좌측통행!
};

export const GTX_A_STATIONS = [
  { id: 'unjeong',    code: 'X101', name: '운정중앙', en: 'Unjeongjungang',   officialKm: 0.6,  z: 0,     stop: false, skip: false, transfers: [] },
  { id: 'kintex',     code: 'X102', name: '킨텍스',   en: 'KINTEX',           officialKm: 6.7,  z: 2100,  stop: true,  skip: false, transfers: [] },
  { id: 'daegok',     code: 'X103', name: '대곡',     en: 'Daegok',           officialKm: 13.6, z: 4300,  stop: true,  skip: false, transfers: [{ l: '3', c: '#EF7C1C' }, { l: '경의', c: '#77C4A3' }, { l: '서해', c: '#81A914' }] },
  { id: 'changneung', code: 'X104', name: '창릉',     en: 'Changneung (통과)', officialKm: 19.2, z: 5900,  stop: false, skip: true,  transfers: [] },
  { id: 'yeonsinnae', code: 'X105', name: '연신내',   en: 'Yeonsinnae',       officialKm: 23.5, z: 7400,  stop: true,  skip: false, transfers: [{ l: '3', c: '#EF7C1C' }, { l: '6', c: '#CD7C2F' }] },
  { id: 'seoul',      code: 'X106', name: '서울역',   en: 'Seoul Station',    officialKm: 32.9, z: 10100, stop: true,  skip: false, transfers: [{ l: '1', c: '#0052A4' }, { l: '4', c: '#00A5DE' }, { l: '공항', c: '#0090D2' }, { l: 'KTX', c: '#1E58D8' }] },
  { id: 'samseong',   code: 'X107', name: '삼성',     en: 'Samseong (통과)',  officialKm: 42.5, z: 12700, stop: false, skip: true,  transfers: [{ l: '2', c: '#00A84D' }] },
  { id: 'suseo',      code: 'X108', name: '수서',     en: 'Suseo',            officialKm: 48.3, z: 14600, stop: true,  skip: false, transfers: [{ l: '3', c: '#EF7C1C' }, { l: '수인', c: '#F5A200' }, { l: 'SRT', c: '#7C1E4A' }] },
  { id: 'seongnam',   code: 'X109', name: '성남',     en: 'Seongnam',         officialKm: 59.0, z: 17400, stop: true,  skip: false, transfers: [{ l: '경강', c: '#003DA5' }] },
  { id: 'guseong',    code: 'X110', name: '구성',     en: 'Guseong',          officialKm: 69.9, z: 20200, stop: true,  skip: false, transfers: [{ l: '수인', c: '#F5A200' }] },
  { id: 'dongtan',    code: 'X111', name: '동탄',     en: 'Dongtan',          officialKm: 81.1, z: 23000, stop: true,  skip: false, transfers: [{ l: 'SRT', c: '#7C1E4A' }] }
];

export const TRACK_LENGTH = 23350;

// 한강 하저 Shield TBM 구간 (서울역~삼성역)
export const TBM_ZONES = [{ start: 10850, end: 12350 }];

export const TRACK_SEGMENTS = [
  { end: 360,   curve: 0.0,      grade: 0,   limit: 120, zone: '운정중앙역 구내 (NATM)',      straight: true },
  { end: 1840,  curve: -0.00024, grade: -16, limit: 180, zone: '파주 NATM 터널 (내리막)' },
  { end: 2320,  curve: 0.0,      grade: 0,   limit: 120, zone: '킨텍스역 구내',              straight: true },
  { end: 4040,  curve: 0.00028,  grade: -10, limit: 180, zone: '고양 NATM 대심도 터널' },
  { end: 4520,  curve: 0.0,      grade: 0,   limit: 120, zone: '대곡역 구내',                straight: true },
  { end: 7140,  curve: -0.00030, grade: -14, limit: 180, zone: '창릉-연신내 NATM 구간' },
  { end: 7620,  curve: 0.0,      grade: 0,   limit: 120, zone: '연신내역 구내',              straight: true },
  { end: 9820,  curve: 0.00026,  grade: 12,  limit: 180, zone: '은평-종로 NATM 터널' },
  { end: 10340, curve: 0.0,      grade: 0,   limit: 110, zone: '서울역(GTX) 대심도',         straight: true },
  { end: 10850, curve: -0.00020, grade: -16, limit: 180, zone: '서울-한강 NATM 접근' },
  { end: 12350, curve: -0.00018, grade: -12, limit: 180, zone: '한강 하저 Shield TBM 구간' },
  { end: 14340, curve: 0.00018,  grade: 10,  limit: 180, zone: '강남 NATM 대심도 터널' },
  { end: 14840, curve: 0.0,      grade: 0,   limit: 120, zone: '수서역 구내 (TVM430 전환)',  straight: true },
  { end: 17140, curve: 0.00022,  grade: 10,  limit: 170, zone: '율현 NATM 터널 (수서~성남)' },
  { end: 17640, curve: 0.0,      grade: 0,   limit: 120, zone: '성남역 구내',                straight: true },
  { end: 19940, curve: -0.00020, grade: -8,  limit: 170, zone: '율현 NATM 터널 (성남~구성)' },
  { end: 20440, curve: 0.0,      grade: 0,   limit: 120, zone: '구성역 구내',                straight: true },
  { end: 22700, curve: 0.00018,  grade: 6,   limit: 170, zone: '율현 NATM 터널 (구성~동탄)' },
  { end: 23350, curve: 0.0,      grade: 0,   limit: 110, zone: '동탄역(종착) 구내',          straight: true }
];

// 수서역(X108) 중앙 섬식 승강장 진입·진출 완만한 S자 확폭 곡선 (IMG_0836!)
// 평행 복선(4.3m) -> S자 확폭 -> 중심 간격 12.1m(폭 ~8.2m 섬식) -> S자 합류
export function getSuseoFlare(z) {
  const inStart = 14250, inEnd = 14450;
  const outStart = 14640, outEnd = 14840;
  const maxFlare = 3.9;
  if (z <= inStart || z >= outEnd) return 0;
  if (z >= inEnd && z <= outStart) return maxFlare;
  if (z < inEnd) {
    const t = (z - inStart) / (inEnd - inStart);
    return maxFlare * 0.5 * (1 - Math.cos(Math.PI * t));
  }
  const t = (z - outStart) / (outEnd - outStart);
  return maxFlare * 0.5 * (1 + Math.cos(Math.PI * t));
}
