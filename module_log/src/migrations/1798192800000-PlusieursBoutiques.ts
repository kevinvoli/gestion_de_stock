import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Les lignes existantes vont à la première boutique. Ensuite, un oubli échoue au lieu d'y aller aussi.
        await queryRunner.query(`ALTER TABLE \`logs\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`corbeille\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`CREATE INDEX \`IDX_b1ada7c57feafe3838295fea66\` ON \`logs\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_e8989a91d2842f9db723b9b012\` ON \`corbeille\` (\`boutique_id\`)`);
        await queryRunner.query(`ALTER TABLE \`logs\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`corbeille\` ALTER \`boutique_id\` DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_e8989a91d2842f9db723b9b012\` ON \`corbeille\``);
        await queryRunner.query(`DROP INDEX \`IDX_b1ada7c57feafe3838295fea66\` ON \`logs\``);
        await queryRunner.query(`ALTER TABLE \`corbeille\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`logs\` DROP COLUMN \`boutique_id\``);
    }

}
