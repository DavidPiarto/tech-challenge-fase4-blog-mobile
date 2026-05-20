import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import type { User } from '../types/auth';
import { login } from '../services/auth.service';
import { clearAuthData, getAuthData, saveAuthData } from '../storage/auth.storage';

type AuthContextValue = {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loadingAuth: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
};

type AuthProviderProps = {
    children: ReactNode;
};

const AuthContext = createContext({} as AuthContextValue);

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    async function loadStoredAuth() {
        try {
            const storedAuth = await getAuthData();

            setUser(storedAuth.user);
            setToken(storedAuth.token);
        } finally {
            setLoadingAuth(false);
        }
    }

    async function signIn(email: string, password: string) {
        const response = await login({
            email: email.trim().toLowerCase(),
            password,
        });

        await saveAuthData(response.token, response.user);

        setUser(response.user);
        setToken(response.token);
    }

    async function signOut() {
        await clearAuthData();

        setUser(null);
        setToken(null);
    }

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const value = useMemo(
        () => ({
            user,
            token,
            isAuthenticated: !!token,
            loadingAuth,
            signIn,
            signOut,
        }),
        [user, token, loadingAuth]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}