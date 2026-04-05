import { useEffect, useState } from "react";
import * as productApi from "../product/productApi";
import type { Product } from "../product/types";

// Definisikan interface Kategori jika belum ada
interface Category {
    id: number;
    name: string;
}

export function useProductList() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]); // Tambahkan state kategori
    const [loading, setLoading] = useState(false);

    const refetch = async () => {
        try {
            setLoading(true);
            
            // Mengambil data Produk dan Kategori secara paralel agar lebih cepat
            const [productData, categoryData] = await Promise.all([
                productApi.getProducts(),
                productApi.getCategories() // Pastikan fungsi ini ada di productApi.ts
            ]);

            setProducts(productData);
            setCategories(categoryData);
        } catch (error) {
            console.error("Gagal memuat data:", error);
        } finally {
            setLoading(false);
        }
    };

    const remove = async (id: number) => {
        try {
            await productApi.deleteProduct(id);
            await refetch();
        } catch (error) {
            console.error("Gagal menghapus produk:", error);
        }
    };

    // Fungsi helper untuk menyimpan/update via modal
    const save = async (payload: any) => {
        try {
            await productApi.saveProduct(payload);
            await refetch();
            return { success: true };
        } catch (error) {
            console.error("Gagal menyimpan produk:", error);
            throw error;
        }
    };

    useEffect(() => {
        refetch();
    }, []);

    return {
        products,
        categories, // Export categories agar bisa dipakai di Modal
        loading,
        refetch,
        remove,
        save
    };
}