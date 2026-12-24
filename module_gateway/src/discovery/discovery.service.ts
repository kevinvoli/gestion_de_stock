import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDiscoveryDto } from './dto/create-discovery.dto';
import { Services } from './entities/service.entity';

@Injectable()
export class ServiceDiscoveryService {
  constructor(
    @InjectRepository(Services)
    private readonly serviceRepository: Repository<Services>,
  ) {}

  async registerService({ nom, host, port, protocole }: CreateDiscoveryDto) {
    const service =
      (await this.getService(nom)) ?? this.serviceRepository.create({ nom });
    // La clé n'est plus gardée en base : elle est vérifiée avec SERVICE_API_KEY
    return this.serviceRepository.save({ ...service, host, port, protocole, cleApi: null });
  }

  getService(nom: string) {
    return this.serviceRepository.findOne({ where: { nom } });
  }
}
