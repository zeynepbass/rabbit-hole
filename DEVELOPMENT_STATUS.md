# Geliştirme Durumu

Son güncelleme: 28 Kasım 2026

## Özet

| Alan | Durum |
|---|---|
| Proje kurulumu (Vite, TS strict, Tailwind 4, ESLint, Vitest) | ✅ Tamamlandı |
| Tasarım sistemi (tokenlar, atom/molekül bileşenleri, varlıklar) | ✅ Tamamlandı |
| Mock servis katmanı + seed verisi | ✅ Tamamlandı |
| Uygulama iskeleti (router, korumalı rotalar, kenar çubuğu/ray/sekme çubuğu, ⌘K) | ✅ Tamamlandı |
| Kimlik doğrulama (mock) | ✅ Tamamlandı |
| Haritalarım | ✅ Tamamlandı |
| Bilgi grafı editörü | ✅ Tamamlandı (bkz. bilinen eksikler) |
| Konular + konu bağlantıları | ✅ Tamamlandı |
| Keşif / yolculuklar / geçmiş | ✅ Tamamlandı |
| Ana panel | ✅ Tamamlandı |
| Keşfet | ✅ Tamamlandı |
| Profil | ✅ Tamamlandı |
| Açılış sayfası | ✅ Tamamlandı |
| Duyarlı tasarım ve erişilebilirlik denetimi | ✅ Tamamlandı |
| Dokümantasyon | ✅ Tamamlandı |
| Gerçek backend | ⛔ Kapsam dışı (prototip) |

## Test sonuçları

Son çalıştırma: `npm run check`

| Kontrol | Sonuç |
|---|---|
| `tsc -b` (strict) | ✅ Hatasız |
| `eslint . --max-warnings 0` | ✅ Hatasız, uyarısız |
| `vitest run` | ✅ 20 dosya, 78 test geçti |
| `vite build` | ✅ Başarılı; ana paket ~56 kB, React ~311 kB, vendor ~337 kB, editör (lazy) ~317 kB (gzip öncesi) |

### Tarayıcıda yapılan elle/otomatik doğrulamalar (Playwright + Chromium)

- Giriş (demo), haritaya gitme, düğüm seçme, `N` ile düğüm ekleme ve satır içi adlandırma, undo/redo, bağlantı modu + tür seçimi, yinelenen bağlantı engeli, graf içi arama, bağlam menüsü, otomatik kayıt ve sayfa yenilemesinden sonra verinin korunması.
- Klavyeyle: Tab ile düğüme odaklanma → Enter ile seçim → detay paneli → Delete ile silme → toast "Geri al".
- Mobil (390×844) editör: alt sayfa detay paneli, araç yuvası, 550 ms uzun basışla bağlam menüsü; tablet (820×1180) ikon rayı.
- Kayıt (kullanıcı adı alınmış/müsait), yeni kullanıcı boş durumu, çıkış, şifre sıfırlama ve yeni şifreyle giriş; korumalı rotadan `?next=` ile giriş sayfasına yönlendirme.
- Tüm rotalarda (17 sayfa) kırık görsel, 4xx/5xx yanıt ve konsol hatası taraması: **sorun yok**.
- 1440 / 820 / 390 genişliklerinde yatay taşma ve DOM erişilebilirlik denetimi (isimsiz kontrol, etiketsiz alan, alt metinsiz görsel, yinelenen id, başlık hiyerarşisi, `main` landmark): **sorun yok**.

> Not: axe-core ile otomatik WCAG taraması yapılamadı (aracın indirilmesi bu oturumda izinli değildi). Yukarıdaki denetim projeye özel yazılmış bir DOM kontrolüdür; tam bir WCAG denetimi yerine geçmez.

## Stil yaklaşımı

Tüm bileşenler Tailwind CSS sınıflarıyla yazılmıştır. Editöre özel düz CSS dosyası (`editor.css`) kaldırıldı; React Flow iç öğelerine ait stiller Tailwind keyfi varyantlarıyla (`[&_.react-flow\_\_pane]:…`, `in-[.react-flow\_\_node.selected]:…`) bileşenlere taşındı. `src/index.css` yalnızca Tailwind v4 yapılandırmasıdır.

## Bu süreçte bulunup düzeltilen hatalar

- Yeni düğümün satır içi adlandırma alanı odak alamıyordu (React Flow, ölçülene kadar düğümü `visibility:hidden` tutuyor) → odak, görünür olana kadar yeniden deneniyor.
- Tasarım paketindeki 10 illüstrasyon SVG'si geçersiz XML idi (yinelenen `xmlns`, kaçışsız `&`) ve tarayıcıda kırık görünüyordu → projedeki kopyalar onarıldı (tasarım klasörüne dokunulmadı).
- Açık sütun tanımı olmayan CSS grid'ler mobilde yatay taşmaya ve alt sekme çubuğunun görünmemesine yol açıyordu → `grid-cols-1` eklendi.
- Tablet ikon rayında Radix `Slot` + NavLink sınıf birleşimi stili bozuyordu → `aria-current` tabanlı stil.
- Dokunmatik uzun basış bağlam menüsü açılmıyor / parmak kalkınca kapanıyordu (React Flow sürükleme işleyicisi ve dokunma sonrası uyumluluk fare olayları) → editöre özel uzun basış işleyicisi.
- Gradyan kimlik çakışmaları (gizli lejanttaki tanım yüzünden mobilde boş ikonlar) → `useId`.

## Git akışı

Her özellik ayrı bir dalda geliştirildi, `npm run check` geçtikten sonra `--no-ff` ile `main`'e birleştirildi, `origin`'e gönderildi ve dal (yerel + uzak) silindi. Force push kullanılmadı.

| Dal | Durum |
|---|---|
| `feature/project-setup` | birleştirildi |
| `feature/design-system` | birleştirildi |
| `feature/app-shell` | birleştirildi |
| `feature/auth` | birleştirildi |
| `feature/knowledge-maps` | birleştirildi |
| `feature/knowledge-graph` | birleştirildi |
| `feature/topics` | birleştirildi |
| `feature/discovery` | birleştirildi |
| `feature/dashboard` | birleştirildi |
| `feature/explore` | birleştirildi |
| `feature/profile` | birleştirildi |
| `feature/landing-page` | birleştirildi |
| `feature/responsive-accessibility` | birleştirildi |
| `docs/readme` | birleştirildi |
| `refactor/tailwind-styles` | birleştirildi |

### Commit yazarlığı

- **Claude** (`Claude <noreply@anthropic.com>`): bu oturumda yazılan tüm uygulama kodu, testler, yapılandırma ve dokümantasyon.
- **Zeynep Baş**: proje iskeleti, proje sahibinin belirlediği teknoloji yığınının bağımlılıkları, tasarım paketinden gelen varlıklar (kapaklar, avatarlar, illüstrasyonlar) ve tasarım paketine dayanan seed içeriği; ayrıca tüm merge commit'leri.
- Gerçek yazarlığı olmayan değişiklikler kimseye atfedilmedi; bu nedenle bazı özellik dallarında yalnızca Claude commit'i bulunur.

## Bekleyen işler / sonraki adımlar

1. Gerçek backend (bkz. README → Mock veri ve backend durumu) ve servis katmanının HTTP istemcisiyle değiştirilmesi.
2. Graf: düğüm genişletme/daraltma, 300+ düğümde kümeleme, dairesel mobil menü.
3. Paylaşım bağlantısı, beğeni/takip, bildirimler.
4. axe-core / Playwright tabanlı otomatik E2E ve WCAG testlerinin CI'a eklenmesi.
5. Açık tema (tasarımda tanımlı değil).

## Backend gereksinimleri

- Kimlik doğrulama: kayıt, giriş, çıkış, oturum yenileme, e-posta doğrulama, şifre sıfırlama e-postası.
- Kaynaklar: `users`, `maps`, `graphs` (düğüm/bağlantı belgesi + sürüm), `topics`, `topic_links`, `journeys`, `discovery_events`.
- Yetkilendirme: harita sahipliği, görünürlük (public/private/draft) kontrolü sunucuda.
- Graf kaydı: kısmi güncelleme ya da sürüm numarasıyla iyimser kilitleme (çakışan sekmeler için).
- Dosya yükleme: avatar ve kapak görselleri için nesne depolama.
- Keşfet: herkese açık haritalar için arama/filtre/sıralama uç noktaları; öneri servisi.

## Kaldığı yer

Tüm planlanan özellik dalları tamamlandı ve `main`'e birleştirildi. Yeni bir oturumda devam etmek için:

```bash
cd ~/Projects/rabbit-hole
git switch main && git pull
npm install
npm run check
```
