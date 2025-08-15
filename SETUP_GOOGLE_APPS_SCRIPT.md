# 🆓 Setup Google Apps Script untuk Checklist Kendaraan (100% GRATIS!)

Panduan lengkap untuk menggunakan Google Apps Script sebagai backend gratis untuk aplikasi checklist kendaraan Anda.

## 🎯 Mengapa Google Apps Script?

- ✅ **100% GRATIS** - Tidak ada biaya sama sekali
- ✅ **Terintegrasi dengan Google Drive** - Data tersimpan otomatis
- ✅ **Tidak perlu server** - Google yang mengelola infrastruktur
- ✅ **Mudah setup** - Hanya butuh 5 menit
- ✅ **Reliable** - Menggunakan infrastruktur Google

## 📋 Langkah-langkah Setup

### 1. Buka Google Apps Script

1. Kunjungi https://script.google.com/
2. Login dengan akun Google Anda
3. Klik **"+ New Project"** atau **"Buat"**

### 2. Setup Project

1. **Ganti nama project**:
   - Klik "Untitled project" di pojok kiri atas
   - Ganti nama menjadi "Vehicle Checklist Backend"

2. **Hapus kode default** dan copy-paste kode dari file `gas-backend.js`:
   ```javascript
   // Copy seluruh isi file gas-backend.js ke sini
   ```

3. **Simpan project**: Tekan `Ctrl+S` atau klik ikon Save

### 3. Deploy sebagai Web App

1. **Klik "Deploy" > "New deployment"**

2. **Pilih type**:
   - Klik ikon gear ⚙️ di sebelah "Type"
   - Pilih **"Web app"**

3. **Konfigurasi deployment**:
   - **Description**: "Vehicle Checklist API v1"
   - **Execute as**: "Me (your-email@gmail.com)"
   - **Who has access**: "Anyone" (untuk akses publik)

4. **Klik "Deploy"**

5. **Authorize permissions**:
   - Klik "Authorize access"
   - Pilih akun Google Anda
   - Klik "Advanced" jika muncul warning
   - Klik "Go to Vehicle Checklist Backend (unsafe)"
   - Klik "Allow"

6. **Copy Web App URL**:
   - Setelah deploy berhasil, copy URL yang diberikan
   - Format: `https://script.google.com/macros/s/[SCRIPT_ID]/exec`

### 4. Konfigurasi Aplikasi

1. **Edit file `script.js`**:
   ```javascript
   // Ganti baris ini:
   const GAS_WEB_APP_URL = 'YOUR_GAS_WEB_APP_URL';
   
   // Menjadi (contoh):
   const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbx.../exec';
   ```

2. **Simpan file `script.js`**

### 5. Test Aplikasi

1. **Buka `index.html`** di browser
2. **Klik tombol "☁️ Hubungkan Google Drive"**
3. **Verifikasi koneksi** - Status harus menunjukkan "Terhubung ke Google Drive (GRATIS!) ✅"
4. **Test save/load** - Tambah item dan refresh halaman untuk memastikan data tersimpan

## 🔧 Troubleshooting

### Error: "Script function not found"
- Pastikan kode dari `gas-backend.js` sudah di-copy dengan benar
- Pastikan nama fungsi `doPost` dan `doGet` tidak berubah

### Error: "Access denied"
- Pastikan "Who has access" diset ke "Anyone"
- Re-deploy dengan versi baru jika perlu

### Error: "CORS"
- Pastikan headers CORS sudah ada di kode Apps Script
- Coba refresh browser dan test lagi

### Data tidak tersimpan
- Periksa Google Drive Anda, file `vehicle_checklist_data.json` harus muncul
- Cek console browser untuk error messages

## 📁 File yang Dibuat

Setelah setup berhasil, Google Apps Script akan membuat file berikut di Google Drive Anda:
- `vehicle_checklist_data.json` - Berisi data checklist kendaraan

## 🔄 Update Backend

Jika perlu update kode backend:
1. Edit kode di Google Apps Script
2. Simpan perubahan
3. Deploy versi baru: "Deploy" > "Manage deployments" > "Edit" > "New version"

## 💡 Tips

- **Backup**: Data otomatis tersimpan di Google Drive Anda
- **Sharing**: Anda bisa share file JSON dengan orang lain untuk kolaborasi
- **Monitoring**: Cek "Executions" di Apps Script untuk melihat log aktivitas
- **Limits**: Google Apps Script memiliki quota harian yang sangat besar untuk penggunaan personal

## 🎉 Selesai!

Sekarang aplikasi checklist kendaraan Anda memiliki:
- ✅ Penyimpanan cloud GRATIS
- ✅ Sinkronisasi antar perangkat
- ✅ Backup otomatis
- ✅ Akses dari mana saja

Tanpa biaya server atau setup yang rumit! 🚀