import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';
import { Case } from './entities/case.entity';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';

@Injectable()
export class CasesService {
  constructor(
    @InjectRepository(Case)
    private readonly caseRepo: Repository<Case>,
    @InjectPinoLogger(CasesService.name)
    private readonly logger: PinoLogger,
  ) {}

  async create(dto: CreateCaseDto): Promise<Case> {
    const accessToken = uuidv4();

    const caseEntity = this.caseRepo.create({
      ...dto,
      accessToken,
    });

    const saved = await this.caseRepo.save(caseEntity);

    this.logger.info(
      {
        event: 'case_created',
        caseId: saved.id,
        purpose: saved.purpose,
        ownerType: saved.ownerType,
      },
      'New case created',
    );

    return saved;
  }

  async findByToken(token: string): Promise<Case> {
    const found = await this.caseRepo.findOne({
      where: { accessToken: token },
    });
    if (!found) {
      throw new NotFoundException('Case not found');
    }
    return found;
  }

  async findById(id: string): Promise<Case> {
    const found = await this.caseRepo.findOne({ where: { id } });
    if (!found) {
      throw new NotFoundException('Case not found');
    }
    return found;
  }

  async findAll(page = 1, limit = 20): Promise<{ data: Case[]; total: number }> {
    const [data, total] = await this.caseRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async update(id: string, dto: UpdateCaseDto): Promise<Case> {
    const found = await this.findById(id);
    Object.assign(found, dto);
    return this.caseRepo.save(found);
  }
}
