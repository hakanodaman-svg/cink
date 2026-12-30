# Cink

SC03h kedi tipi mini termal yazıcı için küçük ve hızlı bir baskı uygulaması. Sunucu, hesap ve reklam yok. İlk açılıştan sonra internetsiz çalışır.

**Durum (30 Aralık 2026):** Hakan'ın SC03h yazıcısında çalışıyor ve basıyor. Albümüm, Anime modu ve Cink Anime eklendi, bunların baskısı henüz denenmedi.

## Kullanım

Android'de Chrome ile, https adresinden açılır. Yazıcıyı telefonun Bluetooth ayarlarından eşleştirmeye gerek yok, uygulamadaki "Yazıcıyı bağla" düğmesi kullanılır. iPhone ve Firefox, Web Bluetooth desteklemediği için yazıcıya bağlanamaz.

## Dosyalar

- `index.html`: uygulamanın tamamı. Elle değiştirme, `kaynak/` içinden üretilir.
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: telefona kurulum ve internetsiz kullanım
- `kaynak/printer.js`: Bluetooth bağlantısı ve yazıcı komutları
- `kaynak/image.js`: resmi siyah-beyaz baskıya çevirme
- `cink-anime/`: Cink Anime kategorisinin resimleri, etiketleri `kaynak/cinkanime.json` içinde
- `kaynak/album.js`: Albümüm, telefona eklenen resimler (yalnızca cihazda, IndexedDB)
- `kaynak/chibi.js`: özgün anime karakter çizici
- `kaynak/lib.js`: resim kategorileri ve arama
- `kaynak/main.js`, `kaynak/index.html`: ekranlar
- `kaynak/veri.mjs`: `pics.json` ve `styles.json` dosyalarını yeniden üretir

Değişiklikten sonra: `cd kaynak && npm install && npm run build`

## Çizimler ve lisanslar

- Cink Anime: Hakan'ın yapay zekâyla ürettirdiği karakterler
- [OpenMoji](https://openmoji.org), CC BY-SA 4.0. Çizimler kırpıldı ve sıkıştırıldı, aynı lisansla paylaşılır.
- [DiceBear](https://www.dicebear.com) Bears, Cats, Dogs, Jonna Kids ve Lisa Wischofsky'nin Lorelei stili, CC0 1.0
- Baloo 2 yazı tipi, SIL OFL 1.1
