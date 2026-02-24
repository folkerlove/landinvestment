import { Module, Global } from '@nestjs/common';
import { ResilientHttpService } from './resilient-http.service';

@Global()
@Module({
  providers: [ResilientHttpService],
  exports: [ResilientHttpService],
})
export class ResilientHttpModule {}
