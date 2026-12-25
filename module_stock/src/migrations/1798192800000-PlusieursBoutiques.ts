import { MigrationInterface, QueryRunner } from "typeorm";

export class PlusieursBoutiques1798192800000 implements MigrationInterface {
    name = 'PlusieursBoutiques1798192800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Les lignes existantes vont à la première boutique. Ensuite, un oubli échoue au lieu d'y aller aussi.
        await queryRunner.query(`ALTER TABLE \`entrepots\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`categories\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`produits\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`rangements\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`rayons\` ADD \`boutique_id\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`CREATE INDEX \`IDX_5bdb41060b5678f1a1a7d180d2\` ON \`entrepots\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_ba20772e26bdbeca6d7620258f\` ON \`categories\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_8e9f21be35914221ca8d4b42d3\` ON \`produits\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_844b2a63f888bfe96ae8468858\` ON \`mouvements_stock\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_bdb28561374bdb3725e72b75ba\` ON \`rangements\` (\`boutique_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_313a824139cb364861c2e01247\` ON \`rayons\` (\`boutique_id\`)`);
        await queryRunner.query(`ALTER TABLE \`entrepots\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`categories\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`produits\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`rangements\` ALTER \`boutique_id\` DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE \`rayons\` ALTER \`boutique_id\` DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_313a824139cb364861c2e01247\` ON \`rayons\``);
        await queryRunner.query(`DROP INDEX \`IDX_bdb28561374bdb3725e72b75ba\` ON \`rangements\``);
        await queryRunner.query(`DROP INDEX \`IDX_844b2a63f888bfe96ae8468858\` ON \`mouvements_stock\``);
        await queryRunner.query(`DROP INDEX \`IDX_8e9f21be35914221ca8d4b42d3\` ON \`produits\``);
        await queryRunner.query(`DROP INDEX \`IDX_ba20772e26bdbeca6d7620258f\` ON \`categories\``);
        await queryRunner.query(`DROP INDEX \`IDX_5bdb41060b5678f1a1a7d180d2\` ON \`entrepots\``);
        await queryRunner.query(`ALTER TABLE \`rayons\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`rangements\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`mouvements_stock\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`produits\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`categories\` DROP COLUMN \`boutique_id\``);
        await queryRunner.query(`ALTER TABLE \`entrepots\` DROP COLUMN \`boutique_id\``);
    }

}
