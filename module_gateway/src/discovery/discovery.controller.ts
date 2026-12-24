import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CleServiceGuard } from 'src/utils/cle-service.guard';
import { ServiceDiscoveryService } from './discovery.service';
import { CreateDiscoveryDto } from './dto/create-discovery.dto';

@Controller('discovery')
@UseGuards(CleServiceGuard)
export class ServiceDiscoveryController {
  constructor(private readonly serviceDiscoveryService: ServiceDiscoveryService) {}

  @Post('register')
  @HttpCode(200)
  async registerService(@Body() body: CreateDiscoveryDto) {
    const { id, nom } = await this.serviceDiscoveryService.registerService(body);
    return { id, nom };
  }
}
