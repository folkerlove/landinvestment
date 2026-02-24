# Step 2 — 백엔드(DB/API) 뼈대(Claude Code용)

## 목표
- 케이스 생성/조회
- 파일 업로드(메타 저장)
- 리포트 생성 작업큐(queued 상태로만)

## 구현 요구
1) PostgreSQL 스키마를 migration으로 작성
   - users, cases, case_files, reports, external_snapshots
2) Public API
   - POST /api/public/cases
   - GET /api/public/cases/:id (토큰 방식)
3) Admin API
   - GET /api/admin/cases
   - PATCH /api/admin/cases/:id
4) BullMQ(또는 대안)로 report job queue 생성
   - POST /api/public/cases/:id/report → job enqueue

## 평가 루프(로그)
- 케이스 생성 시 로그
- job enqueue 시 로그
- DB 쿼리 에러 시 request_id 포함

## 테스트
- e2e 테스트 2개(케이스 생성/조회)
