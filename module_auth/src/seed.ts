import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RessourceService } from './ressource/ressource.service';
import { RoleService } from './role/role.service';
import { UsersService } from './users/users.service';

const RESSOURCES: Record<string, string[]> = {
  ServiceStock: ['produits', 'categories', 'mouvementsstock', 'entrepots', 'rayons', 'rangements'],
  authService: ['utilisateurs', 'roles', 'permissions', 'ressources'],
  logService: ['logs', 'corbeille'],
  ServiceCommande: [
    'clients', 'fournisseurs', 'commandes', 'detailscommandes', 'paiements', 'livraisons', 'campagnes', 'interactions',
    'indicateurs',
  ],
  ServiceNotif: ['notifications'],
};

/**
 * Prépare les droits : crée les ressources et permissions manquantes, donne toutes
 * les permissions au rôle ADMIN_ROLE, puis crée le premier administrateur s'il n'existe pas.
 * Peut être relancé sans risque après l'ajout d'une ressource.
 */
async function seed() {
  const logger = new Logger('Seed');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  try {
    const ressources = app.get(RessourceService);
    for (const [service, noms] of Object.entries(RESSOURCES)) {
      for (const nom of noms) await ressources.garantir(nom, service);
    }

    const roles = app.get(RoleService);
    const nomRole = process.env.ADMIN_ROLE || 'admin';
    const role =
      (await roles.findAll()).find((r) => r.nom.toLowerCase() === nomRole.toLowerCase()) ??
      (await roles.create({ nom: nomRole, description: 'Tous les droits' }));
    const toutes = (await ressources.findAll()).flatMap((r) => r.permission.map((p) => p.id));
    await roles.definirPermissions({ id: role.id, permissions: toutes });
    logger.log(`Le rôle « ${role.nom} » a ${toutes.length} permissions`);

    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
    if (!email || !password) {
      logger.warn('ADMIN_EMAIL et ADMIN_PASSWORD absents : aucun administrateur créé');
      return;
    }
    if (password.length < 8) throw new Error('ADMIN_PASSWORD doit avoir au moins 8 caractères');
    const users = app.get(UsersService);
    if (await users.trouverPourConnexion(email)) {
      logger.log(`${email} existe déjà : compte inchangé`);
    } else {
      await users.create({ email, password, name: 'Administrateur', roleId: role.id });
      logger.log(`Administrateur ${email} créé`);
    }
  } finally {
    await app.close();
  }
}

seed().catch((error) => {
  new Logger('Seed').error(error.message);
  process.exit(1);
});
