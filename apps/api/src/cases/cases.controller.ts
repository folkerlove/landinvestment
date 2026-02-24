import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Headers,
} from '@nestjs/common';
import { CasesService } from './cases.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Controller('api')
export class CasesController {
  constructor(
    private readonly casesService: CasesService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // ─── Public ───

  @Post('public/cases')
  async createCase(
    @Body() dto: CreateCaseDto,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ id: string; accessToken: string; requestId: string }> {
    const created = await this.casesService.create(dto);
    return {
      id: created.id,
      accessToken: created.accessToken,
      requestId,
    };
  }

  @Get('public/cases/:id')
  async getCase(
    @Param('id') id: string,
    @Query('token') token: string,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ data: Record<string, unknown>; requestId: string }> {
    const found = await this.casesService.findByToken(token);
    return {
      data: {
        id: found.id,
        contactName: found.contactName,
        ownerType: found.ownerType,
        purpose: found.purpose,
        addressText: found.addressText,
        pnu: found.pnu,
        lat: found.lat,
        lng: found.lng,
        createdAt: found.createdAt,
        updatedAt: found.updatedAt,
      },
      requestId,
    };
  }

  // ─── Admin ───

  @Get('admin/cases')
  async listCases(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ data: unknown[]; total: number; requestId: string }> {
    const result = await this.casesService.findAll(Number(page), Number(limit));
    return { ...result, requestId };
  }

  @Get('admin/cases/:id')
  async getAdminCase(
    @Param('id') id: string,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ data: unknown; requestId: string }> {
    const found = await this.casesService.findById(id);
    return { data: found, requestId };
  }

  @Patch('admin/cases/:id')
  async updateCase(
    @Param('id') id: string,
    @Body() dto: UpdateCaseDto,
    @Headers('x-request-id') requestId: string,
  ): Promise<{ data: unknown; requestId: string }> {
    const updated = await this.casesService.update(id, dto);
    await this.auditLogsService.log(
      'admin',
      'update_case',
      'case',
      id,
      { changes: dto },
    );
    return { data: updated, requestId };
  }
}
