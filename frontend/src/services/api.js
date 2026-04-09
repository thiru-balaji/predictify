import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "/api";
const api = axios.create({
  baseURL: apiBaseUrl.endsWith("/api") ? apiBaseUrl : `${apiBaseUrl.replace(/\/$/, "")}/api`
});

api.interceptors.request.use((config) => {
  const rawUser = window.localStorage.getItem("sns-predictify-user");

  if (rawUser) {
    const user = JSON.parse(rawUser);
    config.headers["x-user-id"] = user.id;
  }

  return config;
});

export const authApi = {
  signup: (payload) => api.post("/auth/signup", payload),
  login: (payload) => api.post("/auth/login", payload)
};

export const productApi = {
  getProducts: () => api.get("/products"),
  getRecommendations: () => api.get("/recommendations"),
  search: (query, options = {}) =>
    api.get("/search", {
      params: {
        q: query,
        ...options
      }
    }),
  aiSearch: (payload) => api.post("/ai/search", payload),
  aiChat: (payload) => api.post("/ai/chat", payload),
  track: (payload) => api.post("/track", payload),
  getCart: () => api.get("/cart"),
  updateCart: (payload) => api.post("/cart", payload),
  checkout: () => api.post("/checkout"),
  createStripeCheckoutSession: () => api.post("/stripe/create-checkout-session")
};

export default api;
