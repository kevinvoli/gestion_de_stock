import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import {
  Column, DataSource, EntityManager, EntityMetadata, EntitySubscriberInterface, EventSubscriber, Index, InsertEvent, ObjectLiteral, QueryBuilder,
  SelectQueryBuilder, UpdateEvent,
} from 'typeorm';

/**
 * Toutes les boutiques partagent la même base : chaque ligne porte le numéro de la sienne.
 * Ce fichier impose la séparation à un seul endroit, pour qu'un service ne puisse pas l'oublier :
 * - toute lecture, modification ou suppression est limitée à la boutique du message en cours ;
 * - toute création reçoit le numéro de cette boutique ;
 * - un élément ne peut être lié qu'à un élément de la même boutique ;
 * - une requête SQL écrite à la main doit filtrer sur boutique_id ;
 * - sans boutique, tout est refusé.
 */
export const BOUTIQUE_PRINCIPALE = 1;

/** À hériter par chaque entité dont les lignes appartiennent à une boutique. */
export abstract class ParBoutique {
  @Index()
  @Column({ type: 'int', name: 'boutique_id', select: false, update: false })
  boutiqueId: number;
}

const TOUTES = 'toutes';
const contexte = new AsyncLocalStorage<number | typeof TOUTES>();

/** Exécute une action pour une boutique. */
export async function dansBoutique<T>(id: number, action: () => Promise<T>): Promise<T> {
  if (!Number.isInteger(id) || id < BOUTIQUE_PRINCIPALE) throw new Error('Boutique invalide');
  return contexte.run(id, action);
}

/** Lit dans toutes les boutiques. Réservé à la connexion, quand la boutique du compte n'est pas encore connue. */
export const dansToutesLesBoutiques = <T>(action: () => Promise<T>): Promise<T> => contexte.run(TOUTES, async () => action());

/** Boutique du message en cours */
export function boutiqueCourante(): number {
  const id = contexte.getStore();
  if (typeof id !== 'number') throw new Error('Accès aux données sans boutique');
  return id;
}

/** La liste des ressources et permissions est commune : seule la boutique principale la change. */
export function reserverALaPrincipale() {
  if (boutiqueCourante() !== BOUTIQUE_PRINCIPALE) throw new ForbiddenException('Seule la boutique principale peut changer cette liste');
}

const colonneBoutique = (metadata: EntityMetadata) => metadata.findColumnWithPropertyName('boutiqueId');

/** Remplit la boutique des nouvelles lignes et vérifie que les éléments liés sont dans la même. */
@EventSubscriber()
export class SeparationBoutiques implements EntitySubscriberInterface {
  async beforeInsert({ entity, metadata, manager }: InsertEvent<ObjectLiteral>) {
    if (!entity || !colonneBoutique(metadata)) return;
    entity.boutiqueId = boutiqueCourante();
    await this.verifierLiens(entity, metadata, manager);
  }

  async beforeUpdate({ entity, metadata, manager }: UpdateEvent<ObjectLiteral>) {
    if (!entity || !colonneBoutique(metadata)) return;
    await this.verifierLiens(entity, metadata, manager);
  }

  private async verifierLiens(entity: ObjectLiteral, metadata: EntityMetadata, manager: EntityManager) {
    for (const { inverseEntityMetadata: liee, joinColumns } of [...metadata.manyToOneRelations, ...metadata.oneToOneRelations]) {
      if (!joinColumns.length || !colonneBoutique(liee)) continue;
      const id = joinColumns[0].getEntityValue(entity);
      if (id === undefined || id === null) continue;
      const propriete = joinColumns[0].referencedColumn.propertyName;
      if (!(await manager.existsBy(liee.target, { [propriete]: id }))) {
        throw new BadRequestException("Un élément lié n'existe pas");
      }
    }
  }
}

/** Condition à mettre dans le SQL écrit à la main, pour chaque table lue : `… WHERE ${dansMaBoutique('c')}` */
export const dansMaBoutique = (alias?: string) => `${alias ? `${alias}.` : ''}boutique_id = ${boutiqueCourante()}`;

/** Condition pour une table d'une requête TypeORM, ou `null` si elle n'est pas propre à une boutique. */
function condition(qb: any, alias: { name: string; hasMetadata: boolean; metadata: EntityMetadata } | undefined, prefixe = true) {
  const colonne = alias?.hasMetadata && colonneBoutique(alias.metadata);
  if (!colonne || contexte.getStore() === TOUTES) return null;
  return `${prefixe ? `${qb.escape(alias.name)}.` : ''}${qb.escape(colonne.databaseName)} = ${boutiqueCourante()}`;
}

// Toutes les requêtes construites par TypeORM passent par ces deux fonctions : la clause WHERE et les jointures.
const requete = QueryBuilder.prototype as any;
const selection = SelectQueryBuilder.prototype as any;
const { createWhereExpression } = requete;
const { createJoinExpression } = selection;
if (typeof createWhereExpression !== 'function' || typeof createJoinExpression !== 'function') {
  throw new Error('Version de TypeORM non prise en charge par la séparation des boutiques');
}

requete.createWhereExpression = function (this: any): string {
  const clause: string = createWhereExpression.call(this);
  const { mainAlias, aliasNamePrefixingEnabled } = this.expressionMap;
  const filtre = condition(this, mainAlias, aliasNamePrefixingEnabled);
  if (!filtre) return clause;
  const autres = clause.replace(/^ WHERE /, '');
  return ` WHERE ${autres ? `( ${autres} ) AND ` : ''}${filtre}`;
};

selection.createJoinExpression = function (this: any): string {
  const jointures: { alias: any; condition?: string }[] = this.expressionMap.joinAttributes;
  const origines = jointures.map((jointure) => jointure.condition);
  try {
    for (const jointure of jointures) {
      const filtre = condition(this, jointure.alias);
      if (filtre) jointure.condition = jointure.condition ? `(${jointure.condition}) AND ${filtre}` : filtre;
    }
    return createJoinExpression.call(this);
  } finally {
    jointures.forEach((jointure, i) => (jointure.condition = origines[i]));
  }
};

/** Le SQL écrit à la main échappe à la clause ci-dessus : il doit filtrer lui-même. */
for (const prototype of [DataSource.prototype, EntityManager.prototype] as any[]) {
  const origine = prototype.query;
  prototype.query = function (sql: string, ...reste: unknown[]) {
    if (!/\bboutique_id\b/.test(sql)) throw new Error('Requête SQL sans filtre boutique_id');
    return origine.call(this, sql, ...reste);
  };
}
