import api from "../../../lib/axios";

export const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const token = response.data.token || response.data.data?.token;
    if (token) {
        localStorage.setItem("token", token);
    }

    return response.data;
};

export const login = async (email, password) => {
    const response = await api.post("/auth/login", {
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
            await api.get("/auth/logout");
        }
    } catch (error) {
        console.error("Logout request failed:", error);
    } finally {
        localStorage.removeItem("token");
    }
};

export const getMe = async () => {
    const response = await api.get("/auth/me");
    return response.data.data;
};
