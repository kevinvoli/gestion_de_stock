import { MigrationInterface, QueryRunner } from "typeorm";

export class TransfertRangements1798106787403 implements MigrationInterface {
    name = 'TransfertRangements1798106787403'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` ADD \`transfert_id\` varchar(36) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` DROP COLUMN \`transfert_id\``);
    }

}
