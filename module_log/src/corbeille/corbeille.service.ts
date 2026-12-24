import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { CreateCorbeilleDto } from './dto/create-corbeille.dto';
import { UpdateCorbeilleDto } from './dto/update-corbeille.dto';
import { Corbeille } from './entities/corbeille.entity';

@Injectable()
export class CorbeilleService {
  constructor(
    @InjectRepository(Corbeille)
    private readonly repository: Repository<Corbeille>,
  ) {}

  create(dto: CreateCorbeilleDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll(dto: ListeDto) {
    return this.repository.find(lot(dto));
  }

  async findOne(id: number) {
    const element = await this.repository.findOne({ where: { id } });
    if (!element) throw new NotFoundException('Élément introuvable');
    return element;
  }

  async update(id: number, { typeElement, contenu }: UpdateCorbeilleDto) {
    await this.findOne(id);
    await this.repository.save({ id, typeElement, contenu });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
