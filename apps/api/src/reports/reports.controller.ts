import {
  Controller,
  Get,
  Post,
  Param,
  Headers,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { ReportQueueService } from './report-queue.service';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';

@Controller('api')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly reportQueueService: ReportQueueService,
    @InjectPinoLogger(ReportsController.name)
    private readonly logger: PinoLogger,
  ) {}

  @Post('public/cases/:caseId/report')
  async requestReport(
    @Param('caseId') caseId: string,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ reportId: string; status: string; requestId: string }> {
    const report = await this.reportsService.createQueued(caseId);
    await this.reportQueueService.enqueue(report.id, caseId);
    return {
      reportId: report.id,
      status: report.status,
      requestId,
    };
  }

  @Get('public/reports/:id/download')
  async downloadReport(
    @Param('id') id: string,
    @Res() res: Response,
    @Headers('x-request-id') requestId: string,
  ): Promise<void> {
    const report = await this.reportsService.findById(id);

    if (report.status !== 'success' || !report.pdfStorageKey) {
      throw new NotFoundException('Report not ready for download');
    }

    this.logger.info(
      { event: 'report_downloaded', reportId: id, requestId },
      'Report downloaded',
    );

    // In production, this would serve from S3 via presigned URL
    // For now, send a placeholder response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="report-${report.caseId}-v${report.version}.pdf"`,
    );
    res.setHeader('x-request-id', requestId);
    res.send(Buffer.from('PDF placeholder'));
  }

  // Admin: re-generate report
  @Post('admin/cases/:caseId/report')
  async regenerateReport(
    @Param('caseId') caseId: string,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ reportId: string; status: string; requestId: string }> {
    const report = await this.reportsService.createQueued(caseId);
    await this.reportQueueService.enqueue(report.id, caseId);
    return {
      reportId: report.id,
      status: report.status,
      requestId,
    };
  }
}
