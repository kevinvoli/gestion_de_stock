import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { optionsBase } from './options';

/** Connexion utilisée par `npm run migration:generate`. */
export default new DataSource({
  ...optionsBase((cle) => process.env[cle]),
  entities: [join(__dirname, '..', '**', 'entities', '*.js')],
});
