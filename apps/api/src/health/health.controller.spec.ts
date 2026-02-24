import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { DataSource } from 'typeorm';

describe('HealthController', () => {
  let controller: HealthController;

  const mockDataSource = {
    query: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should return ok when DB is healthy', async () => {
    mockDataSource.query.mockResolvedValueOnce([{ '?column?': 1 }]);
    const result = await controller.getHealth();
    expect(result.status).toBe('ok');
    expect(result.db).toBe('ok');
    expect(result.timestamp).toBeDefined();
    expect(result.uptime).toBeGreaterThan(0);
  });

  it('should return degraded when DB is down', async () => {
    mockDataSource.query.mockRejectedValueOnce(new Error('Connection refused'));
    const result = await controller.getHealth();
    expect(result.status).toBe('degraded');
    expect(result.db).toBe('error');
  });
});
