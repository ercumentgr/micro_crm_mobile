# 📱 Micro CRM Mobile – Geliştirilmiş Teknik Tasarım Dökümanı

## 1. Proje Özeti

Micro CRM Mobile, saha çalışanları, freelancer satış temsilcileri ve KOBİ sahipleri için geliştirilmiş mobil odaklı SaaS CRM çözümüdür.

**Ana hedef:**

- Kartvizitleri AI ile otomatik dijitalleştirmek
- Müşteri ilişkilerini mobil cihazdan yönetmek
- Satış süreçlerini kanban mantığında takip etmek
- Randevuları hatırlatma sistemi ile yönetmek

Sistem **multi-tenant** mimari ile çalışacaktır. Her şirket bir workspace altında izole edilir.

---

## 2. Teknik Mimari (Tech Stack)

| Katman           | Teknoloji              | Neden                      |
| ---------------- | ---------------------- | -------------------------- |
| Framework        | React Native (Expo)    | Cross platform geliştirme  |
| Backend          | Firebase               | Serverless altyapı         |
| Database         | Firestore              | Real-time ve offline-first |
| Auth             | Firebase Auth          | OAuth + Email              |
| AI               | Gemini 1.5 Flash       | Hızlı OCR + parsing        |
| State            | Redux Toolkit          | Global state yönetimi      |
| UI Kit           | React Native Paper     | Material Design            |
| Navigation       | React Navigation       | Sayfa yönetimi             |
| Image Processing | expo-image-manipulator | Resim optimize etme        |
| Notifications    | expo-notifications     | Push bildirimleri          |
| File Storage     | Firebase Storage       | Kartvizit görselleri       |

---

## 3. Sistem Mimarisi

```
Mobile App (React Native)
       |
       v
Firebase Auth
       |
       v
Firestore Database
       |
       v
Firebase Storage
       |
       v
Gemini AI API
```

**Akış:** Kamera → Görsel → Gemini AI → JSON Veri → Firestore

---

## 4. Firestore Veri Modeli

### workspaces

- id, name, ownerId, createdAt, planType, memberCount

### users (workspace içinde kullanıcılar)

- id, name, email, role (owner / member), workspaceId

### customers

- id, name, company, phone, email, status, workspaceId, createdAt
- **status:** lead | contacted | negotiation | won | lost

### interactions

- id, customerId, workspaceId, type, content, createdAt
- **type:** call | note | meeting | visit

### appointments

- id, customerId, workspaceId, date, note, status

### cardScans (kartvizit geçmişi)

- id, workspaceId, imageUrl, parsedData, createdAt

---

## 5. AI Kartvizit Okuma Sistemi

**Akış:** Kullanıcı kamera açar → Fotoğraf çekilir → Image optimize edilir → Gemini API'ye gönderilir → JSON parse edilir → Form doldurulur

**Prompt (özet):** Sadece JSON döndür. Alanlar: name, company, phone, email, title.

**JSON validation:** try parse JSON → if fail → retry

---

## 6. Kullanıcı Senaryoları

1. **AI Kartvizit:** User → Camera → Photo → Gemini API → JSON → Form Autofill → Save
2. **Randevu hatırlatma:** Appointment created → Local Notification → 15 dakika önce uyarı (alternatif: Firebase Cloud Functions)
3. **Satış pipeline:** Kanban (Lead → Contacted → Negotiation → Won → Lost). UI: Swipe Right → ileri, Swipe Left → geri

---

## 7. Uygulama Yol Haritası

- **Hafta 1:** Temel sistem (Expo, Firebase, Auth, Workspace, Navigation)
- **Hafta 2:** CRM çekirdeği (müşteri listesi, detay, not, filtreleme, arama)
- **Hafta 3:** AI entegrasyonu (kamera, Gemini, JSON parse, otomatik form)
- **Hafta 4:** Dashboard, randevu, push notification, performans

---

## 8. Offline Support

Firestore: offline persistence. Saha çalışanları için kritik.

---

## 9. Güvenlik

- Firestore rules: `allow read/write: if request.auth.uid != null`
- Workspace isolation: `request.resource.data.workspaceId == user.workspaceId`

---

## 10. Performans

- Firestore index: workspaceId + status
- Query: customers where workspaceId, orderBy createdAt

---

## 11. Monetization (SaaS)

- **Free:** 100 müşteri
- **Pro:** unlimited, AI scans
- **Team:** multi user

---

## 12. Web Dashboard (Gelecek Faz)

Tek veri tabanı: React Web + Firebase ile Admin Dashboard eklenebilir.

---

## 13. AI Lead Scoring

AI müşterinin potansiyelini tahmin eder: High / Medium / Low. Satış ekipleri için değerli.

---

## 14. Analytics

Dashboard: Toplam müşteri, satış pipeline, bu ay kazanılan müşteriler, yaklaşan randevular.

---

## 15. AI Not Özetleme

Uzun notları özetler. Customer interaction summary.
