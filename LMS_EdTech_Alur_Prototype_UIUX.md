# LMS Belajar Online — Konsep, Alur Kerja & Prototype

## 1. Konsep Produk

LMS ini terinspirasi dari pola belajar platform seperti Ruangguru, tetapi dirancang sebagai produk sendiri dengan identitas, UI, dan fitur yang berbeda.

**Target pengguna**
- Siswa SMP/SMA/SMK
- Guru/tentor
- Admin

**Tujuan utama**
- Membantu siswa belajar melalui video, materi, latihan, kuis, dan tryout.
- Memantau progres belajar secara jelas.
- Membuat guru dapat mengelola kelas dan materi.
- Memberikan admin kontrol penuh terhadap pengguna, konten, kelas, dan laporan.

---

# 2. Struktur Role

## Siswa
- Register/Login
- Pilih jenjang, kelas, dan mata pelajaran
- Melihat rekomendasi belajar
- Mengikuti kelas
- Menonton video
- Membaca materi
- Mengerjakan latihan
- Mengikuti kuis/tryout
- Melihat nilai
- Melihat progres
- Mendapat achievement/badge
- Melihat jadwal belajar

## Guru/Tentor
- Dashboard guru
- Membuat kelas
- Upload video
- Upload materi/PDF
- Membuat latihan
- Membuat kuis
- Melihat nilai siswa
- Melihat progres kelas
- Memberikan pengumuman

## Admin
- Dashboard statistik
- Kelola user
- Kelola guru
- Kelola kelas
- Kelola mata pelajaran
- Moderasi materi
- Kelola paket/langganan
- Kelola transaksi
- Laporan
- Pengaturan sistem

---

# 3. Alur Kerja Utama Siswa

```text
Landing Page
     ↓
Register / Login
     ↓
Onboarding
(Pilih jenjang + kelas + minat)
     ↓
Dashboard
     ↓
┌───────────────┬────────────────┬───────────────┐
│ Belajar       │ Latihan        │ Tryout        │
└───────┬───────┴───────┬────────┴───────┬───────┘
        ↓               ↓                ↓
     Kelas          Bank Soal         Tryout
        ↓               ↓                ↓
     Materi         Kerjakan Soal      Kerjakan
        ↓               ↓                ↓
     Video           Hasil Nilai       Nilai
        ↓               ↓                ↓
   Tandai selesai      Pembahasan      Ranking
        ↓
     Progress
        ↓
  Rekomendasi belajar
```

---

# 4. Alur Detail Belajar

```text
Dashboard
   ↓
Pilih "Lanjutkan Belajar"
   ↓
Halaman Kelas
   ↓
Pilih Bab
   ↓
Pilih Materi
   ↓
Video / PDF / Artikel
   ↓
Tombol "Selesai"
   ↓
Latihan Soal
   ↓
Submit
   ↓
Hasil
   ↓
Pembahasan
   ↓
Progress diperbarui
   ↓
Unlock materi berikutnya
```

## Aturan Progress

Contoh:

- Video selesai = +20%
- Materi selesai = +20%
- Latihan selesai = +30%
- Kuis selesai = +30%

Progress kelas dihitung dari seluruh aktivitas yang sudah diselesaikan.

---

# 5. Alur Pendaftaran

```text
Register
 ↓
Nama
Email/No. HP
Password
 ↓
Verifikasi
 ↓
Pilih Jenjang
 ↓
Pilih Kelas
 ↓
Pilih Mata Pelajaran
 ↓
Pilih Target Belajar
 ↓
Dashboard Personal
```

---

# 6. Alur Kelas

```text
Dashboard
 ↓
Menu "Kelas Saya"
 ↓
Pilih Kelas
 ↓
Detail Kelas
 ├── Overview
 ├── Materi
 ├── Video
 ├── Latihan
 ├── Kuis
 └── Progress
```

Contoh struktur:

```text
Matematika Kelas XI
│
├── Bab 1 — Matriks
│   ├── Video 1
│   ├── Materi PDF
│   ├── Latihan
│   └── Kuis
│
├── Bab 2 — Program Linear
│   ├── Video 1
│   ├── Video 2
│   ├── Materi PDF
│   └── Latihan
│
└── Bab 3 — Barisan & Deret
    ├── Video
    ├── Materi
    └── Kuis
```

---

# 7. Prototype / Sitemap

```text
PUBLIC
├── Landing Page
├── Tentang Kami
├── Daftar Kelas
├── Detail Kelas
├── Harga/Paket
├── Login
└── Register

STUDENT
├── Dashboard
├── Explore
│   ├── Semua Kelas
│   ├── Mata Pelajaran
│   └── Tryout
├── Kelas Saya
│   └── Detail Kelas
├── Belajar
│   ├── Video Player
│   ├── Materi
│   ├── Latihan
│   └── Kuis
├── Progress
├── Jadwal
├── Achievement
├── Notifikasi
└── Profile

TEACHER
├── Dashboard
├── Kelas
├── Materi
├── Video
├── Soal
├── Kuis
├── Siswa
├── Nilai
└── Profile

ADMIN
├── Dashboard
├── Users
├── Teachers
├── Classes
├── Subjects
├── Content
├── Packages
├── Transactions
├── Reports
└── Settings
```

---

# 8. Prototype Halaman Dashboard Siswa

```text
┌──────────────────────────────────────────────────────────────┐
│ LOGO       Search materi...             🔔   Profile          │
├───────────────┬──────────────────────────────────────────────┤
│ Dashboard     │  Halo, Nawaf! 👋                             │
│ Kelas Saya    │  Siap belajar hari ini?                     │
│ Explore       │                                              │
│ Tryout        │  ┌────────────────────────────────────────┐  │
│ Progress      │  │ Lanjutkan Belajar                       │  │
│ Jadwal        │  │ Matematika — Matriks                    │  │
│ Achievement   │  │ ████████████░░░░ 72%                    │  │
│               │  │ [ Lanjutkan ]                            │  │
│               │  └────────────────────────────────────────┘  │
│               │                                              │
│               │  Rekomendasi Untukmu                         │
│               │  ┌────────┐ ┌────────┐ ┌────────┐           │
│               │  │ Math   │ │ English│ │ Coding │           │
│               │  │ 12 Bab │ │ 8 Bab  │ │ 15 Bab │           │
│               │  └────────┘ └────────┘ └────────┘           │
│               │                                              │
│               │  Target Mingguan                             │
│               │  ███████████████░░ 75%                       │
└───────────────┴──────────────────────────────────────────────┘
```

---

# 9. Prototype Halaman Detail Kelas

```text
┌──────────────────────────────────────────────────────────────┐
│ ← Kembali                                                    │
│                                                              │
│ MATEMATIKA KELAS XI                                         │
│ Matriks & Operasinya                                        │
│ ⭐ 4.9   • 24 Materi   • 12 Latihan                         │
│                                                              │
│ [ Mulai Belajar ]                                            │
│                                                              │
│ Progress Kelas                                               │
│ █████████████░░░ 72%                                        │
│                                                              │
│ DAFTAR MATERI                                                │
│                                                              │
│ ✓ 01. Pengenalan Matriks                    15:20            │
│ ✓ 02. Ordo Matriks                         18:40            │
│ ▶ 03. Operasi Matriks                      22:10            │
│ 🔒 04. Determinan                           20:30            │
│ 🔒 05. Invers Matriks                       25:10            │
└──────────────────────────────────────────────────────────────┘
```

---

# 10. Prototype Video Learning

```text
┌──────────────────────────────────────────────────────────────┐
│ ← Operasi Matriks                                            │
├───────────────────────────────────────────────┬──────────────┤
│                                               │ DAFTAR BAB   │
│                                               │              │
│              VIDEO PLAYER                     │ ✓ Materi 01  │
│                                               │ ✓ Materi 02  │
│                                               │ ▶ Materi 03  │
│                                               │ 🔒 Materi 04  │
│                                               │              │
│                                               │ Progress     │
│                                               │ ███████░ 72% │
├───────────────────────────────────────────────┴──────────────┤
│ Operasi Matriks                                              │
│ 22:10 • Matematika XI                                        │
│                                                              │
│ [ ← Sebelumnya ]                         [ Materi Berikut → ] │
│                                                              │
│ Deskripsi                                                     │
│ Pelajari konsep penjumlahan, pengurangan, dan perkalian      │
│ matriks melalui contoh sederhana.                            │
│                                                              │
│ [ Tandai Selesai ✓ ]                                         │
└──────────────────────────────────────────────────────────────┘
```

---

# 11. Prototype Latihan Soal

```text
┌──────────────────────────────────────────────────────────────┐
│ Latihan — Operasi Matriks                    Soal 5 / 10     │
│                                                              │
│ Progress                                                     │
│ ██████████░░░░░░░ 50%                                        │
│                                                              │
│ Jika A = ... dan B = ..., maka A + B adalah ...?             │
│                                                              │
│ ○ A. ...                                                     │
│ ○ B. ...                                                     │
│ ○ C. ...                                                     │
│ ○ D. ...                                                     │
│                                                              │
│ [ ← Sebelumnya ]                         [ Berikutnya → ]    │
└──────────────────────────────────────────────────────────────┘
```

---

# 12. Prototype Hasil Kuis

```text
┌──────────────────────────────────────────────────────────────┐
│                    HASIL LATIHAN                             │
│                                                              │
│                         85                                   │
│                    Good Job! 🎉                              │
│                                                              │
│ Benar        Salah        Tidak Dijawab                      │
│ 17           3            0                                  │
│                                                              │
│ █████████████████░░ 85%                                      │
│                                                              │
│ [ Lihat Pembahasan ]   [ Ulangi Latihan ]                    │
│                                                              │
│ Rekomendasi: pelajari kembali materi "Operasi Matriks".      │
└──────────────────────────────────────────────────────────────┘
```

---

# 13. Fitur yang Membuat LMS Lebih Menarik

## Core Feature
- Video learning
- Materi PDF
- Bank soal
- Kuis
- Tryout
- Progress tracking
- Bookmark materi
- Search
- Notifikasi
- Jadwal belajar

## Fitur Diferensiasi
- AI Study Assistant
- Rekomendasi materi berdasarkan hasil latihan
- Learning path otomatis
- Streak belajar
- XP dan level
- Achievement/badge
- Daily challenge
- Leaderboard kelas
- Flashcard
- Pomodoro belajar
- Catatan pribadi pada materi
- Riwayat aktivitas
- Analisis kelemahan siswa

## AI Study Assistant

Contoh:

```text
Siswa mendapat nilai:
Matematika = 82
Fisika = 70
Bahasa Inggris = 91

AI mendeteksi:
⚠️ Fisika perlu ditingkatkan

Rekomendasi:
1. Pelajari "Hukum Newton"
2. Tonton Video 03
3. Kerjakan 10 soal
4. Ulangi kuis
```

---

# 14. Gamifikasi

Sistem XP:

```text
Menonton video selesai       +10 XP
Menyelesaikan materi         +10 XP
Latihan selesai              +20 XP
Nilai > 80                  +30 XP
Daily Challenge              +50 XP
Streak 7 hari               +100 XP
```

Level:

```text
Level 1 — Beginner
Level 2 — Explorer
Level 3 — Learner
Level 4 — Achiever
Level 5 — Master
```

---

# 15. Navigasi UI

## Desktop

Sidebar:

```text
🏠 Dashboard
📚 Kelas Saya
🔎 Explore
📝 Latihan
🎯 Tryout
📊 Progress
📅 Jadwal
🏆 Achievement
🔔 Notifikasi
⚙️ Pengaturan
```

## Mobile

Bottom navigation:

```text
Home | Kelas | Latihan | Progress | Profile
```

---

# 16. Design System

## Style

Gunakan gaya:
- Modern
- Clean
- Friendly
- Educational
- Premium
- Tidak terlalu ramai
- Banyak white space
- Rounded card
- Soft shadow
- Icon sederhana
- Micro interaction

## Warna

Rekomendasi:

```text
Primary      #5B5FEF
Secondary    #7C3AED
Accent       #22C55E
Background   #F8FAFC
Text         #0F172A
Muted        #64748B
```

Gunakan warna utama secara konsisten dan jangan memenuhi seluruh layar dengan warna mencolok.

## Typography

Rekomendasi:
- Inter
- Plus Jakarta Sans
- Poppins

Heading:
- Bold
- Besar
- Kontras

Body:
- Regular
- Line-height nyaman

---

# 17. UI/UX Prompt untuk AI Design Generator

Gunakan prompt berikut untuk membuat desain UI/UX:

```text
Design a modern premium EdTech LMS platform inspired by the best learning experiences from modern online education platforms, but with a completely original visual identity.

Create a complete responsive UI/UX system for a learning management platform targeting Indonesian middle school and high school students.

Design language:
- modern
- clean
- premium
- friendly
- youthful
- professional
- highly usable
- spacious layouts
- rounded cards
- subtle shadows
- smooth micro-interactions
- strong visual hierarchy
- accessible typography

Color system:
- Primary: #5B5FEF
- Secondary: #7C3AED
- Accent: #22C55E
- Background: #F8FAFC
- Text: #0F172A
- Muted: #64748B

Use Inter or Plus Jakarta Sans.

Create these screens:

1. Landing Page
- Hero section
- headline
- CTA "Mulai Belajar"
- featured classes
- learning benefits
- statistics
- testimonials
- pricing
- FAQ
- footer

2. Student Dashboard
- personalized greeting
- continue learning card
- learning progress
- weekly learning target
- recommended classes
- recent activities
- upcoming schedule
- achievement
- streak
- AI learning recommendation

3. Explore Classes
- search
- filter by grade
- subject categories
- difficulty
- popular classes
- recommended classes

4. Class Detail
- course thumbnail
- title
- teacher
- rating
- progress
- chapter list
- video/material/quiz indicators
- CTA continue learning

5. Video Learning Page
- large video player
- chapter sidebar
- lesson progress
- lesson description
- notes
- bookmark
- previous/next lesson
- mark as completed

6. Exercise Page
- question number
- progress bar
- multiple choice answers
- timer
- navigation between questions

7. Quiz Result
- large score
- correct/wrong statistics
- progress visualization
- answer review
- explanation
- retry button
- AI recommendation

8. Progress Dashboard
- weekly chart
- subject performance
- learning hours
- completed lessons
- quiz scores
- weak subjects
- learning streak

9. Achievement Page
- badges
- XP
- level
- streak
- leaderboard

10. Profile
- avatar
- student information
- learning preferences
- account settings

11. Teacher Dashboard
- class statistics
- active students
- average score
- content management
- assignments
- quizzes
- student progress

12. Admin Dashboard
- total students
- teachers
- classes
- revenue
- active users
- charts
- content moderation
- transaction management

UX requirements:
- Desktop and mobile responsive
- clear navigation
- consistent spacing
- accessible contrast
- empty states
- loading states
- error states
- success states
- hover states
- active states
- disabled states
- confirmation dialogs
- toast notifications

Make the interface feel like a polished real-world SaaS EdTech product, not a generic template.

Use realistic Indonesian content and labels.

Create reusable components:
- buttons
- cards
- navbar
- sidebar
- bottom navigation
- progress bars
- tabs
- badges
- chips
- dropdowns
- modal
- toast
- course cards
- lesson cards
- quiz components
- charts

Focus heavily on usability, information hierarchy, consistency, and conversion.

The final design should look professional enough to be presented as a startup/product portfolio project.
```

---

# 18. Prompt Khusus Dashboard Siswa

```text
Create a high-fidelity student dashboard for a modern Indonesian EdTech LMS.

Use a clean premium white background with purple-blue primary accents.

Layout:
- left sidebar navigation
- top search bar
- notification icon
- student profile
- personalized greeting
- continue learning hero card
- progress percentage
- weekly learning target
- recommended courses
- recent activity
- upcoming learning schedule
- achievement card
- learning streak
- AI recommendation card

Make the dashboard visually rich but not crowded.

Use realistic Indonesian course names such as:
- Matematika Kelas XI
- Bahasa Inggris
- Pemrograman Dasar
- Fisika
- Bahasa Indonesia

Use modern rounded cards, subtle shadows, clean charts, clear typography, and strong visual hierarchy.

Include hover states and responsive behavior.
```

---

# 19. Prompt Khusus Mobile App

```text
Design a modern mobile-first EdTech LMS application for Indonesian students.

Create:
- onboarding
- login/register
- home dashboard
- explore
- course detail
- video learning
- exercise
- quiz result
- progress
- achievement
- profile

Use bottom navigation:
Home, Kelas, Latihan, Progress, Profile.

Use premium modern UI, rounded cards, subtle shadows, purple-blue gradient accents, large readable typography, clean icons, generous spacing, and smooth micro-interactions.

Make the interface easy to use with one hand.

Include:
- progress indicators
- streak
- XP
- badges
- AI recommendation
- continue learning
- recommended course
- daily challenge

Do not copy the visual identity of existing EdTech platforms. Create an original design system.
```

---

# 20. MVP Prioritas

Jika ingin mulai coding, jangan langsung membuat semua fitur.

## Phase 1 — MVP

```text
Authentication
↓
Student Dashboard
↓
Course
↓
Chapter
↓
Video
↓
Material
↓
Exercise
↓
Quiz
↓
Result
↓
Progress
```

## Phase 2

```text
Teacher Dashboard
↓
Course Management
↓
Video Management
↓
Question Bank
↓
Student Management
```

## Phase 3

```text
AI Recommendation
Gamification
Achievement
Leaderboard
Tryout
Subscription
Payment
Notification
```

---

# 21. Rekomendasi Tech Stack

## Frontend Web
- React + Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Recharts

## Backend
- Laravel
- REST API
- Laravel Sanctum

## Database
- MySQL

## Storage
- Cloudinary / S3-compatible storage

## Video
- Cloudflare Stream / Mux / object storage

## Authentication
- Laravel Sanctum
- Google OAuth sebagai opsi

## Deployment
- Frontend: Vercel
- Backend: VPS / Railway / cloud server
- Database: MySQL managed/VPS

---

# 22. Struktur Database Awal

```text
users
- id
- name
- email
- password
- role
- avatar

student_profiles
- id
- user_id
- grade
- school
- learning_goal

teachers
- id
- user_id
- bio
- specialization

courses
- id
- teacher_id
- subject_id
- title
- description
- thumbnail
- level
- status

chapters
- id
- course_id
- title
- order

lessons
- id
- chapter_id
- title
- type
- video_url
- content
- duration
- order

questions
- id
- lesson_id
- question
- option_a
- option_b
- option_c
- option_d
- correct_answer
- explanation

enrollments
- id
- user_id
- course_id
- progress
- enrolled_at

lesson_progress
- id
- user_id
- lesson_id
- status
- completed_at

quiz_attempts
- id
- user_id
- lesson_id
- score
- started_at
- completed_at

achievements
- id
- name
- description
- icon

user_achievements
- id
- user_id
- achievement_id
- earned_at
```

---

# 23. Kesimpulan

LMS sebaiknya dibangun sebagai ekosistem belajar, bukan hanya website yang berisi video.

**Core loop:**

```text
Belajar
 ↓
Latihan
 ↓
Nilai
 ↓
Analisis
 ↓
Rekomendasi
 ↓
Belajar kembali
```

Loop tersebut dapat menjadi fondasi utama produk karena siswa selalu mendapatkan alasan untuk kembali belajar dan mengetahui apa yang harus dipelajari berikutnya.

Untuk tahap awal, fokuskan MVP pada pengalaman belajar siswa terlebih dahulu. Setelah alur tersebut stabil, baru tambahkan dashboard guru, admin, AI, gamifikasi, tryout, dan sistem berlangganan.
