import { MigrationInterface, QueryRunner } from "typeorm";

export class Initiale1798106706623 implements MigrationInterface {
    name = 'Initiale1798106706623'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Base créée avant les migrations : les tables existent déjà.
        if (await queryRunner.hasTable('entrepots')) return;

        await queryRunner.query(`CREATE TABLE \`entrepots\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`adresse\` text NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`categories\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`description\` text NULL, \`parent_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`parent_id\` (\`parent_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`produits\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`description\` text NULL, \`categorie_id\` int NULL, \`stock_actuel\` int NOT NULL, \`seuil_alerte\` int NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`categorie_id\` (\`categorie_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mouvements_stock\` (\`id\` int NOT NULL AUTO_INCREMENT, \`produit_id\` int NULL, \`type_mouvement\` enum ('entrée', 'sortie') NULL, \`quantite\` int NOT NULL, \`date\` datetime NULL DEFAULT CURRENT_TIMESTAMP, \`rangement_id\` int NULL, \`commande_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`rangement_id\` (\`rangement_id\`), INDEX \`produit_id\` (\`produit_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`rangements\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`rayon_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`rayon_id\` (\`rayon_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`rayons\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(100) NOT NULL, \`entrepot_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`delected_at\` datetime(6) NULL, INDEX \`entrepot_id\` (\`entrepot_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`categories\` ADD CONSTRAINT \`FK_88cea2dc9c31951d06437879b40\` FOREIGN KEY (\`parent_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE SET NULL ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`produits\` ADD CONSTRAINT \`FK_ecb66b944bda31a8648741388d9\` FOREIGN KEY (\`categorie_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` ADD CONSTRAINT \`FK_50e38e2b1df279583772258ec6f\` FOREIGN KEY (\`produit_id\`) REFERENCES \`produits\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` ADD CONSTRAINT \`FK_f6304028e90ac5dbdb623a6d2b6\` FOREIGN KEY (\`rangement_id\`) REFERENCES \`rangements\`(\`id\`) ON DELETE RESTRICT ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`rangements\` ADD CONSTRAINT \`FK_673e0ebbc47198ffc76c338dc6f\` FOREIGN KEY (\`rayon_id\`) REFERENCES \`rayons\`(\`id\`) ON DELETE CASCADE ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`rayons\` ADD CONSTRAINT \`FK_20b97ffad12f009637dc0058348\` FOREIGN KEY (\`entrepot_id\`) REFERENCES \`entrepots\`(\`id\`) ON DELETE CASCADE ON UPDATE RESTRICT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`rayons\` DROP FOREIGN KEY \`FK_20b97ffad12f009637dc0058348\``);
        await queryRunner.query(`ALTER TABLE \`rangements\` DROP FOREIGN KEY \`FK_673e0ebbc47198ffc76c338dc6f\``);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` DROP FOREIGN KEY \`FK_f6304028e90ac5dbdb623a6d2b6\``);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` DROP FOREIGN KEY \`FK_50e38e2b1df279583772258ec6f\``);
        await queryRunner.query(`ALTER TABLE \`produits\` DROP FOREIGN KEY \`FK_ecb66b944bda31a8648741388d9\``);
        await queryRunner.query(`ALTER TABLE \`categories\` DROP FOREIGN KEY \`FK_88cea2dc9c31951d06437879b40\``);
        await queryRunner.query(`DROP INDEX \`entrepot_id\` ON \`rayons\``);
        await queryRunner.query(`DROP TABLE \`rayons\``);
        await queryRunner.query(`DROP INDEX \`rayon_id\` ON \`rangements\``);
        await queryRunner.query(`DROP TABLE \`rangements\``);
        await queryRunner.query(`DROP INDEX \`produit_id\` ON \`mouvements_stock\``);
        await queryRunner.query(`DROP INDEX \`rangement_id\` ON \`mouvements_stock\``);
        await queryRunner.query(`DROP TABLE \`mouvements_stock\``);
        await queryRunner.query(`DROP INDEX \`categorie_id\` ON \`produits\``);
        await queryRunner.query(`DROP TABLE \`produits\``);
        await queryRunner.query(`DROP INDEX \`parent_id\` ON \`categories\``);
        await queryRunner.query(`DROP TABLE \`categories\``);
        await queryRunner.query(`DROP TABLE \`entrepots\``);
    }

}
