import { createContext, useContext } from "react";

export const ThemeContext = createContext({ theme: "system", resolvedTheme: "light", setTheme: () => {} });

// { theme: 'light' | 'dark' | 'system', resolvedTheme: 'light' | 'dark', setTheme }
export const useTheme = () => useContext(ThemeContext);
