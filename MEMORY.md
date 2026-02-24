# 작업 기억 — LandInsight 프로젝트

## 마지막 업데이트: 2026-02-25

---

## 프로젝트 개요
- **토지소유주 대상 개발 가능성/리스크 리포트 웹서비스**
- GitHub: https://github.com/folkerlove/urban-planning-develop.git
- 브랜치: `master` (로컬) → `main` (원격)

---

## 완료된 작업 (Step 1~6 + 추가)

### Step 1: 모노레포 스캐폴딩
- npm workspaces: `apps/api`, `apps/web`, `packages/shared`
- TypeScript, ESLint, Prettier, .gitignore, .env.example
- Docker Compose: PostGIS 16 + Redis 7

### Step 2: 백엔드 DB/API (apps/api — NestJS)
- 9개 엔티티: users, products, orders, payments, cases, case_files, external_snapshots, reports, entitlements
- Public API: cases CRUD, report 요청, products 목록
- Admin API: cases 관리 (Bearer token 인증)
- BullMQ report-generation 큐
- `tsconfig.json`에 `strictPropertyInitialization: false` 설정

### Step 3: 프론트엔드 (apps/web — Next.js 14)
- /intake 페이지 (폼 검증)
- /cases/[id] (토큰 기반 접근)
- /admin/login, /admin/cases, /admin/cases/[id]
- MapStub 컴포넌트 (VWorld/OpenLayers 인터페이스 준비)
- API 클라이언트: lib/api.ts, lib/admin-api.ts

### Step 4: 리포트 생성 파이프라인
- HTML 리포트 템플릿 (요약, 규제 체크리스트, 다음 단계, 면책조항)
- BullMQ 워커 + Playwright PDF (HTML 폴백)
- StorageService (로컬 파일시스템, S3 인터페이스 준비)

### Step 5: 관리자 콘솔
- AuditLog 엔티티/서비스
- 관리자 로그인, 케이스 목록/상세, 메모, 리포트 재생성

### Step 6: 테스트/배포/관측성
- ResilientHttpService (timeout, retry, circuit breaker)
- 헬스 엔드포인트 (DB 체크)
- Dockerfile (api, web)
- 유닛 테스트 13개 (Health, Cases, Reports, ResilientHttp)

### 추가: 랜딩 페이지 + 테마 시스템 (Next.js)
- `apps/web/src/app/page.tsx` — 풀 랜딩 페이지 (Hero, Features, How-it-works, Report Preview, Pricing, CTA)
- `apps/web/src/components/navbar.tsx`, `footer.tsx`
- `apps/web/src/lib/theme-context.tsx` — ThemeProvider (10 테마, localStorage 저장)
- `apps/web/src/app/themes/page.tsx` — 테마 설정 페이지
- `apps/web/src/app/globals.css` — 10개 테마 CSS 커스텀 프로퍼티 통합

### 추가: 순수 HTML 정적 사이트 (Cloudflare Pages 용)
- `site/` 폴더 + **루트에도 복사됨** (Cloudflare Pages 호환)
- `index.html` — 메인 랜딩 페이지
- `themes.html` — 10개 테마 설정 페이지
- `intake.html` — 진단 신청 폼
- `css/styles.css` — 전체 스타일 + 10개 테마 토큰
- `js/theme-manager.js` — ThemeManager 싱글턴

---

## 현재 상태

### 배포
- **Cloudflare Pages**: `urban-planning-develop.pages.dev`
  - Build output directory: `/` 또는 `site` 로 설정 필요
  - Build command: 비워두기
  - 정적 HTML 파일 (index.html, themes.html, intake.html) 이 루트에 있음
  - **아직 404 이슈가 있을 수 있음** → Cloudflare Pages 빌드 설정 확인 필요

### 해결된 주요 이슈
- pino-http 버전 충돌 → `^8.6.1`로 다운그레이드
- TypeORM strict 초기화 → `strictPropertyInitialization: false`
- Playwright 모듈 → dynamic import 사용
- NestJS PinoLogger DI → `getLoggerToken(ClassName.name)`
- Tailwind CSS 경로 → `path.join(__dirname)` + postcss.config.js 명시
- Windows launch.json → `node node_modules/next/dist/bin/next`
- Next.js Cloudflare 호환 → 순수 HTML로 재작성

### 알려진 이슈 / 남은 작업
1. **Cloudflare Pages 배포 확인** — Build output directory 설정이 맞는지 재확인
2. **API 서버 배포** — NestJS 백엔드 아직 배포 안 됨 (로컬 개발만 가능)
3. **intake.html의 API_BASE** — 현재 빈 문자열(데모 모드), 실제 API 서버 URL 설정 필요
4. **VWorld 지도 연동** — MapStub만 있고 실제 지도 API 미연동
5. **결제 시스템** — MVP 범위 밖 (상담신청 우선)
6. **공공데이터 API 연동** — 국토교통부 등 실제 데이터 조회 미구현

---

## 핵심 설정 파일 경로

| 파일 | 용도 |
|------|------|
| `.claude/launch.json` | 개발 서버 설정 (api:4000, web:3000, site:5000) |
| `apps/api/tsconfig.json` | `strictPropertyInitialization: false` |
| `apps/web/tailwind.config.js` | `path.join(__dirname, 'src')` 절대경로 |
| `apps/web/postcss.config.js` | tailwind config 명시적 참조 |
| `dist/` | 유저가 추가한 테마 토글 시스템 (원본) |
| `site/` | 순수 HTML 정적 사이트 (Cloudflare Pages) |

---

## 테마 시스템 (10개)
default, organic, dopamine, frost, clubroom, motion, midnight-neon, sunset-warm, ocean-breeze, monochrome

CSS 토큰: `--color-primary`, `--color-secondary`, `--color-bg`, `--color-surface`, `--color-text`, `--color-accent`, `--radius`, `--shadow`, `--font-heading`, `--font-body`, `--transition-speed`

---

## 다음 세션에서 시작할 때
1. 이 파일(`MEMORY.md`)을 읽고 컨텍스트 복원
2. Cloudflare Pages 배포 상태 확인 (404 해결 여부)
3. 필요 시 API 서버 배포 계획 수립
4. 공공데이터 API 연동 또는 지도 연동 진행
