import React, { useContext, useState } from 'react';
import { View, Share, Alert } from 'react-native';
import { Text, Switch, TextInput, Button, List, Portal, Dialog, useTheme } from 'react-native-paper';
import { ReglagesContext } from '../navigation/ReglagesContext';
import * as transactionRepo from '../repositories/transactionRepo';
import { creerSauvegarde, restaurer } from '../services/sauvegardeService';

export default function ReglagesScreen({ navigation }: any) {
  const theme = useTheme();
  const reglages = useContext(ReglagesContext);
  const [devise, setDevise] = useState(reglages.devise);
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [texteSauvegarde, setTexteSauvegarde] = useState('');

  
  async function exporterCsv() {
    const liste = await transactionRepo.lister(
      { recherche: '', type: 'ALL', categorie: null, paiement: null, tri: 'date', du: '', au: '' },
      0
    );
    let csv = 'date,type,libelle,montant,categorie,paiement\n';
    for (const t of liste) {
      csv += t.date + ',' + t.type + ',"' + t.title + '",' + (t.amount / 100).toFixed(2) + ',' + t.category_name + ',' + t.payment_method + '\n';
    }
    await Share.share({ message: csv });
  }

  
  async function sauvegarder() {
    const texte = await creerSauvegarde();
    await Share.share({ message: texte });
  }

  
  async function lancerRestauration() {
    try {
      await restaurer(texteSauvegarde);
      setDialogOuvert(false);
      setTexteSauvegarde('');
      Alert.alert('Restauration terminée', 'Tes données ont été restaurées.');
    } catch (e) {
      Alert.alert('Erreur', (e as Error).message);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1 }}>Thème sombre</Text>
        <Switch value={reglages.sombre} onValueChange={reglages.changerTheme} />
      </View>

      <TextInput
        style={{ marginTop: 16 }}
        mode="outlined"
        label="Devise affichée"
        value={devise}
        autoCapitalize="characters"
        onChangeText={setDevise}
        onBlur={() => reglages.changerLaDevise(devise.trim())}
      />
      <Text variant="bodySmall" style={{ marginTop: 4 }}>
        La devise change seulement l'affichage. Les montants ne sont pas convertis.
      </Text>

      <List.Item
        title="Gérer les catégories"
        left={(props) => <List.Icon {...props} icon="tag-outline" />}
        onPress={() => navigation.navigate('Catégories')}
      />

      <Button style={{ marginTop: 8 }} mode="outlined" icon="file-export-outline" onPress={exporterCsv}>
        Exporter en CSV
      </Button>
      <Button style={{ marginTop: 8 }} mode="outlined" icon="content-save-outline" onPress={sauvegarder}>
        Sauvegarder mes données
      </Button>
      <Button style={{ marginTop: 8 }} mode="outlined" icon="restore" onPress={() => setDialogOuvert(true)}>
        Restaurer une sauvegarde
      </Button>

      <Portal>
        <Dialog visible={dialogOuvert} onDismiss={() => setDialogOuvert(false)}>
          <Dialog.Title>Restaurer</Dialog.Title>
          <Dialog.Content>
            <Text style={{ marginBottom: 8 }}>
              Colle ici le texte de ta sauvegarde. Attention : les données actuelles seront remplacées.
            </Text>
            <TextInput mode="outlined" multiline numberOfLines={5} value={texteSauvegarde} onChangeText={setTexteSauvegarde} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogOuvert(false)}>Annuler</Button>
            <Button onPress={lancerRestauration}>Restaurer</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
