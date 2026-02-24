import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Report } from './entities/report.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepo: Repository<Report>,
    @InjectPinoLogger(ReportsService.name)
    private readonly logger: PinoLogger,
  ) {}

  async createQueued(caseId: string): Promise<Report> {
    const existing = await this.reportRepo.find({
      where: { caseId },
      order: { version: 'DESC' },
      take: 1,
    });

    const nextVersion = existing.length > 0 ? existing[0].version + 1 : 1;

    const report = this.reportRepo.create({
      caseId,
      version: nextVersion,
      status: 'queued',
    });

    const saved = await this.reportRepo.save(report);

    this.logger.info(
      {
        event: 'report_job_queued',
        reportId: saved.id,
        caseId,
        version: nextVersion,
      },
      'Report job queued',
    );

    return saved;
  }

  async findById(id: string): Promise<Report> {
    const found = await this.reportRepo.findOne({ where: { id } });
    if (!found) {
      throw new NotFoundException('Report not found');
    }
    return found;
  }

  async findByCaseId(caseId: string): Promise<Report[]> {
    return this.reportRepo.find({
      where: { caseId },
      order: { version: 'DESC' },
    });
  }

  async updateStatus(
    id: string,
    status: 'running' | 'success' | 'failed',
    extra?: Partial<Report>,
  ): Promise<Report> {
    const report = await this.findById(id);
    report.status = status;
    if (extra) {
      Object.assign(report, extra);
    }

    if (status === 'success') {
      report.generatedAt = new Date();
      this.logger.info({ event: 'report_job_success', reportId: id }, 'Report generated');
    } else if (status === 'failed') {
      this.logger.error(
        { event: 'report_job_failed', reportId: id, error: extra?.errorMessage },
        'Report generation failed',
      );
    }

    return this.reportRepo.save(report);
  }
}
