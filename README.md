# 2428240114-frontend

Aplikasi frontend React + Vite untuk mengonsumsi RESTful API **Manajemen Acara (Event)** milik Rayhan Primal (`2428240114`), mengikuti konvensi codebase [rachmat-nur.gitbook.io/express](https://rachmat-nur.gitbook.io/express).

## Fitur Lengkap (Kuis 2, Kuis 3, dan Tugas 4)

### Kuis 2 – Setup, Routing & Data API
- **React + Vite** dengan proxy `/api` ke backend Express (`http://localhost:3000`)
- **React Router** dengan layout bersama (`Layout` + `Outlet`) dan navigasi `NavLink`
- **Daftar Event (`/events`)** dengan filter `kota`, pengurutan (`sort`), pagination, tombol **Reset filter**, dan state tersimpan di URL (`useSearchParams`)
- **Detail Event (`/events/:id`)** dan **Tentang API (`/tentang`)**

### Kuis 3 – Form & Validasi + State Bersarang
- **Form Register (`/register`)** dengan validasi sisi klien (`username` min. 3 karakter tanpa spasi, `password` min. 6 karakter, `konfirmasiPassword` harus cocok)
- **Form Data Event (`EventFormDialog`)** untuk Tambah & Ubah Event dengan validasi sisi klien per-field dan **state bersarang (`alamat.jalan`, `alamat.kota`)**

### Tugas 4 – Axios & JWT
- **Axios (`src/api.js`)** dengan request interceptor (otomatis menyisipkan `Authorization: Bearer <token>` dari `localStorage`) dan response interceptor (normalisasi `ApiError` & auto-logout pada HTTP `401`)
- **AuthContext (`src/auth.jsx`)**: login, register, memuat profil lewat `GET /auth/me`, logout, dan helper `punyaRole()`
- **Halaman Wajib Login (`RequireAuth`)**: rute `/profil` otomatis mengalihkan ke `/login` jika belum masuk
- **CRUD Lengkap berbasis Peran**:
  - Publik: lihat daftar, filter, urutkan, detail event
  - `user` & `admin`: tambah (`POST /events`) dan ubah (`PUT /events/:id`)
  - Khusus `admin`: hapus (`DELETE /events/:id`)

## Akun Uji Coba (Backend Lokal)

| Peran | Username | Password | Hak Akses |
| ----- | -------- | -------- | --------- |
| Admin | `admin`  | `admin123` | Lihat, Tambah, Ubah, **Hapus** |
| User  | `user`   | `user123`  | Lihat, Tambah, Ubah |

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` (pastikan backend berjalan di `http://localhost:3000` dengan `CORS_ORIGIN=http://localhost:5173`).
