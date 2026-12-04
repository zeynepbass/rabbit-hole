# RABBIT HOLE

**Merakın haritası.** *Merakını izle, bilgi evrenini keşfet.*

RABBIT HOLE, merak ettiğin bir konudan başlayarak bağlantılı fikirleri keşfedebildiğin ve kendi kişisel bilgi evrenini oluşturabildiğin interaktif bir bilgi keşif platformudur. Bir konu bir yıldız, her bağlantı bir yörüngedir:

```
Psikoloji → Bilişsel Önyargılar → Karar Verme → Davranışsal Ekonomi → İnsan Davranışı
```

Kullanıcı yalnızca içerik okumaz: haritasını kendisi kurar, fikirleri anlamlı ilişkilerle bağlar ve keşif yolculuğunu adım adım görselleştirir.

**Canlı demo:** [zeynepbass.github.io/rabbit-hole/](https://zeynepbass.github.io/rabbit-hole/)

![Açılış sayfası](docs/screenshots/landing.jpg)

> **Prototip notu:** Bu sürümde gerçek bir sunucu yoktur. Kimlik doğrulama ve tüm veriler **mock** servis katmanı üzerinden yalnızca tarayıcının `localStorage` alanında saklanır. Ayrıntılar için [Mock veri ve backend durumu](#mock-veri-ve-backend-durumu) bölümüne bak.

---

## İçindekiler

- [Kısaca](#kısaca)
- [Projenin amacı](#projenin-amacı)
- [Özellikler](#özellikler)
- [Ekran görüntüleri](#ekran-görüntüleri)
- [Teknolojiler](#teknolojiler)
- [Mimari](#mimari)
- [Klasör yapısı](#klasör-yapısı)
- [Kurulum](#kurulum)
- [Geliştirme ve test komutları](#geliştirme-ve-test-komutları)
- [Mock veri ve backend durumu](#mock-veri-ve-backend-durumu)
- [Bilinen eksiklikler](#bilinen-eksiklikler)
- [Lisans](#lisans)

## Kısaca

**Ne işe yarar?** Merak ettiğin bir konuyu tek başına bırakmak yerine onunla bağlantılı fikirleri bulmanı, bunları kendi bilgi haritanda toplamanı ve öğrenme yolculuğunu görsel olarak takip etmeni sağlar.

**Nasıl çalışır?** Her harita bir bilgi grafıdır: konular, kavramlar, sorular ve kaynaklar düğümlerle; aralarındaki ilişkiler (*içerir, yol açar, sorgular…*) bağlantılarla gösterilir. Keşif kataloğu her konu için ilişkili yeni konular önerir; seçtiğin her öneri yolculuğuna yeni bir durak olarak eklenir. Tüm veriler bu prototipte tarayıcında (`localStorage`) saklanır.

**Nasıl kullanılır?**

1. Uygulamayı aç ve demo hesabıyla (`demo@rabbithole.app` / `merak-2026`) giriş yap ya da yeni hesap oluştur.
2. Ana panelden **Boş harita (N)**, **Bir sorudan başla (Q)**, **Kaynaktan oluştur (R)** veya **Yolculuk başlat (J)** seçeneklerinden birini seç.
3. Editörde **N** ile düğüm ekle, tutamaktan sürükleyerek ya da **C** ile bağlantı kur, ilişki türünü seç; düğüme tıklayınca açılan panelden not ve kaynak ekle.
4. **Keşif** sayfasında bir konudan başlayıp önerilerle zinciri uzat, beğendiğin konuları haritana ekle.
5. Haritanı **Herkese açık** yaparak yayınla; **Keşfet** sayfasında başkalarının bilgi evrenlerinde gez.

Değişiklikler otomatik kaydedilir; **⌘K** ile komut paletini açarak her yere hızlıca ulaşabilirsin.

## Projenin amacı

Not alma uygulamaları bilgiyi listeler; RABBIT HOLE ise bilginin **nasıl birbirine bağlandığını** görünür kılar. Amaç:

- Merakı tek bir konudan başlatıp ilişkili fikirlere doğru genişletmek,
- Kişisel bir bilgi grafı kurmak (konular, kavramlar, sorular, keşifler, kaynaklar),
- Keşif yolculuklarını kaydetmek ve hikâye gibi yeniden izleyebilmek,
- Başkalarının yayınladığı bilgi evrenlerinde gezinmek.

## Özellikler

### Bilgi grafı editörü (React Flow)
Gerçek bir düğüm editörü; statik bir SVG değildir.

- **Düğümler:** oluşturma (N, çift tık, bağlam menüsü), satır içi adlandırma (E / çift tık), düzenleme, silme (⌫, toast ile geri alma), sürükleme, tekli ve çoklu seçim (Shift / seçim kutusu).
- **Altı düğüm türü**, renk *ve* şekille ayrışır: Ana konu, Alt konu, Kavram, Soru, Keşif, Kaynak.
- **Bağlantılar:** tutamaktan sürükleyerek ya da bağlantı modunda (C) iki düğüme dokunarak; ardından ilişki türü seçimi: *İçerir, Yol açar, İlişkili, Sorgular, Kaynaklanır*. Kendine bağlantı ve (her iki yönde) yinelenen bağlantılar engellenir.
- **Detay paneli:** başlık, açıklama, ilişkili konular, notlar, kişisel düşünce, kaynaklar, tür/boyut/durum, tarih bilgileri. Mobilde alt sayfa olarak açılır.
- Bağlam menüsü (sağ tık; dokunmatikte uzun basış), hızlı eylem çubuğu, graf içi arama (⌘F, Enter ile eşleşmeler arasında gezinme), odak modu (F), zoom/pan, ekrana sığdır (⇧1), mini harita, tür lejantı, anlamsal yakınlaştırma (uzaklaştıkça yalnızca ana ve alt konu etiketleri).
- **Geri al / yinele** (⌘Z / ⇧⌘Z, 100 adım; sürükleme tek adım sayılır).
- **Kaydetme:** 800 ms gecikmeli otomatik kayıt, ⌘S, kayıt durumu göstergesi, kaydedilmemiş değişiklikte sayfadan çıkış uyarısı, "kayıtlı sürümü yeniden yükle".
- **JSON dışa/içe aktarma** (Zod ile doğrulanır, içe aktarma geri alınabilir).
- Başkalarının herkese açık haritaları **salt okunur** açılır; "Kopyala ve düzenle" ile kendi taslağına kopyalanır.
- **Erişilebilir alternatif:** klavyeyle gezilebilen, türlere göre gruplanmış konu listesi (L).

### Keşif (Discovery)
- 40'a yakın konudan oluşan, ilişki türü ve gerekçe içeren keşif kataloğu.
- Keşif yolculuğu ekranı: ilerleme çubuğu, ilişki etiketli yol görselleştirmesi, yan dallar, ilişkili kavramlar, duraktaki kaynak, "sonraki olası keşifler", ←/→ ile gezinme.
- Zinciri genişletme: bir öneriyi seçmek yolculuğa yeni durak ekler.
- Keşfedilen konuyu bir haritaya ekleme (önceki durağa "yol açar" bağlantısıyla).
- Keşif geçmişi (filtrelenebilir zaman çizelgesi) ve geçmişe dayalı gerekçeli öneriler ("Çünkü *Entropi* konusunu keşfettin").

### Ana panel
Kişisel karşılama, kısayollu dört hızlı eylem (Boş harita **N**, Bir sorudan başla **Q**, Kaynaktan oluştur **R**, Yolculuk başlat **J**), tüm haritaların tek gökyüzünde göründüğü "Senin evrenin" paneli, 15 haftalık etkinlik ısı haritası, son haritalar, son keşifler, önerilen keşifler, son gezilen ve favori konular, ⌘K komut paleti.

### Haritalarım
Oluşturma, bilgileri düzenleme, kopyalama, silme (etkiyi sayıyla anlatan onay modalı); başlık, açıklama, kategori, görünürlük (Herkese açık / Özel / Taslak), kapak (tasarım paketindeki 8 kapak ya da üretken takımyıldız); sekmeler, arama, sıralama, ızgara/liste görünümü; düğüm/bağlantı sayısı ve tarih bilgileri.

### Konular
Haritalardan bağımsız kişisel konu kütüphanesi: oluşturma, düzenleme, silme, favori, kategori/tür/arama filtreleri, detay sayfası, konular arası (simetrik) bağlantı kurma ve kaldırma.

### Keşfet
Haftanın evreni, popüler/yeni haritalar, kategori filtreleri, arama, sıralama, öne çıkan konular, öne çıkan yaratıcılar, örnek keşif yolculukları.

### Profil ve kimlik doğrulama
- Profil: takımyıldız kapak, avatar (yükleme + 256 px'e kırpma ya da üretken avatar), biyografi, konum, web sitesi, istatistikler, yayınlanan haritalar, keşif geçmişi, favori keşifler; herkese açık yaratıcı profilleri.
- Kayıt (kullanıcı adı müsaitlik kontrolü, şifre gücü ve kural listesi), giriş, çıkış, şifremi unuttum, şifre sıfırlama; React Hook Form + Zod ile alan düzeyinde hata mesajları; korumalı rotalar ve güvenli yönlendirme.

### Duyarlı tasarım ve erişilebilirlik
- Kenar çubuğu (≥1024) → ikon rayı (768–1023) → alt sekme çubuğu (<768).
- Mobil graf editörü küçültülmüş masaüstü değildir: başparmak bölgesinde araç yuvası, alt sayfa detay paneli, uzun basışla menü, dokunma hedefleri ≥44 px.
- "İçeriğe geç" bağlantıları, anlamsal landmark'lar, görünür odak halkası, ekran okuyucu metinleri, `aria-live` durum bildirimleri, `prefers-reduced-motion` desteği.

## Ekran görüntüleri

Görüntüler doğrudan çalışan uygulamadan alınmıştır.

| Ana panel | Bilgi grafı editörü |
|---|---|
| ![Ana panel](docs/screenshots/dashboard.jpg) | ![Bilgi grafı editörü](docs/screenshots/knowledge-graph.jpg) |
| **Keşif yolculuğu** | **Keşfet** |
| ![Keşif yolculuğu](docs/screenshots/discovery-journey.jpg) | ![Keşfet](docs/screenshots/explore.jpg) |
| **Haritalarım** | **Giriş** |
| ![Haritalarım](docs/screenshots/my-maps.jpg) | ![Giriş](docs/screenshots/login.jpg) |

| Mobil graf editörü | Mobil ana panel |
|---|---|
| <img src="docs/screenshots/mobile-graph.jpg" alt="Mobil graf editörü: seçili düğümün detayları alt sayfada" width="280"> | <img src="docs/screenshots/mobile-dashboard.jpg" alt="Mobil ana panel ve alt sekme çubuğu" width="280"> |

## Teknolojiler

| Alan | Teknoloji |
|---|---|
| Çatı | React 19, TypeScript (strict), Vite 8 |
| Stil | Yalnızca Tailwind CSS 4 sınıfları; shadcn/ui yapısında (`components.json`, `src/components/ui`) Radix UI bileşenleri. Ayrı bir CSS dosyası yok: `src/index.css` yalnızca Tailwind v4'ün yapılandırma dosyasıdır (`@theme` tokenları, `@utility` tipografi yardımcıları). React Flow'un kendi `base.css` dosyası kütüphane gereği içe aktarılır. |
| Graf | @xyflow/react (React Flow) v13 |
| Yönlendirme | React Router 7 (rota bazlı lazy loading) |
| Veri | TanStack Query 5, Zustand 5 (graf editörü durumu) |
| Formlar | React Hook Form + Zod 4 |
| İkon / bildirim | Lucide React, Sonner |
| Test | Vitest 5, Testing Library, jsdom |
| Kod kalitesi | ESLint 10 (typescript-eslint, react-hooks, react-refresh) |

## Mimari

**Feature-Based Architecture + Atomic Design** birlikte kullanılır:

- `components/atoms → molecules → organisms`: tasarım sistemine ait, özellikten bağımsız yeniden kullanılabilir parçalar (Button, Input, NodeShape, Avatar → FormField, ConfirmDialog, Constellation → AppSidebar, CommandPalette).
- `features/*`: her özellik kendi sayfalarını, bileşenlerini, TanStack Query kancalarını (`api.ts`) ve şemalarını barındırır.
- `services/*`: tek veri erişim noktası. Bileşenler `localStorage`'a hiçbir zaman doğrudan dokunmaz; gerçek bir API geldiğinde yalnızca bu katman değişir.
- **Graf editörü durumu** (`features/knowledge-graph/store`) Zustand ile tutulur: düğüm/bağlantı CRUD, bağlantı doğrulama, geçmiş (undo/redo), arama ve odak hesapları. Saf yardımcılar `graph-ops.ts` içindedir ve ayrıca test edilir.
- **Performans:** özel düğüm/bağlantı bileşenleri `memo`'lu; her düğüm yalnızca kendisini ilgilendiren durumu seçici (selector) ile dinler (vurgu, arama, odak), böylece bir seçim yalnızca etkilenen düğümleri yeniden çizer. 150+ düğümde görünür olmayan öğeler çizilmez; yakınlaştırma eşikleri etiketleri gizler. 1.200 düğümlük grafikte toplu işlemler testle sınanır.

## Klasör yapısı

```
src/
├── app/                 # Router, sağlayıcılar (QueryClient, Tooltip, Toaster), hata/404 sayfaları
├── components/
│   ├── atoms/           # Button, Input, Chip, Kbd, Logo, Avatar, NodeShape, Spinner
│   ├── molecules/       # FormField, ConfirmDialog, SegmentedControl, Constellation, durum görünümleri
│   ├── organisms/       # AppLayout, AppSidebar, IconRail, MobileTabBar, CommandPalette
│   └── ui/              # Radix tabanlı dialog, dropdown-menu, tabs, tooltip, toaster
├── features/
│   ├── auth/            # Giriş, kayıt, şifre sıfırlama, RequireAuth
│   ├── dashboard/       # Ana panel, evren gökyüzü, ısı haritası, hızlı eylemler
│   ├── knowledge-graph/ # React Flow editörü: store, kancalar, düğüm/bağlantı bileşenleri
│   ├── knowledge-maps/  # Haritalarım, harita formu, kapaklar
│   ├── topics/          # Konu kütüphanesi ve detay sayfası
│   ├── connections/     # Konular arası bağlantı yönetimi
│   ├── discovery/       # Keşif konusu, yolculuklar, geçmiş, haritaya ekleme
│   ├── explore/         # Keşfet sayfası
│   ├── profile/         # Profil, yaratıcı profilleri, profil düzenleme
│   └── landing/         # Açılış sayfası
├── services/            # Mock API: auth, maps, graph, topics, discovery, stats (+ testler)
├── data/                # Seed verisi, keşif kataloğu, örnek "Psikoloji" grafı
├── hooks/               # useHotkey, useMediaQuery
├── lib/                 # Biçimlendirme, graf türü meta verisi, takımyıldız üreteci, yardımcılar
├── types/               # Alan ve graf tipleri
└── test/                # Test kurulumu ve render yardımcıları
public/                  # Tasarım paketinden gelen kapaklar, avatarlar, illüstrasyonlar
docs/screenshots/        # README ekran görüntüleri
```

## Kurulum

Gereksinim: **Node.js 22+**

```bash
git clone https://github.com/zeynepbass/rabbit-hole.git
cd rabbit-hole
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

**Demo hesabı (mock):** `demo@rabbithole.app` / `merak-2026`. Giriş ekranındaki "Demo bilgileriyle doldur" düğmesi alanları otomatik doldurur. Dilersen yeni bir hesap da oluşturabilirsin; hesap yalnızca bu tarayıcıda yaşar.

Verileri sıfırlamak için tarayıcının geliştirici araçlarından `rh:v1:` ile başlayan `localStorage` anahtarlarını silmen yeterli; bir sonraki açılışta örnek veriler yeniden yüklenir.

## Geliştirme ve test komutları

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | TypeScript kontrolü + production build (`dist/`) |
| `npm run preview` | Production build önizlemesi |
| `npm run typecheck` | TypeScript (strict) kontrolü |
| `npm run lint` | ESLint (uyarı toleransı 0) |
| `npm test` | Vitest testleri (tek seferlik) |
| `npm run test:watch` | Vitest izleme modu |
| `npm run check` | typecheck + lint + test + build, sırayla |

Test kapsamı: servis katmanı (auth, haritalar, graf kaydı/içe aktarma doğrulaması, konular, keşif, istatistikler), editör store'u (CRUD, bağlantı doğrulama, undo/redo, sürükleme geçmişi, odak/arama, salt okunur mod, 1.200 düğüm performansı) ve sayfa düzeyinde entegrasyon testleri (giriş, haritalar, editör, konular, keşif, panel, keşfet, profil, açılış, uygulama iskeleti).

## Mock veri ve backend durumu

| Konu | Bu sürümde | Gerçek backend gerektiren |
|---|---|---|
| Kimlik doğrulama | Mock. Şifreler tarayıcıda SHA-256 + tuz ile özetlenir, oturum `localStorage`'da 14 gün tutulur. **Bu gerçek güvenlik sağlamaz.** | Sunucu taraflı kimlik doğrulama (ör. httpOnly çerez + oturum ya da OAuth), parola için Argon2/bcrypt, hız sınırlama |
| Şifre sıfırlama | E-posta gönderilmez; tek kullanımlık, 30 dakikalık sıfırlama bağlantısı ekranda gösterilir | E-posta servisi ve sunucu tarafında saklanan sıfırlama belirteçleri |
| Haritalar, graflar, konular, yolculuklar | `src/services` içindeki mock API, gecikme simülasyonuyla `localStorage`'a yazar | REST/GraphQL API ve veritabanı; graf kaydında sürümleme/çakışma kontrolü |
| Yetkilendirme | Servis katmanı sahiplik kontrolü yapar (başkasının haritası düzenlenemez, özel haritalar görünmez) ama istemci tarafındadır | Sunucuda zorunlu yetkilendirme |
| Keşfet / yaratıcılar | Seed verisindeki beş kullanıcı ve herkese açık haritalar | Gerçek kullanıcı içeriği, beğeni/takip, arama indeksi |
| Keşif önerileri | El ile hazırlanmış katalog + gezinti geçmişine dayalı kural tabanlı öneriler | Öneri servisi / içerik grafı |
| Avatar | 256 px'e küçültülüp data URL olarak saklanır | Nesne depolama (S3 vb.) |

## Bilinen eksiklikler

- Gerçek bir backend, gerçek kullanıcılar arası paylaşım ve gerçek zamanlı ortak düzenleme yok.
- Tasarımdaki "Paylaş" (bağlantı paylaşımı), beğeni, takip, bildirim ve açık tema uygulanmadı.
- Tasarım paketindeki "Genişlet/Daralt" (gizli çocuklar) ve 300+ düğümde küme görünümü uygulanmadı; büyük graflarda etiket gizleme ve görünmeyen öğeleri çizmeme kullanılıyor.
- Mobildeki uzun basış menüsü dairesel değil, standart bağlam menüsüdür.
- İllüstrasyon SVG'leri `<img>` içinde yüklendiği için içlerindeki yazılar web fontu yerine sistem serif fontuyla görünür.
- `localStorage` kotası (~5 MB) çok büyük haritalarda sınırlayıcı olabilir; kota hatası kullanıcıya bildirilir.

Ayrıntılı ilerleme ve durum için [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) dosyasına bak.

## Lisans

Bu proje **tescilli yazılımdır, tüm hakları saklıdır.** Kaynak kodu yalnızca incelenmek üzere görüntülenebilir; Hak Sahibinin yazılı izni olmadan kopyalanamaz, değiştirilemez, dağıtılamaz veya herhangi bir projede kullanılamaz. Ayrıntılar için [LICENSE](LICENSE) dosyasına bak.

---

Tasarım: `RABBIT HOLE · Tasarım Paketi` (Lora, DM Sans, Anonymous Pro · SIL OFL).
