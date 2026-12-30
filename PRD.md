# Product Requirements Document (PRD)
# Infinite Spiral Library — Aplikasi Peminjaman Buku Virtual 3D

| Atribut | Detail |
| :--- | :--- |
| **Nama Proyek** | Infinite Spiral Library (*Perpustakaan Spiral Tanpa Ujung*) |
| **Versi Dokumen** | 1.0 (MVP) |
| **Tanggal** | 30 Desember 2026 |
| **Arsitektur & Stack** | Web 3D — Three.js (WebGL) + Vanilla HTML5, CSS3, ES Modules (Zero Build Step) |
| **Penyimpanan Data** | Client-Side (`localStorage`) + Katalog Buku Kurasi Terstruktur |
| **Prinsip Utama UI** | **Zero Pop-Up / Diegetic Spatial UI** (seluruh informasi buku melayang langsung di ruang udara 3D) |

> **Catatan Arsitek (35 Tahun Pengalaman Rekayasa Perangkat Lunak & Grafika):**
> Dua jebakan terbesar saat membangun aplikasi 3D berbasis alur cerita (*narrative spatial app*) adalah:
> 1. **Mencoba merender "tak terhingga" secara harfiah** hingga memori GPU habis dan *frame rate* jatuh. Ilusi *tiada ujung* dicapai dengan matematika modulo (*helical treadmill recycling*), `InstancedMesh`, dan kabut atmosferik eksponensial (`FogExp2`) sehingga memori tetap konstan `O(1)` di 60 FPS.
> 2. **Merusak imersi ruang dengan kotak pop-up 2D.** Sesuai visi produk ini, tidak boleh ada satu pun `alert()`, modal *backdrop* gelap, atau kartu pop-up kaku saat melihat detail buku. Tipografi harus hidup dan bernapas sebagai objek cahaya yang melayang di udara tepat di samping rak buku, dikendalikan oleh *Finite State Machine* (FSM) yang mengunci input selama kamera sedang terbang agar bebas dari *race condition*.

---

## 1. Visi & Ringkasan Produk

### 1.1 Deskripsi Produk
**Infinite Spiral Library** adalah aplikasi web interaktif 3D untuk peminjaman buku virtual yang menempatkan pengguna di dalam perpustakaan berbentuk menara spiral raksasa tanpa ujung ke atas maupun ke bawah. Alih-alih berpindah halaman web konvensional, setiap tahapan interaksi—mulai dari login di meja resepsionis, pencarian di tengah atrium, peninjauan informasi buku di rak, hingga penyerahan buku di meja peminjaman—dialami sebagai perpindahan kamera sinematik dengan gerakan melayang (*float*) dan berayun halus (*sway*).

### 1.2 Tujuan Utama (Goals)
1. **Imersi Spasial Penuh:** Menghadirkan alur peminjaman buku dari awal hingga akhir dalam satu ruang 3D berkesinambungan tanpa *page reload* dan tanpa *modal pop-up*.
2. **Navigasi Kamera Organik:** Setiap transisi antar-area dan kondisi diam (*idle*) memiliki gerak *float & sway* yang terasa alami, ringan, dan tidak membuat pusing.
3. **Kinerja Ringan & Instan:** Berjalan langsung di browser modern tanpa proses *build* rumit, mempertahankan target **60 FPS** pada laptop/desktop standar.

### 1.3 Metrik Keberhasilan MVP
- **0 halaman pop-up / modal dialog** pada seluruh alur informasi dan peminjaman buku.
- Waktu muat awal (*initial load*) **< 2 detik** pada koneksi broadband standar.
- Transisi kamera antar-scene berjalan mulus pada **55–60 FPS** tanpa *camera snapping* (patah-patah).
- Seluruh siklus peminjaman (*Login → Tengah Library → Cari → Section Buku → Pinjam → Meja Pinjaman → Pinjam Lagi / Selesai*) dapat diselesaikan tanpa *dead-end* atau *state bug*.

---

## 2. Alur Pengguna & Scene State Machine

Seluruh aplikasi dikendalikan oleh satu **Finite State Machine (FSM)** tunggal. Kamera dan elemen UI hanya merespons aksi yang sah pada *state* aktif.

```mermaid
stateDiagram-v2
    [*] --> RECEPTION_LOGIN : Aplikasi Dibuka

    RECEPTION_LOGIN --> FLY_TO_CENTER : Submit Login Akun Virtual
    FLY_TO_CENTER --> LIBRARY_CENTER : Animasi Float & Sway Selesai

    LIBRARY_CENTER --> FLY_TO_SECTION : Input & Cari Nama Buku (Ditemukan)
    LIBRARY_CENTER --> LIBRARY_CENTER : Buku Tidak Ditemukan (Teks Umpan Balik Halus)
    FLY_TO_SECTION --> BOOK_SECTION : Kamera Tiba di Rak Section Buku

    BOOK_SECTION --> FLY_TO_LOAN_DESK : Klik Tombol "Pinjam Buku"
    BOOK_SECTION --> FLY_TO_CENTER : Aksi Sekunder "Cari Buku Lain" (Opsional/Batal)
    FLY_TO_LOAN_DESK --> LOAN_DESK : Kamera Tiba di Meja Pemberian Buku

    LOAN_DESK --> FLY_TO_CENTER : Klik Tombol "Pinjam Buku Lagi"
    LOAN_DESK --> FLY_TO_RECEPTION : Klik Tombol "Selesai"
    FLY_TO_RECEPTION --> RECEPTION_LOGIN : Kembali ke Meja Resepsionis
```

---

## 3. Spesifikasi Detail Scene & Transisi

### 3.1 Scene 1 — Meja Resepsionis (`RECEPTION_LOGIN`)
- **Visual Ruang:** Kamera berada di serambi masuk (*reception foyer*) tepat di depan meja kayu/kuningan resepsionis yang hangat. Di latar belakang meja resepsionis, terlihat celah megah menuju poros perpustakaan spiral tanpa ujung yang menjulang ke atas dan menukik ke kedalaman bawah.
- **Elemen Interaksi:**
  - Antarmuka login akun perpustakaan virtual yang menyatu dengan estetika meja resepsionis (input **Nama Peminjam / ID Anggota Virtual**, serta opsi cepat pemilihan kartu anggota tamu agar mudah diuji).
  - Tombol **"Masuk Perpustakaan"**.
- **Perilaku:** Saat pengguna berhasil login, data sesi aktif disimpan ke `localStorage`, form login memudar halus (*fade out*), dan aplikasi memicu transisi menuju tengah perpustakaan.

### 3.2 Transisi 1 — Menuju Tengah Library (`FLY_TO_CENTER`)
- **Gerakan Kamera:** Kamera terangkat perlahan melewati meja resepsionis dan meluncur masuk ke pusat poros silinder perpustakaan (*central void*).
- **Karakter Animasi:** Menggabungkan kurva gerak maju-melengkung yang lembut (*cubic/quintic ease-in-out*) dengan efek **float** (naik-turun sinusoidal berfrekuensi rendah) dan **sway** (ayunan lateral kiri-kanan serta kemiringan *roll* sangat halus `±1.5°`), menciptakan sensasi tubuh yang melayang tanpa gravitasi menuju jantung perpustakaan.
- **Durasi Target:** `2.4 – 3.2 detik`.

### 3.3 Scene 2 — Tengah Spiral Library (`LIBRARY_CENTER`)
- **Visual Ruang:** Kamera melayang tenang di titik pusat (`x = 0, z = 0`) poros perpustakaan. Di sekeliling kamera (`360°`), rak-rak buku membentuk jalur heliks/spiral raksasa yang berputar tanpa ujung ke atas dan ke bawah, dilengkapi lampu baca hangat per-section dan partikel debu cahaya halus di udara.
- **Gerak Idle:** Kamera tetap mempertahankan gerak *micro-float & gentle sway* (bernapas pelan di udara) disertai paralaks tipis terhadap gerakan kursor.
- **Elemen Interaksi:**
  - Di **bagian bawah viewport**, terdapat **Search Form yang melayang** (*floating search input*) dengan animasi levitasi lembut (`translateY` sinusoidal tipis) dan bayangan lembut tanpa memblokir pemandangan atrium.
  - Saat pengguna mengetik judul/nama buku, muncul petunjuk saran judul tipis (*inline floating suggestions*) tepat di atas kolom input untuk membantu ketepatan pencarian, atau pengguna dapat langsung menekan `Enter` / tombol cari.

### 3.4 Transisi 2 — Melayang ke Section Buku (`FLY_TO_SECTION`)
- **Pemicu:** Pengguna menginput nama buku dan menekan `Enter` / tombol cari (atau memilih judul yang cocok).
- **Gerakan Kamera:**
  - *Search form* di bawah meredup dan menyusut halus agar pandangan bersih.
  - Kamera melayang mengikuti **lintasan heliks (spiral arc)**—berputar mengikuti sudut `θ` dan naik/turun menuju ketinggian `y` tempat *section* buku tersebut berada, lalu mendekat ke jarak baca di depan rak.
  - Sepanjang perjalanan, efek *float & sway* tetap aktif selaras dengan kelengkungan lintasan terbang.
- **Durasi Target:** `2.2 – 3.0 detik` (menyesuaikan jarak sudut/vertikal secara proporsional namun dibatasi agar tidak terlalu lama).

### 3.5 Scene 3 — Section Buku & Tulisan Melayang di Udara (`BOOK_SECTION`)
- **Visual Ruang:**
  - Kamera melayang stabil di depan *section* rak buku yang sesuai (misal: *Filsafat*, *Sastra Klasik*, *Sains & Kosmologi*, *Sejarah*, *Arsitektur*).
  - Buku yang dicari bergerak keluar sedikit dari barisan rak (`~15–25 cm` di ruang 3D), melayang miring dengan anggun, dan diterangi sorot cahaya hangat (*warm spotlight*).
- **Informasi Buku Tanpa Pop-Up (Aturan Ketat):**
  - **Dilarang menggunakan kotak modal, kartu berlatar solid, atau overlay pop-up.**
  - Informasi buku dirender sebagai **tulisan yang melayang bebas di udara** (*floating spatial typography*) di ruang kosong di sebelah buku yang keluar dari rak.
  - Setiap baris teks (Label Section, Judul Buku, Nama Penulis & Tahun, Sinopsis Singkat 2–3 kalimat, dan Status Ketersediaan) muncul bertahap (*staggered ethereal reveal*) dan ikut mengayun lembut mengikuti perspektif 3D ruang.
- **Tombol Aksi:**
  - Tepat di bawah gugus tulisan yang melayang di udara, terdapat tombol utama **"Pinjam Buku"** yang juga melayang secara diegetik.
  - *(Pengaman UX)*: Tersedia tautan teks sekunder kecil nan samar (`"← Kembali ke Tengah"`) apabila pengguna ingin membatalkan dan mencari judul lain tanpa meminjam.

### 3.6 Transisi 3 — Menuju Meja Pemberian Buku Pinjaman (`FLY_TO_LOAN_DESK`)
- **Pemicu:** Pengguna menekan tombol **"Pinjam Buku"**.
- **Perilaku Visual & Data:**
  - Tulisan informasi di udara memudar lembut, buku yang dipilih terangkat mengikuti arah terbang, dan catatan pinjaman disimpan ke sesi pengguna di `localStorage`.
  - Kamera melayang turun/menyusuri lengkung spiral menuju area khusus **Meja Pemberian Buku Pinjaman** (*Circulation / Handover Desk*) dengan animasi *float & sway*.
- **Durasi Target:** `2.2 – 2.8 detik`.

### 3.7 Scene 4 — Meja Pemberian Buku Pinjaman (`LOAN_DESK`)
- **Visual Ruang:** Kamera tiba menghadap meja pemberian buku pinjaman (berbeda posisi/fungsi dari meja resepsionis awal, terletak di balkon/platform sirkulasi dalam ruang perpustakaan). Buku yang baru saja dipinjam tampak diletakkan dengan rapi di atas meja penyerahan (beserta tumpukan buku lain jika pengguna sudah meminjam lebih dari satu buku dalam sesi yang sama).
- **Informasi Konfirmasi (Melayang di Udara):**
  - Di atas meja penyerahan, melayang tulisan konfirmasi tanpa pop-up: judul buku yang diserahkan, nama akun peminjam, tenggat pengembalian virtual (misal +14 hari), dan jumlah buku yang dipinjam pada kunjungan ini.
- **Dua Tombol Keputusan Wajib:**
  1. **"Pinjam Buku Lagi"**
     - **Aksi:** Kamera melayang kembali (*float & sway*) menuju **Tengah Library** (`LIBRARY_CENTER`), dan **floating search form** kembali muncul di bagian bawah layar untuk pencarian berikutnya.
  2. **"Selesai"**
     - **Aksi:** Mengakhiri sesi peminjaman aktif, merapikan status sesi, dan menggerakkan kamera melayang kembali (*float & sway*) ke **Meja Resepsionis** (`RECEPTION_LOGIN`).

---

## 4. Kebutuhan Fungsional (Functional Requirements)

| ID | Fitur | Deskripsi & Kriteria Penerimaan (*Acceptance Criteria*) | Prioritas |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Dunia 3D Infinite Spiral** | Merender arsitektur perpustakaan berbentuk heliks/spiral vertikal yang tampak tiada ujung ke atas dan ke bawah tanpa batas potongan visual (*hard clipping edge*). | P0 (Wajib) |
| **FR-02** | **Login Meja Resepsionis** | Saat aplikasi dimuat, kamera berada di meja resepsionis. Pengguna wajib mengisi/memilih identitas akun virtual (minimal 2 karakter) untuk masuk. Tidak boleh masuk ke tengah library sebelum login valid. | P0 (Wajib) |
| **FR-03** | **Animasi Kamera Float & Sway** | Seluruh perpindahan scene dan kondisi *idle* menerapkan kombinasi interpolasi posisi halus + osilasi sinusoidal (*float* vertikal & *sway* horizontal/rotasi roll lembut). Input navigasi dikunci selama kamera bertransisi. | P0 (Wajib) |
| **FR-04** | **Floating Search Form** | Hanya muncul saat berada di `LIBRARY_CENTER`, diposisikan melayang di bagian bawah layar. Mendukung pencarian berdasarkan judul buku (case-insensitive, *partial match*) serta penulis/kategori sebagai pelengkap. | P0 (Wajib) |
| **FR-05** | **Penanganan Pencarian Kosong** | Jika kata kunci tidak cocok dengan buku mana pun, kamera tetap di `LIBRARY_CENTER` dan menampilkan pesan teks halus yang melayang di dekat form pencarian (tanpa `alert()` / pop-up) serta menyarankan contoh kata kunci tersedia. | P0 (Wajib) |
| **FR-06** | **Navigasi ke Section Buku** | Saat buku ditemukan, kamera melayang menuju koordinat `(angle, height, section)` tempat buku tersebut berada di dinding spiral dan menyorot fisik objek 3D buku tersebut. | P0 (Wajib) |
| **FR-07** | **Informasi Buku Melayang (Zero Pop-Up)** | Menampilkan Judul, Penulis, Tahun, Nama Section, dan Deskripsi Singkat sebagai teks yang melayang di udara di samping buku tanpa kotak dialog/modal/backdrop, disertai tombol **"Pinjam Buku"**. | P0 (Wajib) |
| **FR-08** | **Proses Pinjam & Meja Penyerahan** | Menekan **"Pinjam Buku"** mencatat buku ke daftar pinjaman pengguna di `localStorage`, mencegah peminjaman ganda atas buku yang sama dalam satu sesi, dan menerbangkan kamera ke meja pemberian buku pinjaman. | P0 (Wajib) |
| **FR-09** | **Percabangan Pasca-Pinjam** | Di meja pemberian buku pinjaman wajib tampil tepat 2 tombol utama: **"Pinjam Buku Lagi"** (transisi ke `LIBRARY_CENTER` + tampilkan search form) dan **"Selesai"** (selesaikan sesi & transisi kembali ke `RECEPTION_LOGIN`). | P0 (Wajib) |

---

## 5. Arsitektur Teknis & Solusi Rekayasa 3D

### 5.1 Tech Stack (Zero-Build, Standar Modern)
- **HTML5 & CSS3 Custom Properties:** Struktur semantik, tipografi melayang berbasis proyeksi koordinat 3D-ke-2D + transformasi perspektif CSS, serta animasi transisi berbasis GPU (`transform`, `opacity`).
- **Three.js (ES Module via `<script type="importmap">`):** Rendering WebGL untuk arsitektur spiral, pencahayaan hangat perpustakaan, kabut atmosferik, meja resepsionis, meja penyerahan buku, dan ribuan buku di rak.
- **Vanilla JavaScript (ES2022+):** Pengelola *Finite State Machine*, sistem interpolasi kamera (*spline & damped spring*), pencarian katalog, dan persistensi `localStorage`.
- **Font Tipografi:** Kombinasi font Serif klasik editorial (misal *Cormorant Garamond* / *Playfair Display*) untuk judul & teks melayang di udara agar terasa puitis-arsitektural, dipadukan Sans-Serif bersih (*Inter* / *Plus Jakarta Sans*) untuk kontrol input dan tombol.

### 5.2 Algoritma "Infinite Spiral" (`O(1)` Memory Helical Treadmill)
Agar perpustakaan spiral benar-benar tampak **tiada ujung** tanpa membebani GPU:
1. **Parameter Heliks:**
   - Radius atrium: `R = 14.0` unit dunia.
   - Tinggi satu putaran penuh (`360°`): `PITCH = 9.0` unit vertikal.
   - Setiap putaran dibagi menjadi `N = 12` modul rak melengkung + balkon kayu + pagar kuningan.
2. **Instancing Buku:** Ribuan punggung buku (*book spines*) pada rak digambar hanya dengan **1–2 draw call** menggunakan `THREE.InstancedMesh` dengan variasi tinggi, ketebalan, dan palet warna sampul klasik per-instance.
3. **Modulo Wrapping & Kabut Kedalaman:**
   - Kita hanya membuat segmen spiral sepanjang `7` putaran vertikal (`[-3.5 * PITCH, +3.5 * PITCH]` relatif terhadap posisi `camera.position.y`).
   - Setiap frame, grup segmen spiral yang tertinggal terlalu jauh di atas/bawah kamera digeser secara matematis kelipatan `PITCH` (*seamless wrap-around*).
   - `THREE.FogExp2` menyelimuti kejauhan atas dan bawah dengan gradasi warna hangat keemasan/gelap perpustakaan, sehingga ujung geometri tak pernah terlihat oleh mata manusia.

### 5.3 Matematika Kamera "Float & Sway"
Posisi dan orientasi kamera akhir setiap frame merupakan penjumlahan dari **Lintasan Utama** dan **Osilasi Organik**:

$$\mathbf{P}_{\text{final}}(t) = \mathbf{P}_{\text{path}}(u) + A(u) \cdot \begin{bmatrix} 0.14 \sin(0.73 t) \\ 0.18 \sin(1.13 t + 0.6) \\ 0.10 \cos(0.61 t) \end{bmatrix}$$

- `u` $\in [0, 1]$ adalah progres transisi yang dihaluskan dengan fungsi *quintic smoothstep* $6u^5 - 15u^4 + 10u^3$ (kecepatan nol di awal dan akhir, sangat lembut tanpa hentakan).
- Frekuensi gelombang (`0.73`, `1.13`, `0.61`) sengaja dipilih tidak saling membagi (*incommensurate*) agar gerakan melayang tidak pernah terasa berulang mekanis.
- Rotasi kamera ditambahkan *gentle sway roll* (`camera.rotation.z = A_roll * sin(0.85 * t)`) sebesar `~0.022 rad` (`~1.25°`) saat melayang menuju tengah library maupun section buku.

### 5.4 Sistem "Tulisan Melayang di Udara" (Diegetic Spatial Text)
Untuk memenuhi syarat **tanpa halaman pop-up** sekaligus menjaga ketajaman teks di semua resolusi layar:
1. Setiap buku yang aktif memiliki **3D Anchor Node** (`THREE.Object3D`) yang melayang di ruang kosong `0.9` unit di samping buku tersebut.
2. Pada *render loop*, posisi 3D anchor diproyeksikan ke ruang kamera (`vector.project(camera)`), lalu diterjemahkan ke elemen tipografi transparan tanpa *background box*, dilengkapi perspektif CSS `perspective(900px) rotateY(...)` dan bayangan pendar teks lembut (`text-shadow`) agar menyatu dengan pencahayaan 3D.
3. Elemen teks tetap berupa DOM asli sehingga:
   - Tajam 100% pada layar Retina/HiDPI.
   - Tombol **"Pinjam Buku"** memiliki area klik presisi dan mendukung navigasi keyboard (`Tab` / `Enter`).

---

## 6. Rancangan Data Lokal & Katalog Buku

### 6.1 Struktur Katalog Buku (`BOOKS_CATALOG`)
Katalog bawaan berisi minimal **24–30 buku kurasi** lintas 6 *Section* ilmu pengetahuan sepanjang spiral:
1. **Section I — Sastra Nusantara & Klasik** *(misal: Bumi Manusia, Laskar Pelangi, Ronggeng Dukuh Paruk, Cantik Itu Luka)*
2. **Section II — Filsafat & Pemikiran** *(misal: Meditations, Dunia Sophie, Republik Plato, Madilog)*
3. **Section III — Kosmologi & Sains** *(misal: Cosmos, A Brief History of Time, Sapiens, The Selfish Gene)*
4. **Section IV — Arsitektur & Seni Ruang** *(misal: Invisible Cities, The Eyes of the Skin, A Pattern Language, Atmosphere)*
5. **Section V — Fiksi Spekulatif & Labirin** *(misal: The Library of Babel / Ficciones, Dune, Neuromancer, Piranesi)*
6. **Section VI — Rekayasa & Ilmu Komputer** *(misal: The Pragmatic Programmer, Structure and Interpretation of Computer Programs, Designing Data-Intensive Applications, Clean Architecture)*

Skema tiap entri buku:
```json
{
  "id": "book-library-of-babel",
  "title": "Ficciones (The Library of Babel)",
  "author": "Jorge Luis Borges",
  "year": 1944,
  "sectionName": "Fiksi Spekulatif & Labirin",
  "shelfCode": "SPIRAL-V · LANTAI ∞-04",
  "synopsis": "Kisah visioner tentang semesta yang berwujud perpustakaan galeri heksagonal tanpa batas, menyimpan setiap kombinasi buku yang mungkin pernah ada.",
  "coverColor": "#5C2A24",
  "spiralPos": {
    "turn": 1,
    "angleDeg": 215,
    "shelfRow": 2
  }
}
```

### 6.2 Skema Penyimpanan `localStorage`
Menggunakan *namespace key* `spiral_library_state_v1`:
```json
{
  "currentSession": {
    "memberName": "Rayhan",
    "memberId": "SL-2026-0841",
    "loggedInAt": "2026-12-30T11:15:00.000Z",
    "borrowedInSession": ["book-library-of-babel"]
  },
  "loanHistory": [
    {
      "loanId": "LN-1735532100",
      "bookId": "book-library-of-babel",
      "bookTitle": "Ficciones (The Library of Babel)",
      "memberName": "Rayhan",
      "borrowedAt": "2026-12-30T11:16:12.000Z",
      "dueDate": "2027-01-13T11:16:12.000Z"
    }
  ]
}
```

---

## 7. Penanganan Edge Cases & Kebutuhan Non-Fungsional

1. **Anti-Spam Klik Saat Terbang (*Mid-Flight Input Lock*):**
   - Seluruh tombol aksi (`Masuk`, `Cari`, `Pinjam Buku`, `Pinjam Buku Lagi`, `Selesai`) mengabaikan klik berulang saat FSM berada pada state transisi (`FLY_*`).
2. **Buku Sudah Dipinjam pada Sesi Aktif:**
   - Jika pengguna mencari kembali buku yang baru saja ia pinjam di sesi yang sama, tulisan melayang di udara menampilkan status *"Sedang Anda Pinjam di Meja Penyerahan"*, dan tombol memberikan opsi langsung melayang kembali ke tengah untuk mencari judul lain (atau menuju meja penyerahan).
3. **Kenyamanan Vestibular & Aksesibilitas (`prefers-reduced-motion`):**
   - Jika sistem operasi pengguna mengaktifkan *Reduced Motion*, amplitudo *sway* (rotasi roll kamera) dikurangi 80% dan durasi terbang dipercepat halus agar pengguna sensitif gerak tidak mengalami *motion sickness*.
4. **Responsivitas Layar (Desktop & Mobile):**
   - *Field of View* (FOV) kamera dan jarak berhenti di depan rak menyesuaikan rasio aspek layar (`portrait` vs `landscape`) sehingga buku dan tulisan yang melayang di udara keduanya tetap masuk dalam *frame* layar HP maupun monitor lebar tanpa saling bertumpuk.
5. **Fallback WebGL:**
   - Jika browser menonaktifkan akselerasi perangkat keras WebGL, tampilkan pesan diagnostik bersih di meja resepsionis alih-alih layar kosong (*blank screen*).

---

## 8. Struktur File Proyek & Batasan Ruang Lingkup

### 8.1 Struktur Folder (`spiral-library/`)
Dibuat sederhana, modular, tanpa ketergantungan bundler:
```text
spiral-library/
├── PRD.md            # Dokumen kebutuhan produk & arsitektur ini
├── index.html        # Entry point HTML, importmap Three.js CDN, & layer diegetic DOM
├── styles.css        # Tipografi melayang di udara, floating search bar, & estetika resepsionis
└── js/
    ├── catalog.js    # Data kurasi buku beserta koordinat spiral & helper pencarian fuzzy
    ├── storage.js    # Pengelola sesi akun virtual & riwayat pinjaman (localStorage)
    ├── world.js      # Konstruksi 3D Three.js: Infinite Helical Shelves, Resepsionis, Meja Pinjam
    └── main.js       # Finite State Machine, sistem kamera Float & Sway, & pengikat interaksi UI
```

### 8.2 Di Luar Ruang Lingkup MVP (Out-of-Scope — Prinsip YAGNI)
Agar pengembangan tajam, cepat selesai, dan bebas *bloat*, fitur berikut **sengaja tidak dimasukkan** ke MVP:
- Backend server eksternal, registrasi email/OTP nyata, dan denda keterlambatan uang.
- Kontrol jalan kaki bebas WASD (*free-roam first-person walking*) yang berisiko membuat kamera menabrak dinding rak dan merusak sinematografi alur.
- Pembaca isi penuh *e-book* PDF/EPUB di dalam aplikasi (fokus aplikasi adalah pengalaman spasial pencarian & peminjaman buku).
- Efek *post-processing* berat (seperti *Depth-of-Field* multi-pass atau *SSR*) yang menurunkan FPS di laptop ber-GPU terintegrasi.

---

## 9. Rencana Tahapan Implementasi (Setelah PRD Disetujui)

1. **Tahap 1 — Fondasi Ruang 3D & Infinite Spiral:** Setup `index.html` + Three.js, bangun geometri rak heliks berulang (*modulo treadmill*), pencahayaan hangat, kabut kedalaman, objek Meja Resepsionis, dan Meja Pemberian Buku Pinjaman.
2. **Tahap 2 — Sistem Kamera Float & Sway + FSM:** Bangun *state machine* 4-scene beserta generator lintasan terbang melengkung dan osilasi *float/sway*.
3. **Tahap 3 — Interaksi Diegetic & Alur Lengkap:** Pasang login resepsionis, *floating search form* di tengah library, pencarian katalog, animasi buku keluar dari rak + tulisan informasi melayang di udara tanpa pop-up, tombol **"Pinjam Buku"**, serta percabangan **"Pinjam Buku Lagi"** dan **"Selesai"** di meja penyerahan.
4. **Tahap 4 — Verifikasi & Kalibrasi Visual:** Uji seluruh jalur transisi, responsivitas posisi teks 3D pada berbagai ukuran layar, penguncian input saat kamera terbang, dan persistensi `localStorage`.
