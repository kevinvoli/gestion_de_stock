import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateProduitDto } from './dto/create-produit.dto';
import { UpdateProduitDto } from './dto/update-produit.dto';
import { Produits } from './entities/produit.entity';
import { CategorieService } from 'src/categorie/categorie.service';

@Injectable()
export class ProduitService {
  constructor(
    @InjectRepository(Produits)
    private readonly repository: Repository<Produits>,
    private readonly categorieService: CategorieService,
  ) {}

  async create(dto: CreateProduitDto) {
    if (dto.categorieId) await this.categorieService.findOne(dto.categorieId);
    return this.repository.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find({ relations: { categorie: true }, order: { nom: 'ASC' } });
  }

  /** Pour les autres services : produits demandés, ou tous. */
  lire(ids?: number[]) {
    return this.repository.find({
      where: ids ? { id: In(ids) } : {},
      relations: { categorie: true },
      order: { nom: 'ASC' },
    });
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id }, relations: { categorie: true } });
    if (!ligne) throw new NotFoundException('Produit introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateProduitDto) {
    await this.findOne(id);
    if (dto.categorieId) await this.categorieService.findOne(dto.categorieId);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
