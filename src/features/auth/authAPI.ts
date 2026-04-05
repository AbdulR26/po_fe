import api from "../../api/axios";

export const loginAPI = (data: { username: string; password: string }) => {
  return api.post("/login", data);
};

export const getSettings = () => {
  return api.get("/settings");
};