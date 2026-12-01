import { getDb } from '../database/db';
import { Category } from '../models/types';

export async function toutes() {
  const db = await getDb();
  return db.getAllAsync<Category>('SELECT * FROM categories ORDER BY type, name');
}

export async function parId(id: number) {
  const db = await getDb();
  return db.getFirstAsync<Category>('SELECT * FROM categories WHERE id = ?', [id]);
}

export async function ajouter(name: string, type: string, color: string, icon: string) {
  const db = await getDb();
  await db.runAsync('INSERT INTO categories (name, type, color, icon) VALUES (?, ?, ?, ?)', [name, type, color, icon]);
}

export async function modifier(id: number, name: string, color: string, icon: string) {
  const db = await getDb();
  await db.runAsync('UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ?', [name, color, icon, id]);
}


export async function nombreUtilisations(id: number) {
  const db = await getDb();
  const t = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM transactions WHERE category_id = ?', [id]);
  const b = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM budgets WHERE category_id = ?', [id]);
  return (t ? t.n : 0) + (b ? b.n : 0);
}


export async function supprimer(id: number, nouvelleId: number | null) {
  const db = await getDb();
  if (nouvelleId !== null) {
    await db.runAsync('UPDATE transactions SET category_id = ? WHERE category_id = ?', [nouvelleId, id]);
    await db.runAsync('UPDATE budgets SET category_id = ? WHERE category_id = ?', [nouvelleId, id]);
  }
  await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
}
