import { Injectable } from '@nestjs/common';
import { BOUTIQUE_PRINCIPALE, boutiqueCourante } from 'src/database/boutiques';
import { Action, Permissions } from 'src/permission/entities/permission.entity';
import { RessourceService } from 'src/ressource/ressource.service';
import { RoleService } from 'src/role/role.service';
import { UsersService } from 'src/users/users.service';
import { CreateUserDto } from './dto/create-user.dto';

const RESSOURCES: Record<string, string[]> = {
  ServiceStock: ['produits', 'categories', 'mouvementsstock', 'entrepots', 'rayons', 'rangements'],
  authService: ['utilisateurs', 'roles', 'permissions', 'ressources'],
  logService: ['logs', 'corbeille'],
  ServiceCommande: [
    'clients', 'fournisseurs', 'commandes', 'detailscommandes', 'paiements', 'livraisons', 'campagnes', 'interactions',
    'indicateurs', 'reglages',
  ],
  ServiceNotif: ['notifications'],
  gateway: ['boutiques'],
};
/** Droits qui n'ont de sens que dans la boutique principale */
const reserve = ({ module, action }: Permissions) =>
  module === 'boutiques' || (['ressources', 'permissions'].includes(module) && action !== Action.Read);

@Injectable()
export class PreparationService {
  constructor(
    private readonly ressources: RessourceService,
    private readonly roles: RoleService,
    private readonly users: UsersService,
  ) {}

  /** Crée les ressources et permissions manquantes. Leur liste est la même pour toutes les boutiques. */
  async preparerRessources() {
    for (const [service, noms] of Object.entries(RESSOURCES)) {
      for (const nom of noms) await this.ressources.garantir(nom, service);
    }
  }

  /** Donne tous les droits au rôle ADMIN_ROLE de la boutique en cours, créé s'il manque. Peut être relancé sans risque. */
  async preparerRole() {
    const nomRole = process.env.ADMIN_ROLE || 'admin';
    const role =
      (await this.roles.findAll()).find((r) => r.nom.toLowerCase() === nomRole.toLowerCase()) ??
      (await this.roles.create({ nom: nomRole, description: 'Tous les droits' }));
    const permissions = (await this.ressources.findAll())
      .flatMap((r) => r.permission)
      .filter((p) => boutiqueCourante() === BOUTIQUE_PRINCIPALE || !reserve(p))
      .map((p) => p.id);
    await this.roles.definirPermissions({ id: role.id, permissions });
    return { roleId: role.id, nomRole: role.nom, nombre: permissions.length };
  }

  /** Prépare une nouvelle boutique et le compte de la personne qui la tient. Reprend un essai interrompu. */
  async preparer(responsable: CreateUserDto) {
    const { roleId } = await this.preparerRole();
    const compte = { ...responsable, roleId };
    const existant = await this.users.trouverPourConnexion(responsable.email);
    const { id, email, name } = existant
      ? await this.users.update(existant.id, { ...compte, id: existant.id })
      : await this.users.create(compte);
    return { id, email, name };
  }
}
