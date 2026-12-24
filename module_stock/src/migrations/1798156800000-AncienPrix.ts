import { MigrationInterface, QueryRunner } from "typeorm";

export class AncienPrix1798156800000 implements MigrationInterface {
    name = 'AncienPrix1798156800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`produits\` ADD \`ancien_prix\` decimal(10,2) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`produits\` DROP COLUMN \`ancien_prix\``);
    }

}
