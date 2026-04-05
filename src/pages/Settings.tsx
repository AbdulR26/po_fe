import { useState, useEffect, ChangeEvent } from "react";
import {
  Save,
  Loader2,
  Image as ImageIcon
} from "lucide-react";

import { getSettings } from "../features/settings/settingsAPI";
import type { SettingsData } from  "../features/settings/settingsAPI";
import { getStorageUrl } from "../api/axios"

interface FormType {
  name: string;
  address: string;
  phone: string;
}

export default function Settings() {
  const [form, setForm] = useState<FormType>({
    name: "",
    address: "",
    phone: "",
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const { saveSettings, loading } = useSettings();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getSettings();
        const data: SettingsData = res.data.data;

        setForm({
          name: data.name || "",
          address: data.address || "",
          phone: data.phone || "",
        });

        setLogoPreview(getStorageUrl(data.logo));
        setBannerPreview(getStorageUrl(data.banner));
      } catch (error) {
        console.error("Error fetch settings:", error);
      }
    };

    fetchData();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImage = (
    e: ChangeEvent<HTMLInputElement>,
    type: "logo" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);

    if (type === "logo") {
      setLogoFile(file);
      setLogoPreview(preview);
    } else {
      setBannerFile(file);
      setBannerPreview(preview);
    }
  };

  const handleSave = () => {
    saveSettings(form, logoFile, bannerFile);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>

        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg flex items-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Save />}
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* FORM */}
        <div className="lg:col-span-2 space-y-4">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nama"
            className="w-full border p-3 rounded-lg"
          />

          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Phone"
            className="w-full border p-3 rounded-lg"
          />

          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Alamat"
            className="w-full border p-3 rounded-lg"
          />
        </div>

        {/* MEDIA */}
        <div className="space-y-4">

          <div className="bg-white p-4 rounded-lg text-center">
            {logoPreview ? (
              <img src={logoPreview} className="w-24 h-24 mx-auto rounded-full" />
            ) : (
              <ImageIcon />
            )}
            <input type="file" onChange={(e) => handleImage(e, "logo")} />
          </div>

          <div className="bg-white p-4 rounded-lg">
            {bannerPreview && <img src={bannerPreview} />}
            <input type="file" onChange={(e) => handleImage(e, "banner")} />
          </div>

        </div>
      </div>
    </div>
  );
}