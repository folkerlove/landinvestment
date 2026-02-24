# Step 5 — 관리자 콘솔(Claude Code용)

## 목표
- 케이스 목록/상세
- 상태 변경
- 내부 메모
- 리포트 재생성

## 요구
- 간단한 인증(비밀번호 기반 + env 설정)이라도 MVP에 포함
- 관리자만 접근 가능하도록 미들웨어

## 화면
- /admin/login
- /admin/cases
- /admin/cases/[id]

## 관측
- 누가 언제 상태를 바꿨는지 audit 로그(간단히 DB 테이블 또는 append log)
