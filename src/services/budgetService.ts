import * as Notifications from 'expo-notifications';
import * as budgetRepo from '../repositories/budgetRepo';
import * as transactionRepo from '../repositories/transactionRepo';
import { debutFinMois, montant } from '../utils/format';

// Permet d'afficher la notification même si l'app est ouverte
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function demanderPermission() {
  await Notifications.requestPermissionsAsync();
}

async function envoyer(titre: string, texte: string) {
  await Notifications.scheduleNotificationAsync({ content: { title: titre, body: texte }, trigger: null });
}

// Appelée après chaque dépense : on regarde si un budget vient de passer 80 % ou 100 %.
export async function verifierBudgets(categorieId: number, date: string, ajout: number) {
  const annee = Number(date.slice(0, 4));
  const mois = Number(date.slice(5, 7));
  const { debut, fin } = debutFinMois(mois, annee);
  const budgets = await budgetRepo.duMois(mois, annee);

  for (const b of budgets) {
    // un budget d'une autre catégorie ne nous concerne pas
    if (b.category_id !== null && b.category_id !== categorieId) {
      continue;
    }
    const nom = b.name === null ? 'global' : b.name;
    const apres = await transactionRepo.totalDepense(b.category_id, debut, fin);
    const avant = apres - ajout;

    if (avant < b.amount && apres >= b.amount) {
      await envoyer('Budget dépassé', 'Le budget ' + nom + ' est atteint : ' + montant(apres) + ' / ' + montant(b.amount));
    } else if (avant < b.amount * 0.8 && apres >= b.amount * 0.8) {
      await envoyer('Budget bientôt atteint', "Tu as utilisé 80 % du budget " + nom + '.');
    }
  }
}
