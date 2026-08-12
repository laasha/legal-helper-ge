import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth, googleProvider, facebookProvider } from '../services/firebase.ts';
import { 
    onAuthStateChanged, 
    User, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signInWithPopup,
    signOut 
} from 'firebase/auth';
import type { AuthUser } from '../types.ts';

interface AuthContextType {
    user: AuthUser;
    loading: boolean;
    signup: (email: string, pass: string) => Promise<any>;
    login: (email: string, pass: string) => Promise<any>;
    loginWithGoogle: () => Promise<any>;
    loginWithFacebook: () => Promise<any>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
            if (firebaseUser) {
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                });
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signup = useCallback((email: string, pass: string) => {
        return createUserWithEmailAndPassword(auth, email, pass);
    }, []);

    const login = useCallback((email: string, pass: string) => {
        return signInWithEmailAndPassword(auth, email, pass);
    }, []);

    const loginWithGoogle = useCallback(() => {
        return signInWithPopup(auth, googleProvider);
    }, []);
    
    const loginWithFacebook = useCallback(() => {
        return signInWithPopup(auth, facebookProvider);
    }, []);

    const logout = useCallback(() => {
        return signOut(auth);
    }, []);
    

    const value = { user, loading, signup, login, loginWithGoogle, loginWithFacebook, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};