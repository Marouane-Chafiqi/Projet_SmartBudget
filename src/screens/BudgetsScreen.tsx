import React, { useState, useCallback } from 'react';
import { View, ScrollView } from 'react-native';
import { Text, ProgressBar, FAB, Portal, Dialog, TextInput, Chip, Button, IconButton, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import * as budgetRepo from '../repositories/budgetRepo';
import * as categoryRepo from '../repositories/categoryRepo';
import * as transactionRepo from '../repositories/transactionRepo';
import { Budget, Category } from '../models/types';
import { debutFinMois, enCentimes, montant, ROUGE } from '../utils/format';


interface LigneBudget {
  budget: Budget;
  depense: number;
}

export default function BudgetsScreen() {
  const theme = useTheme();
  const maintenant = new Date();
  const mois = maintenant.getMonth() + 1;
  const annee = maintenant.getFullYear();

  const [lignes, setLignes] = useState<LigneBudget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const [saisie, setSaisie] = useState('');
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [erreur, setErreur] = useState('');

  async function charger() {
    const { debut, fin } = debutFinMois(mois, annee);
    const budgets = await budgetRepo.duMois(mois, annee);
    const resultat: LigneBudget[] = [];
    for (const b of budgets) {
      const depense = await transactionRepo.totalDepense(b.category_id, debut, fin);
      resultat.push({ budget: b, depense });
    }
    setLignes(resultat);
    const toutes = await categoryRepo.toutes();
    setCategories(toutes.filter((c) => c.type === 'EXPENSE'));
  }

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  async function enregistrerBudget() {
    const centimes = enCentimes(saisie);
    if (centimes === null) {
      setErreur('Le montant doit être supérieur à 0.');
      return;
    }
    await budgetRepo.definir(categorieId, centimes, mois, annee);
    setOuvert(false);
    setSaisie('');
    setCategorieId(null);
    setErreur('');
    charger();
  }

  async function supprimerBudget(id: number) {
    await budgetRepo.supprimer(id);
    charger();
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {lignes.length === 0 && <Text>Aucun budget ce mois-ci. Appuie sur + pour en créer un.</Text>}

        {lignes.map((l) => {
          const pourcentage = l.depense / l.budget.amount;
          const reste = l.budget.amount - l.depense;
          return (
            <View key={l.budget.id} style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text variant="titleMedium" style={{ flex: 1 }}>
                  {l.budget.name === null ? 'Budget global' : l.budget.name}
                </Text>
                <IconButton icon="delete-outline" size={20} onPress={() => supprimerBudget(l.budget.id)} />
              </View>
              <ProgressBar
                progress={Math.min(pourcentage, 1)}
                color={pourcentage >= 1 ? ROUGE : theme.colors.primary}
                style={{ height: 8, borderRadius: 4 }}
              />
              <Text variant="bodySmall" style={{ marginTop: 4 }}>
                Dépensé : {montant(l.depense)} sur {montant(l.budget.amount)}
              </Text>
              <Text variant="bodySmall">
                {reste >= 0 ? 'Reste : ' + montant(reste) : 'Dépassé de ' + montant(-reste)}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <FAB icon="plus" style={{ position: 'absolute', right: 20, bottom: 20 }} onPress={() => setOuvert(true)} />

      <Portal>
        <Dialog visible={ouvert} onDismiss={() => setOuvert(false)}>
          <Dialog.Title>Nouveau budget du mois</Dialog.Title>
          <Dialog.Content>
            <TextInput mode="outlined" label="Montant" keyboardType="decimal-pad" value={saisie} onChangeText={setSaisie} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
              <Chip style={{ marginRight: 6, marginBottom: 6 }} selected={categorieId === null} onPress={() => setCategorieId(null)}>
                Global
              </Chip>
              {categories.map((c) => (
                <Chip
                  key={c.id}
                  style={{ marginRight: 6, marginBottom: 6 }}
                  selected={categorieId === c.id}
                  onPress={() => setCategorieId(c.id)}
                >
                  {c.name}
                </Chip>
              ))}
            </View>
            {erreur !== '' && <Text style={{ color: ROUGE }}>{erreur}</Text>}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setOuvert(false)}>Annuler</Button>
            <Button onPress={enregistrerBudget}>Enregistrer</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
