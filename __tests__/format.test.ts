import { enCentimes, montant, dateValide, debutFinMois, periode, nombreDeJours, changerDevise } from '../src/utils/format';

describe('enCentimes (validation des montants)', () => {
  test('accepte un montant avec un point', () => {
    expect(enCentimes('12.5')).toBe(1250);
  });

  test('accepte un montant avec une virgule', () => {
    expect(enCentimes('12,5')).toBe(1250);
  });

  test('refuse zéro', () => {
    expect(enCentimes('0')).toBeNull();
  });

  test('refuse un montant négatif', () => {
    expect(enCentimes('-5')).toBeNull();
  });

  test('refuse du texte', () => {
    expect(enCentimes('abc')).toBeNull();
  });

  test('refuse un champ vide', () => {
    expect(enCentimes('')).toBeNull();
  });
});

describe('montant', () => {
  test('affiche deux décimales et la devise', () => {
    changerDevise('MAD');
    expect(montant(1250)).toBe('12.50 MAD');
  });

  test('la devise peut changer sans convertir le montant', () => {
    changerDevise('EUR');
    expect(montant(1250)).toBe('12.50 EUR');
    changerDevise('MAD');
  });
});

describe('dates', () => {
  test('une date correcte est valide', () => {
    expect(dateValide('2026-12-01')).toBe(true);
  });

  test('une date mal écrite est refusée', () => {
    expect(dateValide('01/12/2026')).toBe(false);
    expect(dateValide('2026-13-45')).toBe(false);
  });

  test('février 2024 finit le 29', () => {
    expect(debutFinMois(2, 2024)).toEqual({ debut: '2024-02-01', fin: '2024-02-29' });
  });

  test('la période "jour" commence et finit le même jour', () => {
    const p = periode('jour');
    expect(p.debut).toBe(p.fin);
  });

  test('la période "semaine" dure 7 jours', () => {
    const p = periode('semaine');
    expect(nombreDeJours(p.debut, p.fin)).toBe(7);
  });

  test('nombreDeJours compte les deux extrémités', () => {
    expect(nombreDeJours('2026-12-01', '2026-12-07')).toBe(7);
  });
});

describe('taux d\'épargne', () => {
  // même calcul que dans les écrans : (revenus - dépenses) / revenus * 100
  function taux(revenus: number, depenses: number) {
    return revenus > 0 ? Math.round(((revenus - depenses) / revenus) * 100) : null;
  }

  test('10 000 de revenus et 3 550 de dépenses donnent 65 %', () => {
    expect(taux(1000000, 355000)).toBe(65);
  });

  test('pas de taux si les revenus sont nuls', () => {
    expect(taux(0, 5000)).toBeNull();
  });
});
