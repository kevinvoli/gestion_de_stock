import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRangementDto } from './dto/create-rangement.dto';
import { UpdateRangementDto } from './dto/update-rangement.dto';
import { Rangements } from './entities/rangement.entity';
import { RayonsService } from 'src/rayons/rayons.service';

@Injectable()
export class RangementsService {
  constructor(
    @InjectRepository(Rangements)
    private readonly repository: Repository<Rangements>,
    private readonly rayonsService: RayonsService,
  ) {}

  async create(dto: CreateRangementDto) {
    await this.rayonsService.findOne(dto.rayonId);
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ relations: { rayon: true }, order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { rayon: true } });
    if (!ligne) throw new NotFoundException('Rangement introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateRangementDto) {
    await this.findOne(id);
    if (dto.rayonId) await this.rayonsService.findOne(dto.rayonId);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
