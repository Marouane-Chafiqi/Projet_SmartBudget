import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

// Ouvre la base (une seule fois) et crée les tables si elles n'existent pas.
export async function getDb() {
  if (db !== null) {
    return db;
  }
  db = await SQLite.openDatabaseAsync('smartbudget.db');

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
      color TEXT NOT NULL,
      icon TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      type TEXT NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
      category_id INTEGER NOT NULL REFERENCES categories(id),
      date TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES categories(id),
      amount INTEGER NOT NULL CHECK (amount > 0),
      month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
      year INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

 
  const resultat = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM categories');
  if (resultat !== null && resultat.n === 0) {
    const depart = [
      ['Alimentation', 'EXPENSE', '#E76F51', 'food'],
      ['Transport', 'EXPENSE', '#457B9D', 'car'],
      ['Logement', 'EXPENSE', '#8D6CAB', 'home'],
      ['Santé', 'EXPENSE', '#E56B8F', 'heart-pulse'],
      ['Éducation', 'EXPENSE', '#2A9D8F', 'school'],
      ['Loisirs', 'EXPENSE', '#F4A261', 'gamepad-variant'],
      ['Shopping', 'EXPENSE', '#6A994E', 'shopping'],
      ['Factures', 'EXPENSE', '#7F8C8D', 'file-document'],
      ['Autres', 'EXPENSE', '#9E9E9E', 'dots-horizontal'],
      ['Salaire', 'INCOME', '#2A9D8F', 'cash'],
      ['Freelance', 'INCOME', '#457B9D', 'laptop'],
      ['Investissement', 'INCOME', '#6A994E', 'chart-line'],
      ['Prime', 'INCOME', '#F4A261', 'gift'],
      ['Aide financière', 'INCOME', '#8D6CAB', 'hand-coin'],
      ['Autres revenus', 'INCOME', '#9E9E9E', 'dots-horizontal'],
    ];
    for (const c of depart) {
      await db.runAsync('INSERT INTO categories (name, type, color, icon) VALUES (?, ?, ?, ?)', c);
    }
  }
  return db;
}


export async function lireReglage(cle: string, parDefaut: string) {
  const base = await getDb();
  const ligne = await base.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [cle]);
  return ligne === null ? parDefaut : ligne.value;
}

export async function ecrireReglage(cle: string, valeur: string) {
  const base = await getDb();
  await base.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [cle, valeur]);
}
