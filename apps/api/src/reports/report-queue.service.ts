import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

export const REPORT_QUEUE_NAME = 'report-generation';

@Injectable()
export class ReportQueueService implements OnModuleInit {
  private queue: Queue;

  constructor(
    private readonly configService: ConfigService,
    @InjectPinoLogger(ReportQueueService.name)
    private readonly logger: PinoLogger,
  ) {}

  onModuleInit(): void {
    this.queue = new Queue(REPORT_QUEUE_NAME, {
      connection: {
        host: this.configService.get<string>('REDIS_HOST', 'localhost'),
        port: this.configService.get<number>('REDIS_PORT', 6379),
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    });
  }

  async enqueue(reportId: string, caseId: string): Promise<void> {
    await this.queue.add('generate', { reportId, caseId });

    this.logger.info(
      { event: 'report_job_enqueued', reportId, caseId },
      'Report job added to queue',
    );
  }
}
