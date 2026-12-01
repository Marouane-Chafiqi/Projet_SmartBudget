import React, { useState, useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart, BarChart, LineChart } from 'react-native-gifted-charts';
import * as transactionRepo from '../repositories/transactionRepo';
import { periode, nombreDeJours, montant, VERT, ROUGE } from '../utils/format';

export default function StatsScreen() {
  const theme = useTheme();
  const [choix, setChoix] = useState('mois');
  const [revenus, setRevenus] = useState(0);
  const [depenses, setDepenses] = useState(0);
  const [categories, setCategories] = useState<{ name: string; color: string; total: number }[]>([]);
  const [courbe, setCourbe] = useState<{ value: number }[]>([]);

  
  useFocusEffect(
    useCallback(() => {
      async function charger() {
        const { debut, fin } = periode(choix);
        const totaux = await transactionRepo.totaux(debut, fin);
        setRevenus(totaux.revenus);
        setDepenses(totaux.depenses);
        setCategories(await transactionRepo.depensesParCategorie(debut, fin));

        
        let solde = await transactionRepo.soldeAvant(debut);
        const jours = await transactionRepo.variationParJour(debut, fin);
        const points = [];
        for (const j of jours) {
          solde = solde + j.variation;
          points.push({ value: solde / 100 });
        }
        setCourbe(points);
      }
      charger();
    }, [choix])
  );

  const { debut, fin } = periode(choix);
  const moyenne = Math.round(depenses / nombreDeJours(debut, fin));
  const plusCouteuse = categories.length > 0 ? categories[0].name : '-';
  const taux = revenus > 0 ? Math.round(((revenus - depenses) / revenus) * 100) + ' %' : '-';
  const couleurTexte = { color: theme.colors.onSurface };

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20 }}>
      <SegmentedButtons
        value={choix}
        onValueChange={setChoix}
        buttons={[
          { value: 'jour', label: 'Jour' },
          { value: 'semaine', label: 'Semaine' },
          { value: 'mois', label: 'Mois' },
          { value: 'annee', label: 'Année' },
        ]}
      />

      <View style={{ marginVertical: 16 }}>
        <Text>Total des revenus : {montant(revenus)}</Text>
        <Text>Total des dépenses : {montant(depenses)}</Text>
        <Text>Solde : {montant(revenus - depenses)}</Text>
        <Text>Dépense moyenne par jour : {montant(moyenne)}</Text>
        <Text>Catégorie la plus coûteuse : {plusCouteuse}</Text>
        <Text>Taux d'épargne : {taux}</Text>
      </View>

      <Text variant="titleMedium" style={{ marginBottom: 8 }}>
        Dépenses par catégorie
      </Text>
      {categories.length === 0 ? (
        <Text>Pas de dépenses sur cette période.</Text>
      ) : (
        <View style={{ alignItems: 'center' }}>
          <PieChart
            donut
            radius={90}
            innerRadius={50}
            innerCircleColor={theme.colors.background}
            data={categories.map((c) => ({ value: c.total / 100, color: c.color }))}
          />
          <View style={{ alignSelf: 'stretch', marginTop: 10 }}>
            {categories.map((c) => (
              <Text key={c.name} style={{ color: c.color }}>
                ● {c.name} : {montant(c.total)}
              </Text>
            ))}
          </View>
        </View>
      )}

      <Text variant="titleMedium" style={{ marginTop: 24, marginBottom: 8 }}>
        Revenus et dépenses
      </Text>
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
        xAxisLabelTextStyle={couleurTexte}
        yAxisTextStyle={couleurTexte}
      />

      <Text variant="titleMedium" style={{ marginTop: 24, marginBottom: 8 }}>
        Évolution du solde
      </Text>
      {courbe.length < 2 ? (
        <Text>Il faut au moins deux jours de transactions.</Text>
      ) : (
        <LineChart
          data={courbe}
          color={theme.colors.primary}
          thickness={3}
          hideDataPoints
          hideRules
          yAxisThickness={0}
          yAxisTextStyle={couleurTexte}
        />
      )}
    </ScrollView>
  );
}
