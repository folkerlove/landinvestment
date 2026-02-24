import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { Report } from './entities/report.entity';
import { getLoggerToken } from 'nestjs-pino';

describe('ReportsService', () => {
  let service: ReportsService;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockLogger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: getRepositoryToken(Report),
          useValue: mockRepo,
        },
        {
          provide: getLoggerToken(ReportsService.name),
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createQueued', () => {
    it('should create a new queued report with version 1', async () => {
      mockRepo.find.mockResolvedValue([]);
      const saved = {
        id: 'report-uuid',
        caseId: 'case-1',
        version: 1,
        status: 'queued',
      };
      mockRepo.create.mockReturnValue(saved);
      mockRepo.save.mockResolvedValue(saved);

      const result = await service.createQueued('case-1');

      expect(result.version).toBe(1);
      expect(result.status).toBe('queued');
      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'report_job_queued' }),
        expect.any(String),
      );
    });

    it('should increment version when re-generating', async () => {
      mockRepo.find.mockResolvedValue([
        { id: 'old', version: 2, status: 'success' },
      ]);
      const saved = {
        id: 'report-new',
        caseId: 'case-1',
        version: 3,
        status: 'queued',
      };
      mockRepo.create.mockReturnValue(saved);
      mockRepo.save.mockResolvedValue(saved);

      const result = await service.createQueued('case-1');
      expect(result.version).toBe(3);
    });
  });

  describe('updateStatus', () => {
    it('should log success event on success', async () => {
      const report = { id: 'r1', status: 'running' };
      mockRepo.findOne.mockResolvedValue(report);
      mockRepo.save.mockResolvedValue({ ...report, status: 'success' });

      await service.updateStatus('r1', 'success');

      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'report_job_success' }),
        expect.any(String),
      );
    });

    it('should log error event on failure', async () => {
      const report = { id: 'r1', status: 'running' };
      mockRepo.findOne.mockResolvedValue(report);
      mockRepo.save.mockResolvedValue({ ...report, status: 'failed' });

      await service.updateStatus('r1', 'failed', {
        errorMessage: 'timeout',
      });

      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'report_job_failed' }),
        expect.any(String),
      );
    });
  });
});
