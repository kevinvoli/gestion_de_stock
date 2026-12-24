import { MigrationInterface, QueryRunner } from "typeorm";

export class PrixEtBoutique1798112400000 implements MigrationInterface {
    name = 'PrixEtBoutique1798112400000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`produits\` ADD \`prix_vente\` decimal(10,2) NULL, ADD \`prix_achat\` decimal(10,2) NULL, ADD \`en_vente\` tinyint NOT NULL DEFAULT 0, ADD \`image_url\` varchar(500) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`produits\` DROP COLUMN \`prix_vente\`, DROP COLUMN \`prix_achat\`, DROP COLUMN \`en_vente\`, DROP COLUMN \`image_url\``);
    }

}
