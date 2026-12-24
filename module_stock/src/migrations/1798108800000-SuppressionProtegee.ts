import { MigrationInterface, QueryRunner, TableForeignKey } from "typeorm";

const LIENS = [
    { table: 'rayons', colonne: 'entrepot_id', cible: 'entrepots', nom: 'FK_20b97ffad12f009637dc0058348' },
    { table: 'rangements', colonne: 'rayon_id', cible: 'rayons', nom: 'FK_673e0ebbc47198ffc76c338dc6f' },
];

/** Supprimer un entrepôt n'efface plus ses rayons et leurs rangements : la suppression est refusée. */
export class SuppressionProtegee1798108800000 implements MigrationInterface {
    name = 'SuppressionProtegee1798108800000'

    public up(queryRunner: QueryRunner): Promise<void> {
        return this.remplacer(queryRunner, 'RESTRICT');
    }

    public down(queryRunner: QueryRunner): Promise<void> {
        return this.remplacer(queryRunner, 'CASCADE');
    }

    private async remplacer(queryRunner: QueryRunner, onDelete: string): Promise<void> {
        for (const { table, colonne, cible, nom } of LIENS) {
            const actuelle = (await queryRunner.getTable(table)).foreignKeys.find((cle) => cle.columnNames.includes(colonne));
            if (actuelle) await queryRunner.dropForeignKey(table, actuelle);
            await queryRunner.createForeignKey(table, new TableForeignKey({
                name: nom, columnNames: [colonne], referencedTableName: cible, referencedColumnNames: ['id'], onDelete, onUpdate: 'RESTRICT',
            }));
        }
    }
}
