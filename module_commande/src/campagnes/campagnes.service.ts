import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCampagneDto } from './dto/create-campagne.dto';
import { UpdateCampagneDto } from './dto/update-campagne.dto';
import { Campagnes } from './entities/campagne.entity';

@Injectable()
export class CampagnesService {
  constructor(
    @InjectRepository(Campagnes)
    private readonly repository: Repository<Campagnes>,
  ) {}

  create(dto: CreateCampagneDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ order: { dateDebut: 'DESC', id: 'DESC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id } });
    if (!ligne) throw new NotFoundException('Campagne introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateCampagneDto) {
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
