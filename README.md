# Bir Gün Hatırlarsın

**Bugününü biriktir, gelecekte yeniden yaşa.**

Bir Gün Hatırlarsın, kullanıcıların günlük yaşamlarında biriktirdikleri anıları fotoğraflarıyla birlikte kaydedebilecekleri, geçmişe dönüp eski anılarını yeniden keşfedebilecekleri ve gelecekte kendilerine mesajlar bırakabilecekleri kişisel bir dijital anı defteri uygulamasıdır.

## Proje Hakkında

Bu proje, Web Geliştirme ve Yapay Zeka eğitimi kapsamında geliştirilmiştir. React ve JavaScript kullanılarak oluşturulan uygulama, kullanıcıların anılarını düzenli bir şekilde saklamasını ve geçmişleriyle yeniden bağ kurmasını amaçlamaktadır.

Uygulama tamamen tarayıcı tarafında çalışır. Kullanıcı verileri LocalStorage ve IndexedDB aracılığıyla yerel olarak saklanır. Herhangi bir sunucu veya harici veritabanı kullanılmamaktadır.

## Özellikler

- **Ana Sayfa:** Son eklenen anıları, genel istatistikleri ve geçmişten bugüne ait anıları görüntüleme.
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
| CSS3 | Tasarım ve responsive arayüz |
| LocalStorage | Metin tabanlı verilerin ve tercihlerin saklanması |
| IndexedDB | Fotoğraf ve medya dosyalarının saklanması |
| Lucide React | Arayüz ikonları |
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

Yapay zeka tarafından önerilen çıktılar geliştirme sürecinde değerlendirilmiş, gerekli düzenlemeler yapılarak projeye dahil edilmiştir.

## Ekran Görüntüleri

Projenin arayüzünden alınan ekran görüntüleri aşağıda paylaşılacaktır.

> Bu bölüme uygulamanın ana sayfasından en az bir ekran görüntüsü ekleyin.

Örnek dosya konumu:

`docs/screenshots/anasayfa.png`

```markdown
![Bir Gün Hatırlarsın - Ana Sayfa](docs/screenshots/anasayfa.png)
```

## Canlı Demo

Projenin canlı bağlantısı yayınlama işlemi tamamlandıktan sonra eklenecektir.

**Canlı Uygulama:** https://bir-gun-hatirlarsin.vercel.app/

## Geliştirici

Web Geliştirme ve Yapay Zeka eğitimi kapsamında hazırlanmıştır.

**Proje:** Bir Gün Hatırlarsın  
**Teknolojiler:** React, Vite ve JavaScript