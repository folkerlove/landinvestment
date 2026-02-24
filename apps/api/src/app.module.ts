import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { HealthModule } from './health/health.module';
import { CasesModule } from './cases/cases.module';
import { ReportsModule } from './reports/reports.module';
import { ProductsModule } from './products/products.module';
import { StorageModule } from './storage/storage.module';
import { ReportWorkerModule } from './reports/worker/report-worker.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { ResilientHttpModule } from './common/http/resilient-http.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { colorize: true } }
            : undefined,
        customProps: (): Record<string, unknown> => ({
          context: 'HTTP',
        }),
        autoLogging: true,
        serializers: {
          req(req: Record<string, unknown>) {
            return {
              id: req.id,
              method: req.method,
              url: req.url,
            };
          },
        },
      },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        username: config.get<string>('DATABASE_USER', 'landuser'),
        password: config.get<string>('DATABASE_PASSWORD', 'landpass'),
        database: config.get<string>('DATABASE_NAME', 'landinvestment'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    HealthModule,
    CasesModule,
    ReportsModule,
    ProductsModule,
    StorageModule,
    ReportWorkerModule,
    AuditLogsModule,
    ResilientHttpModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
