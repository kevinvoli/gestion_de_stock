import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706647 implements MigrationInterface {
    name = 'Initiale1798106706647'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('notifications')) return;

        await queryRunner.query(`CREATE TABLE \`notifications\` (\`id\` int NOT NULL AUTO_INCREMENT, \`type_notification\` varchar(50) NOT NULL, \`produit_id\` int NULL, \`user_id\` int NULL, \`message\` text NOT NULL, \`date_envoi\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, \`status\` varchar(20) NOT NULL DEFAULT 'non-lu', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`notifications\``);
    }

}
