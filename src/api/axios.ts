import axios, { type InternalAxiosRequestConfig } from "axios";

// DI VITE
const API_BASE_URL: string =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

// AXIOS INSTANCE
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    Accept: "application/json",
  },
});

// INTERCEPTOR TOKEN
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token: string | null = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 🔥 HELPER IMAGE (SUDAH FIX BASE64 + URL + STORAGE)
export const getStorageUrl = (path?: string): string => {
  if (!path) return "";

  // base64
  if (path.startsWith("data:image")) {
    return path;
  }

  // full url
  if (path.startsWith("http")) {
    return path;
  }

  // laravel storage
  return `${API_BASE_URL}/storage/${path}`;
};

export default api;