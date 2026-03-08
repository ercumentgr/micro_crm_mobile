# Micro CRM Mobile - API Anahtarı Kurulum Rehberi

Uygulamanın tam fonksiyonel olarak çalışması için Firebase ve Google Gemini API anahtarlarına ihtiyacımız var. Aşağıdaki adımları takip ederek bu anahtarları oluşturabilirsiniz.

## 1. Google Gemini API Anahtarı Alma (Kartvizit Tarama İçin)

Google Gemini AI, kartvizitlerden metinleri (isim, telefon vb.) anlamlandırmak için kullanılacak.

1. [Google AI Studio](https://aistudio.google.com/app/apikey) adresine gidin.
2. Google hesabınız ile giriş yapın.
3. Sol menüden veya sayfadaki "**Get API key**" butonuna tıklayın.
4. Çıkan ekranda "**Create API key in new project**" seçeneğine tıklayarak yeni bir API anahtarı oluşturun.
5. Ekranda beliren, `AIza...` ile başlayan uzun metin sizin API anahtarınızdır. Bunu kopyalayıp bana iletebilirsiniz.

## 2. Firebase Kurulumu (Veritabanı ve Kullanıcı Girişi İçin)

Firebase, uygulamamızdaki müşterileri ve randevuları gerçek zamanlı kaydedecek sistemdir.

1. [Firebase Console](https://console.firebase.google.com/)'a gidin.
2. "**Proje Ekle**" (Add Project) butonuna tıklayın.
3. Proje adını "Micro CRM" (veya istediğiniz bir ad) olarak belirleyin ve adımları geçin (Google Analytics bu aşamada kapalı kalabilir).
4. Proje oluştuktan sonra, projenin ana ekranında "**Web**" (</>) ikonuna tıklayın. (Mobil uygulama için Expo kullandığımız için Web SDK konfigürasyonunu alacağız).
5. Bir uygulama takma adı girip "**Uygulamayı Kaydet**" (Register app) butonuna basın.
6. Karşınıza içinde `firebaseConfig` geçen bir kod bloğu çıkacak. Bana sadece oradaki bilgileri iletebilirsiniz (apiKey, authDomain, vb.).

> **Not:** Firebase tarafında Authentication (Email/Şifre girişi) ve Firestore Database'i aktif etmemiz gerekecek, o kısmı config dosyası geldiğinde ben kod üzerinden tetikleyebilirim veya size panelden nasıl açılacağını gösterebilirim.

---

**Özetle bana şu iki şeyi gönderebilirsiniz:**

1. Gemini API Anahtarı
2. Firebase Config Objesi

Tebrikler, uygulamanızı ilk kez Emülatör'de test etmeye hazırız, beklemedeyiz!
