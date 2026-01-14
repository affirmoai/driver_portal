'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface DriverProfile {
    id: number;
    name: string;
    email: string;
    phone: string;
    organization_name: string;
}

interface AuthContextType {
    driver: DriverProfile | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (emailOrPhone: string, password: string) => Promise<void>;
    signup: (inviteToken: string, password: string, confirmPassword: string) => Promise<void>;
    logout: () => void;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [driver, setDriver] = useState<DriverProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshProfile = useCallback(async () => {
        try {
            const profile = await api.getProfile();
            // Map API response to DriverProfile
            setDriver({
                id: profile.driver_id,
                name: profile.driver_name,
                email: profile.email || '',
                phone: profile.phone || '',
                organization_name: `Org ${profile.organization_id}`,
            });
        } catch {
            setDriver(null);
            api.setToken(null);
        }
    }, []);

    useEffect(() => {
        const token = api.getToken();
        if (token) {
            refreshProfile().finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [refreshProfile]);

    const login = async (emailOrPhone: string, password: string) => {
        await api.login(emailOrPhone, password);
        await refreshProfile();
    };

    const signup = async (inviteToken: string, password: string, confirmPassword: string) => {
        await api.signup(inviteToken, password, confirmPassword);
        await refreshProfile();
    };

    const logout = () => {
        api.setToken(null);
        setDriver(null);
    };

    return (
        <AuthContext.Provider
            value={{
                driver,
                isLoading,
                isAuthenticated: !!driver,
                login,
                signup,
                logout,
                refreshProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
