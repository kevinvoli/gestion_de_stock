import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';
import { dansBoutique, dansToutesLesBoutiques } from 'src/database/boutiques';
import { RoleService } from 'src/role/role.service';
import { UsersService } from 'src/users/users.service';
import { LoginUserDto } from './dto/ligin-user.dto';

// Comparé quand l'identifiant est inconnu, pour que la réponse prenne le même temps.
const HASH_FICTIF = bcrypt.hashSync('aucun-utilisateur', 10);
const TYPE_ACCES = 'access';
const DUREE_LONGUE = 30 * 24 * 3600;

type ContenuJeton = { id: number; type: string; mdp?: string };

/** Change avec le mot de passe : le changer déconnecte tous les appareils, par exemple un téléphone perdu. */
const empreinte = (motDePasse: string) => createHash('sha256').update(motDePasse).digest('base64url').slice(0, 16);

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly roleService: RoleService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /** Un identifiant n'existe que dans une boutique : le compte dit laquelle. */
  async login({ email, password, rester }: LoginUserDto) {
    const utilisateur = await dansToutesLesBoutiques(() => this.usersService.trouverPourConnexion(email));
    const valide = await bcrypt.compare(password, utilisateur?.password ?? HASH_FICTIF);
    if (!utilisateur || !valide) {
      throw new UnauthorizedException('Identifiant ou mot de passe incorrect');
    }
    const contenu: ContenuJeton = { id: utilisateur.id, type: TYPE_ACCES, mdp: empreinte(utilisateur.password) };
    const token = await this.jwtService.signAsync(contenu, {
      secret: this.configService.get('SECRET'),
      expiresIn: rester ? DUREE_LONGUE : Number(this.configService.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME')),
    });
    const { id, name, roleId, boutiqueId } = utilisateur;
    return { status: 200, token, boutique: boutiqueId, user: { id, email: utilisateur.email, name, roleId } };
  }

  async redonnerAcces(email: string, password: string) {
    const utilisateur = await this.usersService.trouverPourConnexion(email);
    if (!utilisateur) throw new NotFoundException("Aucun compte n'a cet identifiant dans cette boutique");
    await this.usersService.update(utilisateur.id, { id: utilisateur.id, password });
    return { id: utilisateur.id, name: utilisateur.name };
  }

  /** Relit l'utilisateur et son rôle en base : un droit retiré l'est tout de suite. */
  async validerToken(token: string) {
    let contenu: ContenuJeton;
    try {
      contenu = await this.jwtService.verifyAsync(token, { secret: this.configService.get('SECRET') });
    } catch {
      throw new UnauthorizedException('Session expirée ou invalide');
    }
    const utilisateur =
      contenu.type === TYPE_ACCES
        ? await dansToutesLesBoutiques(() => this.usersService.trouverPourSession(contenu.id))
        : null;
    if (!utilisateur || (contenu.mdp && contenu.mdp !== empreinte(utilisateur.password))) {
      throw new UnauthorizedException('Session expirée ou invalide');
    }
    const { id, email, name, roleId, boutiqueId } = utilisateur;
    const permission = roleId ? await dansBoutique(boutiqueId, () => this.roleService.findByRoleId(roleId)) : [];
    return { boutique: boutiqueId, user: { id, email, name, roleId }, permission };
  }
}
