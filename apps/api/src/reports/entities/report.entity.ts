import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Case } from '../../cases/entities/case.entity';

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'case_id' })
  caseId: string;

  @ManyToOne(() => Case)
  @JoinColumn({ name: 'case_id' })
  case: Case;

  @Column({ default: 1 })
  version: number;

  @Column({ name: 'html_storage_key', nullable: true })
  htmlStorageKey: string;

  @Column({ name: 'pdf_storage_key', nullable: true })
  pdfStorageKey: string;

  @Column({ name: 'generated_at', type: 'timestamptz', nullable: true })
  generatedAt: Date;

  @Column({ type: 'varchar', default: 'queued' })
  status: 'queued' | 'running' | 'success' | 'failed';

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string;
}
