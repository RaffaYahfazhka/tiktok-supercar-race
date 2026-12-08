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
atau tool sejenis — atur tiap gift (Rose, TikTok, GG, dll.) untuk mengirim
*keystroke* (tombol 1–0 atau G) ke jendela browser ini. Mobil yang di-boost
langsung ngegas pakai nitro, jadi penonton beneran bisa ngubah hasil balapan.

## Mekanik balapan

- **Satu balapan ±3–4 menit** — sengaja dibuat lama supaya gift penonton
  sempat masuk banyak sebelum finish.
- Tiap mobil punya kecepatan dasar acak + mode "surge" yang ganti-ganti,
  jadi hasilnya nggak ketebak.
- **Rubber-banding** halus: yang ketinggalan dibantu dikit, yang di depan
  ditekan dikit — finish hampir selalu rapat dan dramatis.
- BOOST penonton = nitro: kecepatan ×1,9 selama 2 detik + api knalpot.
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
