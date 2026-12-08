import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || null);
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('sp_customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [role, setRole] = useState(() => localStorage.getItem('sp_role') || null);

  const login = (newToken, customerData) => {
    setToken(newToken);
    setCustomer(customerData);
    setRole(customerData?.role || null);
    localStorage.setItem('sp_token', newToken);
    localStorage.setItem('sp_customer', JSON.stringify(customerData));
    if (customerData?.role) {
      localStorage.setItem('sp_role', customerData.role);
    }
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
    setRole(null);
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
    localStorage.removeItem('sp_role');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
