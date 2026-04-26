# DarkLove • Konuşma Analizi 

Sohbet geçmişinizi yükleyerek gizli kalmış duyguları, kelime alışkanlıklarını ve iletişimin nabzını saniyeler içinde keşfedebileceğiniz modern, hızlı ve şık bir analiz aracı. 

![DarkLove Preview](https://via.placeholder.com/1200x600?text=DarkLove+Premium+Glassmorphism+UI)

##  Özellikler

- **Duygu Analizi (Sentiment Analysis):** Mesajların pozitif, negatif veya toksik olma durumunu inceler.
- **Detaylı İstatistikler:** Toplam tur sayısı, kelime sayısı, soru sorma oranları gibi verileri sunar.
- **Görsel Raporlama:** Recharts destekli, göz alıcı cam efekti (glassmorphism) bar ve pasta grafikleriyle kimin ne kadar konuştuğunu görün.
- **Kelime Sıklığı:** Konuşmada en çok geçen kelimeleri filtreleyerek (kapsamlı Türkçe stopword'ler hariç tutularak) çıkartır.
- **Modern Arayüz:** Next.js, Tailwind CSS ve Lucide Icons kullanılarak tasarlanmış, kusursuz koyu tema (Dark Mode).

##  Kurulum

Yerel ortamınızda projeyi çalıştırmak için aşağıdaki adımları izleyin:

1. **Repoyu Klonlayın:**
   ```bash
   git clone https://github.com/petrofi/darklove-konu-ma-analizi-.git
   cd darklove-konu-ma-analizi-
   ```

2. **Bağımlılıkları Yükleyin:**
   ```bash
   npm install
   # veya
   yarn install
   # veya
   pnpm install
   ```

3. **Geliştirme Sunucusunu Başlatın:**
   ```bash
   npm run dev
   ```

4. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresine giderek projeyi görüntüleyin.

##  Kullanım Nasıl Çalışır?

- `WhatsApp`, `Discord` veya herhangi bir platformdan dışa aktardığınız `.txt` formatındaki sohbet geçmişini ana sayfadaki yükleme alanına sürükleyin veya doğrudan metin kutusuna yapıştırın.
- `Analiz Et` butonuna tıkladığınızda sistem anında kelime listelerini işler ve sonuçları ekranınızda grafiklerle birlikte gösterir.

##  NLP ve Türkçe Stopwords

Projede `public/turkish_wordlists.txt` dizininde, analizleri iyileştiren genişletilmiş bir NLP **Stopwords**, **Pozitif**, **Negatif** ve **Toksik** kelime listesi bulunmaktadır. 

##  Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Daha fazla bilgi için `LICENSE` dosyasına göz atabilirsiniz.
