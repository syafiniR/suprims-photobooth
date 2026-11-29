# SUPRIMS PHOTOBOOTH 2026

Photobooth web app ringkas untuk Hari Apresiasi Kecemerlangan SUPRIMS 2026. Dibina dengan HTML, CSS dan JavaScript biasa (tiada proses build).

## Kandungan
- `index.html`, `style.css`, `app.js`, `config.js`
- `assets/` — dua bingkai Royal Blue (Potret dan Landskap), ikon aplikasi dan pratonton
- `sw.js`, `manifest.webmanifest` — sokongan PWA/offline
- `apps-script/Code.gs` — penerima foto Google Drive

## 1. Sediakan Google Drive
1. Buka [Google Apps Script](https://script.google.com/) dan pilih **New project**.
2. Padam kod contoh dan tampal semua kandungan `apps-script/Code.gs`.
3. Tekan **Save** dan namakan projek, contohnya `SUPRIMS Photo Upload`.
4. Tekan **Deploy → New deployment**.
5. Pilih jenis **Web app**.
6. Tetapkan **Execute as: Me** dan **Who has access: Anyone**.
7. Tekan **Deploy**. Berikan kebenaran Google apabila diminta.
8. Salin URL Web app yang berakhir dengan `/exec`.
9. Buka `config.js` dan gantikan `PASTE_APPS_SCRIPT_EXEC_URL_HERE` dengan URL tadi. Jangan padam tanda petik.
10. Jika kod Apps Script diubah kemudian, pilih **Deploy → Manage deployments → Edit → New version → Deploy**.

Folder Drive sasaran telah ditetapkan kepada folder yang diberikan. Skrip hanya menerima JPEG dengan nama fail SUPRIMS yang dijangka, dan menghadkan saiz kepada 10 MB.

**Nota keselamatan:** Akses `Anyone` bermaksud sesiapa yang mendapat URL `/exec` boleh cuba menghantar foto. Jangan siarkan URL itu secara terbuka. Had 10 MB dan semakan JPEG mengurangkan risiko tetapi bukan pengesahan identiti tetamu. Jika pautan tersebar, buat deployment baharu dan gantikan URL dalam `config.js`.

## 2. Terbitkan di GitHub Pages (percuma)
1. Log masuk ke GitHub dan cipta repository baharu, contohnya `suprims-photobooth`.
2. Muat naik semua fail dan folder di dalam folder projek ini ke bahagian utama repository (root). Pastikan `index.html` berada di root, bukan di dalam folder lain.
3. Buka **Settings → Pages**.
4. Di bahagian **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, kemudian tekan **Save**.
6. Tunggu GitHub memaparkan pautan laman. Buka pautan itu menggunakan HTTPS.

## 3. Pasang pada telefon
- **Android:** buka pautan GitHub Pages dalam Chrome. Tekan menu tiga titik → **Install app** atau **Add to Home screen**.
- **iPhone:** buka pautan dalam Safari → tekan butang **Kongsi** → **Add to Home Screen** → **Add**.
- **Windows:** buka pautan dalam Chrome atau Edge. Tekan ikon pemasangan pada bar alamat atau menu → **Install**.

Buka aplikasi sekali dengan internet supaya fail bingkai dan kod disimpan untuk kegunaan luar talian. Kamera memerlukan HTTPS dan kebenaran pengguna.

## 4. Ujian ringkas
- Uji dahulu dengan kamera sebenar atau pilihan Galeri. Pelayar komputer boleh menggunakan kamera maya/fake camera jika dilancarkan dengan tetapan ujian Chromium.
- Benarkan akses kamera apabila pelayar bertanya.
- Cuba kedua-dua orientasi: Potret dan Landskap. Warna bingkai ditetapkan kepada Royal Blue.
- Cuba muat turun, kemudian uji mod kapal terbang. Foto akan disimpan dalam IndexedDB dan menunggu sambungan kembali.

## Perkara penting tentang kamera dan iPhone
- Permintaan kamera menggunakan nisbah semula jadi 4:3 (`ideal`), bukan memaksa kamera menjadi potret.
- Zum bermula pada `1.0×` (isi ruang foto). Gerakkan peluncur ke kiri untuk memuatkan keseluruhan foto; latar kabur mengisi ruang tepi.
- Imej hasil dan fail muat turun dijana daripada kanvas yang sama supaya rupa bingkai dan foto konsisten.
- Pada iPhone, butang **Simpan ke Foto** membuka menu Kongsi. Pilih **Simpan Imej** di dalam menu itu.

## Had teknikal muat naik
Pelayar boleh menyekat bacaan balasan Apps Script akibat ubah hala/CORS. Untuk mengelakkan kegagalan pra-permintaan, aplikasi menghantar `text/plain` dalam mod `no-cors`. Jika permintaan berjaya dihantar, barisan setempat dibuang dan status menunjukkan penghantaran. Untuk audit penuh bahawa fail benar-benar wujud dalam Drive, semak folder Drive selepas ujian awal. Foto kekal beratur jika pelayar mengesan kegagalan rangkaian.
