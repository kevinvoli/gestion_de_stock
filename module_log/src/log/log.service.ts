import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { CreateLogDto } from './dto/create-log.dto';
import { Logs } from './entities/log.entity';

@Injectable()
export class LogService {
  constructor(
    @InjectRepository(Logs)
    private readonly repository: Repository<Logs>,
  ) {}

  create(dto: CreateLogDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll(dto: ListeDto) {
    return this.repository.find(lot(dto));
  }

  async findOne(id: number) {
    const log = await this.repository.findOne({ where: { id } });
    if (!log) throw new NotFoundException('Entrée du journal introuvable');
    return log;
  }
}
