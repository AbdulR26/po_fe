import api from "../../api/axios";
import type { Product } from "./types";

export const getProducts = async (): Promise<Product[]> => {
    const res = await api.get("/products");
    return res.data.data;
};

// Ambil Kategori (Sesuai Route::post di Laravelmu)
export const getCategories = async () => {
    const res = await api.post("/products/category");
    return res.data.data;
};

export const saveProduct = async (payload: any) => {
    const { data } = await api.post("/save-product", payload);
    return data;
};

export const deleteProduct = async (id: number) => {
    return api.delete(`/products/${id}`);
};
export const getStockHistory = async (productId: number) => {
  const res = await api.get(`/product/history/${productId}`);
  return res.data.data;
};