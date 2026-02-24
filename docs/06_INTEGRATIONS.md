# 외부 데이터/지도 연동 설계

기준일: 2026-02-21 (UTC)

## 1) 공공데이터포털 — 토지이용규제정보서비스(OpenAPI)
- 데이터셋(안내 페이지): https://www.data.go.kr/data/15058410/openapi.do
- 메타: REST / XML, 무료, 트래픽(개발 1,000 등) 표기 [Source](https://www.data.go.kr/data/15058410/openapi.do?recommendDataYn=Y)

### 설계 원칙
- 프론트 직접호출 금지(키 노출)
- 서버에서 호출 후 `external_snapshots`에 저장(기준일 고정)
- 실패 시: 캐시된 마지막 결과 + ‘최신 조회 실패’ 배너

## 2) 국토교통부 — 토지이용계획정보(WMS/WFS/속성)
- 데이터셋(안내 페이지): https://www.data.go.kr/data/15123973/openapi.do
- 전국 범위, JSON+XML 표기 [Source](https://www.data.go.kr/data/15123973/openapi.do?recommendDataYn=Y)

## 3) VWorld 오픈API
- 가이드: https://www.vworld.kr/dtna/dtna_guide_s001.do
- WMS/WFS 요청 URL 예시와 인증키 발급 안내 포함 [Source](https://www.vworld.kr/dtna/dtna_guide_s001.do)

### 지도 구현 권장
- OpenLayers로 WMS/WFS 레이어 오버레이
- 대상지 경계/버퍼/측정은 클라이언트에서 1차(정확도는 ‘참고용’)

## 4) 운영 체크리스트
- API 키 회전/폐기 프로세스 문서화
- 호출량 제한 및 백오프
- 외부 장애 시 사용자 메시지(정직하게)
