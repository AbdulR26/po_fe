import { useState, useEffect, useCallback } from "react";
import { getListOrder } from "../../features/order/orderApi"; 
import type { OrderResponse } from "../../features/order/type"; 

export const useOrder = () => {
  const [orderData, setOrderData] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchOrders = useCallback(async (page: number, searchTerm: string) => {
    setLoading(true);
    try {
      const response = await getListOrder(page, searchTerm);
      setOrderData(response);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(currentPage, search);
  }, [currentPage, search, fetchOrders]);

  const handlePagination = (pageUrl: string | null) => {
    if (pageUrl) {
      const urlParams = new URLSearchParams(new URL(pageUrl).search);
      const page = urlParams.get('page');
      if (page) setCurrentPage(parseInt(page));
    }
  };

  const handleSearch = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  return {
    orderData,
    loading,
    currentPage,
    search,
    handleSearch,
    handlePagination,
    refresh: () => fetchOrders(currentPage, search)
  };
};