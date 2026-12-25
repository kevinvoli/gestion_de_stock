import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { reserverALaPrincipale } from 'src/database/boutiques';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Action, Permissions } from './entities/permission.entity';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permissions)
    private readonly repository: Repository<Permissions>,
  ) {}

  async create({ nom, action, module }: CreatePermissionDto) {
    reserverALaPrincipale();
    await this.verifierUnique(module, action);
    return this.repository.save(
      this.repository.create({ nom: nom || `${action} ${module}`, action, module }),
    );
  }

  findAll() {
    return this.repository.find({ relations: { roles: true }, order: { module: 'ASC', id: 'ASC' } });
  }

  async findOne(id: number) {
    const permission = await this.repository.findOne({ where: { id }, relations: { roles: true } });
    if (!permission) throw new NotFoundException('Permission introuvable');
    return permission;
  }

  async update(id: number, { nom, action, module }: UpdatePermissionDto) {
    reserverALaPrincipale();
    const permission = await this.findOne(id);
    await this.verifierUnique(module ?? permission.module, action ?? permission.action, id);
    await this.repository.save({ id, nom, action, module });
    return this.findOne(id);
  }

  async remove(id: number) {
    reserverALaPrincipale();
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }

  private async verifierUnique(module: string, action: Action, saufId = 0) {
    if (await this.repository.existsBy({ module, action, id: Not(saufId) })) {
      throw new ConflictException('Cette permission existe déjà');
    }
  }
}
