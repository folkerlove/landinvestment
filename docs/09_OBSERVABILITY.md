# 관측/지표/평가 루프

## 이벤트(필수)
- case_created
- file_uploaded
- external_api_called (source, latency, success/fail)
- report_job_queued / report_job_success / report_job_failed
- report_downloaded
- consult_requested

## 핵심 지표
- 전환율: case_created → report_downloaded → consult_requested
- 품질: report_revision_rate(정정률)
- 운영: report_generation_p95(생성시간), external_api_error_rate

## 대시보드(최소)
- 일/주 단위 케이스 수
- 리포트 성공률
- 외부 API 장애 알림
