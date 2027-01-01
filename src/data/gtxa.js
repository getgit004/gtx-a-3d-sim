/**
 * 국가철도공단 공식 철도거리표 기반 GTX-A 노선 데이터
 * 통행방향: 좌측통행 (진행방향 기준 맞은편 열차는 오른쪽 선로 +4.3m)
 * 실제 현대로템 EMU-180 (19.5m x 3.05m x 3.7m, 단문형 광폭 플러그인 도어, TVM430)
 */
export const GTX_A_SPEC = {
  id: 'gtx_a',
  name: 'GTX-A',
  fullName: '수도권 광역급행철도 A노선',
  trainModel: 'EMU-180 (8량 1편성 · 4M4T)',
  colorHex: '#9A6292',
  accentHex: '#C4B5FD',
  maxSpeed: 180,        // km/h (설계 최고 198, 영업 180)
  // 역간 거리(2.1~2.8km 스케일)에 맞춰 경쾌한 고속 가감속으로 튜닝 (0->180 약 21초)
  accel: 1.95,          // m/s²
  powerSpeed: 105,      // km/h (정출력 전환)
  brakeDecel: 2.05,     // m/s² (상용 최대 제동)
  ebDecel: 2.85,        // m/s² (비상 제동)
  dragA: 0.012,
  dragB: 0.00032,
  dragC: 0.000018,
  leftHandTraffic: true,
  oppositeTrackOffset: 4.3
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

/**
 * 역 구내(straight: true)에서는 곡률/구배를 완전히 0으로 고정해서
 * 180m 승강장·스크린도어·선로가 수학적으로 100% 평행하도록 보장!
 */
export const TRACK_SEGMENTS = [
  { end: 360,   curve: 0.0,      grade: 0,   limit: 120, zone: '운정중앙역 구내',          straight: true },
  { end: 1840,  curve: -0.00028, grade: -16, limit: 180, zone: '파주 대심도 터널 (내리막)' },
  { end: 2320,  curve: 0.0,      grade: 0,   limit: 120, zone: '킨텍스역 구내',            straight: true },
  { end: 4040,  curve: 0.00032,  grade: -10, limit: 180, zone: '고양 심부 TBM 터널' },
  { end: 4520,  curve: 0.0,      grade: 0,   limit: 120, zone: '대곡역 구내',              straight: true },
  { end: 7140,  curve: -0.00034, grade: -14, limit: 180, zone: '창릉-연신내 대심도 구간' },
  { end: 7620,  curve: 0.0,      grade: 0,   limit: 120, zone: '연신내역 구내',            straight: true },
  { end: 9820,  curve: 0.00028,  grade: 12,  limit: 180, zone: '은평-종로 하부 터널' },
  { end: 10340, curve: 0.0,      grade: 0,   limit: 110, zone: '서울역(GTX) 대심도',       straight: true },
  { end: 14340, curve: -0.00026, grade: -14, limit: 180, zone: '한강 하저 터널 · 강남 대심도' },
  { end: 14840, curve: 0.0,      grade: 0,   limit: 120, zone: '수서역 구내',              straight: true },
  { end: 17140, curve: 0.00024,  grade: 10,  limit: 180, zone: '율현 터널 (수서~성남)' },
  { end: 17640, curve: 0.0,      grade: 0,   limit: 120, zone: '성남역 구내',              straight: true },
  { end: 19940, curve: -0.00022, grade: -8,  limit: 180, zone: '율현 터널 (성남~구성)' },
  { end: 20440, curve: 0.0,      grade: 0,   limit: 120, zone: '구성역 구내',              straight: true },
  { end: 22700, curve: 0.00020,  grade: 6,   limit: 180, zone: '율현 터널 (구성~동탄)' },
  { end: 23350, curve: 0.0,      grade: 0,   limit: 110, zone: '동탄역(종착) 구내',        straight: true }
];
