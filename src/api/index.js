// src/api/index.js
import axios from "axios";


// export const api = axios.create({ baseURL: 'https://fakestoreapi.com' })
// export const createProduct = (data) => api.post('/products', data)
// export const addProduct = createProduct // ✅ alias so your page import works

/**
 * Base URL
 * - Uses Vite env var when provided: VITE_API_BASE_URL
 * - Falls back to FakeStore API for local/dev
 */
const BASE_URL =
  (import.meta?.env && import.meta.env.VITE_API_BASE_URL) ||
  "https://fakestoreapi.com";

/**
 * Axios instance
 */
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Request interceptor
 * - Attaches bearer token if present
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor
 * - Normalizes error messages
 */
api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Surface axios cancellation as-is so callers can detect it if needed
    if (axios.isCancel?.(error)) return Promise.reject(error);

    const message =
      error?.response?.data?.message ||
      error?.response?.statusText ||
      error?.message ||
      "An unknown error occurred";
    return Promise.reject(new Error(message));
  }
);

/**
 * Helpers
 * All helpers accept an optional options object:
 * { signal?: AbortSignal, params?: Record<string, any> }
 */

// GET /products
export async function fetchProducts(options = {}) {
  const { signal, params } = options;
  const { data } = await api.get("/products", { signal, params });
  return data;
}

// GET /products/:id
export async function fetchProduct(id, options = {}) {
  if (id === undefined || id === null) throw new Error("Product id is required");
  const { signal } = options;
  const { data } = await api.get(`/products/${id}`, { signal });
  return data;
}

// POST /products
export async function addProduct(payload) {
  const { data } = await api.post("/products", payload);
  return data;
}

// PUT /products/:id
export async function updateProduct(id, payload) {
  if (id === undefined || id === null) throw new Error("Product id is required");
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
}

// DELETE /products/:id
export async function deleteProduct(id) {
  if (id === undefined || id === null) throw new Error("Product id is required");
  const { data } = await api.delete(`/products/${id}`);
  return data;
}

// GET /products/categories
export async function fetchCategories(options = {}) {
  const { signal } = options;
  const { data } = await api.get("/products/categories", { signal });
  return data;
}

/**
 * Back-compat aliases (map to fetchProducts)
 * - If older code imports these names, they still work.
 */
export const productCard = fetchProducts;
export const productlist = fetchProducts;

/**
 * Default export (axios instance) if you want to make custom calls directly.
 */
export default api;
