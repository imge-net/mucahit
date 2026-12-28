# Mücahit Soylu — Kişisel Akademik Web Sitesi

Modern, responsive ve iki dilli (TR/EN) akademik kişisel web sitesi — monokrom,
"premium minimal" tasarım diliyle.

🌐 **Canlı site:** https://mucahit.org (ayrıca https://imge-net.github.io/mucahit/)

## Özellikler

- **Tek sayfalık** tasarım — derleme/build adımı yok, doğrudan GitHub Pages ile yayınlanır
- **İki dilli arayüz** (Türkçe / İngilizce) — tarayıcı diline göre otomatik seçim,
  sağ üstten değiştirilebilir; tercih localStorage'da saklanır
- **Açık / koyu tema** — sistem tercihi algılanır, tek tuşla değiştirilebilir
- **Tamamen responsive** — mobil, tablet ve masaüstü
- **Hero'da "7" parçacık animasyonu** — ışık noktaları saçılmış yörüngeden toplanıp
  el yazısı bir 7 oluşturur, bekler, dağılır ve döngüye girer (referans palet:
  turkuaz, mavi, nane, kehribar)
- **Kaydırma destekli araştırmalar sahnesi** — aynı parçacık motoruyla her araştırma
  alanı için az düğümlü bir graf oluşur (graf bölütleme, GNN katmanları, siber ağ,
  bilgi grafiği); çerçevesiz sahne, yıldız tozu ve yörünge izleriyle
- **Akademik içerik** — yayınlar ( quartile/SCI/TR Dizin rozetleriyle), tezler,
  eğitim/deneyim zaman çizelgeleri, dersler, projeler ve yetenekler
  (kaynak: [akademi.inonu.edu.tr/mucahit](https://akademi.inonu.edu.tr/mucahit))
- **JSON-LD** yapılandırılmış verisi (Person schema) ve erişilebilirlik desteği

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| İşaretleme | HTML5 (semantik, erişilebilir) |
| Stil | El yazımı CSS — özel özellikler, grid/flex, `color-mix` |
| Etkileşim | Vanilla JavaScript (IntersectionObserver, scroll-snap, filtreler) |
| Görseller | Canvas 2D parçacık animasyonları (hero "7" + araştırma grafları) |
| Tipografi | System/SF benzeri display + metin yazı tipleri |
| İkonlar | Font Awesome 6 (CDN) |

## Dosya Yapısı

```
├── index.html            # Tüm içerik ve bölümler
├── css/style.css         # Tasarım sistemi (tema değişkenleri dahil)
├── js/main.js            # Dil, tema, animasyonlar, parçacık sahneleri, vitrin
└── images/
    └── avatar.png        # Profil fotoğrafı (og:image / favicon)
```

## İçerik Güncelleme

Site tamamen statiktir; içerik değişiklikleri `index.html` içindeki
`data-tr` / `data-en` öznitelikleri üzerinden iki dilli yapılır.
Yayın ve profil verilerinin kaynağı [İnönü Üniversitesi Akademik Veri Sistemi](https://akademi.inonu.edu.tr/mucahit)'dir.

---

© Mücahit Soylu · [mucahit@inonu.edu.tr](mailto:mucahit@inonu.edu.tr)
