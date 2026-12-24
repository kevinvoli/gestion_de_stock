import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEntrepotDto } from './dto/create-entrepot.dto';
import { UpdateEntrepotDto } from './dto/update-entrepot.dto';
import { Entrepots } from './entities/entrepot.entity';

@Injectable()
export class EntrepotsService {
  constructor(
    @InjectRepository(Entrepots)
    private readonly repository: Repository<Entrepots>,
  ) {}

  async create(dto: CreateEntrepotDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ relations: { rayons: true }, order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { rayons: true } });
    if (!ligne) throw new NotFoundException('Entrepôt introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateEntrepotDto) {
    await this.findOne(id);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
