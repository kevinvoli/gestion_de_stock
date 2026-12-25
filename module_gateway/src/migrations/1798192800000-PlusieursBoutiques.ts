import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`boutiques\` (\`id\` int NOT NULL AUTO_INCREMENT, \`slug\` varchar(40) NOT NULL, \`nom\` varchar(60) NOT NULL, \`adresse\` varchar(255) NULL, \`responsable\` varchar(100) NULL, \`telephone\` varchar(20) NULL, \`message\` varchar(500) NULL, \`statut\` varchar(20) NOT NULL DEFAULT 'invitée', \`code_empreinte\` varchar(64) NULL, \`code_expire\` datetime NULL, \`code_essais\` int NOT NULL DEFAULT '0', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`slug\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`INSERT INTO \`boutiques\` (\`id\`, \`slug\`, \`nom\`, \`statut\`) VALUES (1, 'principale', 'Boutique principale', 'active')`);
        await queryRunner.query(`ALTER TABLE \`journal_services\` ADD \`boutique_id\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`CREATE INDEX \`journal_boutique\` ON \`journal_services\` (\`boutique_id\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`journal_boutique\` ON \`journal_services\``);
        await queryRunner.query(`ALTER TABLE \`journal_services\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`DROP INDEX \`slug\` ON \`boutiques\``);
        await queryRunner.query(`DROP TABLE \`boutiques\``);
    }

}
