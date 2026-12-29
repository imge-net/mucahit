# Academic Content Audit — mucahit.org

Tarih: 2026-12-29 · Dal: `academic-update` · Kaynak kod incelendi: `index.html`, `css/style.css`, `js/main.js`, önceki `README.md`

## 1. Mevcut durum envanteri (önce)

| Bölüm | Önceki içerik | Sorun / Karar |
|---|---|---|
| Hero | “Graf teorisi, geometrik derin öğrenme ve siber güvenlik alanlarında araştırma yürütüyor; üniversitenin kurumsal otomasyon sistemlerini uçtan uca kendisi geliştiriyor.” | Yazılım geliştirici portföyü vurgusu; kurumsal otomasyon araştırma alanı gibi konumlandırılmış → akademik üçüncü şahıs anlatımla değiştirildi |
| Hakkımda | “Merhaba, ben …”, “Akademi ile sanayiyi birleştiren bir yazılım mühendisi”; kartlardan biri “Yazılım Geliştirme / Jakarta EE, PostgreSQL, Fedora” | Portföy dili ve kişisel gelişim ifadeleri kaldırıldı; kart “Açık Bilim ve Altyapı”ya dönüştürüldü |
| Araştırma | 4 adım (Graf Teorisi, GNN, Siber Güvenlik, Graf Görselleştirme) + “Kurumsal Yazılım” notu | Yeni 7’li araştırma alanı sınıflandırması eklendi; kurumsal yazılım araştırmadan çıkarıldı → Applied Software Projects |
| Yayınlar | 14 kayıt; Google Scholar’a birincil bağlantı; kısmi meta (yıl, dergi, cilt, rozet, atıf); filtre yalnızca tür bazlı | DOI/OpenAlex ile zenginleştirildi (15 kayıt); Google Scholar ikincil; gelişmiş filtre; BibTeX/APA/ayrıntı paneli eklendi |
| Seçilmiş yayınlar | Yok | Yeni bölüm (5 seçilmiş yayın, `selected` alanıyla yönetilir) |
| Akademik haberler | Yok | Yeni bölüm; doğrulanmış kayıtlardan otomatik türetilir |
| Projeler | 6 kurumsal sistem tek başlıkta, kategorisiz | “Applied Software Projects” kategorisinde korundu; üstüne 4 araştırma projesi (2 COST, 1 TÜBİTAK, 1 BAP) resmî kayıtlardan eklendi |
| Yetenekler (`#skills`) | Teknolojiler & Yetkinlikler (programlama dilleri, Jakarta EE, araçlar, işletim sistemleri) | Bölüm tamamen kaldırıldı; teknolojiler yalnızca proje kartlarında |
| Dersler | 2 ders (2025–2026 başlığı altında; biri 2021 kaydı) + açıklama | Güncel dönem (2025–2026) resmî kayıtlardan doğrulandı; 15 ders kaydı yıl/düzey bazında listelendi; potansiyel lisansüstü konular eklendi |
| Eğitim | Zaman çizelgesi (2016–2018 YL dahil) + 2 tez kartı (uzun açıklamalar, tutarsız tez başlığı) | Resmî kayıtlarla güncellendi: 2019–2025 Doktora, 2010–2012 YL (Tezli, Topoloji), 2008–2010 YL (Tezsiz, Matematik Eğitimi), 2003–2007 Lisans. Tez kartları tez özetleriyle değiştirildi |
| Deneyim | 4 kayıt (2025– Dr. Öğr. Üyesi, 2008– Yazılım Geliştirici, 2010–2025 Öğretim Görevlisi [Bilgisayar Programcılığı], 2012–2016 İmleç) | Korundu; resmî Akademik Veri Sistemiyle çapraz doğrulandı |
| İletişim | “Birlikte çalışalım.” + profil bağlantıları (5) | Akademik dile çevrildi; OpenAlex, İnönü Akademik ve AVESIS bağlantıları eklendi |
| Menü | Hakkımda, Araştırma, Yayınlar, Eğitim, Deneyim, Dersler, Projeler, İletişim | Yeni yapı: Home, Research, Publications, Projects, Open Science, Teaching, Academic Activities, About & CV, Contact |
| Varsayılan dil | Tarayıcı diline göre (TR öncelikli) | İngilizce varsayılan; kayıtlı tercih korunur; `?lang=tr|en` desteği |
| SEO | Person JSON-LD, OG, meta description | Person + ProfilePage + 15 ScholarlyArticle/Thesis JSON-LD, canonical, hreflang, sitemap, robots, kalıcı yayın sayfası (citation_* meta) |

## 2. Kaldırılan içerikler

- `#skills` bölümü (Teknolojiler & Yetkinlikler): programlama dilleri, Jakarta EE/Backend, AI & Data, Araçlar & Platformlar listeleri
- Araştırma bölümündeki “Kurumsal Yazılım” notu (araştırma alanı sıfatıyla)
- Hakkımda’daki “Yazılım Geliştirme” kartı ve portföy ifadeleri
- Hero’daki kurumsal otomasyon vurgusu
- Eski 4 adımlı araştırma metinleri (yeni 7 alanlı sınıflandırma lehine)
- Eski ders kartları (2 ders; 2025–2026 başlığı altında 2021 tarihli ders dahil)
- Eski Eğitim zaman çizelgesi kayıtları (2016–2018 YL, 2008–2010 “Öğretmenlik Programı”)
- Uzun tez açıklamaları (özetlerle değiştirildi)
- Eski “2018 Yüksek Lisans Tezi” kartı (AVESIS’teki 2016 tez kaydıyla değiştirildi)

## 3. Taşınan içerikler

- 6 kurumsal yazılım projesi → Projects → **Applied Software Projects**
- Eski teknoloji bilgileri → yalnızca ilgili proje kartlarındaki `chip`’lerde
- 2 tez → Publications (Theses) ve Education (tez kartları) içinde tek veri kaynağından
- Profil bağlantıları (ORCID, Scholar, Scopus, WoS, YÖKSİS) korundu; GitHub/LinkedIn ikonları korundu

## 4. Eklenen akademik bölümler

- **Selected Publications** (`#selected`) — 5 seçilmiş yayın; seçim `data/academic.json` içindeki `selected` alanıyla yönetilir
- **Academic News** (`#news`) — yayın/proje/etkinlik/açık bilim kayıtlarından otomatik türetilmiş 12 gelişme
- **Academic Metrics** (Publications bölümü içinde) — resmî Akademik Veri Sistemi, OpenAlex ve portal kayıtları ayrı kaynak etiketleriyle
- **Open Science & Reproducible Research** (`#open-science`) — 8 doğrulanmış çıktı (Zenodo, Mendeley Data, GitHub)
- **Research & Computing Infrastructure** (Research içinde) — 6 kapasite, kişisel altyapı uyarısıyla
- **Research Collaborations** (Research içinde) — uluslararası, ulusal, sanayi, disiplinler arası ve potansiyel ayrımıyla
- **Academic Activities** (`#activities`) — editörlük, kongre düzenleme kurulu, hakemlik (7 dergi), uluslararası çalışma grupları
- **Academic CV** — `cv.html` (erişilebilir HTML + yazdır/PDF) ve Hakkımda bölümünde CV bağlantıları
- **Kalıcı yayın sayfaları** — `publication.html?id=…` (citation_* meta + ScholarlyArticle JSON-LD)
- **7 araştırma alanı** — her biri açıklama, alt konu çipleri, ilgili yayın/proje/açık bilim çıktıları ve durum etiketiyle

## 5. Güncellenen bilgiler (doğrulama sonuçları)

| Bilgi | Önce | Doğrulanan / Yeni | Kaynak |
|---|---|---|---|
| Yayın sayısı | 14 | **15** (9 makale, 4 bildiri, 2 tez) — 2012 ICE bildirisi eklendi | Akademi + AVESIS + OpenAlex |
| IEEE Access 2025 çeyreği | Q2 | **Q1** | Akademi Veri Sistemi (Uluslararası makale listesi) |
| Fırat Üniversitesi Fen Bilimleri Dergisi 2022 | “TR Dizin” rozeti | **Ulusal Hakemli Dergi** (Akademi: “Diğer Ulusal Hakemli Dergi”) | Akademi |
| QR Algoritması makalesi yazar sırası | M. Soylu, R. Das | **M. Soylu, R. Daş** (Akademi sırası; OpenAlex ters sıralıyor — rapora not) | Akademi |
| EEBES 2011 yazar listesi | M. Sülü, K. İnce, N. Alpaslan, O. Boy, A. Karcı, İ. İçen | **M. Soylu, K. İnce, N. Alpaslan, O. Boy, İ. İçen** (Akademi + AVESIS) | Akademi + AVESIS |
| QR Algoritması sayfa aralığı | 207–218 | 207–218 (Akademi + OpenAlex); AVESIS 159–170 diyor → çelişki raporda | Akademi + OpenAlex |
| Eğitim: Yüksek Lisans | 2016–2018 Matematik (Topoloji) | **2010–2012 YL (Tezli), Matematik (Topoloji)**; 2008–2010 YL (Tezsiz), Matematik Eğitimi | Akademi + AVESIS |
| İletişim | 5 profil bağlantısı | 8 doğrulanmış bağlantı (+ OpenAlex, İnönü Akademik, AVESIS) | curl/API kontrolleri |
| Yayın bağlantıları | Google Scholar (birincil) | **DOI / yayınevi sayfası (birincil)**; Scholar ikincil; PDF bağlantıları | OpenAlex/Crossref |
| Atıf sayıları | Google Scholar (site kaydı) | **OpenAlex anlık görüntüsü (2026-12-29)**; kaynak notta belirtilir | OpenAlex |
| Dersler | 2 ders (2025–2026) | **2025–2026: YZL109 Bilgisayar Sistemlerine Giriş, YZL133 (S) Bilim Tarihi**; arşivde 13 ders kaydı (lisans/lisansüstü) | Akademi Dersler sekmesi |
| Kurumsal iletişim metni | “Birlikte çalışalım.” | “İş birliği yapalım.” / “Let’s collaborate.” + akademik iletişim metni | editöryal |
| Varsayılan dil | TR (tarayıcı dili) | **EN** (kayıtlı tercih korunur) | gereksinim |

### Yeni doğrulanmış kayıtlar
- 2012: “Computer and Computation Modeling the Relations between Countries with Graph Theory and Possible Separations” (9th International Conference on Electronics, Ankara) — AVESIS
- 4 araştırma projesi: COST CA24121 (KGELL, 2025–2029, devam ediyor), COST CA18232 (2019–2023, tamamlandı), TÜBİTAK 4004 StartUpLab (2026, tamamlandı), Fırat Üniversitesi BAP TEKF.24.09 (2024, tamamlandı) — Akademi Projeler sekmesi
- 8 editörlük/hakemlik kaydı + 1 kongre düzenleme kurulu üyeliği — Akademi Kongre/Editörlük sekmeleri
- 6 Zenodo/Mendeley açık bilim çıktısı — OpenAlex (DOI)
- 2 GitHub kaynak kodu deposu (`reproduct`, `mycelium_sigma`) — GitHub API açıklamaları

## 6. Çelişkili / düzeltilmesi gereken kayıtlar (rapora bağlandı)

Ayrıntılar `MISSING_ACADEMIC_DATA.md` içinde. Öne çıkanlar:

1. **Tez yılı / eğitim tarihi çelişkisi:** Akademi + AVESIS eğitim kaydı YL 2010–2012; AVESIS tez kaydı 2016 (“İkinci Dünya Savaşı…”). Eski sitede tez başlığı farklıydı (2018 kartı). Sayfada eğitim Akademi’ye göre, tez AVESIS kaydına (2016) göre gösteriliyor.
2. **QR makalesi sayfa aralığı:** Akademi/OpenAlex 207–218; AVESIS 159–170.
3. **JES 2026 iki makale:** Akademi/DOI yılı 2026; Crossref issue tarihi ve ORCID 2027-01 gösteriyor. Sayfada 2026 kullanıldı.
4. **IEEE Access çeyreği:** Akademi Q1; eski sitede Q2 yazıyordu → Akademi esas alındı.
5. **Atıf sayıları:** Eski sitedeki Google Scholar sayıları ile OpenAlex anlık görüntüsü farklı (ör. Chemometrics 88 → 84; ESWA 19 → 21); karışıklık olmaması için tek kaynak (OpenAlex) kullanıldı.

## 7. Kullanılan veri kaynakları (alınma tarihi 2026-12-29)

| Kaynak | Ne için | Erişim |
|---|---|---|
| İnönü Üniversitesi Akademik Veri Sistemi | Eğitim, deneyim, dersler, makaleler, bildiriler, projeler, editörlük/hakemlik, kongre, metrikler, yıllık yayın/atıf | https://akademi.inonu.edu.tr/mucahit (tarayıcı ile sekmeler) |
| AVESIS | Eğitim/tez çapraz kontrolü, bildiriler, sayfa aralığı | https://avesis.inonu.edu.tr/mucahit.sulu |
| ORCID | Kimlik, yayın DOI listesi | https://orcid.org/0000-0002-4114-1390 (API) |
| OpenAlex | DOI, açık erişim, atıf, yazar adları, anahtar kelimeler, özetler, Zenodo/Mendeley kayıtları, metrikler | https://api.openalex.org (yazar A5053141674) |
| Crossref | Yayın yılı/cilt/makale numarası doğrulaması | https://api.crossref.org |
| GitHub | Kaynak kodu depoları | https://api.github.com/users/imge-net/repos |
| Eski site kaydı | Yalnızca hâlâ doğrulanabilir kalan kayıtlar (İmleç A.Ş., Bilgi İşlem, uygulamalı yazılım projeleri, ders açıklamaları) | önceki `index.html` |
