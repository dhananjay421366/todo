import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/app';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
     
      setUser({ token }); 
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const res = await api.post('/user/login', { username, password });
      const { token, user: loggedUser } = res.data;
      localStorage.setItem('token', token);
      setUser(loggedUser);
      return true;
    } catch (err) {
      console.error(err);
      throw err.response?.data?.error || 'Login failed';
    }
  };

  const register = async (username, password) => {
    try {
      await api.post('/user/register', { username, password });
      return true;
    } catch (err) {
      throw err.response?.data?.error || 'Registration failed';
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);