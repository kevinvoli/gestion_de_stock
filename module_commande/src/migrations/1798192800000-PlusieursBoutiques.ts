import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`reglages\` (\`boutique_id\` int NOT NULL, \`id\` int NOT NULL AUTO_INCREMENT, \`nom\` varchar(60) NULL, \`slogan\` varchar(120) NULL, \`presentation\` varchar(500) NULL, \`logo_url\` varchar(500) NULL, \`banniere_url\` varchar(500) NULL, \`couleur\` varchar(7) NULL, \`devise\` varchar(10) NULL, \`indicatif\` varchar(4) NULL, \`whatsapp\` varchar(20) NULL, \`tiktok\` varchar(255) NULL, \`facebook\` varchar(255) NULL, \`instagram\` varchar(255) NULL, \`adresse\` varchar(255) NULL, \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_d945ea516fdbefc234f7fdc962\` (\`boutique_id\`), UNIQUE INDEX \`une_ligne_par_boutique\` (\`boutique_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        // Les lignes existantes vont à la première boutique. Ensuite, un oubli échoue au lieu d'y aller aussi.
        await queryRunner.query(`ALTER TABLE \`interactions\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`clients\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`fournisseurs\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`campagnes\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`evenements_livraison\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`livraisons\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`paiements\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`CREATE INDEX \`IDX_6825127dbc257c26ea46999a16\` ON \`interactions\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_4da8435842d6355a0e6bc5cb7e\` ON \`clients\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_ae59d5eebf440b632082326b41\` ON \`fournisseurs\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_6e7679e2c13b1054e74b8de6b1\` ON \`campagnes\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_02ad5086454cade6db2c6be01e\` ON \`evenements_livraison\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_64f401db2079a30890284ad622\` ON \`livraisons\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_e833b0cc8f7f3802e11b6aba49\` ON \`details_commandes\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_4f8e26bbf11ee1ce56daa12a5b\` ON \`commandes\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_a3e82d410052123b04d86bdd7d\` ON \`paiements\` (\`boutique_id\`)`);
        await queryRunner.query(`ALTER TABLE \`interactions\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`clients\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`fournisseurs\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`campagnes\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`evenements_livraison\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`livraisons\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`commandes\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`paiements\` ALTER \`boutique_id\` DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_a3e82d410052123b04d86bdd7d\` ON \`paiements\``);
        await queryRunner.query(`DROP INDEX \`IDX_4f8e26bbf11ee1ce56daa12a5b\` ON \`commandes\``);
        await queryRunner.query(`DROP INDEX \`IDX_e833b0cc8f7f3802e11b6aba49\` ON \`details_commandes\``);
        await queryRunner.query(`DROP INDEX \`IDX_64f401db2079a30890284ad622\` ON \`livraisons\``);
        await queryRunner.query(`DROP INDEX \`IDX_02ad5086454cade6db2c6be01e\` ON \`evenements_livraison\``);
        await queryRunner.query(`DROP INDEX \`IDX_6e7679e2c13b1054e74b8de6b1\` ON \`campagnes\``);
        await queryRunner.query(`DROP INDEX \`IDX_ae59d5eebf440b632082326b41\` ON \`fournisseurs\``);
        await queryRunner.query(`DROP INDEX \`IDX_4da8435842d6355a0e6bc5cb7e\` ON \`clients\``);
        await queryRunner.query(`DROP INDEX \`IDX_6825127dbc257c26ea46999a16\` ON \`interactions\``);
        await queryRunner.query(`ALTER TABLE \`paiements\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`commandes\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`details_commandes\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`livraisons\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`evenements_livraison\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`campagnes\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`fournisseurs\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`clients\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`interactions\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`DROP INDEX \`une_ligne_par_boutique\` ON \`reglages\``);
        await queryRunner.query(`DROP INDEX \`IDX_d945ea516fdbefc234f7fdc962\` ON \`reglages\``);
        await queryRunner.query(`DROP TABLE \`reglages\``);
    }

}
