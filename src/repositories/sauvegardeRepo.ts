import { getDb } from '../database/db';


export interface LigneCategorie {
  id: number;
  name: string;
  type: string;
  color: string;
  icon: string;
}
export interface LigneTransaction {
  id: number;
  title: string;
  amount: number;
  type: string;
  category_id: number;
  date: string;
  payment_method: string;
  description: string | null;
  created_at: string;
}
export interface LigneBudget {
  id: number;
  category_id: number | null;
  amount: number;
  month: number;
  year: number;
}
export interface Donnees {
  categories: LigneCategorie[];
  transactions: LigneTransaction[];
  budgets: LigneBudget[];
}

export async function toutLire() {
  const db = await getDb();
  const donnees: Donnees = {
    categories: await db.getAllAsync<LigneCategorie>('SELECT * FROM categories'),
    transactions: await db.getAllAsync<LigneTransaction>('SELECT * FROM transactions'),
    budgets: await db.getAllAsync<LigneBudget>('SELECT * FROM budgets'),
  };
  return donnees;
}


export async function toutRemplacer(d: Donnees) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions');
    await db.runAsync('DELETE FROM budgets');
    await db.runAsync('DELETE FROM categories');

    for (const c of d.categories) {
      await db.runAsync('INSERT INTO categories (id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)', [c.id, c.name, c.type, c.color, c.icon]);
    }
    for (const t of d.transactions) {
      await db.runAsync(
        'INSERT INTO transactions (id, title, amount, type, category_id, date, payment_method, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [t.id, t.title, t.amount, t.type, t.category_id, t.date, t.payment_method, t.description, t.created_at]
      );
    }
    for (const b of d.budgets) {
      await db.runAsync('INSERT INTO budgets (id, category_id, amount, month, year) VALUES (?, ?, ?, ?, ?)', [b.id, b.category_id, b.amount, b.month, b.year]);
    }
  });
}
