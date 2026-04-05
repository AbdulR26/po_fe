import { useState } from "react";
import { loginAPI } from "./authAPI";

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (form: { username: string; password: string }) => {
    setLoading(true);
    setError("");

    try {
      const res = await loginAPI(form);

      if (res.data.status === "success") {
        const { token, user, roles } = res.data.data;

        const role = roles?.[0] ?? null;

        const userWithRole = { ...user, role };

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userWithRole));
        localStorage.setItem("roles", JSON.stringify(roles));

        return { role };
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Username atau password salah!");
      } else {
        setError("Terjadi kesalahan sistem.");
      }
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, error };
};