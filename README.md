# TodoApp — My Tasks (Burgundy Premium Theme)

Aplikasi **To-Do List** berbasis **React Native (Expo)** dengan desain **Burgundy Premium Theme** yang modern, bersih, minimalis, dan responsif untuk perangkat mobile (khususnya Android). Seluruh data tugas tersimpan secara lokal di perangkat menggunakan `AsyncStorage`.

---

## Tampilan Aplikasi

<p align="center">
  <img src="assets/preview-app.jpeg" alt="Preview Aplikasi TodoApp Burgundy Premium" width="300" />
</p>

Pada tampilan di atas terlihat:
- **Header Modern Burgundy**: Judul **"My Tasks"**, subjudul *"Stay productive, stay focused."*, dan badge persentase penyelesaian di kanan atas.
- **Dashboard Ringkasan**: Tiga kartu ringkas yang menampilkan jumlah tugas **Semua**, **Belum**, dan **Selesai** secara real-time.
- **Progress Indicator**: Kartu **Progress Penyelesaian** lengkap dengan rasio, persentase, dan progress bar yang berubah hijau saat mencapai `100%`.
- **Input & Tombol Tambah (`+`)**: Kolom input tugas baru berdampingan dengan tombol `+` berwarna burgundy utama.
- **Filter & Aksi Cepat**: Tab filter **Semua**, **Belum Selesai**, dan **Selesai**, serta tombol **Hapus yang Selesai** yang menampilkan jumlah tugas selesai.
- **Task Card**: Kartu tugas membulat dengan checkbox status, efek teks dicoret/redup saat selesai, serta tombol hapus dengan konfirmasi dialog.

---

## Fitur Utama

- **Tambah Tugas Cepat**: Tambahkan tugas baru melalui kolom input dan tombol `+` yang menonjol (atau langsung tekan tombol *Done/Enter* di keyboard).
- **Tandai Selesai / Belum Selesai**: Ketuk item tugas untuk mengubah statusnya, lengkap dengan checkbox interaktif, animasi ringan (`Animated.spring`), serta teks dicoret untuk tugas yang sudah selesai.
- **Edit Judul Tugas (`onLongPress`)**: Tekan lama pada item tugas untuk membuka dialog modal edit judul dengan tombol **Simpan** dan **Batal** serta validasi agar judul tidak kosong.
- **Konfirmasi Hapus Tugas (`Alert.alert`)**: Setiap penghapusan satu tugas menampilkan dialog konfirmasi **Batal** dan **Hapus** terlebih dahulu agar tidak terhapus secara tidak sengaja.
- **Filter Tugas Dinamis**: Saring daftar tugas berdasarkan kategori **Semua**, **Belum Selesai**, dan **Selesai** dengan indikator visual pada filter yang sedang aktif.
- **Hapus Tugas yang Selesai**: Bersihkan seluruh tugas berstatus selesai sekaligus dengan konfirmasi `Alert.alert`, atau pemberitahuan apabila belum ada tugas yang selesai.
- **Dashboard Ringkasan & Progress Indicator**: Menampilkan jumlah tugas **Semua**, **Belum**, dan **Selesai**, disertai progress bar beranimasi yang persentasenya diperbarui otomatis.
- **Empty State Kontekstual**: Menampilkan ilustrasi sederhana dan pesan penyemangat (*"Belum ada tugas. Yuk, mulai produktif!"*) saat daftar masih kosong atau sesuai filter aktif.
- **Penyimpanan Lokal Persisten**: Menggunakan `@react-native-async-storage/async-storage` dengan kunci penyimpanan `daftar-tugas`.

---

## Palet Warna (Burgundy Premium Theme)

| Peran | Kode Hex |
| :--- | :--- |
| Burgundy Utama | `#800020` |
| Deep Burgundy | `#4A001F` |
| Burgundy Soft | `#A63D57` |
| Background | `#F8F4F5` |
| Card | `#FFFFFF` |
| Text Utama | `#2D1820` |
| Text Sekunder | `#8C7880` |
| Success | `#3D8063` |
| Danger | `#C0394B` |

---

## Teknologi yang Digunakan

Berdasarkan [package.json](package.json):

- **Expo** (`~58.1.3`)
- **React** (`19.3.0`) & **React Native** (`0.88.2`)
- **@react-native-async-storage/async-storage** (`2.2.0`)
- **expo-status-bar** (`~58.0.6`)

Aplikasi dibangun murni menggunakan komponen dan API bawaan React Native (`Animated`, `Alert`, `FlatList`, `Modal`, `Pressable`, `KeyboardAvoidingView`, `StyleSheet`) tanpa tambahan library UI eksternal.

---

## Struktur Proyek

```text
TodoApp/
├── assets/          # Ikon aplikasi, splash screen, dan preview-app.jpeg
├── App.js           # Komponen utama, state, penyimpanan AsyncStorage, dan styling
├── index.js         # Entry point aplikasi
├── app.json         # Konfigurasi Expo
├── package.json     # Daftar dependensi dan skrip npm
├── LICENSE          # Lisensi proyek
└── README.md        # Dokumentasi proyek
```

---

## Cara Menjalankan Proyek

1. **Clone repositori ini**
   ```bash
   git clone https://github.com/ZakiAdnanAl-Latif/TodoApp-Burgundy.git
   cd TodoApp-Burgundy
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan Expo**
   ```bash
   npx expo start
   ```

4. **Buka aplikasi**
   - **Android / iOS (HP fisik)**: Buka aplikasi **Expo Go**, pastikan HP dan komputer berada di jaringan Wi-Fi yang sama, lalu scan QR code yang muncul di terminal.
   - **Emulator / Web**: Jalankan `npm run android`, `npm run ios`, atau `npm run web` (atau tekan shortcut di terminal `npx expo start`).

---

## Panduan Singkat Penggunaan

- **Ketuk tugas**: Menandai tugas sebagai selesai atau belum selesai.
- **Tekan lama (`long press`) tugas**: Membuka dialog untuk mengedit judul tugas.
- **Tekan ikon hapus**: Menghapus tugas setelah konfirmasi pada dialog `Alert`.
- **Pilih tab filter (`Semua` / `Belum Selesai` / `Selesai`)**: Menampilkan tugas sesuai status.
- **Tekan `Hapus yang Selesai`**: Menghapus seluruh tugas yang sudah selesai setelah konfirmasi.
