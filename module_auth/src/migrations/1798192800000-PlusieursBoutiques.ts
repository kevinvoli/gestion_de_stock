import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Le nom de cet index dépend de l'âge de la base
        const roles = await queryRunner.getTable('roles');
        for (const index of roles.indices.filter((i) => i.isUnique && i.columnNames.join() === 'nom')) {
            await queryRunner.dropIndex(roles, index);
        }
        // Les lignes existantes vont à la première boutique. Ensuite, un oubli échoue au lieu d'y aller aussi.
        await queryRunner.query(`ALTER TABLE \`roles\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`utilisateurs\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`CREATE INDEX \`IDX_694c40b5ef8e196e00f88970a3\` ON \`roles\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`nom_par_boutique\` ON \`roles\` (\`boutique_id\`, \`nom\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_f8c4e6e468c72e698669956d51\` ON \`utilisateurs\` (\`boutique_id\`)`);
        await queryRunner.query(`ALTER TABLE \`roles\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`utilisateurs\` ALTER \`boutique_id\` DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_f8c4e6e468c72e698669956d51\` ON \`utilisateurs\``);
        await queryRunner.query(`DROP INDEX \`nom_par_boutique\` ON \`roles\``);
        await queryRunner.query(`DROP INDEX \`IDX_694c40b5ef8e196e00f88970a3\` ON \`roles\``);
        await queryRunner.query(`ALTER TABLE \`utilisateurs\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`roles\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_c2a196f5c3501ca103799ff90f\` ON \`roles\` (\`nom\`)`);
    }

}
