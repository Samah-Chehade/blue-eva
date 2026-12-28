// api.js - all the HTTP calls to the Express backend in one place (axios).
import axios from "axios";

// In development the backend runs on port 5001.
// When the backend is hosted online, set VITE_API_URL in frontend/.env
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api"
});

// Before EVERY request: if the user is logged in, send the token.
// The backend reads it to know who the user is and whether they are an admin.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("eva-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Products
export const getProducts = () => API.get("/products");
export const createProduct = (productData) => API.post("/products", productData);
export const updateProduct = (id, productData) => API.put(`/products/${id}`, productData);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// Auth
export const signupUser = (userData) => API.post("/auth/signup", userData);
export const loginUser = (userData) => API.post("/auth/login", userData);

// Messages (Contact form)
export const sendMessage = (messageData) => API.post("/messages", messageData);

// Product photos live in src/assets. The database only stores the file name
// (for example "mer-claire.jpg"), so we look up the real image with that name.
const images = import.meta.glob("./assets/*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default"
});

export function imageUrl(fileName) {
  return images[`./assets/${fileName}`] || "";
}

// Turn an axios error into a message for the user.
export function getErrorMessage(error, fallback) {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error;          // message sent by our backend
  }
  if (!error.response) {
    return "Cannot connect to the server. Make sure the backend is running.";
  }
  return fallback;
}
