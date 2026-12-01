import { getDb } from '../database/db';
import { Transaction } from '../models/types';

const SELECT = `
  SELECT t.*, c.name AS category_name, c.color, c.icon
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;


export interface Filtres {
  recherche: string;
  type: string; 
  categorie: number | null;
  paiement: string | null;
  tri: string;
  du: string;
  au: string;
}

export async function lister(f: Filtres, limite: number) {
  const db = await getDb();
  const conditions: string[] = [];
  const valeurs: (string | number)[] = [];

  if (f.recherche !== '') {
    conditions.push('(t.title LIKE ? OR t.description LIKE ?)');
    valeurs.push('%' + f.recherche + '%', '%' + f.recherche + '%');
  }
  if (f.type !== 'ALL') {
    conditions.push('t.type = ?');
    valeurs.push(f.type);
  }
  if (f.categorie !== null) {
    conditions.push('t.category_id = ?');
    valeurs.push(f.categorie);
  }
  if (f.paiement !== null) {
    conditions.push('t.payment_method = ?');
    valeurs.push(f.paiement);
  }
  if (f.du !== '') {
    conditions.push('t.date >= ?');
    valeurs.push(f.du);
  }
  if (f.au !== '') {
    conditions.push('t.date <= ?');
    valeurs.push(f.au);
  }

  let sql = SELECT;
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += f.tri === 'montant' ? ' ORDER BY t.amount DESC' : ' ORDER BY t.date DESC, t.id DESC';
  if (limite > 0) {
    sql += ' LIMIT ' + limite;
  }
  return db.getAllAsync<Transaction>(sql, valeurs);
}

export async function parId(id: number) {
  const db = await getDb();
  return db.getFirstAsync<Transaction>(SELECT + ' WHERE t.id = ?', [id]);
}

export async function ajouter(titre: string, centimes: number, type: string, categorieId: number, date: string, paiement: string, description: string | null) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO transactions (title, amount, type, category_id, date, payment_method, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [titre, centimes, type, categorieId, date, paiement, description, new Date().toISOString()]
  );
}

export async function modifier(id: number, titre: string, centimes: number, type: string, categorieId: number, date: string, paiement: string, description: string | null) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE transactions SET title = ?, amount = ?, type = ?, category_id = ?, date = ?, payment_method = ?, description = ? WHERE id = ?',
    [titre, centimes, type, categorieId, date, paiement, description, id]
  );
}

export async function supprimer(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}


export async function totaux(debut: string, fin: string) {
  const db = await getDb();
  const lignes = await db.getAllAsync<{ type: string; total: number }>(
    'SELECT type, SUM(amount) AS total FROM transactions WHERE date BETWEEN ? AND ? GROUP BY type',
    [debut, fin]
  );
  let revenus = 0;
  let depenses = 0;
  for (const l of lignes) {
    if (l.type === 'INCOME') revenus = l.total;
    if (l.type === 'EXPENSE') depenses = l.total;
  }
  return { revenus, depenses };
}


export async function depensesParCategorie(debut: string, fin: string) {
  const db = await getDb();
  return db.getAllAsync<{ name: string; color: string; total: number }>(
    `SELECT c.name, c.color, SUM(t.amount) AS total
     FROM transactions t JOIN categories c ON c.id = t.category_id
     WHERE t.type = 'EXPENSE' AND t.date BETWEEN ? AND ?
     GROUP BY c.id ORDER BY total DESC`,
    [debut, fin]
  );
}


export async function variationParJour(debut: string, fin: string) {
  const db = await getDb();
  return db.getAllAsync<{ date: string; variation: number }>(
    `SELECT date, SUM(CASE WHEN type = 'INCOME' THEN amount ELSE -amount END) AS variation
     FROM transactions WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`,
    [debut, fin]
  );
}


export async function soldeAvant(date: string) {
  const db = await getDb();
  const ligne = await db.getFirstAsync<{ solde: number | null }>(
    `SELECT SUM(CASE WHEN type = 'INCOME' THEN amount ELSE -amount END) AS solde FROM transactions WHERE date < ?`,
    [date]
  );
  return ligne && ligne.solde !== null ? ligne.solde : 0;
}


export async function totalDepense(categorieId: number | null, debut: string, fin: string) {
  const db = await getDb();
  let ligne;
  if (categorieId === null) {
    ligne = await db.getFirstAsync<{ total: number | null }>(
      "SELECT SUM(amount) AS total FROM transactions WHERE type = 'EXPENSE' AND date BETWEEN ? AND ?",
      [debut, fin]
    );
  } else {
    ligne = await db.getFirstAsync<{ total: number | null }>(
      "SELECT SUM(amount) AS total FROM transactions WHERE type = 'EXPENSE' AND category_id = ? AND date BETWEEN ? AND ?",
      [categorieId, debut, fin]
    );
  }
  return ligne && ligne.total !== null ? ligne.total : 0;
}
