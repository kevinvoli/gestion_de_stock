import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706548 implements MigrationInterface {
    name = 'Initiale1798106706548'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('services')) return;

        await queryRunner.query(`CREATE TABLE \`services\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`host\` varchar(255) NOT NULL, \`port\` varchar(255) NOT NULL, \`protocole\` varchar(255) NOT NULL DEFAULT 'tcp', \`cle_API\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`journal_services\` (\`id\` int NOT NULL AUTO_INCREMENT, \`service_source\` int NULL, \`service_cible\` int NULL, \`date\` datetime NULL DEFAULT CURRENT_TIMESTAMP, \`statut\` varchar(50) NULL, \`temps_reponse\` decimal(10,2) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`service_cible\` (\`service_cible\`), INDEX \`service_source\` (\`service_source\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`journal_services\` ADD CONSTRAINT \`FK_f531329b4cb31c9205d544f8dff\` FOREIGN KEY (\`service_source\`) REFERENCES \`services\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`journal_services\` ADD CONSTRAINT \`FK_eb6333ff588ad81d32aee1329f9\` FOREIGN KEY (\`service_cible\`) REFERENCES \`services\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`journal_services\` DROP FOREIGN KEY \`FK_eb6333ff588ad81d32aee1329f9\``);
        await queryRunner.query(`ALTER TABLE \`journal_services\` DROP FOREIGN KEY \`FK_f531329b4cb31c9205d544f8dff\``);
        await queryRunner.query(`DROP INDEX \`service_source\` ON \`journal_services\``);
        await queryRunner.query(`DROP INDEX \`service_cible\` ON \`journal_services\``);
        await queryRunner.query(`DROP TABLE \`journal_services\``);
        await queryRunner.query(`DROP TABLE \`services\``);
    }

}
