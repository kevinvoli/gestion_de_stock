import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { UpdateFournisseurDto } from './dto/update-fournisseur.dto';
import { Fournisseurs } from './entities/fournisseur.entity';

@Injectable()
export class FournisseursService {
  constructor(
    @InjectRepository(Fournisseurs)
    private readonly repository: Repository<Fournisseurs>,
  ) {}

  create(dto: CreateFournisseurDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id } });
    if (!ligne) throw new NotFoundException('Fournisseur introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateFournisseurDto) {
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
