# GTX-A 3D 대심도 철도 시뮬레이터 (`rail-sim-3d`)

Three.js WebGL 기반으로 제작한 **GTX-A 대심도(운정중앙~동탄)** 3D 철도 운전 시뮬레이터 프로젝트입니다.

## 주요 특징
- **연속 3D 압출 선로 (`TubeGeometry` + 리본 `BufferGeometry`)**: 곡선·구배에서도 선로 찢어짐/단절 제로
- **국가철도공단 공식 철도거리표 반영**: 운정중앙(0.6) ~ 동탄(81.1km), 창릉·삼성 무정차 통과 포함
- **좌측통행 고증**: 맞은편 GTX-A EMU-180 3D 입체 열차가 우측 선로(+4.3m)에서 듀얼 전조등·LED 행선표시기와 함께 교행
- **실제 대심도 지하 정거장**: 콘크리트 천장·리니어 LED 조명·고해상도 역명판(`CanvasTexture`)·노선색 풀스크린도어(PSD) 개폐 애니메이션
- **절차적 Web Audio 사운드**: SiC-VVVF 인버터, 터널 공명, 레일 이음새, 투톤 에어혼, 공기제동, 안내방송 차임

## GitHub 없이 1분 만에 폰에서 여는 법 (무료)
1. ZIP 압축을 푼 `rail-sim-3d` 폴더를 준비합니다.
2. [Netlify Drop](https://app.netlify.com/drop) 또는 **Cloudflare Pages Direct Upload**에 폴더를 그대로 드래그 앤 드롭합니다.
3. 바로 생성된 `https://...` 주소를 아이폰/아이폰 듀오 Safari에서 열면 60fps 3D WebGL로 바로 플레이할 수 있습니다!
   *(ES 모듈 `type="module"` 때문에 로컬 파일 더블클릭 대신 웹 서버/호스팅에서 열어야 합니다.)*
