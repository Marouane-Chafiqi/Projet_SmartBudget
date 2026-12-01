import * as transactionRepo from '../repositories/transactionRepo';
import * as categoryRepo from '../repositories/categoryRepo';
import { verifierBudgets } from './budgetService';
import { enCentimes, dateValide } from '../utils/format';

export interface FormulaireTransaction {
  titre: string;
  montant: string;
  type: string;
  categorieId: number | null;
  date: string;
  paiement: string;
  description: string;
}

// Vérifie le formulaire puis enregistre. Si quelque chose ne va pas, on lance une erreur avec un message.
export async function enregistrer(f: FormulaireTransaction, id: number | null) {
  if (f.titre.trim() === '') {
    throw new Error('Le libellé est obligatoire.');
  }
  const centimes = enCentimes(f.montant);
  if (centimes === null) {
    throw new Error('Le montant doit être un nombre supérieur à 0.');
  }
  if (!dateValide(f.date)) {
    throw new Error('La date doit être au format AAAA-MM-JJ.');
  }
  if (f.categorieId === null) {
    throw new Error('Choisis une catégorie.');
  }
  const categorie = await categoryRepo.parId(f.categorieId);
  if (categorie === null || categorie.type !== f.type) {
    throw new Error('Cette catégorie ne correspond pas au type choisi.');
  }

  const description = f.description.trim() === '' ? null : f.description.trim();
  let ancienMontant = 0;

  if (id === null) {
    await transactionRepo.ajouter(f.titre.trim(), centimes, f.type, f.categorieId, f.date, f.paiement, description);
  } else {
    const ancienne = await transactionRepo.parId(id);
    if (ancienne !== null && ancienne.type === 'EXPENSE') {
      ancienMontant = ancienne.amount;
    }
    await transactionRepo.modifier(id, f.titre.trim(), centimes, f.type, f.categorieId, f.date, f.paiement, description);
  }

  // Pour une dépense, on regarde si un budget est touché
  if (f.type === 'EXPENSE' && centimes > ancienMontant) {
    await verifierBudgets(f.categorieId, f.date, centimes - ancienMontant);
  }
}
