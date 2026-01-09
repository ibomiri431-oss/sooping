# Blood Shoop - Merekzi SQL E-Ticaret Sistemi

Bu proje, merkezi bir MySQL veritabanına bağlı, cihazdan bağımsız çalışan bir E-Ticaret uygulamasıdır.

## 📁 Proje Yapısı

- **`/backend`**: Node.js + Express + MySQL sunucu yazılımı. (VPS'e yüklenecek)
- **`/` (Root)**: React + Vite web uygulaması. (APK'ya dönüştürülecek)

## 🚀 Kurulum ve Yayınlama (Deployment)

### Adım 1: Backend (Sunucu) Kurulumu

1. Bir VPS veya Node.js destekleyen hosting (Render, Railway, DigitalOcean) edinin.
2. Bir MySQL veritabanı oluşturun ve `backend/schema.sql` dosyasındaki tabloları içe aktarın.
3. `backend` klasörünü sunucuya yükleyin.
4. `backend/.env` dosyasını sunucu bilgilerinize göre düzenleyin:
   ```env
   DB_HOST=sunucu_ip_adresi_veya_domain
   DB_USER=veritabani_kullanici_adi
   DB_PASSWORD=veritabani_sifresi
   DB_NAME=bloodauth_db
   PORT=3000
   ```
5. Sunucuyu başlatın:
   ```bash
   cd backend
   npm install
   node server.js
   ```

### Adım 2: Frontend (APK) Hazırlığı

1. `backend` sunucunuzun çalıştığından ve dışarıdan erişilebilir olduğundan emin olun (Örn: `http://192.168.1.100:3000/api` veya `https://api.siteniz.com/api`).
2. Ana dizindeki `.env` dosyasını açın ve API adresini girin:
   ```env
   VITE_API_URL=http://sunucu_adresiniz:3000/api
   ```
   *(Not: `localhost` yazarsanız sadece emülatörde çalışır, gerçek telefonda çalışmaz. Sunucu IP'sini yazmalısınız.)*

3. Bağımlılıkları yükleyin ve APK için build alın:
   ```bash
   npm install
   npm run build
   ```
4. Oluşan `dist` klasörünü Capacitor veya Cordova kullanarak APK'ya çevirebilirsiniz.

## 🔑 Varsayılan Admin Hesabı

Veritabanına manuel olarak veya Signup endpoint'i üzerinden ilk admini ekleyebilirsiniz. Kod içerisinde `signup` fonksiyonu varsayılan olarak `user` rolü verir. 
Veritabanından (phpMyAdmin veya SQL komutu ile) üye olduğunuz kullanıcının `role` sütununu `admin` yapın.

## 🛠 Geliştirme (Lokal Test)

Eğer lokalde test etmek istiyorsanız:
1. Bilgisayarınızda MySQL kurun.
2. `backend` klasöründe `node server.js` çalıştırın.
3. Ana dizinde `npm run dev` çalıştırın.
4. Uygulama `http://localhost:5173` adresinde açılacaktır.
