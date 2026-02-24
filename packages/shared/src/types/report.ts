import { ReportStatus } from '../constants/status';

export interface ReportResponse {
  id: string;
  caseId: string;
  version: number;
  status: ReportStatus;
  generatedAt?: string;
  errorMessage?: string;
}
