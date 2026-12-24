import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RoleService } from 'src/role/role.service';
import { UsersService } from 'src/users/users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/ligin-user.dto';

// Comparé quand l'e-mail est inconnu, pour que la réponse prenne le même temps.
const HASH_FICTIF = bcrypt.hashSync('aucun-utilisateur', 10);
const TYPE_ACCES = 'access';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly roleService: RoleService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login({ email, password }: LoginUserDto) {
    const utilisateur = await this.usersService.trouverPourConnexion(email);
    const valide = await bcrypt.compare(password, utilisateur?.password ?? HASH_FICTIF);
    if (!utilisateur || !valide) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect');
    }
    const user = {
      id: utilisateur.id,
      email: utilisateur.email,
      name: utilisateur.name,
      roleId: utilisateur.roleId,
    };
    const token = await this.jwtService.signAsync(
      { id: user.id, type: TYPE_ACCES },
      {
        secret: this.configService.get('SECRET'),
        expiresIn: Number(this.configService.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME')),
      },
    );
    return { status: 200, token, user };
  }

  async inscrire(dto: CreateUserDto) {
    const { id, email, name } = await this.usersService.create({ ...dto, roleId: null });
    return { id, email, name };
  }

  /** Relit l'utilisateur et son rôle en base : un droit retiré l'est tout de suite. */
  async validerToken(token: string) {
    let contenu: { id: number; type: string };
    try {
      contenu = await this.jwtService.verifyAsync(token, { secret: this.configService.get('SECRET') });
    } catch {
      throw new UnauthorizedException('Session expirée ou invalide');
    }
    const utilisateur =
      contenu.type === TYPE_ACCES ? await this.usersService.trouver(contenu.id) : null;
    if (!utilisateur) throw new UnauthorizedException('Session expirée ou invalide');

    const permission = utilisateur.roleId
      ? await this.roleService.findByRoleId(utilisateur.roleId)
      : [];
    const { id, email, name, roleId } = utilisateur;
    return { user: { id, email, name, roleId }, permission };
  }
}
