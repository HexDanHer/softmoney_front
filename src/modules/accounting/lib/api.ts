export {
  API_PAGE_SIZE,
  ApiError,
  apiRequest,
  apiRequestAllPages,
  type ApiOptions,
  type Page,
} from "@/shared/lib/http";

export type User = {
  id: number;
  username: string;
  email: string;
};

export type Category = {
  id: number;
  name: string;
  description: string;
  products_count: number;
};

export type Supplier = {
  id: number;
  name: string;
  email: string;
  phone: string;
};

export type Product = {
  id: number;
  name: string;
  sku: string;
  description: string;
  category: number;
  supplier: number | null;
  price: string;
  stock: number;
  min_stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type StockMovement = {
  id: number;
  product: number;
  movement_type: "IN" | "OUT";
  quantity: number;
  reason: string;
  created_by: number;
  created_at: string;
};
