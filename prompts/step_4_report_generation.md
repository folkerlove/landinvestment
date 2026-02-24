# Step 4 — 리포트(HTML→PDF) 생성 파이프라인(Claude Code용)

## 목표
- 케이스 데이터를 바탕으로 HTML 리포트 생성
- Playwright로 PDF 렌더링
- 파일 저장(S3 호환 인터페이스; 로컬 스텁 가능)
- reports 테이블 업데이트(success/failed)

## 요구
- 작업큐 worker 프로세스 분리
- 실패 재시도(최대 3회)
- 리포트에 기준일/출처/고지문 자동 삽입

## 산출물
- GET /api/public/reports/:id/download로 PDF 제공
- admin에서 리포트 재생성 버튼

## 테스트
- 리포트 생성 통합 테스트(스텁 스토리지)
