# Step 2b — 결제/회원/권한(Entitlement) 구현 (Claude Code용)

> 이 단계는 ‘소액 결제 리포트 상품’ MVP의 핵심입니다.

## 목표
- 이메일 기반 최소 회원(Passwordless) 구현
- 상품(9,900/19,900/29,900) 선택 → 주문 생성
- 결제 성공을 **서버에서 확정**(리다이렉트 + 웹훅)
- 결제 완료 시 report entitlement 발급 및 리포트 생성 큐 투입

## 필수 제약
- 프론트에서 결제 성공을 신뢰하지 말 것(반드시 서버에서 결제 상태 확정)
- 웹훅은 중복 수신될 수 있으므로 idempotency 키(예: transmission-id / eventId / paymentKey)를 저장하고 중복 처리 방지

## 구현 항목(예: NestJS 기준)
1) DB 마이그레이션
   - users(email unique, phone optional)
   - products(id, name, price, report_depth, is_active)
   - orders(id, user_id, product_id, status, amount, created_at)
   - payments(id, order_id, provider, provider_payment_key, status, raw_payload jsonb)
   - reports(id, order_id, status, pdf_url, created_at)
   - entitlements(id, user_id, order_id, report_id, granted_at)
   - webhook_events(id, provider, event_id unique, received_at, raw_payload)

2) API
   - POST /auth/magic-link/request
   - POST /auth/magic-link/verify
   - GET /products
   - POST /orders (product 선택, case 입력 포함)
   - POST /payments/confirm (리다이렉트 후 서버에서 결제 확정)
   - POST /webhooks/{provider} (토스 등)
   - GET /me/reports
   - GET /reports/:id (권한 검증 후 다운로드)

3) UX
   - 결제 전: 환불/청약철회 고지 체크박스 + 샘플 리포트 링크
   - 결제 후: "리포트 생성중(예상 2~5분)" 상태 페이지 + 이메일 알림

4) 테스트
   - webhook 중복 수신 시 단 한 번만 entitlement가 발급되는지
   - 결제 취소/실패 시 report가 발급되지 않는지

## 산출물
- 변경/추가 파일 목록
- 로컬 실행 방법
- 최소 e2e 시나리오(가입→결제→리포트 생성→다운로드)
