import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  const login = (credentials = {}, providedToken = null) => {
    const resolvedRole = credentials.role || credentials.user?.role || 'patient';
    const resolvedUser =
      credentials.user || {
        name:
          credentials.name ||
          (credentials.email ? credentials.email.split('@')[0] : 'User'),
        email: credentials.email || '',
        role: resolvedRole,
      };
    const resolvedToken =
      providedToken || credentials.token || `medislot-token-${Date.now()}`;

    setUser(resolvedUser);
    setToken(resolvedToken);
    setRole(resolvedRole);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
