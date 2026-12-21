import axios from 'axios';

// Pembungkus Axios untuk semua panggilan ke backend.
const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'token';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* abaikan */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* abaikan */
    }
  },
};

// Dipanggil saat token ditolak server (kedaluwarsa / tidak valid)
let onUnauthorized = () => {};
export function setOnUnauthorized(fn) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

// Instance Axios terpusat dengan interceptor JWT
export const http = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: sisipkan header Authorization: Bearer <token> secara otomatis
http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: normalisasi error menjadi ApiError & auto-logout saat 401
http.interceptors.response.use(
  (response) => response,
  (err) => {
    if (!err.response) {
      return Promise.reject(
        new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend berjalan.')
      );
    }
    const { status, data } = err.response;
    if (status === 401 && tokenStore.get()) {
      onUnauthorized();
    }
    return Promise.reject(
      new ApiError(
        status,
        data?.message || `Terjadi kesalahan (HTTP ${status})`,
        data?.detail
      )
    );
  }
);

export async function api(path, { method = 'GET', body } = {}) {
  const res = await http.request({
    url: path,
    method,
    data: body,
  });
  if (res.status === 204) return null;
  return res.data;
}

// Menyusun query string dan membuang nilai kosong
export function qs(params) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') s.set(k, v);
  }
  const str = s.toString();
  return str ? `?${str}` : '';
}
