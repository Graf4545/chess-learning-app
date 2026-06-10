import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  logout: () => void;
}

const STORAGE_KEY = 'chess_learning_user';

function loadUser(): User | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveUser(user: User | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(loadUser());
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Простая проверка для демо (без бэкенда)
    const users = JSON.parse(localStorage.getItem('chess_learning_users') ?? '[]');
    const normalizedEmail = email.trim().toLowerCase();
    const found = users.find(
      (u: { email: string }) => u.email.toLowerCase() === normalizedEmail
    );

    if (found && found.password === password) {
      const userData: User = { id: found.id, email: found.email, name: found.name };
      setUser(userData);
      saveUser(userData);
      return true;
    }

    return false;
  };

  const register = async (
    email: string,
    password: string,
    name: string
  ): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem('chess_learning_users') ?? '[]');
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (
      users.some(
        (u: { email: string }) => u.email.toLowerCase() === normalizedEmail
      )
    ) {
      return false;
    }

    const newUser = {
      id: crypto.randomUUID(),
      email: normalizedEmail,
      password,
      name: trimmedName,
    };

    users.push(newUser);
    localStorage.setItem('chess_learning_users', JSON.stringify(users));

    const userData: User = { id: newUser.id, email: newUser.email, name: newUser.name };
    setUser(userData);
    saveUser(userData);
    return true;
  };

  const resetPassword = async (email: string, newPassword: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem('chess_learning_users') ?? '[]');
    const normalizedEmail = email.trim().toLowerCase();
    const found = users.find(
      (u: { email: string }) => u.email.toLowerCase() === normalizedEmail
    );
    if (!found) return false;
    found.password = newPassword;
    localStorage.setItem('chess_learning_users', JSON.stringify(users));
    return true;
  };

  const logout = () => {
    setUser(null);
    saveUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
