import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { TextInput, Button, SegmentedButtons, Chip, Text, HelperText, useTheme } from 'react-native-paper';
import * as transactionRepo from '../repositories/transactionRepo';
import * as categoryRepo from '../repositories/categoryRepo';
import { enregistrer } from '../services/transactionService';
import { Category, MODES_PAIEMENT } from '../models/types';
import { dateDuJour } from '../utils/format';


export default function AjouterScreen({ route, navigation }: any) {
  const theme = useTheme();
  const id: number | null = route.params && route.params.id ? route.params.id : null;

  const [type, setType] = useState('EXPENSE');
  const [titre, setTitre] = useState('');
  const [montant, setMontant] = useState('');
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [date, setDate] = useState(dateDuJour());
  const [paiement, setPaiement] = useState(MODES_PAIEMENT[0]);
  const [description, setDescription] = useState('');
  const [erreur, setErreur] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    async function charger() {
      setCategories(await categoryRepo.toutes());
      if (id !== null) {
        const t = await transactionRepo.parId(id);
        if (t !== null) {
          setType(t.type);
          setTitre(t.title);
          setMontant(String(t.amount / 100));
          setCategorieId(t.category_id);
          setDate(t.date);
          setPaiement(t.payment_method);
          setDescription(t.description === null ? '' : t.description);
        }
      }
    }
    navigation.setOptions({ title: id === null ? 'Nouvelle transaction' : 'Modifier' });
    charger();
  }, []);

  function changerType(nouveau: string) {
    setType(nouveau);
    setCategorieId(null); 
  }

  async function valider() {
    try {
      await enregistrer({ titre, montant, type, categorieId, date, paiement, description }, id);
      navigation.goBack();
    } catch (e) {
      setErreur((e as Error).message);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20 }}>
      <SegmentedButtons
        value={type}
        onValueChange={changerType}
        buttons={[
          { value: 'EXPENSE', label: 'Dépense' },
          { value: 'INCOME', label: 'Revenu' },
        ]}
      />

      <TextInput style={{ marginTop: 12 }} mode="outlined" label="Libellé" value={titre} onChangeText={setTitre} />
      <TextInput
        style={{ marginTop: 12 }}
        mode="outlined"
        label="Montant"
        keyboardType="decimal-pad"
        value={montant}
        onChangeText={setMontant}
      />

      <Text style={{ marginTop: 16, marginBottom: 6 }}>Catégorie</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {categories
          .filter((c) => c.type === type)
          .map((c) => (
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

      <TextInput
        style={{ marginTop: 12 }}
        mode="outlined"
        label="Date (AAAA-MM-JJ)"
        value={date}
        onChangeText={setDate}
      />

      <Text style={{ marginTop: 16, marginBottom: 6 }}>Mode de paiement</Text>
      <View style={{ flexDirection: 'row' }}>
        {MODES_PAIEMENT.map((m) => (
          <Chip key={m} style={{ marginRight: 6 }} selected={paiement === m} onPress={() => setPaiement(m)}>
            {m}
          </Chip>
        ))}
      </View>

      <TextInput
        style={{ marginTop: 12 }}
        mode="outlined"
        label="Description (facultatif)"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      {erreur !== '' && <HelperText type="error">{erreur}</HelperText>}

      <Button style={{ marginTop: 16 }} mode="contained" onPress={valider}>
        Enregistrer
      </Button>
    </ScrollView>
  );
}
