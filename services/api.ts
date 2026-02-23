import axios from "axios";

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "https://spring-projedata-autoflex.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export interface ProductPayload {
  id?: string;
  name: string;
  price: number;
  compositions: CompositionPayload[];
}

export interface RawMaterialPayload {
  id?: number | string;
  name: string;
  stockQuantity: number;
}

export interface CompositionPayload {
  rawMaterialId: number;
  rawMaterialName?: string;
  requiredQuantity: number;
}

export const ProductService = {
  getAll: () => api.get("/api/products"),
  create: (data: ProductPayload) => api.post("/api/products", data),
  patch: (id: string | number, data: Partial<ProductPayload>) =>
    api.patch(`/api/products/${id}`, data),
  delete: (id: string | number) => api.delete(`/api/products/${id}`),
};

export const RawMaterialService = {
  getAll: () => api.get("/api/raw-materials"),
  create: (data: RawMaterialPayload) => api.post("/api/raw-materials", data),
  patch: (id: string | number, data: Partial<RawMaterialPayload>) =>
    api.patch(`/api/raw-materials/${id}`, data),
  delete: (id: string | number) => api.delete(`/api/raw-materials/${id}`),
};

export const ProductionService = {
  getSuggestion: () => api.get("/api/production/suggestion"),
};
