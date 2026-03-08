# Micro CRM Mobile – Teknik Tasarım ve Uygulama Durumu

Bu dosya, **Geliştirilmiş Teknik Tasarım Dökümanı** ile mevcut kod tabanının eşleşmesini ve eksiklerini özetler.

---

## 1. Proje Özeti (Döküman)

| Hedef                                          | Durum                                                                |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| Kartvizitleri AI ile otomatik dijitalleştirmek | ✅ Yapıldı (Gemini + form autofill)                                  |
| Müşteri ilişkilerini mobil cihazdan yönetmek   | ⚠️ Kısmen (liste/detay var, etkileşimler eksik)                      |
| Satış süreçlerini kanban mantığında takip      | ⚠️ Kısmen (3 aşama var, döküman 5 aşama istiyor)                     |
| Randevuları hatırlatma sistemi                 | ⚠️ Kısmen (sadece local notification demo)                           |
| Multi-tenant (workspace)                       | ✅ Kayıtta workspace; ⚠️ Girişte workspaceId Firestore’dan okunmuyor |

---

## 2. Tech Stack Karşılaştırması

| Katman           | Döküman                       | Mevcut Kod                         | Not                                 |
| ---------------- | ----------------------------- | ---------------------------------- | ----------------------------------- |
| Framework        | React Native (Expo)           | ✅ Expo 54                         | Uyumlu                              |
| Backend          | Firebase                      | ✅ Firebase JS SDK                 | Uyumlu                              |
| Database         | Firestore                     | ✅ Firestore                       | Uyumlu                              |
| Auth             | Firebase Auth (OAuth + Email) | ✅ Email/şifre; OAuth yok          | OAuth eklenebilir                   |
| AI               | Gemini 1.5 Flash              | ✅ Gemini (2.5-flash kullanılıyor) | Model farkı, sorun yok              |
| State            | Redux Toolkit                 | ✅ Redux Toolkit                   | Uyumlu                              |
| UI Kit           | React Native Paper            | ✅ React Native Paper              | Uyumlu                              |
| Navigation       | React Navigation              | ✅ Expo Router (RN tabanlı)        | Uyumlu                              |
| Image Processing | expo-image-manipulator        | ❌ Yok                             | Eklenmeli (resim optimize)          |
| Notifications    | expo-notifications            | ✅ Var (sadece local demo)         | Push + randevu entegrasyonu eksik   |
| File Storage     | Firebase Storage              | ❌ Yok                             | Kartvizit görselleri için eklenmeli |

---

## 3. Firestore Veri Modeli – Durum

### workspaces

- **Döküman:** id, name, ownerId, createdAt, planType, memberCount
- **Kod:** Kayıtta `name, ownerId, createdAt, planType` yazılıyor. `memberCount` yok.

### users (workspace içi kullanıcılar)

- **Döküman:** id, name, email, role (owner/member), workspaceId
- **Kod:** Kayıtta `users/{uid}` ile email, name, workspaceId yazılıyor. `role` yok.

### customers

- **Döküman:** status = `lead | contacted | negotiation | won | lost`
- **Kod:** status = `Aday | Görüşülüyor | Kapandı` (3 aşama). Dökümana tam uymak için 5 aşama ve İngilizce key kullanılabilir.

### interactions

- **Döküman:** customerId, workspaceId, type (call/note/meeting/visit), content, createdAt
- **Kod:** ❌ Koleksiyon yok. Müşteri detayda “Not Ekle” sadece console.log.

### appointments

- **Döküman:** customerId, workspaceId, date, note, status
- **Kod:** ❌ Firestore’a yazılmıyor. Sadece local notification (2 sn) demo.

### cardScans (döküman eki)

- **Döküman:** workspaceId, imageUrl, parsedData, createdAt
- **Kod:** ❌ Koleksiyon yok. Görsel Firebase Storage’a da atılmıyor.

---

## 4. AI Kartvizit Okuma – Durum

| Madde                                                  | Döküman                                | Kod                                                               | Aksiyon                                                |
| ------------------------------------------------------ | -------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ |
| Akış (kamera → foto → optimize → Gemini → JSON → form) | ✅                                     | ✅ (optimize adımı yok)                                           | expo-image-manipulator ile resize/compress eklenebilir |
| Çıktı alanları                                         | name, company, phone, email, **title** | name, company, email, phone (title yok)                           | Forma `title` alanı eklenmeli                          |
| Sadece JSON döndür                                     | ✅                                     | ✅ Prompt’ta belirtilmiş                                          | —                                                      |
| JSON validation / retry                                | Döküman: try parse, fail → retry       | ❌ Sadece tek deneme, parse hata verirse kullanıcıya gösteriliyor | Retry + validasyon eklenecek                           |

---

## 5. Kullanıcı Senaryoları – Durum

| Senaryo                                                                                     | Döküman | Kod                                                         |
| ------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------- |
| **1. AI Kartvizit** Camera → Photo → Gemini → JSON → Form → Save                            | ✅      | ✅ (title + retry + image optimize eksik)                   |
| **2. Randevu hatırlatma** 15 dk önce uyarı / Cloud Functions alternatif                     | ✅      | ⚠️ Sadece 2 sn local test; Firestore + gerçek zamanlama yok |
| **3. Satış pipeline** Kanban: Lead → Contacted → Negotiation → Won → Lost, swipe ileri/geri | ✅      | ⚠️ 3 aşama + tek yönlü swipe; 5 aşama + çift yön eksik      |

---

## 6. Yol Haritası (Haftalık) – Özet

- **Hafta 1:** Expo, Firebase, Auth, Workspace, Navigation → Büyük oranda ✅ (auth persistence eksik).
- **Hafta 2:** Müşteri listesi, detay, not, filtreleme, arama → Liste ve arama ✅; detay Firestore’dan değil mock; not/etkileşim yok.
- **Hafta 3:** Kamera, Gemini, JSON, form → ✅ (title, retry, image optimize eksik).
- **Hafta 4:** Dashboard, randevu, push, performans → Kısmen; randevu Firestore’a yok, dashboard istatistik sabit.

---

## 7. Dökümanda Eklenen Bölümler – Durum

| Konu                      | Döküman                                                        | Kod                                                   |
| ------------------------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| **Offline**               | Firestore offline persistence                                  | ✅ Firebase’te persistence var (AsyncStorage)         |
| **Güvenlik**              | Firestore rules: auth + workspaceId kontrolü                   | ❌ Rules dosyası / dokümantasyonu yok                 |
| **Performans**            | Index: workspaceId + status; orderBy createdAt                 | ❌ Index tanımı yok (gerekirse console’dan eklenmeli) |
| **Monetization**          | Free (100 müşteri), Pro (unlimited, AI), Team (multi user)     | ❌ Limit veya plan kontrolü yok                       |
| **Web Dashboard**         | Gelecek faz                                                    | ❌ Yok                                                |
| **AI Lead Scoring**       | High/Medium/Low potansiyel                                     | ❌ Yok                                                |
| **Analytics / Dashboard** | Toplam müşteri, pipeline, bu ay kazanılan, yaklaşan randevular | ❌ Sadece sabit “2 randevu” vb.                       |
| **AI Not Özetleme**       | Uzun notları özetleme                                          | ❌ Yok                                                |

---

## 8. Öncelikli Yapılacaklar (Uygulama Eksikleri)

1. **Auth kalıcılığı** – `onAuthStateChanged` ile açılışta kullanıcı + Firestore’dan `workspaceId` (ve varsa role) alınıp Redux’a yazılmalı.
2. **Müşteri detay** – Mock kaldırılmalı; Firestore’dan `customers/{id}` + isteğe bağlı `interactions` okunmalı.
3. **Status modeli** – Dökümana uyum için `lead | contacted | negotiation | won | lost` (ve Türkçe etiketler) + 5 aşamalı kanban/swipe.
4. **Interactions** – “Not Ekle” ve arama için Firestore `interactions` koleksiyonu (type: note, call vb.) yazma/okuma.
5. **Appointments** – Randevu formundan Firestore `appointments` koleksiyonuna yazma; liste ve “yaklaşan randevular” (15 dk hatırlatma için zemin).
6. **CardScans + Storage** – Tara sonrası görseli Firebase Storage’a yükleme; `cardScans` dokümanı (imageUrl, parsedData, workspaceId).
7. **AI: title + JSON retry** – Kartvizit prompt’una `title`; JSON parse hata verirse 1–2 retry.
8. **Güvenlik** – Firestore kurallarında `request.auth != null` ve `resource.data.workspaceId == user.workspaceId` izolasyonu.
9. **Dashboard** – Toplam müşteri, pipeline sayıları, yaklaşan randevular Firestore’dan hesaplanmalı.

---

## 9. Referans: Döküman Özeti

- **Ürün:** Saha / freelancer / KOBİ için mobil SaaS CRM.
- **Mimari:** Mobil uygulama → Firebase Auth → Firestore → Storage → Gemini API.
- **Çekirdek özellikler:** AI kartvizit, müşteri/kanban, etkileşim notları, randevu + hatırlatma, multi-tenant.
- **İleri faz:** Web dashboard, AI lead scoring, not özetleme, plan limitleri (Free/Pro/Team).

Bu dosya, teknik tasarım dökümanı ile kodun tek yerden takip edilebilmesi için güncellenebilir.
