# TRYZ Yapay Zekâ

TRYZ, paylaşılan tasarıma göre hazırlanmış bir sohbet arayüzüdür. Gerçek yapay zekâ cevapları OpenAI API üzerinden gelir. API anahtarı tarayıcıda değil, Node.js sunucusunda tutulur.

## Gerekenler
- Node.js 18 veya üzeri
- OpenAI API anahtarı (API kullanımı ücretlendirmeye tabi olabilir)

## Windows'ta çalıştırma
1. ZIP dosyasını bir klasöre çıkar.
2. Klasörde `.env.example` dosyasının kopyasını oluştur ve kopyanın adını `.env` yap.
3. `.env` dosyasını Not Defteri ile aç. `OPENAI_API_KEY=` satırının sağına kendi API anahtarını yaz. Anahtarını kimseyle paylaşma.
4. Klasörün adres çubuğuna `cmd` yazıp Enter'a bas.
5. Açılan terminale `npm start` yaz.
6. Tarayıcıda `http://localhost:3000` adresini aç.

## Model seçimi
`.env` içindeki `OPENAI_MODEL` değerini hesabında erişimin olan bir model adıyla değiştirebilirsin. Varsayılan değer `gpt-4.1`.

## Notlar
- API anahtarı olmadan arayüz açılır ama gerçek AI cevabı veremez.
- API kullanımının ücretleri OpenAI hesabına göre değişebilir.
- "Seni kim yaptı?" sorusuna istenen İlyas Işık cevabı sistem talimatında tanımlıdır.
- Doğru cevap hedeflenir; hiçbir yapay zekâ her konuda hatasızlık garantisi veremez.
