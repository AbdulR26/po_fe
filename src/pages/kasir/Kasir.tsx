import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../features/kasir/components/Header";
import CartTable from "../../features/kasir/components/CartTable";
import PaymentPanel from "../../features/kasir/components/PaymentPanel";
import PriceModal from "../../features/kasir/components/PriceModal";
import ReceiptModal from "../../features/kasir/components/ReceiptModal";

import { useKasir } from "../../features/kasir/hooks/useKasir";
import {
  fetchProduct,
  fetchPaymentMethods,
  fetchSettings,
  saveOrder,
} from "../../features/kasir/kasirAPI";

import type {
  Product,
  PaymentMethod,
  SettingsData,
} from "../../features/kasir/types";

const Kasir = () => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    cart,
    addToCart,
    updateQty,
    removeItem,
    totalPrice,
    setCart,
  } = useKasir();

  // 🔥 STATE
  const [search, setSearch] = useState("");
  const [payAmount, setPayAmount] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState<number | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  const [settings, setSettings] = useState<SettingsData>({
    name: "APP",
    logo: null,
    address: "-",
  });

  const [user, setUser] = useState<{ name: string } | null>(null);

  const [modal, setModal] = useState<{
    open: boolean;
    product: Product | null;
  }>({
    open: false,
    product: null,
  });

  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // 🔥 INIT
  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    inputRef.current?.focus();

    const userStorage = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!userStorage || !token) {
      navigate("/login");
      return;
    }

    setUser(JSON.parse(userStorage));

    try {
      const [methods, settingData] = await Promise.all([
        fetchPaymentMethods(),
        fetchSettings(),
      ]);

      setPaymentMethods(methods);
      setPaymentMethod(methods?.[0]?.id ?? null);
      setSettings(settingData);
    } catch (err) {
      console.error("Init error:", err);
    }
  };

  // 🔥 SEARCH PRODUCT
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;

    setLoading(true);

    try {
      const product = await fetchProduct(search);

      if (product.prices?.length > 1) {
        setModal({
          open: true,
          product,
        });
      } else {
        addToCart(product);
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Produk tidak ditemukan");
    } finally {
      setSearch("");
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // 🔥 SELECT PRICE
  const handleSelectPrice = (price: number) => {
    if (!modal.product) return;

    addToCart(modal.product, price);

    setModal({
      open: false,
      product: null,
    });

    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // 🔥 CHECKOUT
  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Keranjang kosong!");
    if (payAmount < totalPrice) return alert("Pembayaran kurang!");
    if (!paymentMethod) return alert("Pilih metode pembayaran!");

    setLoading(true);

    try {
      const payload = {
        total_price: totalPrice,
        payment_method_id: paymentMethod,
        amount_received: payAmount,
        items: cart.map((i) => ({
          product_id: i.id,
          qty: i.qty,
          price: i.price,
        })),
      };

      const res = await saveOrder(payload);

      // 🔥 SET STRUK
      setReceipt({
        order_number: res.data.order_number,
        date: new Date().toLocaleString(),
        cashier: user?.name,
        items: cart.map((i) => ({
          name: i.name,
          qty: i.qty,
          price: i.price,
        })),
        total: totalPrice,
        pay: payAmount,
        change: payAmount - totalPrice,
      });

      setCart([]);
      setPayAmount(0);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Gagal transaksi");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // 🔥 LOGOUT
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-slate-100 p-4 gap-4">
      {/* LEFT */}
      <div className="flex-1 flex flex-col gap-4">
        <Header
          settings={settings}
          user={user}
          onLogout={handleLogout}
        />

        {/* SEARCH */}
        <form onSubmit={handleSearch}>
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Scan barcode..."
            disabled={loading}
            className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </form>

        {/* CART */}
        <CartTable
          cart={cart}
          updateQty={updateQty}
          removeItem={removeItem}
        />
      </div>

      {/* RIGHT */}
      <div className="w-80">
        <PaymentPanel
          total={totalPrice}
          payAmount={payAmount}
          setPayAmount={setPayAmount}
          paymentMethods={paymentMethods}
          selectedMethod={paymentMethod}
          setMethod={setPaymentMethod}
          onCheckout={handleCheckout}
        />
      </div>

      {/* MODAL PILIH HARGA */}
      {modal.open && modal.product && (
        <PriceModal
          product={modal.product}
          onSelect={handleSelectPrice}
          onClose={() =>
            setModal({ open: false, product: null })
          }
        />
      )}

      {/* MODAL STRUK */}
      {receipt && (
    <ReceiptModal
      order={receipt}
      settings={settings} // tetap kirim
      onClose={() => setReceipt(null)}
    />
  )}
    </div>
  );
};

export default Kasir;