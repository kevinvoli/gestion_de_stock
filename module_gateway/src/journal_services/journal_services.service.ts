import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BOUTIQUE_PRINCIPALE, dansBoutique } from 'src/database/boutiques';
import { CreateJournalServiceDto } from './dto/create-journal_service.dto';
import { JournalServices } from './entities/journal_service.entity';

@Injectable()
export class JournalServicesService {
  constructor(
    @InjectRepository(JournalServices)
    private readonly journalServicesRepository: Repository<JournalServices>,
  ) {}

  create(dto: CreateJournalServiceDto) {
    return dansBoutique(dto.boutiqueId ?? BOUTIQUE_PRINCIPALE, () => this.journalServicesRepository.save(this.journalServicesRepository.create(dto)));
  }

  findAll(boutiqueId: number) {
    return dansBoutique(boutiqueId, () =>
      this.journalServicesRepository.find({
        select: { serviceCible2: { id: true, nom: true } }, // jamais la clé du service
        relations: { serviceCible2: true },
        order: { id: 'DESC' },
        take: 1000,
      }),
    );
  }
}
