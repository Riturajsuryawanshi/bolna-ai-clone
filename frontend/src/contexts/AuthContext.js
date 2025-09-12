import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Mock auth for development
const USE_MOCK_AUTH = !process.env.REACT_APP_FIREBASE_API_KEY || process.env.REACT_APP_FIREBASE_API_KEY === 'get_from_firebase_console';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (USE_MOCK_AUTH) {
      // Mock auth - check localStorage
      const token = localStorage.getItem('mock_token');
      if (token) {
        setUser({ email: localStorage.getItem('mock_email') || 'user@bolna.ai' });
      }
      setLoading(false);
    } else {
      // Real Firebase auth
      import('../lib/firebase').then(({ auth }) => {
        import('firebase/auth').then(({ onAuthStateChanged }) => {
          const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
              try {
                const idToken = await firebaseUser.getIdToken();
                
                const response = await axios.post(`${process.env.REACT_APP_API_URL}/auth/verify`, {
                  idToken
                });
                
                if (response.data.success) {
                  const { user: userData } = response.data;
                  axios.defaults.headers.common['Authorization'] = `Bearer ${idToken}`;
                  setUser({ ...userData, firebaseUser });
                }
              } catch (error) {
                console.error('Auth verification error:', error);
                setUser(null);
              }
            } else {
              setUser(null);
              delete axios.defaults.headers.common['Authorization'];
            }
            setLoading(false);
          });
          
          return () => unsubscribe();
        });
      });
    }
  }, []);

  const login = async (email, password) => {
    if (USE_MOCK_AUTH) {
      // Simple mock login - no restrictions
      localStorage.setItem('mock_token', 'mock-jwt-token');
      localStorage.setItem('mock_email', email);
      setUser({ email });
      return { success: true };
    } else {
      // Real Firebase login
      try {
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const { auth } = await import('../lib/firebase');
        await signInWithEmailAndPassword(auth, email, password);
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  };

  const register = async (email, password) => {
    if (USE_MOCK_AUTH) {
      // Simple mock register - no restrictions
      localStorage.setItem('mock_token', 'mock-jwt-token');
      localStorage.setItem('mock_email', email);
      setUser({ email });
      return { success: true };
    } else {
      // Real Firebase register
      try {
        const { createUserWithEmailAndPassword } = await import('firebase/auth');
        const { auth } = await import('../lib/firebase');
        await createUserWithEmailAndPassword(auth, email, password);
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  };

  const loginWithGoogle = async () => {
    if (USE_MOCK_AUTH) {
      // Mock Google login - open access
      const email = 'user@gmail.com';
      localStorage.setItem('mock_token', 'mock-jwt-token');
      localStorage.setItem('mock_email', email);
      setUser({ email });
      return { success: true };
    } else {
      // Real Google login
      try {
        const { signInWithPopup } = await import('firebase/auth');
        const { auth, googleProvider } = await import('../lib/firebase');
        await signInWithPopup(auth, googleProvider);
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  };

  const logout = async () => {
    if (USE_MOCK_AUTH) {
      // Mock logout
      localStorage.removeItem('mock_token');
      localStorage.removeItem('mock_email');
      setUser(null);
    } else {
      // Real Firebase logout
      try {
        const { signOut } = await import('firebase/auth');
        const { auth } = await import('../lib/firebase');
        await signOut(auth);
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
  };

  const value = {
    user,
    login,
    register,
    loginWithGoogle,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};