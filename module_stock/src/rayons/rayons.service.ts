import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRayonDto } from './dto/create-rayon.dto';
import { UpdateRayonDto } from './dto/update-rayon.dto';
import { Rayons } from './entities/rayon.entity';
import { EntrepotsService } from 'src/entrepots/entrepots.service';

@Injectable()
export class RayonsService {
  constructor(
    @InjectRepository(Rayons)
    private readonly repository: Repository<Rayons>,
    private readonly entrepotsService: EntrepotsService,
  ) {}

  async create(dto: CreateRayonDto) {
    await this.entrepotsService.findOne(dto.entrepotId);
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ relations: { entrepot: true }, order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { entrepot: true } });
    if (!ligne) throw new NotFoundException('Rayon introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateRayonDto) {
    await this.findOne(id);
    if (dto.entrepotId) await this.entrepotsService.findOne(dto.entrepotId);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
