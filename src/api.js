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
        sessionStorage.setItem("session_ended", "1");
        window.location.assign("/login");
    }
    return Promise.reject(error);
};
api.interceptors.response.use(undefined, onUnauthorized);
axios.interceptors.response.use(undefined, onUnauthorized);

// Ochiq turgan sahifa sessiya yopilganini o'zi sezadi (faqat ko'rinib turganda so'raydi)
const checkSession = () => {
    if (document.hidden || !/^\/(admin|student)\//.test(window.location.pathname)) return;
    if (!localStorage.getItem("token")) return window.location.assign("/login");
    api.get("me").catch(() => {});
};
setInterval(checkSession, 15000);
document.addEventListener("visibilitychange", checkSession);

// Serverdagi sessiyani ham yopadi, aks holda keyingi kirishda "boshqa qurilma" deb so'raydi
export const endSession = () => api.post("logout", null, { timeout: 5000 }).catch(() => {});

export const errorText = (e) => e.response?.data?.message || "Serverga ulanib bo'lmadi";

export default api;
