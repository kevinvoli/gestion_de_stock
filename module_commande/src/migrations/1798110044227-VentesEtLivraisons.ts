import { MigrationInterface, QueryRunner } from "typeorm";

export class VentesEtLivraisons1798110044227 implements MigrationInterface {
    name = 'VentesEtLivraisons1798110044227'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`interactions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`client_id\` int NOT NULL, \`type\` varchar(20) NOT NULL, \`contenu\` text NOT NULL, \`date\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP(), \`date_relance\` date NULL, \`relance_faite\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`campagnes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`type\` varchar(20) NOT NULL, \`canal\` varchar(20) NOT NULL, \`depense\` decimal(10,2) NOT NULL DEFAULT '0.00', \`vues\` int NULL, \`date_debut\` date NOT NULL, \`date_fin\` date NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`evenements_livraison\` (\`id\` int NOT NULL AUTO_INCREMENT, \`livraison_id\` int NOT NULL, \`statut\` varchar(20) NOT NULL, \`date\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`livraisons\` (\`id\` int NOT NULL AUTO_INCREMENT, \`commande_id\` int NOT NULL, \`statut\` varchar(20) NOT NULL DEFAULT 'prévue', \`transporteur\` varchar(100) NULL, \`numero_suivi\` varchar(100) NULL, \`adresse\` text NULL, \`date_prevue\` date NULL, \`date_livraison\` datetime NULL, \`cout\` decimal(10,2) NOT NULL DEFAULT '0.00', \`note\` text NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`paiements\` (\`id\` int NOT NULL AUTO_INCREMENT, \`commande_id\` int NOT NULL, \`type\` varchar(20) NOT NULL DEFAULT 'paiement', \`montant\` decimal(10,2) NOT NULL, \`moyen\` varchar(20) NOT NULL, \`reference\` varchar(100) NULL, \`date\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP(), \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD \`telephone\` varchar(20) NULL`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD \`email\` varchar(100) NULL`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD \`canal\` varchar(20) NULL`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD \`note\` text NULL`);
        // Beaucoup de contacts sont déjà des numéros : ils sont repris, sans toucher au champ « contact »
        await queryRunner.query(`UPDATE \`clients\` SET \`telephone\` = REGEXP_REPLACE(\`contact\`, '[^0-9+]', ''), \`updated_at\` = \`updated_at\` WHERE \`contact\` REGEXP '^[+]?[0-9][0-9 .-]{7,18}$' AND CHAR_LENGTH(REGEXP_REPLACE(\`contact\`, '[^0-9]', '')) BETWEEN 8 AND 15`);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` ADD \`cout_unitaire\` decimal(10,2) NULL`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`canal\` varchar(20) NULL`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`campagne_id\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`remise\` decimal(10,2) NOT NULL DEFAULT '0.00'`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`frais_livraison\` decimal(10,2) NOT NULL DEFAULT '0.00'`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`note\` text NULL`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`code_suivi\` varchar(20) NULL`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD UNIQUE INDEX \`IDX_515161e5b6537678cc5bffcd19\` (\`code_suivi\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_5e1236d7feffe204333944ed64\` ON \`clients\` (\`telephone\`)`);
        await queryRunner.query(`ALTER TABLE \`interactions\` ADD CONSTRAINT \`FK_1687dfb2b1bc010fb7d4eda7946\` FOREIGN KEY (\`client_id\`) REFERENCES \`clients\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`evenements_livraison\` ADD CONSTRAINT \`FK_31ede67586b41cef0b220ef724c\` FOREIGN KEY (\`livraison_id\`) REFERENCES \`livraisons\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`livraisons\` ADD CONSTRAINT \`FK_d9bb728884a12f1a65100ee6d04\` FOREIGN KEY (\`commande_id\`) REFERENCES \`commandes\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD CONSTRAINT \`FK_9e4250b6bf39918ecfbcb9a0fa2\` FOREIGN KEY (\`campagne_id\`) REFERENCES \`campagnes\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`paiements\` ADD CONSTRAINT \`FK_ea039a8dc22c5ee887f2218e7cd\` FOREIGN KEY (\`commande_id\`) REFERENCES \`commandes\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`paiements\` DROP FOREIGN KEY \`FK_ea039a8dc22c5ee887f2218e7cd\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP FOREIGN KEY \`FK_9e4250b6bf39918ecfbcb9a0fa2\``);
        await queryRunner.query(`ALTER TABLE \`livraisons\` DROP FOREIGN KEY \`FK_d9bb728884a12f1a65100ee6d04\``);
        await queryRunner.query(`ALTER TABLE \`evenements_livraison\` DROP FOREIGN KEY \`FK_31ede67586b41cef0b220ef724c\``);
        await queryRunner.query(`ALTER TABLE \`interactions\` DROP FOREIGN KEY \`FK_1687dfb2b1bc010fb7d4eda7946\``);
        await queryRunner.query(`DROP INDEX \`IDX_5e1236d7feffe204333944ed64\` ON \`clients\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP INDEX \`IDX_515161e5b6537678cc5bffcd19\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`code_suivi\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`note\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`frais_livraison\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`remise\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`campagne_id\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`canal\``);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` DROP COLUMN \`cout_unitaire\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP COLUMN \`note\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP COLUMN \`canal\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP COLUMN \`email\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP COLUMN \`telephone\``);
        await queryRunner.query(`DROP TABLE \`paiements\``);
        await queryRunner.query(`DROP TABLE \`livraisons\``);
        await queryRunner.query(`DROP TABLE \`evenements_livraison\``);
        await queryRunner.query(`DROP TABLE \`campagnes\``);
        await queryRunner.query(`DROP TABLE \`interactions\``);
    }

}
