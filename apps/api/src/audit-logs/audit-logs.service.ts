import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
    @InjectPinoLogger(AuditLogsService.name)
    private readonly logger: PinoLogger,
  ) {}

  async log(
    actor: string,
    action: string,
    targetType: string,
    targetId: string,
    details?: Record<string, unknown>,
  ): Promise<AuditLog> {
    const entry = this.auditRepo.create({
      actor,
      action,
      targetType,
      targetId,
      details,
    });

    const saved = await this.auditRepo.save(entry);

    this.logger.info(
      { event: 'audit_log', actor, action, targetType, targetId },
      `Audit: ${actor} ${action} ${targetType}:${targetId}`,
    );

    return saved;
  }

  async findByTarget(
    targetType: string,
    targetId: string,
  ): Promise<AuditLog[]> {
    return this.auditRepo.find({
      where: { targetType, targetId },
      order: { createdAt: 'DESC' },
    });
  }
}
