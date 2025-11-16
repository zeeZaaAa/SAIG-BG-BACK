import { Module } from '@nestjs/common';
import { CloundService } from './clound.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  providers: [CloundService],
  exports: [CloundService],
})
export class CloundModule {}
