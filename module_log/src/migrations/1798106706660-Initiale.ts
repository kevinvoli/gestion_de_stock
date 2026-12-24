import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706660 implements MigrationInterface {
    name = 'Initiale1798106706660'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('logs')) return;

        await queryRunner.query(`CREATE TABLE \`logs\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NULL, \`type_action\` varchar(100) NULL, \`date_action\` datetime NULL DEFAULT CURRENT_TIMESTAMP, \`module\` varchar(50) NULL, \`description\` text NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`user_id\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`corbeille\` (\`id\` int NOT NULL AUTO_INCREMENT, \`type_element\` varchar(50) NULL, \`contenu\` longtext NULL, \`date_suppression\` datetime NULL DEFAULT CURRENT_TIMESTAMP, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`corbeille\``);
        await queryRunner.query(`DROP INDEX \`user_id\` ON \`logs\``);
        await queryRunner.query(`DROP TABLE \`logs\``);
    }

}
