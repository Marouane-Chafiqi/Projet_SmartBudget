import { getDb } from '../database/db';
import { Budget } from '../models/types';

export async function duMois(mois: number, annee: number) {
  const db = await getDb();
  return db.getAllAsync<Budget>(
    `SELECT b.*, c.name FROM budgets b
     LEFT JOIN categories c ON c.id = b.category_id
     WHERE b.month = ? AND b.year = ?`,
    [mois, annee]
  );
}


export async function definir(categorieId: number | null, centimes: number, mois: number, annee: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM budgets WHERE month = ? AND year = ? AND category_id IS ?', [mois, annee, categorieId]);
  await db.runAsync('INSERT INTO budgets (category_id, amount, month, year) VALUES (?, ?, ?, ?)', [categorieId, centimes, mois, annee]);
}

export async function supprimer(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM budgets WHERE id = ?', [id]);
}
