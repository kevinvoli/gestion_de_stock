import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JournalServices } from './entities/journal_service.entity';
import { JournalServicesService } from './journal_services.service';

@Module({
  imports: [TypeOrmModule.forFeature([JournalServices])],
  providers: [JournalServicesService],
  exports: [JournalServicesService],
})
export class JournalServicesModule {}
