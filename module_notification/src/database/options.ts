import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';

/** Réglages de la base, communs au service et aux commandes de migration. */
export const optionsBase = (lire: (cle: string) => string | undefined): DataSourceOptions => ({
  // DB_TYPE=mariadb évite des changements inutiles quand on génère une migration avec XAMPP.
  type: (lire('DB_TYPE') || 'mysql') as 'mysql',
  host: lire('MYSQL_HOST'),
  port: Number(lire('MYSQL_PORT')),
  username: lire('MYSQL_USER'),
  password: lire('MYSQL_PASSWORD'),
  database: lire('MYSQL_DATABASE'),
  connectTimeout: 10000,
  migrations: [join(__dirname, '..', 'migrations', '*.js')],
  // Les services partagent la base : chacun a sa propre liste de migrations.
  migrationsTableName: 'migrations_notification',
  // DB_SYNC=true laisse TypeORM modifier les tables seul, avec un risque de perte de données.
  synchronize: lire('DB_SYNC') === 'true',
});
