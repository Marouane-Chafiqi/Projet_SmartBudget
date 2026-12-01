

export interface Category {
  id: number;
  name: string;
  type: string; 
  color: string;
  icon: string;
}

export interface Transaction {
  id: number;
  title: string;
  amount: number; 
  type: string; 
  category_id: number;
  date: string; 
  payment_method: string;
  description: string | null;
  created_at: string;

  category_name: string;
  color: string;
  icon: string;
}

export interface Budget {
  id: number;
  category_id: number | null;
  amount: number; 
  month: number;
  year: number;
  name: string | null; 
}

export const MODES_PAIEMENT = ['Espèces', 'Carte', 'Virement'];
