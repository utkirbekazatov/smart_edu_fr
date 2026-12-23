import axios from "axios";

export const API = import.meta.env.VITE_API_URL || "https://smart-edu-backend-vdcl.onrender.com/api";

const api = axios.create({ baseURL: `${API}/`, timeout: 90000, headers: { Accept: "application/json" } });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
        localStorage.removeItem("token");
        window.location.assign("/login");
    }
    return Promise.reject(error);
});

export const errorText = (e) => e.response?.data?.message || "Serverga ulanib bo'lmadi";

export default api;
