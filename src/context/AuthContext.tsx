import React, { createContext, useState, useEffect, ReactNode } from 'react';
import EncryptedStorage from 'react-native-encrypted-storage';

interface AuthContextProps {
  userToken: string | null;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextProps>({
  userToken: null,
  login: async () => {},
  logout: async () => {},
  isLoading: true,
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await EncryptedStorage.getItem('user_token');
        setUserToken(token);
      } catch (error) {
        console.log('Error loading token', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadToken();
  }, []);

  const login = async (token: string) => {
    await EncryptedStorage.setItem('user_token', token);
    setUserToken(token);
  };

  const logout = async () => {
    await EncryptedStorage.removeItem('user_token');
    setUserToken(null);
  };

  return (
    <AuthContext.Provider value={{ userToken, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
