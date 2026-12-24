import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateJournalServiceDto } from './dto/create-journal_service.dto';
import { JournalServices } from './entities/journal_service.entity';

@Injectable()
export class JournalServicesService {
  constructor(
    @InjectRepository(JournalServices)
    private readonly journalServicesRepository: Repository<JournalServices>,
  ) {}

  create(dto: CreateJournalServiceDto) {
    return this.journalServicesRepository.save(this.journalServicesRepository.create(dto));
  }

  findAll() {
    return this.journalServicesRepository.find({
      select: { serviceCible2: { id: true, nom: true } }, // jamais la clé du service
      relations: { serviceCible2: true },
      order: { id: 'DESC' },
      take: 1000,
    });
  }
}
