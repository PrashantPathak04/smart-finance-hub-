import { createContext, useContext, useMemo, useState } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState({
    name: 'Aisha Khan',
    email: 'aisha@credi.ai',
    role: 'Product Manager',
    avatar: 'AK',
  });

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      user,
      setUser,
    }),
    [theme, user]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  return useContext(AppContext);
}
