import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Report } from '../entities/report.entity';
import { ReportWorker } from './report.worker';
import { ReportsService } from '../reports.service';
import { CasesModule } from '../../cases/cases.module';

@Module({
  imports: [TypeOrmModule.forFeature([Report]), CasesModule],
  providers: [ReportWorker, ReportsService],
})
export class ReportWorkerModule {}
