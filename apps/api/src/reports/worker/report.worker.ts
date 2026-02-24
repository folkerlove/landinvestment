import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, Job } from 'bullmq';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { ReportsService } from '../reports.service';
import { CasesService } from '../../cases/cases.service';
import { StorageService } from '../../storage/storage.service';
import { generateReportHtml } from '../templates/report-html.template';
import { REPORT_QUEUE_NAME } from '../report-queue.service';

interface ReportJobData {
  reportId: string;
  caseId: string;
}

@Injectable()
export class ReportWorker implements OnModuleInit {
  private worker: Worker;

  constructor(
    private readonly configService: ConfigService,
    private readonly reportsService: ReportsService,
    private readonly casesService: CasesService,
    private readonly storageService: StorageService,
    @InjectPinoLogger(ReportWorker.name)
    private readonly logger: PinoLogger,
  ) {}

  onModuleInit(): void {
    this.worker = new Worker<ReportJobData>(
      REPORT_QUEUE_NAME,
      async (job: Job<ReportJobData>) => {
        await this.processJob(job);
      },
      {
        connection: {
          host: this.configService.get<string>('REDIS_HOST', 'localhost'),
          port: this.configService.get<number>('REDIS_PORT', 6379),
        },
        concurrency: 2,
      },
    );

    this.worker.on('completed', (job: Job<ReportJobData>) => {
      this.logger.info(
        { event: 'report_worker_completed', jobId: job.id },
        'Report job completed',
      );
    });

    this.worker.on('failed', (job: Job<ReportJobData> | undefined, err: Error) => {
      this.logger.error(
        { event: 'report_worker_failed', jobId: job?.id, error: err.message },
        'Report job failed',
      );
    });
  }

  private async processJob(job: Job<ReportJobData>): Promise<void> {
    const { reportId, caseId } = job.data;

    // Mark as running
    await this.reportsService.updateStatus(reportId, 'running');

    try {
      // 1. Fetch case data
      const caseData = await this.casesService.findById(caseId);

      // 2. Generate HTML
      const now = new Date();
      const html = generateReportHtml({
        caseId: caseData.id,
        contactName: caseData.contactName,
        ownerType: caseData.ownerType,
        purpose: caseData.purpose,
        addressText: caseData.addressText,
        pnu: caseData.pnu,
        generatedAt: now.toISOString().split('T')[0],
        snapshotDate: now.toISOString().split('T')[0],
      });

      // 3. Store HTML
      const htmlKey = `reports/${caseId}/${reportId}.html`;
      await this.storageService.save(htmlKey, Buffer.from(html, 'utf-8'));

      // 4. Generate PDF (using Playwright when available; for now store HTML as PDF placeholder)
      let pdfBuffer: Buffer;
      try {
        pdfBuffer = await this.generatePdfFromHtml(html);
      } catch {
        // Fallback: store HTML as PDF placeholder if Playwright is not available
        this.logger.warn(
          { reportId },
          'Playwright not available, storing HTML as PDF placeholder',
        );
        pdfBuffer = Buffer.from(html, 'utf-8');
      }

      const pdfKey = `reports/${caseId}/${reportId}.pdf`;
      await this.storageService.save(pdfKey, pdfBuffer);

      // 5. Update report as success
      await this.reportsService.updateStatus(reportId, 'success', {
        htmlStorageKey: htmlKey,
        pdfStorageKey: pdfKey,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error';
      await this.reportsService.updateStatus(reportId, 'failed', {
        errorMessage,
      });
      throw err; // Let BullMQ handle retry
    }
  }

  private async generatePdfFromHtml(html: string): Promise<Buffer> {
    // Dynamic import to avoid crashing if playwright is not installed
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pw = await (Function('return import("playwright")')() as Promise<{
      chromium: {
        launch: (opts: { headless: boolean }) => Promise<{
          newPage: () => Promise<{
            setContent: (html: string, opts: { waitUntil: string }) => Promise<void>;
            pdf: (opts: Record<string, unknown>) => Promise<Uint8Array>;
          }>;
          close: () => Promise<void>;
        }>;
      };
    }>);
    const browser = await pw.chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle' });
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
      });
      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }
}
