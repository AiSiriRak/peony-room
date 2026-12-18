import api from "../../../lib/axios";

const AUTH_BASE = "/auth";

export const register = async (userData) => {
    const response = await api.post(`${AUTH_BASE}/register`, userData);

    const token = response.data.token || response.data.data?.token;
    if (token) {
        localStorage.setItem("token", token);
    }

    return response.data;
};

export const login = async (email, password) => {
    const response = await api.post(`${AUTH_BASE}/login`, {
        email,
        password,
    });

    const token = response.data.token || response.data.data?.token;
    if (token) {
        localStorage.setItem("token", token);
    }

    return response.data;
};

export const logout = async () => {
    try {
        if (localStorage.getItem("token")) {
            await api.get(`${AUTH_BASE}/logout`);
        }
    } catch (error) {
        console.error("Logout request failed:", error);
    } finally {
        localStorage.removeItem("token");
    }
};

export const getMe = async () => {
    const response = await api.get(`${AUTH_BASE}/me`);
    return response.data.data;
};
