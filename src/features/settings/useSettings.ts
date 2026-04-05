import { useState } from "react";
import Swal from "sweetalert2";
import { updateSettings } from "./settingsAPI";

interface FormType {
  name: string;
  address: string;
  phone: string;
}

export const useSettings = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const saveSettings = async (
    form: FormType,
    logoFile: File | null,
    bannerFile: File | null
  ): Promise<boolean> => {
    if (!form.name) {
      await Swal.fire("Oops!", "Nama Toko wajib diisi.", "warning");
      return false;
    }

    const confirm = await Swal.fire({
      title: "Simpan Perubahan?",
      text: "Data akan diperbarui.",
      icon: "question",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return false;

    setLoading(true);

    Swal.fire({
      title: "Menyimpan...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("address", form.address);
    formData.append("phone", form.phone);

    if (logoFile) formData.append("logo", logoFile);
    if (bannerFile) formData.append("banner", bannerFile);

    try {
      await updateSettings(formData);

      await Swal.fire({
        icon: "success",
        title: "Berhasil",
        timer: 2000,
        showConfirmButton: false,
      });

      return true;
    } catch (error) {
      await Swal.fire("Error", "Gagal menyimpan", "error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { saveSettings, loading };
};