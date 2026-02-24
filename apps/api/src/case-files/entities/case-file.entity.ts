import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Case } from '../../cases/entities/case.entity';

@Entity('case_files')
export class CaseFile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'case_id' })
  caseId: string;

  @ManyToOne(() => Case)
  @JoinColumn({ name: 'case_id' })
  case: Case;

  @Column({ name: 'file_type', type: 'varchar' })
  fileType: string;

  @Column({ name: 'storage_key' })
  storageKey: string;

  @Column({ name: 'original_filename' })
  originalFilename: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
