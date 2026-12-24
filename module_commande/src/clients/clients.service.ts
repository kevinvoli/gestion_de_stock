import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Clients } from './entities/client.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Clients)
    private readonly repository: Repository<Clients>,
  ) {}

  create(dto: CreateClientDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id } });
    if (!ligne) throw new NotFoundException('Client introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateClientDto) {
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
