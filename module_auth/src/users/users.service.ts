import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Roles } from 'src/role/entities/roles.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Utilisateurs } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Utilisateurs)
    private readonly repository: Repository<Utilisateurs>,
    @InjectRepository(Roles)
    private readonly rolesRepository: Repository<Roles>,
  ) {}

  async create({ email, name, password, roleId }: CreateUserDto) {
    await this.verifierRole(roleId);
    const { id } = await this.repository.save(
      this.repository.create({ email, name, roleId, ...(await this.hacher(password)) }),
    );
    return this.findOne(id);
  }

  findAll() {
    return this.repository.find({ relations: { role: true }, order: { id: 'ASC' } });
  }

  trouver(id: number) {
    return this.repository.findOne({ where: { id }, relations: { role: true } });
  }

  async findOne(id: number) {
    const utilisateur = await this.trouver(id);
    if (!utilisateur) throw new NotFoundException('Utilisateur introuvable');
    return utilisateur;
  }

  /** Seule lecture qui renvoie le mot de passe haché. */
  trouverPourConnexion(email: string) {
    return this.repository.findOne({
      where: { email },
      select: { id: true, email: true, name: true, roleId: true, password: true },
    });
  }

  async update(id: number, { email, name, password, roleId }: UpdateUserDto) {
    await this.findOne(id);
    await this.verifierRole(roleId);
    await this.repository.save({
      id,
      email,
      name,
      roleId,
      ...(password ? await this.hacher(password) : {}),
    });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }

  private async hacher(password: string) {
    const salt = await bcrypt.genSalt();
    return { salt, password: await bcrypt.hash(password, salt) };
  }

  private async verifierRole(roleId?: number | null) {
    if (roleId && !(await this.rolesRepository.existsBy({ id: roleId }))) {
      throw new BadRequestException("Ce rôle n'existe pas");
    }
  }
}
