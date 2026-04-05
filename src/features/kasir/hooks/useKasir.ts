import { useState } from "react";
import type { CartItem, Product } from "../types";

export const useKasir = () => {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Product, price?: number) => {
    setCart(prev => {
      const exist = prev.find(i => i.id === product.id);

      const finalPrice =
        price ?? Number(product.prices?.[0]?.amount || 0);

      if (exist) {
        return prev.map(i =>
          i.id === product.id
            ? { ...i, qty: i.qty + 1 }
            : i
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: finalPrice,
          qty: 1,
          code: product.sku,
        },
      ];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart(prev =>
      prev
        .map(i =>
          i.id === id
            ? { ...i, qty: Math.max(1, i.qty + delta) }
            : i
        )
        .filter(i => i.qty > 0)
    );
  };

  const removeItem = (id: number) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const totalPrice = cart.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );

  return {
    cart,
    addToCart,
    updateQty,
    removeItem,
    totalPrice,
    setCart,
  };
};