import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';
import { Categories } from './entities/categorie.entity';

@Injectable()
export class CategorieService {
  constructor(
    @InjectRepository(Categories)
    private readonly repository: Repository<Categories>,
  ) {}

  async create(dto: CreateCategorieDto) {
    if (dto.parentId) await this.findOne(dto.parentId);
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ relations: { categories: true, parent: true }, order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { categories: true, parent: true } });
    if (!ligne) throw new NotFoundException('Catégorie introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateCategorieDto) {
    await this.findOne(id);
    if (dto.parentId) await this.verifierParent(id, dto.parentId);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }

  /** Une catégorie ne peut pas être son propre ancêtre. */
  private async verifierParent(id: number, parentId: number) {
    const vues = new Set<number>();
    for (let courant = parentId; courant && !vues.has(courant); ) {
      if (courant === id) {
        throw new BadRequestException('Une catégorie ne peut pas être sa propre parente');
      }
      vues.add(courant);
      courant = (await this.findOne(courant)).parentId;
    }
  }
}
