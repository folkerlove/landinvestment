import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CasesService } from './cases.service';
import { Case } from './entities/case.entity';
import { getLoggerToken } from 'nestjs-pino';

describe('CasesService', () => {
  let service: CasesService;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockLogger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CasesService,
        {
          provide: getRepositoryToken(Case),
          useValue: mockRepo,
        },
        {
          provide: getLoggerToken(CasesService.name),
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<CasesService>(CasesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a case with access token', async () => {
      const dto = {
        contactName: '홍길동',
        contactPhone: '010-1234-5678',
        ownerType: 'individual' as const,
        purpose: 'lease' as const,
        addressText: '서울시 강남구 역삼동 123',
      };

      const savedCase = {
        id: 'test-uuid',
        ...dto,
        accessToken: 'some-token',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepo.create.mockReturnValue(savedCase);
      mockRepo.save.mockResolvedValue(savedCase);

      const result = await service.create(dto);

      expect(result.id).toBe('test-uuid');
      expect(result.contactName).toBe('홍길동');
      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'case_created' }),
        expect.any(String),
      );
    });
  });

  describe('findByToken', () => {
    it('should find a case by token', async () => {
      const mockCase = { id: 'test-uuid', accessToken: 'token123' };
      mockRepo.findOne.mockResolvedValue(mockCase);

      const result = await service.findByToken('token123');
      expect(result.id).toBe('test-uuid');
    });

    it('should throw NotFoundException when token not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findByToken('invalid')).rejects.toThrow(
        'Case not found',
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated cases', async () => {
      const mockCases = [{ id: '1' }, { id: '2' }];
      mockRepo.findAndCount.mockResolvedValue([mockCases, 2]);

      const result = await service.findAll(1, 20);
      expect(result.data).toHaveLength(2);
      expect(result.total).toBe(2);
    });
  });
});
