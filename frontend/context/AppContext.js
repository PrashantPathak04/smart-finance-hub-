import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    const storedToken =
      window.localStorage.getItem('accessToken') ||
      window.sessionStorage.getItem('accessToken');

    if (!storedToken) {
      setAuthReady(true);
      return () => {
        active = false;
      };
    }

    api.auth.me(storedToken)
      .then((authenticatedUser) => {
        if (active) {
          setToken(storedToken);
          setUser(authenticatedUser);
        }
      })
      .catch((error) => {
        if (error.status === 401) {
          window.localStorage.removeItem('accessToken');
          window.sessionStorage.removeItem('accessToken');
        } else {
          setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password, rememberMe = false }) => {
    const result = await api.auth.login({ email, password });
    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    window.localStorage.removeItem('accessToken');
    window.sessionStorage.removeItem('accessToken');
    storage.setItem('accessToken', result.access_token);

    try {
      const authenticatedUser = await api.auth.me(result.access_token);
      setToken(result.access_token);
      setUser(authenticatedUser);
      setAuthReady(true);
      setAuthError('');
      return authenticatedUser;
    } catch (error) {
      storage.removeItem('accessToken');
      throw error;
    }
  };

  const signup = async (details) => {
    await api.auth.signup(details);
    return login(details);
  };

  const logout = () => {
    window.localStorage.removeItem('accessToken');
    window.sessionStorage.removeItem('accessToken');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      user,
      token,
      authReady,
      authError,
      login,
      signup,
      logout,
    }),
    [theme, user, token, authReady, authError]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  return useContext(AppContext);
}
