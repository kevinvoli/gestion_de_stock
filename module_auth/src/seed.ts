import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { normaliserIdentifiant } from './auth/identifiant';
import { PreparationService } from './auth/preparation.service';
import { BOUTIQUE_PRINCIPALE, dansBoutique } from './database/boutiques';
import { RoleService } from './role/role.service';
import { UsersService } from './users/users.service';

/**
 * Prépare les droits de toutes les boutiques, puis crée le premier administrateur de la boutique
 * principale s'il n'existe pas. Peut être relancé sans risque après l'ajout d'une ressource.
 */
async function seed() {
  const logger = new Logger('Seed');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  try {
    const preparation = app.get(PreparationService);
    await preparation.preparerRessources();
    let roleId: number;
    for (const boutique of new Set([BOUTIQUE_PRINCIPALE, ...(await app.get(RoleService).boutiques())])) {
      const droits = await dansBoutique(boutique, () => preparation.preparerRole());
      if (boutique === BOUTIQUE_PRINCIPALE) roleId = droits.roleId;
      logger.log(`Boutique ${boutique} : le rôle « ${droits.nomRole} » a ${droits.nombre} permissions`);
    }

    const { ADMIN_EMAIL, ADMIN_PASSWORD: password } = process.env;
    if (!ADMIN_EMAIL || !password) {
      logger.warn('ADMIN_EMAIL et ADMIN_PASSWORD absents : aucun administrateur créé');
      return;
    }
    if (password.length < 8) throw new Error('ADMIN_PASSWORD doit avoir au moins 8 caractères');
    const email = normaliserIdentifiant(ADMIN_EMAIL);
    const users = app.get(UsersService);
    await dansBoutique(BOUTIQUE_PRINCIPALE, async () => {
      if (await users.trouverPourConnexion(email)) {
        logger.log(`${email} existe déjà : compte inchangé`);
      } else {
        await users.create({ email, password, name: 'Administrateur', roleId });
        logger.log(`Administrateur ${email} créé`);
      }
    });
  } finally {
    await app.close();
  }
}

seed().catch((error) => {
  new Logger('Seed').error(error.message);
  process.exit(1);
});
