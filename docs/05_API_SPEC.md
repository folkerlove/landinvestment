# API 스펙(초안)

형태: REST (OpenAPI로 문서화)

## Public (구매/리포트)
- GET `/api/public/products` : 리포트 상품(9,900/19,900/29,900) 목록
- POST `/api/public/orders` : 주문 생성(상품 선택 + 케이스 입력)
- POST `/api/public/payments/confirm` : 결제 리다이렉트 후 서버 확정(승인)
- POST `/api/public/webhooks/toss` : 토스 웹훅 수신(백업 확정/상태 동기화)

## Public (케이스/리포트)

- POST `/api/public/cases` : 비회원 케이스 생성
- GET `/api/public/cases/{caseId}` : 케이스 상태 조회(토큰 기반)
- POST `/api/public/cases/{caseId}/files` : 첨부 업로드
- POST `/api/public/cases/{caseId}/report` : 리포트 생성 요청(결제 완료된 order/case만 허용)
- GET `/api/public/reports/{reportId}/download` : PDF 다운로드(권한/제공개시 로그 기록)

## Admin
- GET `/api/admin/cases` : 케이스 목록
- GET `/api/admin/cases/{caseId}` : 케이스 상세
- PATCH `/api/admin/cases/{caseId}` : 상태/메모 변경
- POST `/api/admin/cases/{caseId}/report` : 리포트 재생성

## Observability
- GET `/api/health` : 헬스체크
- GET `/api/metrics` : (선택) 프로메테우스 메트릭

## 공통 규칙
- 모든 요청/응답에 `request_id`를 포함(서버에서 생성)
- 외부 API 호출은 서버에서만 수행
