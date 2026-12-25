import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReglagesDto } from './dto/reglages.dto';
import { Reglages } from './entities/reglages.entity';

@Injectable()
export class ReglagesService {
  constructor(
    @InjectRepository(Reglages)
    private readonly repository: Repository<Reglages>,
  ) {}

  /** Vide tant que la boutique n'a rien personnalisé */
  async lire(): Promise<Partial<Reglages>> {
    return (await this.repository.findOne({ where: {} })) ?? {};
  }

  async modifier(dto: ReglagesDto) {
    const { id } = await this.lire();
    await this.repository.save({ ...dto, id });
    return this.lire();
  }
}
