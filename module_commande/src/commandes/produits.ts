import { ServiceUnavailableException } from '@nestjs/common';
import { appelerService } from 'src/utils/appel-service';

export interface ProduitStock {
  id: number;
  nom: string;
  description: string | null;
  categorie: { nom: string } | null;
  stockActuel: number;
  seuilAlerte: number;
  prixVente: number | null;
  ancienPrix: number | null;
  prixAchat: number | null;
  enVente: boolean;
  imageUrl: string | null;
}

/** Lit des produits dans le service de stock ; tous si `ids` n'est pas donné. */
export async function lireProduits(ids?: number[]) {
  try {
    const produits = await appelerService<ProduitStock[]>('ServiceStock', 'interne_lire_produits', { ids });
    return new Map(produits.map((produit) => [produit.id, produit]));
  } catch {
    throw new ServiceUnavailableException('Les produits ne peuvent pas être lus, réessayez');
  }
}
