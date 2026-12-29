# Validation Report — Academic Portal Update

Tarih: 2026-12-29 · Dal: `academic-update` · Ortam: yerel statik sunucu (`http://localhost:8731`), Chromium tabanlı tarayıcı otomasyonu, Node.js sözdizimi denetimi, Python doğrulama betikleri

## 1. Otomatik statik kontroller

| Kontrol | Sonuç |
|---|---|
| `node --check js/main.js` | ✅ OK (1712 satır) |
| `cv.html` / `publication.html` gömülü scriptler `node --check` | ✅ OK |
| `data/academic.json` JSON ayrıştırma | ✅ OK (~102 KB) |
| Veri bütünlüğü (alan→yayın/proje/OSS referansları, yayın→alan referansları) | ✅ 0 hata (github-mycelium_sigma id uyumu düzeltildi) |
| JSON-LD ayrıştırma (`index.html`) | ✅ 17 düğüm: Person, ProfilePage, 13 ScholarlyArticle, 2 Thesis |
| `data-tr` / `data-en` eşleşmesi (statik HTML) | ✅ 73 data-tr; eşsiz/eksik çift yok (0) |
| Yinelenen `id` | ✅ yok (45 id) |
| Menü hedef id’leri (`#hero`, `#research`, `#publications`, `#projects`, `#open-science`, `#courses`, `#activities`, `#about`, `#contact`) | ✅ hepsi mevcut |
| Sitemap / robots / favicon HTTP | ✅ 200 |

## 2. Tarayıcı testleri — ana sayfa

### 2.1 Dil
| Test | Sonuç |
|---|---|
| `localStorage` temizken ilk yükleme | ✅ `lang="en"`, başlıklar/menü/içerik İngilizce, `document.title` İngilizce, meta description İngilizce |
| `?lang=tr` ile yükleme | ✅ `lang="tr"`, içerik Türkçe, tercih kaydedildi |
| TR/EN butonları | ✅ içerik, başlık, meta description, seçim kutuları (yıl/alan), arama placeholder’ı ve `ms-lang` güncelleniyor |
| Dinamik render sonrası çeviri | ✅ araştırma alanları, vitrin adımları, yayın rozetleri, haber etiketleri, ders adları vb. |

### 2.2 Render sayaçları (EN)
| Bölüm | Beklenen | Ölçülen |
|---|---|---|
| Yayın listesi | 15 | ✅ 15 (9 article, 4 conf, 2 thesis; filtre sayaçları 15/9/4/2) |
| Seçilmiş yayınlar | 5 | ✅ 5 |
| Akademik haberler | ≤12 | ✅ 12 |
| Araştırma alanı kartı | 7 | ✅ 7 |
| Vitrin adımı | 4 | ✅ 4 |
| Altyapı kartı | 6 | ✅ 6 |
| İş birliği kartı | 5 | ✅ 5 |
| Araştırma projesi kartı (kategori görünümleri) | 8 görünüm (4 proje; ongoing/completed/international/funded grupları) | ✅ 8 |
| Uygulamalı yazılım projesi (karusel) | 6 | ✅ 6 |
| Açık bilim kartı | 8 | ✅ 8 |
| Güncel ders kartı / arşiv kartı | 2 / 2 | ✅ 2 / 2 |
| Faaliyet kartı | 4 (editörlük, kongre, hakemlik, çalışma grupları) | ✅ 4 |
| Eğitim / deneyim zaman çizelgesi | 4 / 4 | ✅ 4 / 4 |
| Tez kartı | 2 | ✅ 2 |
| Metrik kutucuğu / yıllık satır | 20 / 8 (1 başlık + 7 yıl) | ✅ 20 / 8 |

### 2.3 Filtreler
| Test | Sonuç |
|---|---|
| Tür = Articles | ✅ 9 / 15 görünür; yıl başlıkları 2026, 2025, 2023, 2022 |
| Yıl = 2025 + Alan = Cybersecurity | ✅ 2 / 15: `cose2025-gat`, `access2025-hybrid-gnn` |
| Arama “knowledge graph” (kısıtlı filtreyle) | ✅ 0 / 15 (filtrelerle tutarlı) |
| Tümü’ne dönüş | ✅ 15 / 15 |
| Ayrıntı paneli (`<details>`) | ✅ BibTeX içeriği var, 10 meta satırı, 12 anahtar kelime çipi |
| Mobilde ayrıntı açıkken yatay taşma | ✅ yok (390 px) |

### 2.4 Düzen / taşma / menü
| Genişlik | Menü durumu | Yatay taşma | Taşan öğe | Header taşması |
|---|---|---|---|---|
| 1936 px | masaüstü navigasyon (9 öğe, 738 px) | yok | yok | yok |
| 1440 px | masaüstü | yok | yok | yok |
| 1296 px | masaüstü | yok | yok | yok |
| 1150 px | masaüstü | yok | yok | yok |
| 1101 px | masaüstü | yok | yok | yok |
| 1100 px | hamburger (≤1100) | yok | yok | yok |
| 1024 px | hamburger | yok | yok | yok |
| 900 px | hamburger | yok | yok | yok |
| 768 px | hamburger | yok | yok | yok |
| 600 px | hamburger | yok | yok | yok |
| 390 px | hamburger | yok (docSW = 390) | yok | yok |

- Bulunan ve düzeltilenler: (a) 9 öğeli menü 1101 px altında taşıyordu → padding/gap daraltıldı ve mobil menü eşiği 1100 px’e alındı; (b) 390 px’te yıl/alan `<select>`’leri taşıyordu → `min-width:0; max-width:100%` + mobilde esnek genişlik; (c) 390 px’te Akademik Göstergeler başlık satırındaki “Citations” sütunu taşıyordu → başlık “Cites” olarak kısaltıldı (TR: Atıf) ve sütun genişlikleri korundu; (d) uzun URL’ler için `overflow-wrap: anywhere` eklendi; (e) `/favicon.ico` 404 → `favicon.ico` üretildi.
- Mobil menü: 9 bağlantı, menü alt kenarı 532 px (< 844 px), sağ taşma yok; bağlantıya tıklanınca menü kapanıyor ve hedefe kaydırıyor (`#open-science` üst 68 px).
- Tema düğmesi: light ↔ dark geçişi çalışıyor (dark arka plan `rgb(0,0,0)`).
- Scroll taraması: 150 `.reveal` öğesinden 148’i visible (kısa bekleme nedeniyle 2 öğe henüz tetiklenmemiş; hata değil), 3 zaman çizelgesi `in-view`, vitrin adımları 4, etkin slayt/nokta 1.
- Yatay taşma tüm genişliklerde `document.scrollWidth === clientWidth`.

## 3. Yeni sayfalar

### 3.1 `cv.html`
| Kontrol | Sonuç |
|---|---|
| Yükleme ve render | ✅ h1 “Mücahit Soylu”, 8 bölüm (Research Areas, Education, Academic Experience, Publications, Research Projects, Teaching, Academic Activities, Contact), 68 liste öğesi |
| TR’ye geçiş | ✅ başlıklar, buton etiketi, `document.title` Türkçe |
| Yazdır butonu | ✅ `window.print()` tetikler; `?print=1` otomatik yazdırma; A4 baskı CSS’i (menü/butonlar gizli, sayfa kesme kuralları) |
| Konsol | ✅ 0 hata |

### 3.2 `publication.html?id=…`
| Kontrol | Sonuç |
|---|---|
| Örnek: `jes2026-thermal` | ✅ başlık; `citation_title`, 4 × `citation_author` (Bingöl, Kaya, Soylu, Ismail), `citation_doi`, `citation_publication_date` (2026), `citation_volume` (183), `citation_firstpage` (125367), `citation_pdf_url` (doğrulanmış OA PDF), `citation_journal_title`; canonical permalink’e güncellendi; ScholarlyArticle JSON-LD eklendi |
| Örnek: `tjst2026-ids` | ✅ citation meta’ları + JSON-LD; 0 konsol hatası |
| Geçersiz id | ✅ “Publication not found.” mesajı (çökme yok) |

## 4. Konsol / hata durumu

- Yeni sekmede ana sayfa: **0 hata, 0 uyarı**.
- `cv.html`: 0 hata. `publication.html`: 0 hata.
- Önceki `/favicon.ico` 404 kayıtları `favicon.ico` eklenerek giderildi (HTTP 200).

## 5. Tasarımın korunduğuna ilişkin kontroller

| Alan | Durum |
|---|---|
| Renk paleti, tema değişkenleri, tipografi ölçeği, fontlar | ✅ değişmedi (style.css mevcut değişkenler) |
| Kart / buton / çip / yayın öğesi / zaman çizelgesi / karusel / timeline / form stilleri | ✅ değişmedi; yeni içerik aynı sınıfları kullanıyor |
| Hero “7” parçacık animasyonu, araştırma graf sahneleri, reveal/scroll-words/timeline animasyonları | ✅ aynı JS blokları; yalnızca vitrin adımları veriden üretiliyor |
| Responsive davranış | ✅ korundu; tek gerekli değişiklik menü kırılımı (≤1100 px hamburger) ve nav padding/gap |
| Profil fotoğrafı / favicon kaynağı | ✅ `images/avatar.png` korundu |
| CSS’te değiştirilen mevcut kurallar | Yalnızca: `.main-nav ul` gap (`.1rem → .05rem`), `.main-nav a` yatay padding (`.62rem → .46rem`), mobil menü kurallarının `≤880px` yerine `≤1100px` bloğuna taşınması; yeni içerik için ek CSS bloğu eklendi |
| Ekran görüntüsü karşılaştırması | Oturumda görsel karşılaştırma otomatik görüntü analiziyle değil, DOM/computed-style ölçümleriyle yapıldı (bkz. §2.4; gözle kontrol önerilir) |

## 6. Test edilemeyen / sınırlı kalanlar

- **Yazdırma/PDF çıktısı:** `cv.html` baskı akışı tarayıcının yazdırma diyalogunu açar; otomasyonda gerçek PDF üretimi doğrulanamadı (A4 CSS ve `@media print` kuralları mevcut). Sunucu taraflı PDF altyapısı yok.
- **Görsel regresyon:** Ekran görüntüleri otomatik görsel fark ile karşılaştırılmadı; taşma/hizalama ölçümleri ve stil değişikliklerinin denetimi yapıldı.
- **Harici bağlantılar:** ORCID/Scopus/LinkedIn/YÖKSİS gibi bot engelli sayfalar HTTP 403/999 döndürdüğü için yalnızca kurumsal kayıtlarla doğrulandı (bkz. MISSING raporu §11).
- **API yenileme:** Veriler 2026-12-29 anlık görüntüsüdür; otomatik periyodik yenileme testi yoktur.

## 7. Sonuç

- Tüm işlevsel testler geçti; bilinen açık hata yok.
- Uygulama `academic-update` dalında hazırdır; **main’e merge/push veya otomatik dağıtım yapılmadı**.
