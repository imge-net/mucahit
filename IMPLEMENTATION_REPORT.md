# Implementation Report — Academic Portal Update

Tarih: 2026-12-29 · Dal: **`academic-update`** (main’e dokunulmadı, push/deploy yapılmadı)

## 1. Mimari ve veri akışı

Site statik GitHub Pages sitesi olarak kaldı (build adımı yok, aynı teknoloji: HTML5 + el yazımı CSS + vanilla JS).

```
data/academic.json  ──fetch──▶  js/main.js  ──render──▶  index.html bölümleri (mevcut CSS sınıfları)
        │                               │
        │                               ├─ cv.html (kendi fetch’i ile aynı veriyi kullanır)
        │                               └─ publication.html?id=… (aynı veri)
        └── Python betiği (tek seferlik üretim): JSON-LD bloğu, sitemap.xml
```

- **Tek veri kaynağı:** `data/academic.json` (yaklaşık 102 KB). Aynı akademik veri sayfada birden fazla kez manuel tanımlanmaz.
- **Render:** `js/main.js` içine eklenen `initAcademicPortal()` + `render*()` fonksiyonları; her öğe mevcut tasarım sınıflarıyla (`card`, `card-link`, `chip`, `chip-row`, `pub-item`, `pub-badge`, `pub-meta`, `pub-jcr`, `pub-cites`, `timeline*`, `thesis-*`, `project-card`, `course-card`, `research-note`, `icon-tile`, `eyebrow`, `group-head`) oluşturulur; metinler `data-tr`/`data-en` çiftleriyle basılır ve mevcut `applyLang()` mekanizması çalışmaya devam eder.
- **Veri kaynağına erişilemezse:** statik bölümler (hero, hakkımda, ders/iletişim çerçeveleri) çalışmaya devam eder; hata yönetimi sessizce yutulur, sıfır/yanlış değer gösterilmez.
- **API anahtarı yok**, ücretli servis yok, yeni bağımlılık yok.

## 2. Değiştirilen / eklenen dosyalar

| Dosya | İşlem | Özet |
|---|---|---|
| `index.html` | yeniden yazıldı | Akademik kimlik, EN varsayılan `lang="en"`, yeni menü (9 öğe), yeni bölüm sırası ve bölümler, SEO meta + hreflang + canonical + OG, JSON-LD (@graph: Person, ProfilePage, 13 ScholarlyArticle + 2 Thesis), 8 doğrulanmış profil bağlantısı, CV bağlantıları |
| `js/main.js` | büyütüldü (1712 satır) | Varsayılan dil EN, `?lang=` desteği, SEO meta güncelleme, `setupReveals`/`setupTimelines` yeniden kullanılabilir, nav gözlemci eşlemeleri, `collectShowcase`, eski tür filtresi yerine **tür + yıl + araştırma alanı + arama** filtresi, veri yükleme ve 14 render fonksiyonu, otomatik haber türetimi, BibTeX/APA üretimi |
| `css/style.css` | küçük değişiklik + ek | Mevcut tasarım kuralları korundu. Değişiklik: menü 9 öğeye sığsın diye `.main-nav a` yatay padding `.62rem → .46rem`, `ul gap .1rem → .05rem`; mobil menü davranışı `≤1100px`’e taşındı (nav-only block; 880 bloğundaki diğer kurallar yerinde). Ek: `group-head`, `area-list/area-label`, `pub-controls/pub-select/pub-search`, `pub-links/pub-more/pub-abstract/pub-kv/pub-code/pub-apa`, `metrics-*`, taşma önleyici `overflow-wrap` |
| `data/academic.json` | yeni | Akademik verinin tek kaynağı (aşağıda) |
| `cv.html` | yeni | Erişilebilir HTML CV; EN/TR; “Download PDF” = `window.print()` + A4 baskı CSS’i; `?print=1` otomatik yazdırma; `?lang=`/localStorage |
| `publication.html` | yeni | `?id=` ile kalıcı yayın sayfası; `citation_title`, `citation_author` (çoklu), `citation_publication_date`, `citation_doi`, `citation_pdf_url` (yalnızca doğrulanmışsa), `citation_volume/issue/firstpage/journal_title/language`, canonical güncelleme, `ScholarlyArticle`/`Thesis` JSON-LD, BibTeX/APA |
| `sitemap.xml` | yeni | 17 URL: ana sayfa (hreflang alternatifleriyle), `cv.html`, 15 `publication.html?id=…` |
| `robots.txt` | yeni | Allow + sitemap bildirimi |
| `favicon.ico` | yeni | `/favicon.ico` 404’ünü gidermek için `avatar.png`’den üretildi |
| `README.md` | güncellendi | Yeni mimari, veri kaynağı, sayfalar, dil/tema davranışı |
| `ACADEMIC_CONTENT_AUDIT.md`, `IMPLEMENTATION_REPORT.md`, `MISSING_ACADEMIC_DATA.md`, `VALIDATION_REPORT.md` | yeni | Bu raporlar |

Silinen/birleştirilen: `#skills` bölümü, araştırmadaki kurumsal yazılım notu, eski 4 adımlı araştırma içerikleri, eski ders ve tez kartları (yeni verilerle değiştirildi).

## 3. Bölüm bölüm uygulama

### 3.1 Akademik kimlik
- Kimlik bilgileri doğrulandı: Dr. Mücahit Soylu · Assistant Professor (Dr. Öğretim Üyesi) · Department of Software Engineering / İnönü University · ORCID 0000-0002-4114-1390.
- Hero ve Hakkımda metinleri üçüncü şahıs, bilimsel dille yeniden yazıldı (TR/EN); yazılım geliştirici portföyü, kişisel gelişim/motivasyon ifadeleri kaldırıldı; kurumsal yazılım araştırma alanı olmaktan çıkarıldı.
- **İngilizce varsayılan dil**: `index.html` `lang="en"`, açılış script’i kayıtlı tercih yoksa `en`; `js/main.js` `currentLang()` → URL `?lang=` → localStorage → `en`. Kullanıcının kayıtlı tercihi korunur. `applyLang()` meta description, og:title/og:description ve `document.title`’ı dile göre günceller.

### 3.2 Araştırma alanları (7)
İstenen sınıflandırma uygulandı: AI & ML; Graph ML & GNN; Cybersecurity & CTI; Trustworthy & Explainable AI; LLMs & RAG; Knowledge Graphs & Graph Visualization; Applied Mathematics, Optimization & Algorithms.
Her alan kartında: kısa akademik açıklama, alt araştırma konuları (çipler), ilgili yayınlar, ilgili projeler, açık bilim çıktıları ve **durum etiketi** (`Publication-supported` / `Ongoing research`).
- Yayınla desteklenenler: 1, 2, 3, 6, 7 · Devam edenler (özgün hakemli yayın yok): 4 (Trustworthy & Explainable AI), 5 (LLMs & RAG — COST CA24121, SAFE-Batch çıktısı).
- Kaydırma vitrini 4 görsel adımını korur (mevcut “7” motoru + grafik sahneleri): Applied Mathematics (bölütleme), Graph ML (GNN), Cybersecurity, Knowledge Graphs.

### 3.3 Yayınlar (15 kayıt)
Mevcut `pub-list`/`pub-item` sistemi korunarak geliştirildi:
- Her kayıtta: tam başlık, yazarlar (**M. Soylu kalın**), yıl, dergi/konferans, cilt/sayı/sayfa/makale numarası, DOI (birincil bağlantı = `https://doi.org/…`), Google Scholar (ikincil), tam metin/PDF (doğrulanmışsa), açık erişim durumu ve bağlantısı, indeks + quartile rozeti (kaynak: Akademi Veri Sistemi), atıf (OpenAlex anlık görüntüsü, kaynak notuyla).
- `Details · BibTeX · APA` açılır panelinde: özet (kaynak dilde, varsa), anahtar kelimeler, tür, yıl, dergi, cilt, sayı, sayfa, makale numarası, DOI, OA, indeks/çeyrek, atıf + kaynak; **BibTeX** ve **APA 7** otomatik üretilir; kalıcı sayfa bağlantısı (`publication.html?id=…`).
- Google Scholar birincil bağlantı olarak kullanılmıyor; DOI’siz eski kayıtlarda DergiPark/AVESIS gibi doğrulanmış sayfalar kullanılıyor, o da yoksa Scholar bağlantısı ikincil.
- **Filtreler:** tür butonları (All/Articles/Conference Papers/Theses — mevcut `.filter-btn` bileşeni, sayaçlar veriden) + yıl seçici + araştırma alanı seçici + arama (başlık/yazar/anahtar kelime/dergi). Mevcut filtreleme yeniden yazılmadı; geliştirildi.
- Kategoriler: Journal Articles, Conference Papers, Book Chapters, Preprints, Accepted/In Press, Theses. **Veride Book Chapter, Preprint, Accepted/In Press kaydı yok** → bu kategoriler için buton gösterilmiyor (boş içerik gösterilmez); veri eklenirse `type` alanı ile otomatik görünür.
- Hakem değerlendirmesindeki makaleler yayımlanmış/kabul edilmiş gibi gösterilmedi (böyle bir kayıt veriye eklenmedi).

### 3.4 Seçilmiş yayınlar
- `#selected` bölümü; 5 seçilmiş yayın: C&S 2025 (GAT), IEEE Access 2025 (Hybrid GNN), Chemometrics 2023 (review, 84 atıf), ESWA 2023 (21 atıf), TJST 2026 (güncel).
- Seçim veri dosyasındaki `"selected": true` alanıyla elle yönetilir; kriterler (bilimsel katkı, etki, güncellik, araştırma alanı uyumu) bölüm açıklamasında belirtilir.

### 3.5 Akademik göstergeler
- **İnönü Üniversitesi Akademik Veri Sistemi (resmî):** Makale 9, Bildiri 6, Proje 4, Patent 0, Atıf 122, Google Scholar h-index 5, Scopus h-index 4, WoS h-index 4; yıllara göre yayın [1,1,2,2,0,4,5] ve atıf [0,0,0,9,18,36,59] grafiği (kaynak bağlantısı + “alınma tarihi 2026-12-29”).
- **OpenAlex (ayrı kaynak):** 17 dizinlenen çalışma, 141 atıf, h-index 4, i10-index 4; kaynak bağlantısı ve tarih; kapsam farkı notu.
- **Portal kayıtları (türetilmiş):** 15 kayıt (9 makale, 4 bildiri, 2 tez); SCIE 6, SSCI 0, Q1 6, Q2 0, TR Dizin 2.
- Farklı kaynaklar birbirine karıştırılmadı; her blok kendi kaynak etiketi ve tarihiyle ayrı gösterildi. Aynı yayın farklı kaynaklarda tekrar sayılmadı; veri kaynağı erişilemediğinde mevcut doğrulanmış değerler korunur (statik bölüm).

### 3.6 Projeler
Kategoriler: Funded Research Projects (TÜBİTAK 4004 StartUpLab 2026; Fırat Üniversitesi BAP TEKF.24.09 2024), International Research Collaborations (COST CA24121 — devam ediyor; COST CA18232 — tamamlandı), Ongoing Research (CA24121), Completed Research (CA18232, BAP, TÜBİTAK), **Applied Software Projects** (6 mevcut kurumsal sistem; mevcut karusel ve kartlar korundu).
Her araştırma projesinde: ad, proje no, destekçi/program, görev, başlangıç–bitiş, durum, kısa açıklama, ulusal/uluslararası çip, proje bağlantısı. Başvuru aşamasındaki proje eklenmedi. Proje çıktısı yayın/kod eşleşmeleri doğrulanamadığı için boş bırakıldı (raporda).

### 3.7 Açık bilim ve yeniden üretilebilirlik
`#open-science` bölümü; veriye göre gruplanan 8 doğrulanmış çıktı:
- Research Software (Zenodo: Identifier-Derived Signal…; Mycelium-inspired…)
- Source Code (GitHub: `reproduct`, `mycelium_sigma`)
- Datasets (Zenodo: BENCHMARK-TO-DEPLOYMENT GAPS…)
- Reproducibility Packages (Zenodo: Metadata Dependence…; Mendeley Data: TRACS)
- Supplementary Materials (Zenodo: SAFE-Batch…)
Her kartta tür, başlık, yazarlar, yayımcı, yıl, DOI/URL, kısa açıklama, anahtar kelimeler, kalıcı bağlantı. Lisans/sürüm bilgisi veri kaynağında doğrulanamadığı için gösterilmedi (DOI sayfasına yönlendirilir) — raporda eksik olarak işaretlendi. Kod/veri/DOI uydurulmadı; tümü OpenAlex/GitHub kayıtlarından.

### 3.8 Araştırma altyapısı
Research altında “Research & Computing Infrastructure” (6 kapasite: GPU destekli yapay zekâ hesaplama ortamı; dağıtık deney ortamları; yerel ve cihaz üzeri yapay zekâ araştırmaları; LLM değerlendirme; otomatik deney/benchmark; yeniden üretilebilir ortamlar). Donanım markası, adı veya sayısı belirtilmez; “kişisel araştırma altyapısı, resmî üniversite laboratuvarı değildir” uyarısı görünür.

### 3.9 Akademik faaliyetler
`#activities`: Editörlük (Journal of Computer Science — Editörler Kurulu, 2025–2026), Kongre (9. IDAP 2025 — Düzenleme Kurul Üyesi), Hakemlik (7 dergi; yalnızca dergi/ISSN/dönem/indeks — gizli hakemlik bilgisi yok), Uluslararası Çalışma Grupları (COST CA18232 WG4; COST CA24121). Veri bulunmayan kategoriler (Invited Talks, Seminars, Awards, Professional Memberships, Scientific Committees) gösterilmedi.

### 3.10 Öğretim
2025–2026 güncel dersleri resmî kayıtlardan: **YZL109 Bilgisayar Sistemlerine Giriş** (açıklama + ders sayfası bağlantısı) ve **YZL133 (S) Bilim Tarihi**. Ders kataloğu: lisans (YZL/BİL/BİLP) ve lisansüstü (YM/SB) ayrı kartlarda, kod + ad + yıl + ilgili ders sayfası bağlantısıyla. Potansiyel lisansüstü araştırma konuları + e-posta bağlantısı eklendi; resmî danışmanlık/öğrenci bilgisi eklenmedi.

### 3.11 Eğitim ve deneyim
Eğitim resmî Akademi/AVESIS kayıtlarına göre güncellendi (2019–2025 Doktora; 2010–2012 YL Tezli; 2008–2010 YL Tezsiz; 2003–2007 Lisans). Tez kartları `publications` içindeki iki tez kaydından (özetle) üretiliyor. Deneyim 4 kayıt (Akademi + doğrulanmış eski kayıtlar).

### 3.12 Akademik iş birlikleri
Research altında 5 kart: uluslararası ağlar (COST), ulusal iş birlikleri (BAP, TÜBİTAK), üniversite–sanayi (İMLEÇ A.Ş. 2013–2016), disiplinler arası araştırma (JES 2026 malzeme/enerji; ESWA 2023 dil/eğitim; graf teorisi–matematik), **Potansiyel** etiketli iş birliği konuları. Gerçekleşmiş ve potansiyel açıkça ayrıldı.

### 3.13 Akademik CV
- `cv.html`: erişilebilir HTML (semantik başlıklar, listeler, `<h1>`), EN/TR dil değiştirici, “Download PDF” butonu = `window.print()` (tarayıcı “PDF olarak kaydet”); A4 baskı CSS’i (üst menü/butonlar gizli, sayfa kesme kuralları). `?print=1` otomatik yazdırma.
- İçerik: unvan/kurum/iletişim, araştırma alanları, eğitim, akademik deneyim, yayınlar (APA 7 biçiminde, indeks/çeyrek etiketli), araştırma + uygulamalı projeler, öğretim, akademik faaliyetler, iletişim. Ödüller/üyelikler veri olmadığı için bölüm yok (raporda).
- Hakkımda bölümünde “Academic CV (HTML)” ve “Download CV as PDF” butonları; footer’da CV ikonu.
- Mevcut bir PDF üretim altyapısı olmadığı için PDF, tarayıcı yazdırma akışıyla üretilir (sunucu taraflı PDF yok).

### 3.14 Akademik haberler
`#news`: doğrulanmış kayıtlardan otomatik türetilen 12 gelişme (2026–2024). Kaynaklar: yayınlar (yıl ≥ 2023), 2024+ başlayan araştırma projeleri, editörlük, kongre düzenleme kurulu, 2026 açık bilim çıktıları (tam tarihli). Tarihe göre azalan sıralı; zaman çizelgesi bileşeni (`timeline`) kullanılır; gerçekleşmemiş etkinlik gösterilmez.

### 3.15 Profil bağlantıları
Doğrulananlar (hero pills + iletişim + JSON-LD `sameAs`): ORCID, Google Scholar, OpenAlex (yeni), Scopus, Web of Science, YÖKSİS, İnönü Üniversitesi Akademik (yeni), AVESIS (yeni), GitHub, LinkedIn (mevcut; otomatik doğrulama engelli).
Eklenmeyen: ResearchGate (doğrulanmış URL yok; aday URL 403) — `MISSING_ACADEMIC_DATA.md`.

### 3.16 Menü ve içerik organizasyonu
Menü: Home · Research · Publications · Projects · Open Science · Teaching · Academic Activities · About & CV · Contact. Görsel menü tasarımı korundu; 9 öğe için yatay padding küçültüldü ve mobil (hamburger) menü eşiği `≤1100px`’e alındı (daha dar ekranlarda taşma olmaması için). Bölüm sırası menüyle uyumlu: Research → Publications (+ metrikler) → Selected Publications → Academic News → Projects → Open Science → Teaching → Academic Activities → About & CV → Education → Experience → Contact. `#education`, `#experience` nav gözlemcisinde “About & CV”ye; `#selected`, `#news` “Publications”a bağlandı. Mobil menü açma/kapama ve responsive davranış korundu.

### 3.17 SEO
- `index.html` head: akademik title/description (EN; TR’de JS günceller), canonical `https://mucahit.org/`, `hreflang` (en → `?lang=en`, tr → `?lang=tr`, x-default), OG (profile, title, description, url, image, locale/locale:alternate), theme-color, favicon.
- JSON-LD `@graph`: Person (jobTitle, affiliation, identifier ORCID, knowsAbout 7 alan, sameAs), ProfilePage (inLanguage, dateModified, mainEntity), 13 ScholarlyArticle + 2 Thesis (başlık, yazarlar, yıl, DOI, dergi, keywords, abstract).
- `publication.html`: `citation_title`, `citation_author` (çoklu, sıralı), `citation_publication_date`, `citation_doi`, `citation_pdf_url` (yalnızca doğrulanmış PDF varsa), `citation_volume`, `citation_issue`, `citation_firstpage`, `citation_journal_title`, `citation_language`; canonical kendi permalink’ine; ScholarlyArticle JSON-LD.
- `sitemap.xml` (17 URL; ana sayfa hreflang alternatifleriyle), `robots.txt`.
- Mevcut URL’ler bozulmadı (tek sayfa + hash’ler korundu); yeni sayfalar eklendi.

### 3.18 Otomasyon / sürdürülebilirlik
- Veri güncellemesi: `data/academic.json` düzenlenir → tüm bölümler, CV ve yayın sayfaları güncellenir. Seçilmiş yayınlar `selected` alanıyla yönetilir.
- OpenAlex/Crossref/ORCID’den otomatik veri çekme, bu uygulamada tek seferlik bir Python üretim betiği ile yapıldı (depoya dahil edilmedi); sayfa çalışma zamanında API çağırmaz (oran sınırı/anahtar riski yok). Gelecekte isteğe bağlı bir GitHub Actions/CI betiği `data/academic.json`’u yenileyebilir (bkz. rapor “manuel işlemler”).
- API anahtarları frontend’de yok; ücretli servis yok.

## 4. Tasarımın korunması

- Mevcut renk paleti, tipografi ölçeği, tema değişkenleri, kart/buton/çip/zaman çizelgesi/yayın/timeline/proje karuseli stilleri **değiştirilmedi**.
- CSS’te yapılan tek mevcut-kural değişikliği: menü bağlantı yatay padding’i (`.62rem → .46rem`) ve `ul` gap’i (`.1rem → .05rem`) + mobil menü eşiği (≤1100px). Gerekçe: 9 öğeli yeni menünün taşmaması.
- Yeni içerik bileşenleri mevcut tasarım diliyle uyumlu yardımcı sınıflarla (ek CSS bloğu, mevcut değişkenler) eklendi; mevcut sınıfların kurallarına dokunulmadı.
- Animasyonlar (hero “7” parçacık sahnesi, araştırma grafları, reveal, scroll-words, timeline çizgisi, karusel, tema/language geçişleri) aynen çalışıyor.
- Profil fotoğrafı (`images/avatar.png`) ve hero görsel dili korundu.

## 5. Manuel olarak tamamlanması gereken işlemler

1. `MISSING_ACADEMIC_DATA.md` içindeki eksik/çelişkili kayıtların sahibi tarafından doğrulanması (tez yılı, sayfa aralığı, JES yılı, JCR değerlendirme yılı, ResearchGate profili vb.).
2. Eksik özetler (Elsevier makaleleri 4 adet), lisans/sürüm bilgileri, proje–yayın eşleştirmeleri gibi alanların istenirse eklenmesi.
3. CV PDF’nin sunucu taraflı üretimi isteniyorsa (mevcut altyapı yok) ayrı bir araç eklenmesi; şu anda tarayıcı yazdırma (“Download PDF”) ile çalışır.
4. `academic-update` dalının gözden geçirilip main’e alınması ve push/deploy kararı (bu çalışmada push/deploy yapılmadı).
5. İsteğe bağlı: `data/academic.json`’u periyodik güncelleyecek zamanlanmış bir betik/CI eklenmesi.
