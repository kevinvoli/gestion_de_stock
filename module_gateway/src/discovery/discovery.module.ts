import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Services } from './entities/service.entity';
import { ServiceDiscoveryController } from './discovery.controller';
import { ServiceDiscoveryService } from './discovery.service';

@Module({
  imports: [TypeOrmModule.forFeature([Services])],
  controllers: [ServiceDiscoveryController],
  providers: [ServiceDiscoveryService],
  exports: [ServiceDiscoveryService],
})
export class DiscoveryModule {}
