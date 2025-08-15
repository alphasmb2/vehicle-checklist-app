# 🚗 Checklist Harian Toyota Hilux Commando Car

Aplikasi web responsif untuk checklist harian pemeriksaan Toyota Hilux Commando Car dengan fitur penyimpanan cloud Google Drive yang terintegrasi. Dirancang khusus untuk kebutuhan operasional kendaraan komando dengan standar pemeriksaan yang komprehensif.

## ✨ Fitur

- ➕ **Tambah Item Pemeriksaan**: Tambah item pemeriksaan kendaraan baru
- ✅ **Centang Pemeriksaan**: Tandai pemeriksaan sebagai sudah dicek/belum dicek
- 🗑️ **Hapus Item**: Hapus item individual atau semua yang sudah dicek
- 🔄 **Reset Harian**: Reset semua pemeriksaan untuk hari baru
- 🔍 **Filter Pemeriksaan**: Lihat semua, belum dicek, atau sudah dicek
- 📊 **Statistik**: Lihat jumlah total pemeriksaan dan yang sudah dicek
- 🚗 **Item Default**: 15 item pemeriksaan kendaraan standar otomatis dimuat
- ☁️ **Sinkronisasi Google Drive**: Backup dan sinkronisasi data ke cloud storage
- 💾 **Penyimpanan Ganda**: Data tersimpan lokal dan di Google Drive
- 📱 **Responsif**: Dioptimalkan untuk handphone dan desktop
- 🎨 **UI Modern**: Desain yang menarik dan mudah digunakan

## 🚀 Cara Menggunakan

1. Buka file `index.html` di browser
2. Setup Google Drive (opsional) untuk sinkronisasi cloud
3. Aplikasi akan memuat 15 item pemeriksaan kendaraan standar secara otomatis
4. Lakukan pemeriksaan dan centang item yang sudah dicek
5. Tambah item pemeriksaan custom jika diperlukan
6. Gunakan filter untuk melihat status pemeriksaan
7. Gunakan tombol "Reset Harian" untuk memulai pemeriksaan hari baru
8. Hapus item yang tidak diperlukan dengan tombol 🗑️
9. Data tersimpan otomatis di browser dan Google Drive (jika terhubung)

## ☁️ Setup Google Drive (100% GRATIS!)

Untuk mengaktifkan sinkronisasi Google Drive dengan **Google Apps Script** (tanpa biaya):

### 🚀 Quick Setup (5 menit)

1. **Buka Google Apps Script**:
   - Kunjungi https://script.google.com/
   - Login dengan akun Google Anda
   - Klik "+ New Project"

2. **Copy Backend Code**:
   - Hapus kode default
   - Copy-paste seluruh isi file `gas-backend.js`
   - Simpan project dengan nama "Vehicle Checklist Backend"

3. **Deploy sebagai Web App**:
   - Klik "Deploy" > "New deployment"
   - Pilih type "Web app"
   - Set "Who has access" ke "Anyone"
   - Copy URL yang diberikan

4. **Konfigurasi Aplikasi**:
   - Edit file `script.js`
   - Ganti `YOUR_GAS_WEB_APP_URL` dengan URL dari langkah 3
   - Simpan file

5. **Test Koneksi**:
   - Buka aplikasi di browser
   - Klik "☁️ Hubungkan Google Drive"
   - Verifikasi status "Terhubung ke Google Drive (GRATIS!) ✅"

### 📖 Panduan Lengkap

Lihat file `SETUP_GOOGLE_APPS_SCRIPT.md` untuk panduan detail dengan screenshot.

### 💰 Keuntungan Google Apps Script

- ✅ **100% GRATIS** - Tidak ada biaya sama sekali
- ✅ **Mudah Setup** - Hanya butuh 5 menit
- ✅ **Terintegrasi Google Drive** - Data tersimpan otomatis
- ✅ **Tidak Perlu Server** - Google yang mengelola
- ✅ **Reliable & Scalable** - Infrastruktur Google

**Catatan**: Tanpa setup Google Apps Script, aplikasi tetap berfungsi dengan penyimpanan lokal browser.

## 📱 Optimasi Mobile

- Desain responsif yang menyesuaikan ukuran layar
- Touch-friendly buttons dan interface
- Viewport yang dioptimalkan untuk mobile
- Font size yang sesuai untuk layar kecil

## 🛠️ Teknologi

- **HTML5**: Struktur aplikasi
- **CSS3**: Styling dan animasi
- **JavaScript**: Fungsionalitas dan interaktivitas
- **LocalStorage**: Penyimpanan data lokal

## 📂 Struktur File

```
APLIKASI/
├── index.html      # File utama HTML
├── style.css       # Styling CSS
├── script.js       # Logika JavaScript
└── README.md       # Dokumentasi
```

## 🎯 Cara Menjalankan

1. Download atau clone semua file
2. Buka `index.html` di browser web
3. Aplikasi siap digunakan!

## 🚗 Item Pemeriksaan Toyota Hilux Commando Car

Aplikasi dilengkapi dengan checklist komprehensif yang terbagi dalam 4 kategori utama:

### I. CHECK LEVEL (6 Item)
1. **Bahan Bakar** - Cek level dan kualitas
2. **Air Radiator** - Cek level dan kebersihan
3. **Air Accu** - Cek level elektrolit
4. **Oli Mesin** - Cek level dan warna
5. **Oli Power Steering** - Cek level dan kondisi
6. **Air Pencuci Kaca** - Cek level screen washer

### II. CHECK FISIK (4 Item)
7. **Body Kendaraan** - Cek kondisi dan kerusakan
8. **Tekanan Ban** - Cek tekanan semua ban
9. **Kaca Spion** - Cek kondisi dan posisi
10. **Tombol Peralatan** - Cek fungsi semua tombol

### III. CHECK MEKANIK (3 Item)
11. **Kebocoran-kebocoran** - Cek oli, air, bahan bakar
12. **Handle Persnelling Netral** - Cek posisi dan fungsi
13. **Rem Tangan** - Cek fungsi dan kekencangan

### IV. CHECK ELECTRIC (2 Item)
14. **Lampu-lampu** - Cek semua lampu kendaraan
15. **Sirine/Klakson/Radio** - Cek fungsi audio

### ADDITIONAL COMMANDO CAR SPECIFIC (5 Item)
16. **Peralatan Keamanan** - Cek kelengkapan
17. **Sistem Komunikasi** - Cek radio dan perangkat
18. **Sistem Kelistrikan** - Cek voltase dan koneksi
19. **Sistem Suspensi** - Cek kondisi shock absorber
20. **Baut dan Mur** - Cek kekencangan komponen penting

## 💡 Tips Penggunaan

- Lakukan pemeriksaan setiap pagi sebelum berkendara
- Data akan tersimpan otomatis di browser
- Gunakan "Reset Harian" setiap hari untuk checklist baru
- Tambah item custom sesuai kebutuhan kendaraan Anda
- Aplikasi bekerja offline setelah dimuat pertama kali

## 🔧 Kustomisasi

Anda dapat mengubah:
- Warna tema di file `style.css`
- Item pemeriksaan default di array `defaultVehicleItems` pada `script.js`
- Teks dan bahasa di file `index.html` dan `script.js`
- Menambah fitur baru di file `script.js`

## ⚠️ Keamanan Berkendara

Pemeriksaan rutin kendaraan sangat penting untuk:
- Mencegah kecelakaan akibat kerusakan kendaraan
- Menghemat biaya perawatan jangka panjang
- Memastikan performa kendaraan optimal
- Menjaga keselamatan pengemudi dan penumpang

Selamat berkendara dengan aman! 🚗💨