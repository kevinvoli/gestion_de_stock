import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706650 implements MigrationInterface {
    name = 'Initiale1798106706650'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('ressources')) return;

        await queryRunner.query(`CREATE TABLE \`ressources\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(50) NOT NULL, \`service_name\` varchar(50) NOT NULL, UNIQUE INDEX \`IDX_0969b5487cd41a179bc140bbfb\` (\`nom\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`permissions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(50) NOT NULL, \`ressourceName\` varchar(50) NOT NULL, \`action\` enum ('read', 'create', 'update', 'delete') NOT NULL DEFAULT 'read', \`conditions\` text NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`roles\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(50) NOT NULL, \`description\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, UNIQUE INDEX \`IDX_c2a196f5c3501ca103799ff90f\` (\`nom\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`utilisateurs\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`email\` varchar(100) NOT NULL, \`password\` varchar(255) NOT NULL, \`role_id\` int NULL, \`salt\` varchar(255) NOT NULL, \`isAdmin\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`role_id\` (\`role_id\`), UNIQUE INDEX \`email\` (\`email\`), UNIQUE INDEX \`IDX_6b14325a486fe68d16aa889e4d\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`role-permission\` (\`roles_id\` int NOT NULL, \`permission_id\` int NOT NULL, INDEX \`IDX_df23644093c44b05ab2cdb9a8f\` (\`roles_id\`), INDEX \`IDX_5d36b8ecf8b603b8de38a1739c\` (\`permission_id\`), PRIMARY KEY (\`roles_id\`, \`permission_id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`permissions\` ADD CONSTRAINT \`FK_315b124cb1095f318bca251079e\` FOREIGN KEY (\`ressourceName\`) REFERENCES \`ressources\`(\`nom\`) ON DELETE CASCADE ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`utilisateurs\` ADD CONSTRAINT \`FK_9a5291cda2e548a022ada8c0ec9\` FOREIGN KEY (\`role_id\`) REFERENCES \`roles\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`role-permission\` ADD CONSTRAINT \`FK_df23644093c44b05ab2cdb9a8fa\` FOREIGN KEY (\`roles_id\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE \`role-permission\` ADD CONSTRAINT \`FK_5d36b8ecf8b603b8de38a1739c2\` FOREIGN KEY (\`permission_id\`) REFERENCES \`permissions\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`role-permission\` DROP FOREIGN KEY \`FK_5d36b8ecf8b603b8de38a1739c2\``);
        await queryRunner.query(`ALTER TABLE \`role-permission\` DROP FOREIGN KEY \`FK_df23644093c44b05ab2cdb9a8fa\``);
        await queryRunner.query(`ALTER TABLE \`utilisateurs\` DROP FOREIGN KEY \`FK_9a5291cda2e548a022ada8c0ec9\``);
        await queryRunner.query(`ALTER TABLE \`permissions\` DROP FOREIGN KEY \`FK_315b124cb1095f318bca251079e\``);
        await queryRunner.query(`DROP INDEX \`IDX_5d36b8ecf8b603b8de38a1739c\` ON \`role-permission\``);
        await queryRunner.query(`DROP INDEX \`IDX_df23644093c44b05ab2cdb9a8f\` ON \`role-permission\``);
        await queryRunner.query(`DROP TABLE \`role-permission\``);
        await queryRunner.query(`DROP INDEX \`IDX_6b14325a486fe68d16aa889e4d\` ON \`utilisateurs\``);
        await queryRunner.query(`DROP INDEX \`email\` ON \`utilisateurs\``);
        await queryRunner.query(`DROP INDEX \`role_id\` ON \`utilisateurs\``);
        await queryRunner.query(`DROP TABLE \`utilisateurs\``);
        await queryRunner.query(`DROP INDEX \`IDX_c2a196f5c3501ca103799ff90f\` ON \`roles\``);
        await queryRunner.query(`DROP TABLE \`roles\``);
        await queryRunner.query(`DROP TABLE \`permissions\``);
        await queryRunner.query(`DROP INDEX \`IDX_0969b5487cd41a179bc140bbfb\` ON \`ressources\``);
        await queryRunner.query(`DROP TABLE \`ressources\``);
    }

}
