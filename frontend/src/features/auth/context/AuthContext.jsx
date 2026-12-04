import { useCallback, useEffect, useState } from "react";
import { setOnUnauthorized } from "../../../shared/lib/axios";
import {
    getMe,
    loginUser,
    logoutUser,
    registerUser,
    verifyLoginOtp,
    verifyRegistrationOtp,
} from "../services/auth.api";
import { AuthContext } from "./authContextInstance";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const res = await getMe();
            setUser(res.user || null);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        setOnUnauthorized(() => setUser(null));
        let active = true;

        getMe()
            .then((res) => {
                if (active) setUser(res.user || null);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const login = useCallback(async (credentials) => {
        const res = await loginUser(credentials);
        setUser(res.user || null);
        return res;
    }, []);

    const loginWithOtp = useCallback(async (payload) => {
        const res = await verifyLoginOtp(payload);
        setUser(res.user || null);
        return res;
    }, []);

    const register = useCallback(async (payload) => {
        return registerUser(payload);
    }, []);

    const verifyOtpAndSignIn = useCallback(async (payload) => {
        const res = await verifyRegistrationOtp(payload);
        setUser(res.user || null);
        return res;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } finally {
            setUser(null);
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                login,
                loginWithOtp,
                register,
                verifyOtpAndSignIn,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
