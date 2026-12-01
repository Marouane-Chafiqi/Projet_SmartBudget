import { createContext } from 'react';


export const ReglagesContext = createContext({
  sombre: false,
  changerTheme: (valeur: boolean) => {},
  devise: 'MAD',
  changerLaDevise: (valeur: string) => {},
});
