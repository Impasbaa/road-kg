# Road · Kyrgyzstan in 360° (road.kg)

**Dil:** Türkçe · [Кыргызча](README.ky.md)

> Turistler Kırgızistan'ı 3D harita ve 360° panoramalarla online keşfeder.
> Bazı yerler (müzeler, kültür merkezleri) **ancak oraya gidilince açılır**: girişteki QR kod okutulur,
> 360° tur ve "içeriden hikâye" açılır, dijital pasaporta damga basılır.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173  (aynı Wi-Fi'deki telefondan da açılır)
npm run build      # dist/ klasörüne üretim derlemesi
```

Faydalı adresler:

| Adres | Ne işe yarar |
|---|---|
| `/?demo=1` | Demo modu: GPS mesafesi kontrol edilmez (sahnede jüriye göstermek için). `?demo=0` kapatır. |
| `/#/qr` | **Yazdırılabilir QR kodlar**: tanıtım QR'ları (kırmızı) ve mekân QR'ları (siyah). |
| `/?lang=ky` | Dili zorla (en, ky, ru, tr). |
| `/?offer=historical-museum` | Tanıtım QR'ının yaptığı şey: "öde ya da gel" seçim ekranı. |
| `/?unlock=ROAD-HISTMUS-4821` | Mekân QR'ının yaptığı şey: yer açılır ve damga basılır. |

## Oyun ve gelir modeli

Kilitli bir yere (müze, kültür merkezi) iki yoldan ulaşılır:

| | Sanal bilet | Kırgızistan'a gel |
|---|---|---|
| Fiyat | **$100** (tek yer) | Tur paketi, **$390'dan başlayan** fiyatlarla |
| 360° tur | ✓ evden | ✓ gerçeği + turdaki diğer yerler |
| Pasaport damgası | ✕ | ✓ (girişteki QR ile) |
| İçeriden hikâye | ✕ | ✓ |

Fiyatlar bilerek böyle: tek bir müzeyi ekrandan görmek pahalı, aynı müzeyi içeren tur ise birkaç katı fiyata
4-7 yer ve gerçek deneyim sunuyor (*decoy pricing*). Böylece turist ülkeye gelmeye yönlendiriliyor.

- **Tanıtım QR'ı** (`?offer=`): yurtdışındaki afiş, broşür, fuar standı ve sosyal medya için. Okutan kişiye seçim ekranı açılır.
- **Mekân QR'ı** (`?unlock=`): yerin girişinde. Gelen kişi için ücretsizdir; ödülü damga ve içeriden hikâyedir.
- **Kâşif indirimi**: 5 yeri online gezen kullanıcı turlarda %10 indirim alır; online keşfi satışa bağlar.
- Tur verisi `src/data/tours.ts`, fiyat sabitleri aynı dosyanın başında. Fiyatlar örnektir.
- Ödeme şu an **demo**: kart bilgisi alınmaz, para çekilmez. Gerçek sürümde ödeme sağlayıcısının
  (ör. Stripe veya yerel bir banka) kendi güvenli sayfasına yönlendirilir; gelir tur operatörlerinden komisyonla gelir.

> Telefon kamerası ve GPS yalnızca **HTTPS** üzerinde çalışır. Telefonda denemek için yayındaki adresi kullanın.

## Yayına alma (ücretsiz): GitHub Pages

Site **https://impasbaa.github.io/road-kg/** adresinde yayınlanır. `main` dalına yapılan her push
`.github/workflows/deploy.yml` ile siteyi otomatik derleyip günceller (1-2 dakika). Durumu depodaki **Actions** sekmesinden izleyin.

İlk seferlik ayar: depo → **Settings → Pages → Source: "GitHub Actions"**.

### road.kg alan adını bağlamak (alındığında)

1. `road.kg` alan adının boşta olup olmadığını bir `.kg` kayıt firmasında kontrol edip satın alın.
2. Depo → Settings → Pages → **Custom domain**: `road.kg` yazın; kayıt firmasında GitHub'ın gösterdiği DNS kayıtlarını girin. "Enforce HTTPS" kutusunu işaretleyin.
3. `deploy.yml` içinde `--base=/road-kg/` satırını `--base=/` yapın (site artık alt klasörde değil, kökte).
4. QR kodlar sitenin o anki adresini kullanır: siteyi road.kg'den açıp `/#/qr` sayfasından **yeniden yazdırın**.

## Teknoloji yığını

| Katman | Seçim | Neden |
|---|---|---|
| Arayüz | **React 19 + TypeScript + Vite** | Öğrenci dostu, hızlı, iş bölümü kolay |
| 3D dünya | **MapLibre GL JS** (globe + 3D arazi) | Google Earth hissi, ücretsiz, API anahtarı gerekmiyor |
| Uydu / arazi | Esri World Imagery + AWS Terrain Tiles | Anahtarsız; ticari sürümde MapTiler'a geçilebilir |
| 360° | **Photo Sphere Viewer** | Standart 2:1 (equirectangular) fotoğrafları gösterir |
| Çok dillilik | **i18next** + yer verisinde `{en, ky, ru, tr}` alanları | Yeni dil = yeni JSON dosyası |
| QR | `html5-qrcode` (okuma), `qrcode` (üretme) | |
| Pasaport | Tarayıcıda (localStorage) | Sonraki adım: Supabase |

## Klasör yapısı

```
src/
  data/places.ts          ← 16 yer: koordinat, 4 dilde metin, kilit kodu  (İÇERİK BURADA)
  locales/{en,ky,ru,tr}.json  ← arayüz metinleri
  components/
    MapView.tsx           ← 3D küre, işaretçiler, kamera uçuşları
    PlacePanel.tsx        ← yer detay paneli (kilitli/açık)
    PanoramaViewer.tsx    ← 360° görüntüleyici
    UnlockModal.tsx       ← QR okutma / kod / GPS ile giriş
    Passport.tsx          ← damgalar ve rozetler
    QrSheet.tsx           ← yazdırılabilir QR sayfası
  lib/
    panorama.ts           ← gerçek foto gelene kadar yer tutucu panorama üretir
    passport.ts           ← damga ve rozet mantığı
    geo.ts                ← mesafe, konum, demo modu
```

### Gerçek 360° fotoğraf eklemek

1. 2:1 oranında equirectangular foto çekin (telefonda **Google Street View** uygulaması veya Insta360 / Ricoh Theta).
   4096×2048 boyutuna küçültün (yaklaşık 1-2 MB), yoksa telefonda yavaş açılır.
2. `public/panos/burana.jpg` olarak kaydedin.
3. `places.ts` içinde ilgili yere `panoramaUrl: 'panos/burana.jpg'` ekleyin (başında `/` olmadan; GitHub Pages alt klasörü için).

**Şu an gerçek 360° fotoğrafı olan yerler:** Ala-Too Meydanı (gece), Ala-Arça, Jeti-Oguz ve Karakol.
Hepsi Nikolai Bulykin'in Wikimedia Commons'taki **CC BY-SA 4.0** lisanslı küresel panoramaları; `commons` alanıyla
doğrudan Wikimedia'dan yükleniyor ve ekranda fotoğrafçı adı gösteriliyor (lisans bunu şart koşuyor, silmeyin).
**Burana** için açık lisanslı bir 360° fotoğraf bulunamadı. Burana Bişkek'e yaklaşık 80 km uzaklıkta; ekip çekerse en iyisi bu.

Google Earth / Street View görüntülerini kopyalamak **lisans ihlalidir**. Kendi çekimleriniz veya
açık lisanslı (Wikimedia Commons, Mapillary CC-BY-SA) görseller kullanın ve kaynağı belirtin.

### Yol tarifi

Her yerde iki düğme var: **2GIS** (Kırgızistan şehirlerinde en ayrıntılı harita) ve **Google Maps**.

### Yeni dil eklemek (ör. Kazakça `kk`)

1. `src/locales/kk.json` oluşturun (en.json'u kopyalayıp çevirin).
2. `src/i18n.ts` içindeki `LANGUAGES` listesine ve `resources`'a ekleyin.
3. `places.ts` içindeki `LangCode` tipine `'kk'` ekleyin. Eksik çeviriler otomatik olarak İngilizceye düşer.

> Kırgızca ve Rusça metinler ilk taslak. **Ana dili Kırgızca olan birine kontrol ettirin.**

## 3 günlük plan (9 – 12 Aralık), 3 kişi

| | Kişi A: Harita & 3D | Kişi B: İçerik & 360° | Kişi C: Oyun & Backend |
|---|---|---|---|
| **9 Ara** | Projeyi çalıştır, Kırgızistan sınırını vurgula (GeoJSON katmanı) | Gerçek 360° foto kaynaklarını bul / çek, metinleri doğrula | Supabase hesabı, `stamps` tablosu, e-posta/Google ile giriş |
| **10 Ara** | Yerler arası "tur rotası" çizgisi, otomatik sinematik uçuş | En az 6 yere gerçek panorama, panoramaya bilgi noktaları (markers plugin) | QR kodlarını **sunucuda** doğrula (kodlar istemciden kalksın), pasaport buluta |
| **11 Ara** | Mobil cilalama, PWA (telefona yüklenebilir) | Kırgızca/Rusça kontrol, Türkçe ve 5. dil | "Sınır zorlayan" özellik: AI rehber (aşağıda) |
| **12 Ara** | Yayınla (Vercel), yedek demo videosu | Sunum slaytları, hikâye | Canlı demo provası: QR'ı jüriye okut |

### Sınırları zorlamak için (en az birini seçin)

- **Çok dilli AI rehber:** Bir sohbet kutusu: "3 günüm var, doğa seviyorum, nereye gideyim?" Yer verisini bağlam olarak veren
  bir LLM API'si; turistin dilinde cevap verir ve önerdiği yerleri haritada uçarak gösterir.
- **Yerel işletme ödülleri:** Rozet kazanınca yurt kampı / rehber / kafe indirimi. Sunumda **iş modeli** olarak çok güçlü.
- **Turizm bakanlığı paneli:** Hangi ülkeden kaç kişi hangi yeri online gezdi, kaçı gerçekten geldi (dönüşüm oranı).
- **Mevsim katmanı:** Son-Göl'e Ekim'de gidilmez gibi uyarılar, yol durumu.

## Bilinen sınırlamalar (prototip)

- Kilit kodları şimdilik istemci tarafında; bilen biri bulabilir. Gerçek sürümde sunucu doğrulamalı ve kodlar dönmeli.
- GPS kandırılabilir; bu yüzden kilitli yerler QR ile açılıyor, açık yerlerde GPS ile damga alınıyor.
- Esri uydu katmanı ticari olmayan demo için; yayına alınırken MapTiler (ücretsiz anahtar) önerilir.
