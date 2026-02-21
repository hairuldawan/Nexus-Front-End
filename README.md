# Nexus Portal - Frontend (React)

Ini adalah bahagian Frontend untuk projek final bootcamp saya. Dia connect dengan Laravel API untuk sistem pengurusan dokumen syarikat.

## Tech Stack
* **Framework:** React 19 + Vite
* **Styling:** Tailwind CSS
* **Routing:** React Router DOM 6
* **API Client:** Axios

## Cara Setup Projek
1. **Clone repo & Install:**
   ```bash
   git clone <your-repo-url>
   cd nexus-frontend
   npm install
   ```

2. **Setup Environment:**
   * Copy `.env.example` kepada `.env`
   * Pastikan URL backend betul:
   ```
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

3. **Jalankan Frontend:**
   ```bash
   npm run dev
   ```
   Frontend akan jalan kat: `http://localhost:5173`

## Login (Guna akaun backend seeder)
* **Admin:** admin@abc.com / password
* **Manager:** syahirah@abc.com / password
* **Employee:** ija@abc.com / password

## Apa Yang Frontend Ni Buat?
* **Login/Logout:** Simpan token dalam `localStorage`.
* **Dashboard:** Ada role badge (Admin/Manager/Employee).
* **Role-Based UI:**
   * Admin boleh nampak butang upload, edit & delete.
   * Manager boleh upload & edit fail sendiri je.
   * Employee cuma boleh tengok & download fail public.
* **Filter & Search:** Cari dokumen ikut tajuk atau filter kategori/jabatan.
* **API Service:** Guna Axios interceptor untuk auto-hantar token dalam setiap request.

## Struktur Folder
* `src/components` - Navbar & UI reusable.
* `src/pages` - Semua skrin (Login, Dashboard, Documents, etc).
* `src/services/api.js` - Centralized API config (Axios).

## Troubleshooting
* **Network Error:** Check backend dah `php artisan serve` ke belum.
* **401 Unauthorized:** Token mungkin dah tamat tempoh, cuba login balik.
* **CORS Error:** Make sure backend Laravel dah enable CORS.

---
Created by Hairul Fitri - Final Assignment SEC.