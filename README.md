# Mücahit Soylu — Kişisel Akademik Web Sitesi

Modern, responsive ve iki dilli (TR/EN) akademik kişisel web sitesi.

🌐 **Canlı site:** https://imge-net.github.io/mucahit/

## Özellikler

- **Tek sayfalık** tasarım — derleme/build adımı yok, doğrudan GitHub Pages ile yayınlanır
- **İki dilli arayüz** (Türkçe / İngilizce) — tarayıcı diline göre otomatik seçim, sağ üstten değiştirilebilir
- **Açık / koyu tema** — sistem tercihi algılanır, tercih localStorage'da saklanır
- **Tamamen responsive** — mobil, tablet ve masaüstü
- **Graf ağı canvas animasyonu** — çalışma alanı olan graf teorisi temasına ilham alan hero bölümü
- **Akademik içerik** — yayınlar, tezler, eğitim/deneyim zaman çizelgeleri, dersler, projeler ve akademik göstergeler
  (kaynak: [akademi.inonu.edu.tr/mucahit](https://akademi.inonu.edu.tr/mucahit))

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| İşaretleme | HTML5 (semantik, erişilebilir) |
| Stil | El yazımı CSS — özel özellikler (custom properties), grid/flex, `color-mix` |
| Etkileşim | Vanilla JavaScript (IntersectionObserver, Canvas 2D) |
| Tipografi | Fraunces (başlık) + Inter (metin) — Google Fonts |
| İkonlar | Font Awesome 6 (CDN) |

## Dosya Yapısı

```
├── index.html        # Tüm içerik ve bölümler
├── css/style.css     # Tasarım sistemi (tema değişkenleri dahil)
├── js/main.js        # Dil, tema, animasyonlar
└── images/avatar.png # Profil fotoğrafı
```

## İçerik Güncelleme

Site tamamen statiktir; içerik değişiklikleri `index.html` içindeki
`data-tr` / `data-en` öznitelikleri üzerinden iki dilli yapılır.
Yayın ve profil verilerinin kaynağı [İnönü Üniversitesi Akademik Veri Sistemi](https://akademi.inonu.edu.tr/mucahit)'dir.

---

© Mücahit Soylu · [mucahit@inonu.edu.tr](mailto:mucahit@inonu.edu.tr)