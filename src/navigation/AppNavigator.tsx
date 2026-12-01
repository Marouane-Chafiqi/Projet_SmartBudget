import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AccueilScreen from '../screens/AccueilScreen';
import HistoriqueScreen from '../screens/HistoriqueScreen';
import StatsScreen from '../screens/StatsScreen';
import BudgetsScreen from '../screens/BudgetsScreen';
import ReglagesScreen from '../screens/ReglagesScreen';
import AjouterScreen from '../screens/AjouterScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

const Onglets = createBottomTabNavigator();
const Pile = createNativeStackNavigator();


function Tabs() {
  return (
    <Onglets.Navigator>
      <Onglets.Screen
        name="Accueil"
        component={AccueilScreen}
        options={{ tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="home-outline" color={color} size={size} /> }}
      />
      <Onglets.Screen
        name="Historique"
        component={HistoriqueScreen}
        options={{ tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="format-list-bulleted" color={color} size={size} /> }}
      />
      <Onglets.Screen
        name="Statistiques"
        component={StatsScreen}
        options={{ tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="chart-pie" color={color} size={size} /> }}
      />
      <Onglets.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{ tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="wallet-outline" color={color} size={size} /> }}
      />
      <Onglets.Screen
        name="Réglages"
        component={ReglagesScreen}
        options={{ tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="cog-outline" color={color} size={size} /> }}
      />
    </Onglets.Navigator>
  );
}

export default function AppNavigator({ sombre }: { sombre: boolean }) {
  return (
    <NavigationContainer theme={sombre ? DarkTheme : DefaultTheme}>
      <Pile.Navigator>
        <Pile.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Pile.Screen name="Ajouter" component={AjouterScreen} />
        <Pile.Screen name="Catégories" component={CategoriesScreen} />
      </Pile.Navigator>
    </NavigationContainer>
  );
}
