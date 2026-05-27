import { createContext, useContext, useState } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,        setUser]        = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [isLoggedIn,  setIsLoggedIn]  = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [userRole,    setUserRole]    = useState(() => localStorage.getItem('userRole') || null);
  const [userName,    setUserName]    = useState(() => localStorage.getItem('userName') || '');
  const [fullName,    setFullName]    = useState(() => localStorage.getItem('fullName') || '');
  const [profilePic,  setProfilePic]  = useState(() => localStorage.getItem('profilePhoto') || null);

  const login = async (identityInput, typedPassword) => {
    if (!identityInput || !typedPassword) {
      return { error: 'Enter username/email and password' };
    }
    try {
      const data  = await authService.login(identityInput, typedPassword);
      const verified = data.user;

      const upperName = verified.username.toUpperCase();
      const lowerRole = verified.role?.toLowerCase().trim();

      setUser(verified);
      setIsLoggedIn(true);
      setUserName(upperName);
      setFullName(upperName);
      setUserRole(lowerRole);

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userName',   upperName);
      localStorage.setItem('fullName',   upperName);
      localStorage.setItem('userRole',   lowerRole);
      localStorage.setItem('user',       JSON.stringify(verified));
    } catch (err) {
      return { error: err.message || 'Login failed' };
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setUserName('');
    setFullName('');
    setUserRole(null);
    setProfilePic(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{
      user, isLoggedIn, userRole, userName,
      fullName, setFullName,
      profilePic, setProfilePic,
      login, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
