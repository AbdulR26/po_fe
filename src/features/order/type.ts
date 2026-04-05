export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Status {
  id: number;
  status_name: string; 
  label?: string;
  color?: string;
}

export interface Order {
  id: number;
  order_number: string;
  total_price: number;
  user_id: number;
  status_id: number;
  created_at: string;
  updated_at: string;
  user?: User;
  status?: Status;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
  page: number | null;
}

// Interface baru untuk menangani Statistik/Summary
export interface OrderSummary {
  total_revenue: number;
  total_invoices: number;
}

// Update OrderResponse sesuai struktur Controller: return response()->json([...])
export interface OrderResponse {
  status: string;
  summary: OrderSummary;
  orders: {
    current_page: number;
    data: Order[];    
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
  };
}