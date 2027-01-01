import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface SessionUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: SessionUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updatedUser: Partial<SessionUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const controller = new AbortController();

    async function restoreSession() {
      try {
        const response = await fetch('/api/auth/me', {
          signal: controller.signal,
        });

        if (response.status === 401) return;
        if (!response.ok) throw new Error('Could not restore session');

        const signedInUser: SessionUser = await response.json();

        if (!controller.signal.aborted) {
          setUser(signedInUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Could not restore session:', error);
        }
      }
    }

    void restoreSession();
    return () => controller.abort();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (response.status === 401) {
      throw new Error('Invalid email or password');
    }
    if (!response.ok) {
      throw new Error('Could not log in');
    }

    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Could not load your session');
    }

    const signedInUser: SessionUser = await sessionResponse.json();
    localStorage.removeItem('user');
    setUser(signedInUser);
    setIsAuthenticated(true);
    navigate('/');
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      // In a real app, this would be an API call
      // For now, we'll create a new user with default values
      const newUser: SessionUser = {
        id: Date.now().toString(),
        name,
        email,
      };

      // Store user data
      localStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
      setIsAuthenticated(true);
      navigate('/profile');
    } catch (error) {
      console.error('Registration failed:', error);
      throw new Error('Registration failed. Please try again.');
    }
  };

  const logout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });

      if (!response.ok) {
        throw new Error('Could not sign out');
      }

      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      navigate('/login');
    } catch {
      toast({
        title: 'Could not sign out',
        description: 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const updateProfile = (updatedUser: Partial<SessionUser>) => {
    if (user) {
      const newUser = { ...user, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
