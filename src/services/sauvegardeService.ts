import * as sauvegardeRepo from '../repositories/sauvegardeRepo';

// Transforme toute la base en texte JSON
export async function creerSauvegarde() {
  const donnees = await sauvegardeRepo.toutLire();
  return JSON.stringify({ application: 'SmartBudget', version: 1, ...donnees });
}

// Vérifie que le texte est bien une sauvegarde SmartBudget, puis remplace les données
export async function restaurer(texte: string) {
  let contenu;
  try {
    contenu = JSON.parse(texte);
  } catch (e) {
    throw new Error("Ce texte n'est pas une sauvegarde valide.");
  }
  if (
    contenu === null ||
    contenu.application !== 'SmartBudget' ||
    !Array.isArray(contenu.categories) ||
    !Array.isArray(contenu.transactions) ||
    !Array.isArray(contenu.budgets)
  ) {
    throw new Error("Ce texte n'est pas une sauvegarde SmartBudget.");
  }
  await sauvegardeRepo.toutRemplacer({
    categories: contenu.categories,
    transactions: contenu.transactions,
    budgets: contenu.budgets,
  });
}
