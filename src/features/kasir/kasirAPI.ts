import api from "../../api/axios";
import type { Product } from "../../features/kasir/types";

export const fetchProduct = async (search: string): Promise<Product> => {
  const res = await api.post("/order/get-product", { search });
  return res.data.data;
};

export const fetchPaymentMethods = async () => {
  const res = await api.get("/order/get-method-payment");
  return res.data.data;
};

export const fetchSettings = async () => {
  const res = await api.get("/settings");
  return res.data.data;
};

export const saveOrder = async (payload: any) => {
  const res = await api.post("/order/save", payload);
  return res.data;
};