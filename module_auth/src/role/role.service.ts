import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { dansToutesLesBoutiques } from 'src/database/boutiques';
import { Permissions } from 'src/permission/entities/permission.entity';
import { AssignPermissionsDto } from './dto/asignePermissionsDto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Roles } from './entities/roles.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Roles)
    private readonly rolesRepository: Repository<Roles>,
    @InjectRepository(Permissions)
    private readonly permissionRepository: Repository<Permissions>,
  ) {}

  create(dto: CreateRoleDto) {
    return this.rolesRepository.save(this.rolesRepository.create(dto));
  }

  findAll() {
    return this.rolesRepository.find({ relations: { permissions: true }, order: { id: 'ASC' } });
  }

  /** Boutiques qui ont déjà des rôles */
  async boutiques() {
    const roles = await dansToutesLesBoutiques(() => this.rolesRepository.find({ select: { id: true, boutiqueId: true } }));
    return [...new Set(roles.map((r) => r.boutiqueId))].sort((a, b) => a - b);
  }

  async findOne(id: number) {
    const role = await this.rolesRepository.findOne({
      where: { id },
      relations: { permissions: true },
    });
    if (!role) throw new NotFoundException('Rôle introuvable');
    return role;
  }

  async findByRoleId(id: number) {
    return (await this.findOne(id)).permissions;
  }

  async update(id: number, { nom, description }: UpdateRoleDto) {
    await this.findOne(id);
    await this.rolesRepository.save({ id, nom, description });
    return this.findOne(id);
  }

  async definirPermissions({ id, nom, description, permissions }: AssignPermissionsDto) {
    const role = await this.findOne(id);
    if (nom !== undefined) role.nom = nom;
    if (description !== undefined) role.description = description;
    if (permissions) {
      const demandees = [...new Set(permissions)];
      role.permissions = await this.permissionRepository.findBy({ id: In(demandees) });
      if (role.permissions.length !== demandees.length) {
        throw new BadRequestException("Une des permissions n'existe pas");
      }
    }
    return this.rolesRepository.save(role);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.rolesRepository.delete(id);
    return true;
  }
}
