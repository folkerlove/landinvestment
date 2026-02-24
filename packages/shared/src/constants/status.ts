export enum OrderStatus {
  Created = 'created',
  PaymentPending = 'payment_pending',
  Paid = 'paid',
  ReportGenerating = 'report_generating',
  ReportReady = 'report_ready',
  Canceled = 'canceled',
  Refunded = 'refunded',
}

export enum PaymentStatus {
  Ready = 'ready',
  Done = 'done',
  Failed = 'failed',
  Canceled = 'canceled',
}

export enum ReportStatus {
  Queued = 'queued',
  Running = 'running',
  Success = 'success',
  Failed = 'failed',
}
