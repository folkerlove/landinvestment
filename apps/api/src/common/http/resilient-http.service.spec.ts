import { Test, TestingModule } from '@nestjs/testing';
import { ResilientHttpService } from './resilient-http.service';
import { getLoggerToken } from 'nestjs-pino';

describe('ResilientHttpService', () => {
  let service: ResilientHttpService;

  const mockLogger = {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResilientHttpService,
        {
          provide: getLoggerToken(ResilientHttpService.name),
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<ResilientHttpService>(ResilientHttpService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should log external_api_called on success', async () => {
    const mockResponse = new Response('ok', { status: 200 });
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(mockResponse);

    const result = await service.fetch('https://example.com/api', undefined, {
      retries: 1,
    });

    expect(result.status).toBe(200);
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'external_api_called',
        success: true,
      }),
      expect.any(String),
    );
  });

  it('should retry on failure', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(new Response('ok', { status: 200 }));

    const result = await service.fetch('https://example.com/api', undefined, {
      retries: 2,
      retryDelay: 10,
    });

    expect(result.status).toBe(200);
    expect(mockLogger.warn).toHaveBeenCalledTimes(1);
    expect(mockLogger.info).toHaveBeenCalledTimes(1);
  });
});
