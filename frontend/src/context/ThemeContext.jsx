import { createContext, useContext } from 'react';
import { useTheme } from '../hooks/useTheme.js';

const ThemeContext = createContext({ theme: null, loading: false });

export function ThemeProvider({ children }) {
  const { theme, loading } = useTheme();

  return (
    <ThemeContext.Provider value={{ theme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  return useContext(ThemeContext);
}

export default ThemeProvider;
