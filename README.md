# Mücahit Soylu — Akademik Portal

Akademik araştırmacı profiline göre yapılandırılmış, iki dilli (EN varsayılan / TR),
responsive kişisel akademik web sitesi — monokrom "premium minimal" tasarım diliyle.

🌐 **Canlı site:** https://mucahit.org (ayrıca https://imge-net.github.io/mucahit/)

## Akademik içerik ve veri kaynağı

Tüm akademik listeler tek bir kaynaktan beslenir: **`data/academic.json`**

- Yayınlar (15 kayıt: 9 makale, 4 bildiri, 2 tez) — DOI, cilt/sayı/sayfa, açık erişim,
  anahtar kelimeler, özet, indeks/çeyrek, atıf (OpenAlex anlık görüntüsü), BibTeX ve APA 7
- Araştırma alanları (7 alan; yayınla desteklenen / devam eden ayrımı, ilgili yayın,
  proje ve açık bilim çıktıları)
- Projeler (desteklenen, uluslararası iş birliği, devam eden, tamamlanan araştırma
  projeleri + Uygulamalı Yazılım Projeleri)
- Açık bilim çıktıları (Zenodo, Mendeley Data, GitHub)
- Araştırma ve hesaplama altyapısı, araştırma iş birlikleri
- Öğretim (güncel dersler, ders kataloğu, potansiyel lisansüstü konular)
- Akademik faaliyetler (editörlük, hakemlik, kongre düzeni, çalışma grupları)
- Eğitim, deneyim, akademik göstergeler (kaynak ve alınma tarihiyle)

Kaynaklar: İnönü Üniversitesi Akademik Veri Sistemi (akademi.inonu.edu.tr/mucahit),
AVESIS, ORCID, OpenAlex, Crossref, GitHub. Kaynak ve tarih bilgisi veri dosyasındaki
`meta` bölümünde ve ilgili bölüm notlarında yer alır.

`js/main.js` bu dosyayı yükler, bölümleri mevcut CSS bileşenleriyle (card, pub-item,
timeline, chip…) oluşturur ve `data-tr` / `data-en` çeviri mekanizmasını kullanır.
Veri kaynağına erişilemezse sayfa statik doğrulanmış bölümlerle açılmaya devam eder.

## Sayfalar ve bölümler

- `index.html` — Home, Research (parçacık vitrini + 7 alan + altyapı + iş birlikleri),
  Publications (tür/yıl/alan/arama filtreleri + Akademik Göstergeler), Selected
  Publications, Academic News, Projects, Open Science, Teaching, Academic Activities,
  About & CV, Education, Experience, Contact
- `cv.html` — erişilebilir HTML akademik CV; yazdır/PDF olarak kaydet (EN/TR)
- `publication.html?id=…` — kalıcı yayın sayfası (citation_* meta etiketleri ve
  ScholarlyArticle JSON-LD dahil)
- `sitemap.xml`, `robots.txt` — arama motorları için
- `favicon.ico`

## Dil ve tema

- Varsayılan dil İngilizcedir; kullanıcının seçimi `localStorage`'da saklanır.
  `?lang=tr` / `?lang=en` bağlantıları hreflang desteği için kullanılabilir.
- Açık/koyu tema sistem tercihinden başlar, tek tuşla değiştirilir.

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| İşaretleme | HTML5 (semantik, erişilebilir) |
| Stil | El yazımı CSS — özel özellikler, grid/flex, `color-mix` |
| Etkileşim | Vanilla JavaScript (IntersectionObserver, fetch, filtreler, karusel) |
| Görseller | Canvas 2D parçacık animasyonları (hero "7" + araştırma grafları) |
| Veri | `data/academic.json` (tek kaynak) |
| İkonlar | Font Awesome 6 (CDN) |

## Dosya Yapısı

```
├── index.html            # Tek sayfalık portal
├── cv.html               # Akademik CV (HTML + yazdırılabilir PDF)
├── publication.html      # Kalıcı yayın sayfası (?id=)
├── data/academic.json    # Akademik verinin tek kaynağı
├── css/style.css         # Tasarım sistemi + yeni içerik ekleri
├── js/main.js            # Dil, tema, animasyonlar, veri yükleme, filtreler
├── sitemap.xml / robots.txt / favicon.ico
└── images/
    └── avatar.png        # Profil fotoğrafı (og:image / favicon)
```

## İçerik güncelleme

- Akademik kayıtlar (yayın, proje, alan, ders, faaliyet…) yalnızca `data/academic.json`
  içinde güncellenir; seçilmiş yayınlar `"selected": true` alanıyla yönetilir.
- Arayüz metinleri `index.html` içindeki `data-tr` / `data-en` öznitelikleriyle çift dilli tutulur.

---

© Mücahit Soylu · [mucahit@inonu.edu.tr](mailto:mucahit@inonu.edu.tr)
