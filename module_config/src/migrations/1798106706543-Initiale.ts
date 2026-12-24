import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706543 implements MigrationInterface {
    name = 'Initiale1798106706543'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('navbar_links')) return;

        await queryRunner.query(`CREATE TABLE \`navbar_links\` (\`id\` int NOT NULL AUTO_INCREMENT, \`label\` varchar(255) NOT NULL, \`url\` varchar(255) NOT NULL, \`icon\` varchar(255) NULL, \`panelconfig_id\` int NULL, \`status\` tinyint NOT NULL DEFAULT 0, INDEX \`panelconfig_id\` (\`panelconfig_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`panel_configs\` (\`id\` int NOT NULL AUTO_INCREMENT, \`themeMode\` varchar(255) NOT NULL DEFAULT 'light', \`navbarColor\` varchar(255) NOT NULL DEFAULT '#ffffff', \`sidebarColor\` varchar(255) NOT NULL DEFAULT '#2d3748', \`status\` tinyint NOT NULL DEFAULT 0, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`sidebar_groups\` (\`id\` int NOT NULL AUTO_INCREMENT, \`groupName\` varchar(255) NOT NULL, \`panel_config_id\` int NOT NULL, \`status\` tinyint NOT NULL DEFAULT 0, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`sidebar_links\` (\`id\` int NOT NULL AUTO_INCREMENT, \`label\` varchar(255) NOT NULL, \`url\` varchar(255) NOT NULL, \`side_bar_group_id\` int NOT NULL, \`status\` tinyint NOT NULL DEFAULT 0, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`navbar_links\` ADD CONSTRAINT \`FK_523a86084a77165d37c46e27ec9\` FOREIGN KEY (\`panelconfig_id\`) REFERENCES \`panel_configs\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`sidebar_groups\` ADD CONSTRAINT \`FK_58ad7600b92ef8d0fd345d10969\` FOREIGN KEY (\`panel_config_id\`) REFERENCES \`panel_configs\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`sidebar_links\` ADD CONSTRAINT \`FK_59c456e6e86cd3a215e2b953e5d\` FOREIGN KEY (\`side_bar_group_id\`) REFERENCES \`sidebar_groups\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`sidebar_links\` DROP FOREIGN KEY \`FK_59c456e6e86cd3a215e2b953e5d\``);
        await queryRunner.query(`ALTER TABLE \`sidebar_groups\` DROP FOREIGN KEY \`FK_58ad7600b92ef8d0fd345d10969\``);
        await queryRunner.query(`ALTER TABLE \`navbar_links\` DROP FOREIGN KEY \`FK_523a86084a77165d37c46e27ec9\``);
        await queryRunner.query(`DROP TABLE \`sidebar_links\``);
        await queryRunner.query(`DROP TABLE \`sidebar_groups\``);
        await queryRunner.query(`DROP TABLE \`panel_configs\``);
        await queryRunner.query(`DROP INDEX \`panelconfig_id\` ON \`navbar_links\``);
        await queryRunner.query(`DROP TABLE \`navbar_links\``);
    }

}
