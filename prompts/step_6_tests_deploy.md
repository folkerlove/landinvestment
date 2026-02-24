# Step 6 — 테스트/배포/운영(Claude Code용)

## 목표
- 최소 테스트 묶음(e2e)
- 환경변수 정리
- 배포 스크립트(예: Docker build)
- 에러 추적(Sentry 등) 연결 지점 마련

## 요구
- /api/health
- /api/metrics(선택)
- 외부 API 호출을 위한 타임아웃/재시도/서킷브레이커

## 산출물
- README에 로컬 실행/배포 방법
- 운영 체크리스트(키 회전, 백업, 로그 보관)
