# ☁️ Bilgisayarsız (Cloud) Çalıştırma Rehberi

Merak etmeyin, sistem tam olarak istediğiniz gibi tasarlandı. **"Server"** demek sizin bilgisayarınız demek değildir. Biz bu kodları **Bulut (Cloud)** sunucularına yükleyeceğiz. 

Böylece:
1. Sizin bilgisayarınız kapalı olsa bile site çalışır.
2. Uygulama telefonunuzda, müşterinin telefonunda 7/24 çalışır.
3. Veriler silinmez, internetteki güvenli kasada (Cloud Veritabanı) durur.

Olayın mantığı şudur:
**Sizin Bilgisayar** (Kod yazmak için) -> **Github** (Kodları saklamak için) -> **Render/Railway** (Kodları 7/24 Çalıştırmak için)

---

## 🚀 Ücretsiz ve Kolay Nasıl Yaparım? (Sıfır Maliyet)

Bilgisayarınızı açık tutmak zorunda kalmamak için **Railway** veya **Render** gibi hizmetleri kullanacağız.

### 1. Adım: Veritabanını Buluta Taşıyın (MySQL)
Bilgisayarınızdaki veritabanı sadece test içindi. Şimdi gerçek, internette yaşayan bir veritabanı açalım.
1. **[Railway.app](https://railway.app/)** veya **[Aiven.io](https://aiven.io/)** sitesine gidin (Ücretsiz paketleri var).
2. Yeni bir **MySQL** projesi oluşturun.
3. Size verdikleri `Host`, `User`, `Password` bilgilerini bir kenara not edin.
4. Size verilen bilgileri kullanarak `backend/schema.sql` dosyasındaki tabloları bu yeni veritabanında oluşturun (Bunun için HeidiSQL veya DBeaver gibi bir programla o uzak sunucuya bağlanıp SQL kodlarını yapıştırabilirsiniz).

### 2. Adım: Backend Kodunu Buluta Yükleyin
1. Bu projeyi bir **GitHub** hesabına yükleyin.
2. **[Render.com](https://render.com/)**'a üye olun (Ücretsizdir).
3. "New Web Service" deyin ve GitHub'daki projenizi seçin.
4. **Root Directory** (Kök Dizin) kısmına `backend` yazın (Çok önemli!).
5. **Environment Variables** kısmına veritabanı bilgilerinizi girin:
   - `DB_HOST`: (Railway/Aiven'den aldığınız adres)
   - `DB_USER`: ...
   - `DB_PASSWORD`: ...
   - `DB_NAME`: ...
   - `DB_SSL`: true
6. "Deploy" butonuna basın. Render size `https://sizin-proje.onrender.com` gibi bir adres verecek. İşte bu sizin **kalıcı, hiç kapanmayan sunucunuz**.

### 3. Adım: Uygulamayı (APK) Ayarlayın
1. Projenizdeki `.env` dosyasını açın.
2. `VITE_API_URL` kısmına Render'ın size verdiği adresi yazın:
   `VITE_API_URL=https://sizin-proje.onrender.com/api`
3. Şimdi `npm run build` yapın ve APK'yı oluşturun.

**SONUÇ:** Artık bilgisayarınızı kapatabilirsiniz. Telefonunuzdaki uygulama direkt olarak internetteki sunucuya (Render) bağlanacak, o da internetteki veritabanına (Railway) bağlanacak. Siz uyurken bile sistem çalışacak.
