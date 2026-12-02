import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rtu_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('rtu_token') || null);
  const [loading, setLoading] = useState(true);

  // App start hone par token verify karna
  useEffect(() => {
    const verifyUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        const userData = res.data.data || res.data.user || res.data;
        setUser(userData);
        localStorage.setItem('rtu_user', JSON.stringify(userData));
      } catch (err) {
        localStorage.removeItem('rtu_token');
        localStorage.removeItem('rtu_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const payload = res.data.data || res.data;
    const newToken = payload.token || res.data.token;
    const userData = payload.user || payload;

    localStorage.setItem('rtu_token', newToken);
    localStorage.setItem('rtu_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (formData) => {
    // Student signup only - kabhi role field nahi bhejte
    const { name, email, password, branch, passingYear } = formData;
    const res = await api.post('/auth/register', {
      name,
      email,
      password,
      branch,
      passingYear: Number(passingYear),
    });
    const payload = res.data.data || res.data;
    const newToken = payload.token || res.data.token;
    const userData = payload.user || payload;

    if (newToken) {
      localStorage.setItem('rtu_token', newToken);
      localStorage.setItem('rtu_user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
    }
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('rtu_token');
    localStorage.removeItem('rtu_user');
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}