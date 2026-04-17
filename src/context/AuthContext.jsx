import { useEffect, useState } from 'react';
import api from '../api/axios';
import AuthContext from './auth-context';

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('architect_token')));

  useEffect(() => {
    const token = localStorage.getItem('architect_token');
    if (!token) return;

    api.get('/auth/me')
      .then(res => setAdmin(res.data))
      .catch(() => { localStorage.removeItem('architect_token'); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    localStorage.setItem('architect_token', res.data.token);
    setAdmin(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('architect_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
