# 데이터 모델(초안) — PostgreSQL

공간연산이 필요해지면 PostGIS를 켭니다.

## 핵심 테이블

> 소액 결제형 MVP 기준으로 Order/Payment/Entitlement를 추가합니다.

### users
- id (uuid)
- email (nullable)
- phone
- name
- type: 개인/법인
- created_at

### products (report_plans)
- id (uuid)
- name (Basic/Plus/Pro)
- price_krw (int)
- report_depth (jsonb: page_range, sections_on/off)
- is_active (bool)
- created_at

### orders
- id (uuid)
- user_id (nullable: 비회원 결제 허용 시, 결제 후 이메일 기반으로 유저 생성 가능)
- product_id
- amount_krw
- status (created/payment_pending/paid/report_generating/report_ready/canceled/refunded)
- created_at, updated_at

### payments
- id (uuid)
- order_id
- provider (toss_payments | portone | etc)
- provider_payment_key (unique)
- provider_order_id (unique, optional)
- status (ready/done/failed/canceled)
- raw_payload (jsonb)
- approved_at (nullable)

### entitlements
- id
- user_id
- order_id
- report_id (nullable until generated)
- granted_at

### cases
- id (uuid)
- order_id (nullable: 무료 체험 케이스를 열어둘 거면 nullable)
- user_id (nullable)
- contact_name
- contact_phone
- contact_email (nullable)
- owner_type (개인/법인)
- purpose (임대/매각/자체개발/기타)
- address_text
- pnu (nullable)
- lat/lng (nullable)
- created_at, updated_at

### case_files
- id
- case_id
- file_type (등기/토지대장/도면/사진/기타)
- storage_key
- original_filename
- created_at

### external_snapshots
- id
- case_id
- source (DATA_GO_KR_LAND_USE_REGULATION / VWORLD_WMS / etc)
- fetched_at
- payload_json (jsonb)
- hash

### reports
- id
- case_id
- version
- html_storage_key
- pdf_storage_key
- generated_at
- status (queued/running/success/failed)
- error_message

## 상태 설계 포인트
- 케이스 상태와 리포트 상태를 분리해 ‘재생성/재시도’가 가능하게 함
