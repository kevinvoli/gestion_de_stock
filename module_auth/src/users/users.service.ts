import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Raw, Repository } from 'typeorm';
import { dansToutesLesBoutiques } from 'src/database/boutiques';
import { Roles } from 'src/role/entities/roles.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Utilisateurs } from './entities/user.entity';

const AVEC_MOT_DE_PASSE = { id: true, email: true, name: true, roleId: true, boutiqueId: true, password: true };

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
    await this.verifierIdentifiant(email);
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

  // Seules lectures qui renvoient le mot de passe haché

  /** Un numéro de téléphone est reconnu avec ou sans indicatif : ses 10 derniers chiffres suffisent. */
  trouverPourConnexion(identifiant: string) {
    const email = identifiant.includes('@')
      ? identifiant
      : Raw((colonne) => `${colonne} NOT LIKE '%@%' AND RIGHT(REPLACE(${colonne}, '+', ''), 10) = :fin`, {
          fin: identifiant.replace('+', '').slice(-10),
        });
    return this.repository.findOne({ where: { email }, select: AVEC_MOT_DE_PASSE });
  }

  trouverPourSession(id: number) {
    return this.repository.findOne({ where: { id }, select: AVEC_MOT_DE_PASSE });
  }

  async update(id: number, { email, name, password, roleId }: UpdateUserDto) {
    await this.findOne(id);
    await this.verifierRole(roleId);
    if (email) await this.verifierIdentifiant(email, id);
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

  private async verifierIdentifiant(email: string, id?: number) {
    // Un identifiant sert à se connecter : il est unique, toutes boutiques confondues
    const autre = await dansToutesLesBoutiques(() => this.trouverPourConnexion(email));
    if (autre && autre.id !== id) throw new ConflictException('Un compte utilise déjà cet identifiant');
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
