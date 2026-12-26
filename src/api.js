import axios from "axios";

export const API = import.meta.env.VITE_API_URL || "https://smartedu-v2.onrender.com/api";

const api = axios.create({ baseURL: `${API}/`, timeout: 90000, headers: { Accept: "application/json" } });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Token yaroqsiz bo'lsa (masalan eski saytdan qolgan) qayta kirishga yuboramiz.
// Dashboard sahifalari oddiy axios ishlatadi, shuning uchun ikkalasiga ham qo'yiladi.
const onUnauthorized = (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
        localStorage.removeItem("token");
        window.location.assign("/login");
    }
    return Promise.reject(error);
};
api.interceptors.response.use(undefined, onUnauthorized);
axios.interceptors.response.use(undefined, onUnauthorized);

export const errorText = (e) => e.response?.data?.message || "Serverga ulanib bo'lmadi";

export default api;
