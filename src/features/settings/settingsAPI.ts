import api from "../../api/axios";
export interface SettingsData {
  name: string;
  address: string;
  phone: string;
  logo?: string | null;
  banner?: string | null;
}

export interface SettingsResponse {
  status: string;
  data: SettingsData;
}

export const getSettings = () => {
  return api.get<SettingsResponse>("/settings");
};
export const updateSettings = (formData: FormData) => {
  return api.post("/settings", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};