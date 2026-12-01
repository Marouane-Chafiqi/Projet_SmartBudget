import React, { useState, useCallback } from 'react';
import { View, ScrollView, FlatList, Alert } from 'react-native';
import { Searchbar, SegmentedButtons, Chip, TextInput, Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import * as transactionRepo from '../repositories/transactionRepo';
import * as categoryRepo from '../repositories/categoryRepo';
import { Transaction, Category, MODES_PAIEMENT } from '../models/types';
import { dateValide } from '../utils/format';
import LigneTransaction from '../components/LigneTransaction';

export default function HistoriqueScreen({ navigation }: any) {
  const theme = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);


  const [recherche, setRecherche] = useState('');
  const [type, setType] = useState('ALL');
  const [categorie, setCategorie] = useState<number | null>(null);
  const [paiement, setPaiement] = useState<string | null>(null);
  const [tri, setTri] = useState('date');
  const [du, setDu] = useState('');
  const [au, setAu] = useState('');

  async function charger() {
    setCategories(await categoryRepo.toutes());
    const liste = await transactionRepo.lister(
      {
        recherche,
        type,
        categorie,
        paiement,
        tri,
        du: dateValide(du) ? du : '', 
        au: dateValide(au) ? au : '',
      },
      0
    );
    setTransactions(liste);
  }

 
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [recherche, type, categorie, paiement, tri, du, au])
  );

  function demanderSuppression(id: number) {
    Alert.alert('Supprimer', 'Supprimer cette transaction ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await transactionRepo.supprimer(id);
          charger();
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, padding: 16 }}>
      <Searchbar placeholder="Rechercher" value={recherche} onChangeText={setRecherche} />

      <SegmentedButtons
        style={{ marginTop: 10 }}
        value={type}
        onValueChange={setType}
        buttons={[
          { value: 'ALL', label: 'Tout' },
          { value: 'EXPENSE', label: 'Dépenses' },
          { value: 'INCOME', label: 'Revenus' },
        ]}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 10 }}>
        {categories
          .filter((c) => type === 'ALL' || c.type === type)
          .map((c) => (
            <Chip
              key={c.id}
              style={{ marginRight: 6 }}
              selected={categorie === c.id}
              onPress={() => setCategorie(categorie === c.id ? null : c.id)}
            >
              {c.name}
            </Chip>
          ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', marginTop: 10 }}>
        {MODES_PAIEMENT.map((m) => (
          <Chip
            key={m}
            style={{ marginRight: 6 }}
            selected={paiement === m}
            onPress={() => setPaiement(paiement === m ? null : m)}
          >
            {m}
          </Chip>
        ))}
        <Chip icon="sort" onPress={() => setTri(tri === 'date' ? 'montant' : 'date')}>
          {tri === 'date' ? 'Par date' : 'Par montant'}
        </Chip>
      </View>

      <View style={{ flexDirection: 'row', marginTop: 10 }}>
        <TextInput
          dense
          mode="outlined"
          label="Du (AAAA-MM-JJ)"
          value={du}
          onChangeText={setDu}
          style={{ flex: 1, marginRight: 8 }}
        />
        <TextInput dense mode="outlined" label="Au" value={au} onChangeText={setAu} style={{ flex: 1 }} />
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(t) => String(t.id)}
        ListEmptyComponent={<Text style={{ marginTop: 20 }}>Aucune transaction.</Text>}
        renderItem={({ item }) => (
          <LigneTransaction
            transaction={item}
            onPress={() => navigation.navigate('Ajouter', { id: item.id })}
            onLongPress={() => demanderSuppression(item.id)}
          />
        )}
      />
      <Text variant="bodySmall" style={{ textAlign: 'center' }}>
        Appui long sur une ligne pour la supprimer
      </Text>
    </View>
  );
}
