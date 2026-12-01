import React, { useEffect, useState } from 'react';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { getDb, lireReglage, ecrireReglage } from './src/database/db';
import { changerDevise } from './src/utils/format';
import { demanderPermission } from './src/services/budgetService';
import { ReglagesContext } from './src/navigation/ReglagesContext';
import AppNavigator from './src/navigation/AppNavigator';

const themeClair = { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: '#2E6B57', background: '#F5F6F3' } };
const themeSombre = { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, primary: '#7CC5A8', background: '#141916' } };

export default function App() {
  const [pret, setPret] = useState(false);
  const [sombre, setSombre] = useState(false);
  const [devise, setDevise] = useState('MAD');

  // Au démarrage : ouvrir la base, lire les réglages, demander l'autorisation pour les notifications
  useEffect(() => {
    async function demarrer() {
      await getDb();
      setSombre((await lireReglage('sombre', '0')) === '1');
      const d = await lireReglage('devise', 'MAD');
      changerDevise(d);
      setDevise(d);
      await demanderPermission();
      setPret(true);
    }
    demarrer();
  }, []);

  function changerTheme(valeur: boolean) {
    setSombre(valeur);
    ecrireReglage('sombre', valeur ? '1' : '0');
  }

  function changerLaDevise(valeur: string) {
    changerDevise(valeur);
    setDevise(valeur === '' ? 'MAD' : valeur);
    ecrireReglage('devise', valeur === '' ? 'MAD' : valeur);
  }

  if (!pret) {
    return null;
  }

  return (
    <ReglagesContext.Provider value={{ sombre, changerTheme, devise, changerLaDevise }}>
      <PaperProvider theme={sombre ? themeSombre : themeClair}>
        <StatusBar style={sombre ? 'light' : 'dark'} />
        <AppNavigator sombre={sombre} />
      </PaperProvider>
    </ReglagesContext.Provider>
  );
}
