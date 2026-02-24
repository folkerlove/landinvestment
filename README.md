# 토지소유주 대상 ‘개발 가능성/리스크’ 리포트 웹서비스 — 문서/프롬프트 팩 (Claude Code용)

기준일: 2026-02-21 (UTC)

이 폴더는 **Claude Code(클로드 코드)**로 MVP를 빠르게 구현하기 위한 **기초 문서(요구사항/설계/스펙)**와 **단계별 프롬프트**를 묶어둔 패키지입니다.

## 1) 권장 개발 순서(Claude Code 실행 순서)
1. `CLAUDE.md`를 리포지토리 루트에 복사
2. `docs/01_PRD.md` → 제품 목표/범위 이해
3. `prompts/step_1_scaffold.md`로 프로젝트 스캐폴딩 생성
4. `prompts/step_2_backend_db_api.md`로 DB/API 뼈대 생성
5. `prompts/step_3_frontend_map_intake.md`로 지도/접수 UX 구현
6. `prompts/step_4_report_generation.md`로 HTML→PDF 리포트 생성 파이프라인 구현
7. `prompts/step_5_admin_console.md`로 관리자(케이스 관리) 기능 구현
8. `prompts/step_6_tests_deploy.md`로 테스트/배포/관측(로그/지표) 정리

## 2) MVP 목표(한 줄)
**토지소유주가 주소/지번만 입력하면 9,900~29,900원 소액 결제로 ‘규제/리스크 요약 + 다음 액션’이 포함된 3~10장 PDF 리포트를 즉시(또는 수 분 내) 받는 웹서비스**

## 3) 이 팩이 가정하는 기술스택
- Front: Next.js(React) + TypeScript + Tailwind
- Back: NestJS(또는 FastAPI로 대체 가능) + PostgreSQL(PostGIS)
- Map: VWorld(타일/WMS/WFS) + OpenLayers(권장)
- Jobs: Redis + BullMQ
- Files: S3 호환 스토리지
- PDF: Playwright 기반 HTML→PDF

> 스택은 문서에 고정값이 아니라 “MVP를 빨리 만들기 위한 기본안”입니다.

## 4) 문서 목록
- `docs/01_PRD.md` 제품요구사항(PRD)
- `docs/02_MVP_SCOPE.md` MVP 범위/우선순위
- `docs/03_USER_FLOWS.md` 사용자 플로우
- `docs/04_DATA_MODEL.md` 데이터 모델(Postgres)
- `docs/05_API_SPEC.md` API 스펙(OpenAPI 초안)
- `docs/06_INTEGRATIONS.md` 공공데이터/VWorld 연동 설계
- `docs/07_REPORT_TEMPLATE.md` 리포트(HTML/PDF) 템플릿
- `docs/08_SECURITY_PRIVACY.md` 보안/개인정보 가이드
- `docs/09_OBSERVABILITY.md` 관측/지표/평가 루프
- `docs/10_COMPETITOR_INSIGHTS.md` 유사 서비스/인사이트

- `prompts/` : Claude Code에 바로 붙여넣는 프롬프트
  - (추가) `prompts/step_2b_payments_membership.md` : 소액 결제형(9,900~29,900) 결제/회원/권한 구현

## 5) 사용 시 주의
- 디지털콘텐츠(리포트) 특성상 **청약철회/환불 정책**을 반드시 고지하고, ‘제공 개시’ 정의(예: 결제 후 다운로드 링크 발급/열람 시점)를 약관·UI에 반영하세요. (전자상거래법 제17조 관련)
- 공공데이터/VWorld는 **이용약관/호출량/키 관리**가 중요합니다. 키는 절대 프론트에 노출하지 말고 서버에서 프록시 호출하세요.
- 리포트는 “참고자료” 고지를 기본 탑재하고, 근거 데이터(출처/기준일)를 자동 첨부하세요.
