import { createContext, useCallback, useContext, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem('premoUser'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const save = (u) => {
    setUser(u);
    try {
      if (u) localStorage.setItem('premoUser', JSON.stringify(u));
      else localStorage.removeItem('premoUser');
    } catch {
      /* storage unavailable */
    }
  };

  const login = async (email, password) => save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (data) => save(await api('/auth/register', { method: 'POST', body: data }));
  const logout = () => save(null);

  // Same as api(), but sends the login token automatically
  const request = useCallback((path, opts = {}) => api(path, { ...opts, token: user?.token }), [user]);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, request }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
