import React, { useState, useCallback } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, IconButton, Portal, Dialog, Chip, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as categoryRepo from '../repositories/categoryRepo';
import { Category } from '../models/types';

const COULEURS = ['#E76F51', '#F4A261', '#2A9D8F', '#457B9D', '#8D6CAB', '#E56B8F', '#6A994E', '#7F8C8D'];
const ICONES = ['food', 'car', 'home', 'heart-pulse', 'school', 'gamepad-variant', 'shopping', 'cash', 'laptop', 'gift', 'paw', 'airplane'];

export default function CategoriesScreen() {
  const theme = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [nom, setNom] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [couleur, setCouleur] = useState(COULEURS[0]);
  const [icone, setIcone] = useState(ICONES[0]);
  const [aSupprimer, setASupprimer] = useState<Category | null>(null);
  const [enEdition, setEnEdition] = useState<number | null>(null); 
  async function charger() {
    setCategories(await categoryRepo.toutes());
  }

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  async function enregistrerCategorie() {
    if (nom.trim() === '') {
      return;
    }
    if (enEdition === null) {
      await categoryRepo.ajouter(nom.trim(), type, couleur, icone);
    } else {
      await categoryRepo.modifier(enEdition, nom.trim(), couleur, icone);
    }
    annulerEdition();
    charger();
  }


  function commencerEdition(c: Category) {
    setEnEdition(c.id);
    setNom(c.name);
    setType(c.type);
    setCouleur(c.color);
    setIcone(c.icon);
  }

  function annulerEdition() {
    setEnEdition(null);
    setNom('');
  }


  async function demanderSuppression(c: Category) {
    const utilisations = await categoryRepo.nombreUtilisations(c.id);
    if (utilisations === 0) {
      await categoryRepo.supprimer(c.id, null);
      charger();
    } else {
      setASupprimer(c);
    }
  }

  async function reaffecter(nouvelleId: number) {
    if (aSupprimer !== null) {
      await categoryRepo.supprimer(aSupprimer.id, nouvelleId);
      setASupprimer(null);
      charger();
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20 }}>
      <Text variant="titleMedium">{enEdition === null ? 'Nouvelle catégorie' : 'Modifier la catégorie'}</Text>
      <TextInput style={{ marginTop: 8 }} mode="outlined" label="Nom" value={nom} onChangeText={setNom} />

      {/* On ne peut pas changer le type d'une catégorie existante, sinon ses transactions ne seraient plus cohérentes */}
      {enEdition === null && (
        <SegmentedButtons
          style={{ marginTop: 12 }}
          value={type}
          onValueChange={setType}
          buttons={[
            { value: 'EXPENSE', label: 'Dépense' },
            { value: 'INCOME', label: 'Revenu' },
          ]}
        />
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
        {COULEURS.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCouleur(c)}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: c,
              marginRight: 10,
              marginBottom: 10,
              borderWidth: couleur === c ? 3 : 0,
              borderColor: theme.colors.onSurface,
            }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {ICONES.map((i) => (
          <Pressable key={i} onPress={() => setIcone(i)} style={{ marginRight: 12, marginBottom: 10, opacity: icone === i ? 1 : 0.35 }}>
            <MaterialCommunityIcons name={i as any} size={28} color={couleur} />
          </Pressable>
        ))}
      </View>

      <Button mode="contained" onPress={enregistrerCategorie}>
        {enEdition === null ? 'Ajouter' : 'Enregistrer la modification'}
      </Button>
      {enEdition !== null && (
        <Button style={{ marginTop: 6 }} onPress={annulerEdition}>
          Annuler
        </Button>
      )}

      <Text variant="titleMedium" style={{ marginTop: 24 }}>
        Mes catégories
      </Text>
      <Text variant="bodySmall">Appuie sur le nom d'une catégorie pour la modifier.</Text>
      {categories.map((c) => (
        <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialCommunityIcons name={c.icon as any} size={24} color={c.color} />
          <Pressable style={{ flex: 1, marginLeft: 10 }} onPress={() => commencerEdition(c)}>
            <Text>
              {c.name} ({c.type === 'INCOME' ? 'revenu' : 'dépense'})
            </Text>
          </Pressable>
          <IconButton icon="delete-outline" onPress={() => demanderSuppression(c)} />
        </View>
      ))}

      <Portal>
        <Dialog visible={aSupprimer !== null} onDismiss={() => setASupprimer(null)}>
          <Dialog.Title>Catégorie utilisée</Dialog.Title>
          <Dialog.Content>
            <Text style={{ marginBottom: 10 }}>
              Cette catégorie contient des transactions. Choisis la catégorie qui va les récupérer :
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {categories
                .filter((c) => aSupprimer !== null && c.type === aSupprimer.type && c.id !== aSupprimer.id)
                .map((c) => (
                  <Chip key={c.id} style={{ marginRight: 6, marginBottom: 6 }} onPress={() => reaffecter(c.id)}>
                    {c.name}
                  </Chip>
                ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setASupprimer(null)}>Annuler</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}
