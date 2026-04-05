import api from "../../api/axios";
import type { OrderResponse } from "./type";

export const getListOrder = async (page: number = 1, search: string = ""): Promise<OrderResponse> => {
    const res = await api.get("/order", {
        params: { 
            page, 
            search 
        }
    });
    return res.data;
};