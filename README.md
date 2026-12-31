# Pusula AI — Şahsi Yapay Zeka, Konum & Zaman Takip Sitesi

Kişisel günlük ihtiyaçlar için tasarlanmış tek sayfalık (HTML/CSS/JS) kişisel asistan web uygulaması.

## Özellikler

- **Şahsi Yapay Zeka Asistanı**:
  - Anlık hava durumuna, rüzgara, yağış ihtimaline ve üşüme hassasiyetine göre kıyafet önerisi verir.
  - Günlük özet, uyku döngüsü (90 dk) hesaplama, indirim/matematik hesapları, çalışma/odak önerileri ve hızlı not alma (`Not al: ...`) özelliklerini anahtarsız olarak dahili sunar.
  - İsteğe bağlı olarak **Ayarlar & Konumlar** panelinden kendi Gemini veya OpenAI API anahtarını bağlayarak tüm canlı bağlamla harici LLM'e sorabilirsin.
- **Konum & Mesafe Takibi (Ev · Yurt · Okul)**:
  - `GPS` ile anlık konum bulma, hazır şehir seçimi veya **Google Haritalar linki / koordinat (`enlem, boylam`)** yapıştırarak Ev, Yurt ve Okul koordinatlarını kaydetme.
  - Kuş uçuşu (Haversine) ve şehir içi tahmini yol mesafesi, yürüyüş / toplu taşıma / araç süreleri, pusula yönü ve canlı SVG yön radarı.
- **Zaman İlerlemesi**:
  - **Yıl**, **Ay**, **Hafta (Pazartesi–Pazar)** ve **Gün** bazında saniyelik güncellenen tamamlanma yüzdeleri ve kalan süreler.

## Çalıştırma

Herhangi bir derleme adımı gerekmez: `/home/antigravity/kisisel-site/index.html` dosyasını tarayıcıda açabilir veya bir statik sunucu (`python3 -m http.server`) ile sunabilirsin.
