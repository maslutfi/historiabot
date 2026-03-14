# HistoriaBot - Chatbot Sejarah Indonesia 🇮🇩

HistoriaBot adalah asisten obrolan (chatbot) cerdas berbasis AI yang didesain interaktif untuk menceritakan berbagai kejadian, pertempuran, peninggalan, dan profil tokoh sejarah kemerdekaan hingga masa lalu Nusantara.

Yang membuat **HistoriaBot** spesial adalah AI secara eksplisit diinstruksikan untuk selalu menambahkan **fakta sejarah unik/tersembunyi dalam sejarah Indonesia yang jarang diketahui** di setiap akhirnya menjelaskan sesuatu!

Proyek ini dibangun menggunakan **Vite**, **Vanilla JavaScript**, dan didukung oleh **Google Generative AI SDK (Gemini)**. Sangat cepat, modern, tanpa *framework* yang berat!

## 🌟 Fitur Utama

- **Pilihan Gaya Berbicara (Persona)**: Kamu bisa mengubah gaya bercerita AI menjadi `Santai & Asik`, `Formal & Akademis`, atau seperti `Pencerita Epik` legenda Nusantara.
- **Memori Kontekstual**: AI dapat mengingat alur obrolan kalian layaknya mengobrol panjang dengan sejarawan.
- **Pilihan Model Termutakhir**: Didukung opsi model bahasa Google Gemini terbaru, mulai dari `Gemini 3.1 Flash Lite` yang ngebut, hingga `Gemini 2.5 Flash`.
- **UI Modern (Glassmorphism)**: Tampilan visual premium dengan dukungan *Dark Mode* dan kesan menembus pandang, plus animasi *typing indicator* otentik.
- **Environment Aman**: *API Key* bisa disimpan rapi di dalam *file* lingkungan (`.env`) agar siap dipublikasikan namun aman di jaringan lokal tanpa harus memasukkannya berkali-kali di UI.

---

## 🚀 Panduan Kloning & Pemasangan Langsung (Mengerjakan Proyek Anda)

Untuk menjalankan situs ini di laptop kesayanganmu *(setup lokal)* silakan ikuti langkah-langkah mudah di bawah ini. 

### Prasyarat
- Anda perlu **Node.js** (rekomendasi: versi 18 ke atas) terinstal di komputermu. Cek dengan `node -v` di terminal.
- Sebuah kunci **Gemini API Key**. Kamu bisa mendapatkannya secara gratis dengan Login di [Google AI Studio](https://aistudio.google.com/app/apikey).

### Langkah Menjalankan Aplikasi

1. **Unduh Salinan Repositori (Clone)**  
   Buka terminal/CMD dan kloning repositori ini ke folder pilihanmu:
   ```bash
   git clone https://github.com/USERNAME_ANDA/namarepo-anda.git
   ```
   Lalu arahkan teminal masuk ke dalam foldernya:
   ```bash
   cd namarepo-anda
   ```

2. **Ganti Nama `.env.example`**  
   Agar kuncimu aman dan dibaca langsung oleh sistem tanpa memunculkan kotak input *API Key*, ganti nama (Rename) file `.env.example` yang ada di dalam berkas folder menjadi `.env` saja.

3. **Masukkan API Key Kamu**  
   Buka file `.env` tersebut menggunakan Notepad atau Editor (VS Code), lalu masukkan kunci API Rahasia Gemini-mu tanpa spasi ekstra dan tanda kutip. Contohnya:
   ```env
   VITE_GEMINI_API_KEY=AIzaSyABCD1234xxxxxtxxw_RahasiaAnda
   ```

4. **Unduh Paket / Dependency**  
   Instal alat-alat atau pustaka bawaan Node yang diperlukan project ini. Perintah ini hanya membutuhkan waktu sebentar saja.
   ```bash
   npm install
   ```

5. **Luncurkan Aplikasi (Jalankan Lokal!)**  
   Ketikan ini, dan sebuah peladen (server) lokal portabel akan terjalin!
   ```bash
   npm run dev
   ```
   > 🔗 Biasanya alamat Web lokal kamu akan muncul beralamatkan: `http://localhost:5173/`.  Buka tautan ini di peramban web kalian dan HistoriaBot siap menyambut!

---

## 🛠️ Stack Teknologi

- **Bahasa**: HTML5, Vanilla JavaScript, CSS (Variables + Flexbox)
- **Bundler Proyek**: [Vite](https://vitejs.dev)
- **Modul AI**: `@google/generative-ai`

## 🎓 Deliverables Tugas Akhir

Proyek telah memenuhi tugas perihal *"AI API Integration untuk Chatbot Final Project"*. 
- **Use Case:** Education bot yang terlimitasi untuk asisten obrolan kurikulum Sejarah Indonesia.
- **Kondisi Khusus (Kreatif Parameter):** Memiliki model bahasa Indonesia berbasis narasi, variasi Persona pengurai cerita, serta selalu diarahkan memberikan satu wawasan pengetahuan rahasia/langkat yang *out of the box*. Dilengkapi ingatan obrolan (`memory`).
- **Integrasi API**: Gemini SDK murni.

Selamat mengeksplorasi jejak masa lampau Nusantara bersama HistoriaBot! 🕯️📜
