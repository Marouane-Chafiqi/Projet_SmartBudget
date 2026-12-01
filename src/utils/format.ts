// Petites fonctions utiles pour les montants et les dates.

export const VERT = '#2E7D5B';
export const ROUGE = '#C4553B';

let devise = 'MAD';
export function changerDevise(nouvelle: string) {
  devise = nouvelle || 'MAD';
}
export function getDevise() {
  return devise;
}

// "12,5" -> 1250 centimes. Renvoie null si le montant n'est pas valide.
export function enCentimes(texte: string) {
  const nombre = parseFloat(texte.replace(',', '.'));
  if (isNaN(nombre) || nombre <= 0) {
    return null;
  }
  return Math.round(nombre * 100);
}

// 1250 -> "12.50 MAD"
export function montant(centimes: number) {
  return (centimes / 100).toFixed(2) + ' ' + devise;
}

function deuxChiffres(n: number) {
  return n < 10 ? '0' + n : String(n);
}

// Date -> "2026-12-01"
export function versIso(d: Date) {
  return d.getFullYear() + '-' + deuxChiffres(d.getMonth() + 1) + '-' + deuxChiffres(d.getDate());
}

export function dateDuJour() {
  return versIso(new Date());
}

export function dateValide(texte: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(texte) && !isNaN(new Date(texte).getTime());
}

// Premier et dernier jour d'un mois
export function debutFinMois(mois: number, annee: number) {
  const dernier = new Date(annee, mois, 0).getDate();
  return {
    debut: annee + '-' + deuxChiffres(mois) + '-01',
    fin: annee + '-' + deuxChiffres(mois) + '-' + deuxChiffres(dernier),
  };
}

// Début et fin de la période choisie : 'jour', 'semaine', 'mois' ou 'annee'
export function periode(nom: string) {
  const maintenant = new Date();
  let debut = new Date(maintenant);
  let fin = new Date(maintenant);

  if (nom === 'semaine') {
    const jourSemaine = (maintenant.getDay() + 6) % 7; // lundi = 0
    debut.setDate(maintenant.getDate() - jourSemaine);
    fin = new Date(debut);
    fin.setDate(debut.getDate() + 6);
  } else if (nom === 'mois') {
    debut = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
    fin = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 0);
  } else if (nom === 'annee') {
    debut = new Date(maintenant.getFullYear(), 0, 1);
    fin = new Date(maintenant.getFullYear(), 11, 31);
  }
  return { debut: versIso(debut), fin: versIso(fin) };
}

export function nombreDeJours(debut: string, fin: string) {
  const ms = new Date(fin).getTime() - new Date(debut).getTime();
  return Math.round(ms / 86400000) + 1;
}
