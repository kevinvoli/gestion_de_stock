import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Les lignes existantes vont à la première boutique. Ensuite, un oubli échoue au lieu d'y aller aussi.
        await queryRunner.query(`ALTER TABLE \`notifications\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`CREATE INDEX \`IDX_a1a25da9159601cdfc593455f5\` ON \`notifications\` (\`boutique_id\`)`);
        await queryRunner.query(`ALTER TABLE \`notifications\` ALTER \`boutique_id\` DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_a1a25da9159601cdfc593455f5\` ON \`notifications\``);
        await queryRunner.query(`ALTER TABLE \`notifications\` DROP COLUMN \`boutique_id\``);
    }

}
