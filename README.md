# Bir Gün Hatırlarsın

**Bugününü biriktir, gelecekte yeniden yaşa.**

**Canlı Uygulama:** https://bir-gun-hatirlarsin.vercel.app/  
**Kaynak Kod:** https://github.com/halebykrsln/bir-gun-hatirlarsin

Bir Gün Hatırlarsın, kullanıcıların günlük yaşamlarında biriktirdikleri anıları fotoğraflarıyla birlikte kaydedebilecekleri, geçmişe dönüp eski anılarını yeniden keşfedebilecekleri ve gelecekte kendilerine mesajlar bırakabilecekleri kişisel bir dijital anı defteri uygulamasıdır.

## Proje Hakkında

Bu proje, Web Geliştirme ve Yapay Zeka eğitimi kapsamında geliştirilmiştir. React ve JavaScript kullanılarak oluşturulan uygulama, kullanıcıların anılarını düzenli bir şekilde saklamasını ve geçmişleriyle yeniden bağ kurmasını amaçlamaktadır.

Uygulama tamamen tarayıcı tarafında çalışır. Kullanıcı verileri LocalStorage ve IndexedDB aracılığıyla yerel olarak saklanır. Herhangi bir sunucu veya harici veritabanı kullanılmamaktadır.

## Özellikler

- **İlk Kullanım:** Açılışta kullanıcının adını alan karşılama ekranı.
- **Ana Sayfa:** Son anıları, yaklaşan zaman kapsüllerini ve geçmişte bugüne ait anıları görüntüleme.
- **Anı Ekleme:** Başlık, tarih, kategori, açıklama ve fotoğraflarla yeni anılar oluşturma.
- **Anı Defteri:** Kaydedilen anıları listeleme, arama, filtreleme, düzenleme ve silme.
- **Zaman Tüneli:** Anıları kronolojik olarak görüntüleme ve tarihe göre inceleme.
- **Zaman Kapsülleri:** Gelecekte açılmak üzere kişisel mesajlar ve fotoğraflar saklama.
- **Geçmişten Bugün:** Geçmiş yıllarda aynı tarihte kaydedilen anıları yeniden keşfetme.
- **Profil ve Ayarlar:** Profil adını ve fotoğrafını düzenleme, açık/koyu tema seçimi ve anı kategorilerini yönetme.
- **Veri Yedekleme:** Anıları, zaman kapsüllerini, profil bilgilerini ve fotoğrafları JSON formatında dışa aktarma ve içe aktarma.
- **Veri Yönetimi:** Uygulamadaki bütün kayıtları kullanıcı onayıyla temizleme.

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| React | Kullanıcı arayüzü ve bileşen yapısı |
| Vite | Geliştirme ortamı ve uygulama derleme |
| JavaScript | Uygulama mantığı ve etkileşimler |
| HTML5 | Sayfa yapısı |
| CSS3 (saf CSS) | Tasarım ve responsive arayüz |
| LocalStorage | Metin tabanlı verilerin ve tercihlerin saklanması |
| IndexedDB | Fotoğraf ve medya dosyalarının saklanması |
| Lucide React | Arayüz ikonları |
| ESLint | Kod kalitesi kontrolü |
| Node.js test runner | Birim testleri |
| Vercel | Uygulamanın yayınlanması |
| Git ve GitHub | Sürüm kontrolü ve kaynak kod yönetimi |

## Kurulum

Projeyi yerel bilgisayarınızda çalıştırmak için aşağıdaki adımları izleyebilirsiniz.

### Gereksinimler

- Node.js
- npm
- Git

### 1. Depoyu klonlayın

```bash
git clone https://github.com/halebykrsln/bir-gun-hatirlarsin.git
```

### 2. Proje klasörüne girin

```bash
cd bir-gun-hatirlarsin
```

### 3. Bağımlılıkları yükleyin

```bash
npm install
```

### 4. Geliştirme sunucusunu başlatın

```bash
npm run dev
```

Terminalde gösterilen yerel adresi tarayıcınızda açarak uygulamayı kullanabilirsiniz.

### 5. Üretim sürümünü oluşturun

```bash
npm run build
```

Derleme sonucunda dağıtıma hazır dosyalar `dist` klasöründe oluşturulur.

Kod kalitesini kontrol etmek için:

```bash
npm run lint
```

Testleri çalıştırmak için:

```bash
node --test tests/*.test.js
```

## Proje Yapısı

```text
src/
├── app/                 # Menü tanımları
├── components/layout/   # Kenar menüsü
├── features/            # Anılar, zaman çizelgesi, kapsüller, ayarlar vb.
├── storage/             # LocalStorage ve IndexedDB işlemleri
├── styles/              # Tema ve renk değişkenleri
├── App.jsx              # Sayfa geçişleri ve uygulama durumu
└── main.jsx             # Giriş noktası
tests/                   # Birim testleri
```

## Veri Modeli

| Veri | Alanlar | Saklandığı yer |
|---|---|---|
| Anı | id, title, description, date, category, photoIds, createdAt, updatedAt | LocalStorage |
| Zaman kapsülü | id, title, message, category, createdAt, unlockAt, imageId, openedAt | LocalStorage |
| Profil | displayName, photoId, onboardingComplete | LocalStorage |
| Tercihler | Tema ve anı kategorileri | LocalStorage |
| Fotoğraf | id, blob, name, type | IndexedDB |

## Veri Saklama ve Gizlilik

Uygulama backend veya harici veritabanı kullanmamaktadır.

- Metin tabanlı kayıtlar ve kullanıcı tercihleri LocalStorage üzerinde saklanır.
- Fotoğraflar IndexedDB üzerinde saklanır.
- Veriler kullanıcının kendi tarayıcı ortamında tutulur.
- JSON yedekleme özelliği sayesinde uygulama verileri dışa aktarılabilir ve daha sonra içe aktarılabilir.

**Önemli:** Uygulama şu an gerçek kullanıcı hesabı veya bulut senkronizasyonu sunmamaktadır. Veriler farklı cihazlar ve tarayıcılar arasında otomatik olarak paylaşılmaz.

## Yapay Zeka Kullanımı

Projenin planlama, geliştirme ve hata ayıklama aşamalarında yapay zeka araçlarından yararlanılmıştır.

**ChatGPT:**
- Proje fikrinin ve uygulama özelliklerinin belirlenmesi.
- Ekranların ve bileşen mimarisinin planlanması.
- Veri saklama yöntemlerinin değerlendirilmesi.
- Geliştirme görevleri için teknik istemlerin hazırlanması.
- Kod ve hata raporlarının değerlendirilmesi.
- Test ve dokümantasyon süreçlerinde destek alınması.

**OpenAI Codex:**
- React bileşenlerinin geliştirilmesi.
- Uygulama modüllerinin oluşturulması ve mevcut yapıya entegre edilmesi.
- LocalStorage ve IndexedDB işlemlerinin geliştirilmesi.
- Hata ayıklama ve kod düzenlemeleri.
- Testlerin ve üretim derlemesinin kontrol edilmesi.

**Claude:**
- README dokümantasyonunun düzenlenmesi.
- Ek ekran görüntülerinin örnek verilerle hazırlanması.

Yapay zeka tarafından önerilen çıktılar geliştirme sürecinde değerlendirilmiş, gerekli düzenlemeler yapılarak projeye dahil edilmiştir.

## Ekran Görüntüleri

### Ana Sayfa

![Bir Gün Hatırlarsın - Ana Sayfa](docs/screenshots/anasayfa.png)

### Anı Defterim

![Bir Gün Hatırlarsın - Anı Defterim](docs/screenshots/ani-defterim.png)

### Zaman Çizelgesi

![Bir Gün Hatırlarsın - Zaman Çizelgesi](docs/screenshots/zaman-cizelgesi.png)

### Zaman Kapsülleri

![Bir Gün Hatırlarsın - Zaman Kapsülleri](docs/screenshots/zaman-kapsulleri.png)

### Geçmişten Bugün

![Bir Gün Hatırlarsın - Geçmişten Bugün](docs/screenshots/gecmisten-bugun.png)

### Profil ve Ayarlar

![Bir Gün Hatırlarsın - Profil ve Ayarlar](docs/screenshots/ayarlar.png)

## Bilinen Eksikler

- Ana sayfadaki "Toplam anı" ve "Bu ay" sayıları ile menüdeki kapsül sayacı şu an sabit örnek değerlerdir.
- Ana sayfada, kullanıcının anılarının yanında üç örnek anı kartı gösterilir.
- Üst çubuktaki arama ve bildirim düğmeleri henüz işlevsel değildir. Arama, Anı Defterim ve Zaman Çizelgesi sayfalarında çalışır.
- Anı Defterim'deki kategori filtresi, kullanıcının sonradan eklediği kategorileri listelemez.

## Geliştirici

Web Geliştirme ve Yapay Zeka eğitimi kapsamında hazırlanmıştır.

**Proje:** Bir Gün Hatırlarsın  
**Teknolojiler:** React, Vite ve JavaScript