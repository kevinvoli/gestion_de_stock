import { Injectable, NotFoundException } from '@nestjs/common';
import { reserverALaPrincipale } from 'src/database/boutiques';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Action, Permissions } from 'src/permission/entities/permission.entity';
import { CreateRessourceDto } from './dto/create-ressource.dto';
import { UpdateRessourceDto } from './dto/update-ressource.dto';
import { Ressources } from './entities/ressource.entity';

@Injectable()
export class RessourceService {
  constructor(
    @InjectRepository(Ressources)
    private readonly repository: Repository<Ressources>,
    @InjectRepository(Permissions)
    private readonly permissionRepository: Repository<Permissions>,
  ) {}

  /** Crée la ressource et ses quatre permissions (lire, créer, modifier, supprimer). */
  async create(dto: CreateRessourceDto) {
    reserverALaPrincipale();
    const { id } = await this.repository.save(this.repository.create(dto));
    await this.completerPermissions(dto.nom);
    return this.findOne(id);
  }

  findAll() {
    return this.repository.find({ relations: { permission: true }, order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const ressource = await this.repository.findOne({
      where: { id },
      relations: { permission: true },
    });
    if (!ressource) throw new NotFoundException('Ressource introuvable');
    return ressource;
  }

  async update(id: number, { nom, serviceName }: UpdateRessourceDto) {
    reserverALaPrincipale();
    await this.findOne(id);
    await this.repository.save({ id, nom, serviceName });
    return this.findOne(id);
  }

  async remove(id: number) {
    reserverALaPrincipale();
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }

  /** Ajoute la ressource si elle manque, sans toucher à ce qui existe déjà. */
  async garantir(nom: string, serviceName: string) {
    if (!(await this.repository.existsBy({ nom }))) {
      await this.repository.save(this.repository.create({ nom, serviceName }));
    }
    await this.completerPermissions(nom);
  }

  private async completerPermissions(module: string) {
    for (const action of Object.values(Action)) {
      if (!(await this.permissionRepository.existsBy({ module, action }))) {
        await this.permissionRepository.save(
          this.permissionRepository.create({ nom: `${action} ${module}`, module, action }),
        );
      }
    }
  }
}
