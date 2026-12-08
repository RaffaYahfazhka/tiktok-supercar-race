# Supercar Showdown — TikTok Live Race

Game balap interaktif buat **TikTok LIVE**, versi mobil balap bermerek dari game
balap karakter negara yang viral di TikTok: 10 supercar balapan otomatis di
lintasan vertikal 9:16, penonton nge-boost jagoannya, yang finish duluan menang,
kemenangan tercatat di klasemen — balapan berikutnya mulai sendiri. Cocok buat
live yang jalan nonstop.

## Mobilnya

Ferrari • McLaren • Lamborghini • Porsche • Mercedes-AMG • Red Bull •
Aston Martin • Bugatti • BMW M • Koenigsegg — masing-masing dengan warna khas
dan nomor tombolnya sendiri.

## Cara jalanin

Nggak perlu install apa pun. Buka `index.html` di browser (Chrome), tekan
**F11** (fullscreen), lalu tangkap jendelanya pakai **TikTok Live Studio**
(Window Capture) atau OBS. Itu aja.

## Cara main (interaksi penonton)

| Aksi | Efek |
|---|---|
| Klik tombol mobil di bawah layar | BOOST mobil itu (nitro ±2 detik) |
| Tekan tombol **1–9, 0** | BOOST mobil sesuai nomornya |
| Tekan **G** | BOOST acak (simulasi gift) |
| Tekan **Spasi** | Lewati countdown / jeda |
| Tekan **R** | Paksa balapan baru |

**Sambungkan ke gift TikTok beneran:** pakai [TikFinity](https://tikfinity.zerody.one/)
atau tool sejenis — atur tiap gift untuk mengirim *keystroke* (tombol 1–0
atau G) ke jendela browser ini. Mobil yang di-boost langsung ngegas pakai
nitro, jadi penonton beneran bisa ngubah hasil balapan.

## Hubungkan ke TikTok LIVE — langkah lengkap

1. Install **TikTok LIVE Studio** (PC) dan login akunmu, siapkan scene 9:16.
2. Tambahkan game sebagai sumber: *Browser* (URL halaman game) atau
   *Window Capture* jendela Chrome yang membuka `index.html` fullscreen (F11).
3. Buka **TikFinity** → *Setup* → hubungkan username TikTok-mu → pastikan
   statusnya *Connected*.
4. Di TikFinity buka *Actions & Events* → buat action per gift (aksi:
   *Simulate Key Press*, jendela game harus fokus):
   - Mawar → `1` (Ferrari) • TikTok → `2` (McLaren) • Mobil Sport → `3` (Lamborghini)
   - Hati → `4` (Porsche) • Money Gun → `5` (Mercedes-AMG) • Roket → `6` (Red Bull)
   - Angsa → `7` (Aston Martin) • Galaksi → `8` (Bugatti) • Motor → `9` (BMW M)
   - Singa → `0` (Koenigsegg) • gift lain (opsional) → `G` (boost acak)
5. Test dulu pakai fitur *Test Gift* di TikFinity, lalu **Go Live**.

## Musik & font

- **Musik:** tombol **🎵 MUSIK** di bawah game memutar video YouTube pilihan
  Raffa (`jKlL6wvGrbc`, looping, lewat player resmi YouTube). Ganti videonya:
  edit `YT_VIDEO_ID` di `index.html`. Catatan: lagu komersial di TikTok Live
  bisa kena mute hak cipta.
- **Sound effect:** bunyi WebAudio tanpa file — whoosh pas boost, beep
  countdown, fanfare pas ada juara. Aktif setelah klik/tekan tombol pertama
  (aturan autoplay browser).
- **Font (Google Fonts):** **Orbitron** buat judul & angka besar (vibe
  racing/futuristik), **Archivo** buat label, chat & tombol (bersih, terbaca).

## Mekanik balapan

- **Satu balapan ±3–4 menit** — sengaja dibuat lama supaya gift penonton
  sempat masuk banyak sebelum finish.
- Tiap mobil punya kecepatan dasar acak + mode "surge" yang ganti-ganti,
  jadi hasilnya nggak ketebak.
- **Rubber-banding** halus: yang ketinggalan dibantu dikit, yang di depan
  ditekan dikit — finish hampir selalu rapat dan dramatis.
- BOOST penonton = nitro: kecepatan ×2,3, dan gift bertumpuk memperpanjang
  nitro (maks 6 detik) + api knalpot.
- Menang = confetti + banner juara; total kemenangan tersimpan
  (`localStorage`) jadi klasemen tetap ada walau browser ditutup.
- Panel bawah: posisi live top-5 + feed chat simulasi biar layar selalu hidup.

## Struktur

- `index.html` — halaman utama (canvas 1080×1920)
- `style.css` — tampilan halaman & tombol boost
- `game.js` — semua logika game (tanpa dependensi)
- `assets/` — sprite PNG transparan tiap mobil (sumber: pngimg.com,
  pngmart.com, pngplay.com, pngkey.com — dicari via Google Images,
  dipangkas & diseragamkan menghadap kanan). Kalau satu gambar gagal
  dimuat, game otomatis pakai gambar vektor cadangan.
- `assets/gifts/` — ikon gift TikTok asli (sumber: cdn.tik.tools) yang tampil
  di samping nama tiap mobil: Mawar, TikTok, Mobil Sport, Hati, Money Gun,
  Roket, Angsa, Galaksi, Motor, Singa.
