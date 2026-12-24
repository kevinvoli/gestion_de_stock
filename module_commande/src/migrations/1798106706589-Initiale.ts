import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706589 implements MigrationInterface {
    name = 'Initiale1798106706589'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('clients')) return;

        await queryRunner.query(`CREATE TABLE \`clients\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`adresse\` text NULL, \`contact\` varchar(50) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`details_commandes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`commande_id\` int NULL, \`produit_id\` int NULL, \`quantite\` int NOT NULL, \`prix_unitaire\` decimal(10,2) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`commandes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`type_commande\` varchar(50) NOT NULL, \`date\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, \`statut\` varchar(50) NOT NULL DEFAULT 'en attente', \`client_id\` int NULL, \`fournisseur_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`fournisseurs\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`adresse\` text NULL, \`contact\` varchar(50) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` ADD CONSTRAINT \`FK_69215224335ab870d7ba45abdc0\` FOREIGN KEY (\`commande_id\`) REFERENCES \`commandes\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD CONSTRAINT \`FK_52627ef53b2b96fe3aa1e6cf0ef\` FOREIGN KEY (\`client_id\`) REFERENCES \`clients\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD CONSTRAINT \`FK_918446cdfebbb60ed69e7df55bf\` FOREIGN KEY (\`fournisseur_id\`) REFERENCES \`fournisseurs\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP FOREIGN KEY \`FK_918446cdfebbb60ed69e7df55bf\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP FOREIGN KEY \`FK_52627ef53b2b96fe3aa1e6cf0ef\``);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` DROP FOREIGN KEY \`FK_69215224335ab870d7ba45abdc0\``);
        await queryRunner.query(`DROP TABLE \`fournisseurs\``);
        await queryRunner.query(`DROP TABLE \`commandes\``);
        await queryRunner.query(`DROP TABLE \`details_commandes\``);
        await queryRunner.query(`DROP TABLE \`clients\``);
    }

}
