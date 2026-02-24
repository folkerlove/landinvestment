# Step 1 — 스캐폴딩 생성(Claude Code용)

다음 요구로 모노레포(또는 단일 repo)를 생성해줘.

## 요구
- Front: Next.js + TypeScript + TailwindCSS
- Back: NestJS + TypeScript
- DB: PostgreSQL (docker-compose)
- Redis: docker-compose
- 공통: ESLint/Prettier, env 샘플(.env.example)

## 디렉토리 구조 제안
- /apps/web
- /apps/api
- /packages/shared
- /infra/docker-compose.yml

## 필수 엔드포인트
- GET /api/health

## 관측(최소)
- api에 request_id 미들웨어
- pino(또는 winston) 로거

## 결과물
- 실행 방법: `docker compose up -d` + 각 앱 실행
- 간단한 smoke test
