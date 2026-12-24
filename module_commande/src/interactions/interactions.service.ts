import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { UpdateInteractionDto } from './dto/update-interaction.dto';
import { Interactions } from './entities/interaction.entity';

@Injectable()
export class InteractionsService {
  constructor(
    @InjectRepository(Interactions)
    private readonly repository: Repository<Interactions>,
  ) {}

  create(dto: CreateInteractionDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll(dto: ListeDto) {
    return this.repository.find({ ...lot(dto), relations: { client: true } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { client: true } });
    if (!ligne) throw new NotFoundException('Échange introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateInteractionDto) {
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
