import React, { useState, useCallback } from 'react';
import { View, ScrollView } from 'react-native';
import { Text, FAB, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart } from 'react-native-gifted-charts';
import * as transactionRepo from '../repositories/transactionRepo';
import { Transaction } from '../models/types';
import { periode, montant, VERT, ROUGE } from '../utils/format';
import LigneTransaction from '../components/LigneTransaction';

const SANS_FILTRE = { recherche: '', type: 'ALL', categorie: null, paiement: null, tri: 'date', du: '', au: '' };

export default function AccueilScreen({ navigation }: any) {
  const theme = useTheme();
  const [soldeTotal, setSoldeTotal] = useState(0);
  const [revenus, setRevenus] = useState(0);
  const [depenses, setDepenses] = useState(0);
  const [dernieres, setDernieres] = useState<Transaction[]>([]);


  useFocusEffect(
    useCallback(() => {
      async function charger() {
        const mois = periode('mois');
        const tout = await transactionRepo.totaux('0000-01-01', '9999-12-31');
        const duMois = await transactionRepo.totaux(mois.debut, mois.fin);
        const liste = await transactionRepo.lister(SANS_FILTRE, 5);
        setSoldeTotal(tout.revenus - tout.depenses);
        setRevenus(duMois.revenus);
        setDepenses(duMois.depenses);
        setDernieres(liste);
      }
      charger();
    }, [])
  );


  let tauxEpargne = 'pas de revenus';
  if (revenus > 0) {
    tauxEpargne = Math.round(((revenus - depenses) / revenus) * 100) + ' %';
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text variant="bodyMedium">Solde disponible</Text>
        <Text variant="displaySmall" style={{ fontWeight: 'bold', marginBottom: 16 }}>
          {montant(soldeTotal)}
        </Text>

        <Text style={{ color: VERT }}>Revenus du mois : {montant(revenus)}</Text>
        <Text style={{ color: ROUGE }}>Dépenses du mois : {montant(depenses)}</Text>
        <Text>Solde du mois : {montant(revenus - depenses)}</Text>
        <Text style={{ marginBottom: 20 }}>Taux d'épargne : {tauxEpargne}</Text>

        <BarChart
          data={[
            { value: revenus / 100, label: 'Revenus', frontColor: VERT },
            { value: depenses / 100, label: 'Dépenses', frontColor: ROUGE },
          ]}
          barWidth={70}
          spacing={50}
          noOfSections={3}
          hideRules
          yAxisThickness={0}
          xAxisLabelTextStyle={{ color: theme.colors.onSurface }}
          yAxisTextStyle={{ color: theme.colors.onSurface }}
        />

        <Text variant="titleMedium" style={{ marginTop: 24 }}>
          Dernières transactions
        </Text>
        {dernieres.length === 0 && <Text>Aucune transaction pour le moment.</Text>}
        {dernieres.map((t) => (
          <LigneTransaction
            key={t.id}
            transaction={t}
            onPress={() => navigation.navigate('Ajouter', { id: t.id })}
          />
        ))}
      </ScrollView>

      <FAB
        icon="plus"
        label="Ajouter"
        style={{ position: 'absolute', right: 20, bottom: 20 }}
        onPress={() => navigation.navigate('Ajouter')}
      />
    </View>
  );
}
