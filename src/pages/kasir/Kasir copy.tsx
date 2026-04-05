import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../features/kasir/components/Header";
import CartTable from "../../features/kasir/components/CartTable";
import PaymentPanel from "../../features/kasir/components/PaymentPanel";
import PriceModal from "../../features/kasir/components/PriceModal";

import { useKasir } from "../../features/kasir/hooks/useKasir";
import {
  fetchProduct,
  fetchPaymentMethods,
  fetchSettings,
  saveOrder,
} from "../../features/kasir/kasirAPI";

import type { Product, PaymentMethod, SettingsData } from "../../features/kasir/types";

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
  const [paymentMethod, setPaymentMethod] = useState<number>(1);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [settings, setSettings] = useState<SettingsData>({
    name: "APP",
    logo: null,
    address: "-",
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<any>(null);

  // 🔥 INIT
  useEffect(() => {
    inputRef.current?.focus();

    const userStorage = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!userStorage || !token) {
      navigate("/login");
    } else {
      setUser(JSON.parse(userStorage));
    }

    loadInit();
  }, []);

  const loadInit = async () => {
    try {
      const [methods, settingData] = await Promise.all([
        fetchPaymentMethods(),
        fetchSettings(),
      ]);

      setPaymentMethods(methods);
      if (methods.length > 0) setPaymentMethod(methods[0].id);

      setSettings(settingData);
    } catch (err) {
      console.error(err);
    }
  };

  // 🔥 SEARCH PRODUCT
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search) return;

    try {
      const product = await fetchProduct(search);

      if (product.prices?.length > 1) {
        setSelectedProduct(product);
        setShowModal(true);
      } else {
        addToCart(product);
      }

      setSearch("");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Produk tidak ditemukan");
      setSearch("");
    }
  };

  // 🔥 SELECT PRICE
  const handleSelectPrice = (price: number) => {
    if (!selectedProduct) return;

    addToCart(selectedProduct, price);
    setShowModal(false);
    setSelectedProduct(null);

    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // 🔥 CHECKOUT
  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Keranjang kosong!");
    if (payAmount < totalPrice) return alert("Pembayaran kurang!");

    try {
      const payload = {
        total_price: totalPrice,
        payment_method_id: paymentMethod,
        amount_received: payAmount,
        items: cart.map(i => ({
          product_id: i.id,
          qty: i.qty,
          price: i.price,
        })),
      };

      const res = await saveOrder(payload);

      alert("Sukses: " + res.data.order_number);

      setCart([]);
      setPayAmount(0);
      inputRef.current?.focus();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Gagal transaksi");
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
            className="w-full p-4 rounded-xl border"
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

      {/* MODAL */}
      {showModal && selectedProduct && (
        <PriceModal
          product={selectedProduct}
          onSelect={handleSelectPrice}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default Kasir;