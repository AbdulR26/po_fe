export interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
  code: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  prices: {
    amount: number;
    price_type: string;
  }[];
}

export interface PaymentMethod {
  id: number;
  method_name: string;
}

export interface SettingsData {
  name: string;
  logo: string | null;
  address: string;
}