/**
 * Data Model & Mock Database for EduFuture LMS Prototype
 * Based on LMS_EdTech_Alur_Prototype_UIUX.md
 */

const INITIAL_DATA = {
  // Auth & Session State
  auth: {
    isLoggedIn: false, // Default: False, showing Landing Page first
    token: null
  },

  currentUser: {
    id: "user-01",
    name: "Nawaf",
    email: "nawaf@student.edufuture.id",
    role: "student", // 'student' | 'teacher' | 'admin'
    grade: "SMA Kelas XI",
    school: "SMAN 1 Jakarta",
    target: "Lolos PTN Top 3 & Juara Olimpiade",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDmC3_rL0KjjBf8jkd5rf7XMxXOJlZP9DObbd8GD23vCv_1E8ddEeTilfzLuanqcaML003O-Kiogl_7ETwD-PKwv_-Kv1Qhsuyi2SbZe5hrk6t4gUwHD6uYmTGxnHWW0LT-deYYLWNck7m00-RzKTx1uUZjPVGtJavyLq5SClQwfxidcAMumDGOYj_EBj_Zxq-Dy9__fOEBI4q_7uIzvUyH4nzogHxZWhvdFRLpoaUVWEu-aYNsA0th",
    xp: 380,
    level: 3,
    levelTitle: "Learner",
    streak: 5,
    weeklyTargetHours: 15,
    weeklyCurrentHours: 12,
    isPremiumSubscriber: true, // Has active paid plan
    activePlan: "Paket Juara Semester",
    purchasedCourses: ["course-math-11", "course-prog-web", "course-eng-01"],
    enrolledCourses: ["course-math-11", "course-prog-web", "course-eng-01"],
    completedLessons: ["lesson-m1-1", "lesson-m1-2", "lesson-m1-3", "lesson-m2-1"],
    lessonNotes: {
      "lesson-m2-2": "Catatan penting: Perkalian matriks A x B hanya bisa jika kolom A = baris B! Rumus determinan 2x2 = ad - bc."
    },
    bookmarks: ["course-math-11", "lesson-m2-2"],
    dailyChallengeCompleted: false,
    quizHistory: [
      {
        courseId: "course-math-11",
        lessonId: "lesson-m1-3",
        title: "Kuis Pengenalan Matriks",
        score: 100,
        correct: 10,
        wrong: 0,
        date: "2026-08-15"
      }
    ],
    badges: ["badge-first-step", "badge-math-wizard", "badge-streak-master"]
  },

  subscriptionPlans: [
    {
      id: "plan-monthly",
      name: "Paket Juara Bulanan",
      badge: "Paling Populer",
      price: 99000,
      priceFormatted: "Rp 99.000",
      period: "per bulan",
      features: [
        "Akses ke seluruh 500+ Video Materi Full HD",
        "Bank Soal & Pembahasan Lengkap",
        "AI Study Assistant 24/7",
        "Rangkuman PDF & Cheat-Sheet",
        "Sertifikat Kelulusan Resmi"
      ],
      recommended: true
    },
    {
      id: "plan-semester",
      name: "Paket Intensif UTBK & Semester",
      badge: "Hemat 40%",
      price: 199000,
      priceFormatted: "Rp 199.000",
      period: "per 6 bulan",
      features: [
        "Semua fitur Paket Bulanan",
        "10x Simulasi Tryout UTBK SNBT Nasional",
        "Analisis Peluang Lolos PTN dengan AI",
        "Sesi Bimbingan Live Q&A Bareng Tutor",
        "Grup Diskusi Belajar Komunitas Juara"
      ],
      recommended: false
    },
    {
      id: "plan-annual",
      name: "Paket All-Access 1 Tahun",
      badge: "Super Value",
      price: 299000,
      priceFormatted: "Rp 299.000",
      period: "per 1 tahun",
      features: [
        "Akses Unlimited Semua Jenjang (SMP/SMA/SMK)",
        "Tryout UTBK Tanpa Batas",
        "Prioritas Tanya Tutor 1-on-1",
        "Download Materi Offline",
        "Akses Fitur Eksklusif Selamanya"
      ],
      recommended: false
    }
  ],

  paymentMethods: [
    {
      id: "qris",
      name: "QRIS Instant (GoPay, OVO, Dana, ShopeePay)",
      icon: "qr_code_2",
      type: "E-Wallet / QR",
      instructions: "Pindai kode QR menggunakan aplikasi e-wallet apa saja."
    },
    {
      id: "va-bca",
      name: "BCA Virtual Account",
      icon: "account_balance",
      type: "Virtual Account",
      vaNumber: "8809123849102",
      instructions: "Transfer melalui m-BCA atau ATM BCA ke nomor VA di atas."
    },
    {
      id: "va-mandiri",
      name: "Mandiri Virtual Account",
      icon: "account_balance",
      type: "Virtual Account",
      vaNumber: "8901238491023",
      instructions: "Transfer melalui Livin' by Mandiri ke nomor VA di atas."
    },
    {
      id: "gopay",
      name: "GoPay Direct Checkout",
      icon: "account_balance_wallet",
      type: "E-Wallet",
      instructions: "Konfirmasi pembayaran langsung di aplikasi Gojek kamu."
    }
  ],

  vouchers: {
    "EDUJUARA": { code: "EDUJUARA", discountPercent: 50, description: "Diskon 50% Khusus Pengguna Baru" },
    "DISKON20": { code: "DISKON20", discountPercent: 20, description: "Diskon 20% Pelajar Cerdas" }
  },

  teachers: [
    {
      id: "teacher-01",
      name: "Budi Santoso, M.Pd",
      title: "Tutor Senior Matematika • 8 Tahun Pengalaman",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBtiwGLEFaBEl578-p3fy-W-fpHSfKJ89I54OhwcJT1CL5Aqthnl0TdBIyV2rnw7KbrRCLBpk2cd78c3I_-3dcP4m928Ni4AMRzZ34aTDnjJ79DmjF1UuscNtRvMKIh4h7w8YoLsrY07flkHe3TsT-5Q3G78KX4jFB1pSvLuOJ0SkuPmtvpKsgtWrvZ600lkHowzc4jM345mpb8wUoQXU7QqJLV6tpT0CwUEgfTA6pyMr3z-dBFavNA",
      specialization: "Matematika SMA & Persiapan UTBK",
      verified: true
    },
    {
      id: "teacher-02",
      name: "Ibu Sarah Wijaya, S.Pd",
      title: "Master IELTS & English Coach • 6 Tahun Pengalaman",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuADXB4U550taynxvEUFd33MG55CWkUlWWo9xaWjcZ9xEFGIC0al_0j-ty5wtF6EpdsOoG_Byo---8giQnQTnfdERlAeF3OAgfK3HaX8W0qyQRye5r8LmFTDj19q-BpiapW8RtTUgtX_433B0Qj69F_Xlpm8oc1BFOqms4eaL6hggwAoIYEYnf9Prm77JGnpNhp0Eq0pLJqCAIGoQ8DRQNMe9VIpgmMSq5AiVXFgP0m8-tLeD2kpnCP3",
      specialization: "Bahasa Inggris Percakapan & Gramatika",
      verified: true
    },
    {
      id: "teacher-03",
      name: "Kak Reza Aditya, S.Kom",
      title: "Senior Frontend Engineer & Tech Educator",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDY61SrHtJVFcRTGVpQwCoLAMgCnpLkygNvmSc43sIhYkEoz6eCYtrR8NnNPGAFH_AR5gYSp3sJ0M1MsXcsw8Ju7Cfxe0ZEQCTidwTMR00D9nwMSMay7SMuU8ydYcaTN13stFTb1d3rv_MzkTGdUrsmMIpVsTVao5LOYcy8MIkfbwO2Si-O7OBsVwD70FQcwjQ2ScBTn8OHWYByzZhw17Ewj458OPXd5G5p6sf3HP1NG-T0122U4aRV",
      specialization: "Pemrograman Web & Logika Komputasi",
      verified: true
    },
    {
      id: "teacher-04",
      name: "Dr. Hendra Gunawan",
      title: "Dosen Fisika & Peneliti • 12 Tahun Pengalaman",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDltQStDRMWLtPGp0SuF3nx6bSNd86X6Vb359SOkPWKQUCg55C7EqkG41rF27bTluyhGzHOWtTpEvP66qGgp_9EcunR_WaFM8p_2hUMqauwhcHGnlL0scZzvd7Vtoh7X8qoPyoekyYm2okxpnt7Xoz3CATUEXwFSE7piwpr9yO3E88BZ4IHaS6XjcAtBd4WIBBKukBBvKjhidudbJHtmSvxFP1GNbEIFA5O-Q0mLbu6naFSd1VQXN0F",
      specialization: "Fisika Mekanika & Kuantum",
      verified: true
    }
  ],

  courses: [
    {
      id: "course-math-11",
      title: "Matematika Kelas XI — Master Matriks",
      subject: "Matematika",
      category: "Matematika",
      grade: "SMA",
      gradeFull: "SMA Kelas XI",
      level: "Menengah",
      price: 120000,
      priceFormatted: "Rp 120.000",
      isFree: false,
      trialAvailable: true,
      rating: 4.9,
      reviewCount: 1240,
      totalLessons: 24,
      totalExercises: 12,
      durationHours: 8,
      accentColor: "#5B5FEF",
      teacherId: "teacher-01",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAwPyggR8uOB3jZPJ09wSnSxeBQ52mZAfOYUZ6ujS__3sOSsNAz5qzRPmqyxDBMXyl2wDo9eKUxiiIRUQ4RsELQ2KlO2du7n1HDmEMwjMUzcvOdyFSyjLGNl3ZM8Y2TQYGcd83cbC33dik_K1DMAK99mnTFgFGt9K5ZW_swgf7iiV9_bJ2PmSTeSC4O0MHultmNlCu6FmYfMsFgk7CVkW0r3ToeYa5L3b4Nhoy28rmJ_U8vK6jiCiwh",
      description: "Kuasai konsep dasar hingga operasi kompleks pada matriks. Modul ini dirancang khusus untuk membantu pemahaman visual dan komputasi matematis dengan pendekatan modern dan studi kasus aplikatif.",
      chapters: [
        {
          id: "chap-m1",
          chapterNumber: "01",
          title: "Pengenalan Matriks (Trial Gratis)",
          description: "Definisi, notasi, dan jenis-jenis matriks dasar.",
          isTrial: true,
          lessons: [
            {
              id: "lesson-m1-1",
              title: "Konsep Dasar & Notasi Matriks",
              type: "video",
              duration: "12:45",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              description: "Pelajari pengertian matriks, ordo baris x kolom, dan cara membaca elemen matriks a_ij.",
              summary: "Matriks adalah susunan bilangan dalam bentuk baris dan kolom yang dibatasi tanda kurung. Ordo m x n menyatakan m baris dan n kolom."
            },
            {
              id: "lesson-m1-2",
              title: "Rangkuman Materi: Ordo & Jenis Matriks",
              type: "material",
              duration: "PDF Modul",
              description: "Modul bacaan lengkap mengenai matriks baris, kolom, persegi, diagonal, identitas, dan matriks nol.",
              contentHtml: `
                <div class="space-y-4 text-on-surface">
                  <h3 class="text-xl font-bold text-primary">Rangkuman Bab 1: Jenis-Jenis Matriks</h3>
                  <p class="text-base text-on-surface-variant">Matriks diklasifikasikan berdasarkan ordo dan pola elemen penyusunnya:</p>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                    <div class="p-4 bg-surface-container rounded-xl border border-outline-variant">
                      <h4 class="font-bold text-on-surface">1. Matriks Persegi</h4>
                      <p class="text-sm text-on-surface-variant mt-1">Matriks yang memiliki jumlah baris sama dengan jumlah kolom ($m = n$). Contoh ordo 2x2, 3x3.</p>
                    </div>
                    <div class="p-4 bg-surface-container rounded-xl border border-outline-variant">
                      <h4 class="font-bold text-on-surface">2. Matriks Identitas (I)</h4>
                      <p class="text-sm text-on-surface-variant mt-1">Matriks persegi dengan elemen diagonal utama bernilai 1 dan elemen lainnya bernilai 0.</p>
                    </div>
                    <div class="p-4 bg-surface-container rounded-xl border border-outline-variant">
                      <h4 class="font-bold text-on-surface">3. Matriks Transpose (A^T)</h4>
                      <p class="text-sm text-on-surface-variant mt-1">Matriks baru yang diperoleh dengan menukar baris menjadi kolom dan sebaliknya.</p>
                    </div>
                    <div class="p-4 bg-surface-container rounded-xl border border-outline-variant">
                      <h4 class="font-bold text-on-surface">4. Matriks Nol (O)</h4>
                      <p class="text-sm text-on-surface-variant mt-1">Matriks yang seluruh elemen di dalamnya bernilai nol.</p>
                    </div>
                  </div>
                </div>
              `
            },
            {
              id: "lesson-m1-3",
              title: "Kuis Pengenalan Matriks",
              type: "quiz",
              duration: "10 Soal",
              description: "Uji pemahaman dasar notasi, ordo, dan klasifikasi jenis matriks.",
              quizDataId: "quiz-m1"
            }
          ]
        },
        {
          id: "chap-m2",
          chapterNumber: "02",
          title: "Operasi Matriks (Materi Premium)",
          description: "Penjumlahan, pengurangan, perkalian skalar, dan perkalian matriks.",
          isTrial: false,
          lessons: [
            {
              id: "lesson-m2-1",
              title: "Penjumlahan & Pengurangan Matriks",
              type: "video",
              duration: "15:20",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
              description: "Syarat penjumlahan matriks: ordo kedua matriks harus sama. Elemen seletak dijumlahkan atau dikurangkan.",
              summary: "Penjumlahan matriks bersifat komutatif (A + B = B + A) dan asosiatif ((A + B) + C = A + (B + C))."
            },
            {
              id: "lesson-m2-2",
              title: "Perkalian Skalar & Perkalian Matriks",
              type: "video",
              duration: "22:10",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
              description: "Pelajari konsep perkalian skalar (k.A) dan algoritma perkalian baris kali kolom (A.B) secara detail dan visual.",
              summary: "Perkalian matriks A x B hanya terdefinisi jika kolom A = baris B. Perkalian matriks pada umumnya TIDAK komutatif (AB != BA)."
            },
            {
              id: "lesson-m2-3",
              title: "Modul Bacaan: Sifat & Trik Perkalian Cepat",
              type: "material",
              duration: "PDF Modul",
              description: "Panduan langkah demi langkah perkalian matriks ordo 2x2 dan 3x3 beserta tips eliminasi cepat pada ujian.",
              contentHtml: `
                <div class="space-y-4 text-on-surface">
                  <h3 class="text-xl font-bold text-primary">Kaidah Emas Perkalian Matriks</h3>
                  <div class="p-4 bg-primary/10 rounded-xl border border-primary/20 text-on-surface">
                    <p class="font-bold text-primary">Rumus Ordo:</p>
                    <p class="text-sm mt-1">Jika Matriks $A_{m \\times n}$ dikali Matriks $B_{n \\times p}$, maka Matriks Hasil $C$ berordo $m \\times p$.</p>
                  </div>
                  <h4 class="font-bold text-lg text-on-surface mt-4">Contoh Ordo 2x2:</h4>
                  <p class="text-sm text-on-surface-variant">
                    $$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} \\times \\begin{pmatrix} e & f \\\\ g & h \\end{pmatrix} = \\begin{pmatrix} ae + bg & af + bh \\\\ ce + dg & cf + dh \\end{pmatrix}$$
                  </p>
                </div>
              `
            },
            {
              id: "lesson-m2-4",
              title: "Latihan & Kuis: Operasi Matriks",
              type: "quiz",
              duration: "5 Soal Interaktif",
              description: "Latihan evaluasi pemahaman perkalian dan sifat operasi matriks untuk mengukur daya analisis.",
              quizDataId: "quiz-m2"
            }
          ]
        },
        {
          id: "chap-m3",
          chapterNumber: "03",
          title: "Determinan & Invers Matriks",
          description: "Metode Sarrus, kofaktor, dan mencari invers matriks ordo 2x2 & 3x3.",
          isTrial: false,
          lessons: [
            {
              id: "lesson-m3-1",
              title: "Determinan Matriks 2x2 dan 3x3",
              type: "video",
              duration: "20:30",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
              description: "Pelajari rumus determinan 2x2 (ad - bc) dan metode Sarrus untuk 3x3.",
              summary: "Jika det(A) = 0, matriks disebut matriks singular dan TIDAK memiliki invers."
            },
            {
              id: "lesson-m3-2",
              title: "Invers Matriks & Penerapan SPLDV",
              type: "material",
              duration: "PDF Modul",
              description: "Rumus invers A^-1 = 1/det(A) * Adjoin(A) serta penyelesaian sistem persamaan linear.",
              contentHtml: `<p>Materi Invers Matriks & SPLDV...</p>`
            },
            {
              id: "lesson-m3-3",
              title: "Kuis Evaluasi Determinan & Invers",
              type: "quiz",
              duration: "10 Soal",
              description: "Kuis komprehensif menguji seluruh konsep bab determinan dan invers.",
              quizDataId: "quiz-m3"
            }
          ]
        }
      ]
    },

    {
      id: "course-prog-web",
      title: "Dasar-Dasar Pemrograman Web (HTML & CSS)",
      subject: "Informatika",
      category: "Informatika",
      grade: "SMK",
      gradeFull: "SMK / SMA Kelas X-XI",
      level: "Pemula",
      price: 150000,
      priceFormatted: "Rp 150.000",
      isFree: false,
      rating: 4.7,
      reviewCount: 890,
      totalLessons: 18,
      totalExercises: 8,
      durationHours: 6,
      accentColor: "#3B82F6",
      teacherId: "teacher-03",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuBmO89YXGuZW-j-44Px6sNwMkc1F9mwBmpO3xd4YvLl8zflBsu07E9wPjQNZc1NDSJ7433V7E2ByFsp-aqaFXE78ioayT36_t2ghCYWALg294yNtpkOUGBbC_kaIj1g-qxHaBOK4oSRRnshOVvRhgT1lv8Re_u8J9s4KSnJV8rYzIgyFaHtGbzCmYVTMWGL0CT5k09r3ogLt1Wr2wz6pKB59hltr0srvcOIHB5X-3VVRgSkZvZJQ3xv",
      description: "Mulai langkah awal menjadi Web Developer dengan mempelajari struktur HTML5 semantik, styling CSS modern, dan responsive design.",
      chapters: [
        {
          id: "chap-p1",
          chapterNumber: "01",
          title: "Pengenalan HTML5 & Struktur Web",
          description: "Tag dasar, atribut, semantik, formulir, dan tabel.",
          lessons: [
            {
              id: "lesson-p1-1",
              title: "Struktur Dasar Dokumen HTML5",
              type: "video",
              duration: "14:10",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              description: "Belajar memahami DOCTYPE, html, head, body, tag heading, dan paragraf.",
              summary: "HTML adalah kerangka utama dari setiap situs web modern."
            },
            {
              id: "lesson-p1-2",
              title: "Latihan Soal: Logika HTML Semantik",
              type: "quiz",
              duration: "5 Soal",
              description: "Uji pemahaman tag semantik seperti header, main, section, dan article.",
              quizDataId: "quiz-p1"
            }
          ]
        }
      ]
    },

    {
      id: "course-eng-01",
      title: "Mastering Conversational English for Teens",
      subject: "Bahasa Inggris",
      category: "Bahasa Inggris",
      grade: "SMP",
      gradeFull: "SMP Kelas VIII-IX",
      level: "Menengah",
      price: 150000,
      priceFormatted: "Rp 150.000",
      isFree: false,
      rating: 4.9,
      reviewCount: 2150,
      totalLessons: 16,
      totalExercises: 10,
      durationHours: 7,
      accentColor: "#8A4CFC",
      teacherId: "teacher-02",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuDGfjczMn5sOS40q8k2D_dp7ZxjiEFKKKG1aMAkZtoZVwrhHgkZcveBmVdJdnfGzlP6C3_LlwuCgBBM25ByV8dFvmbA2fuX1DDHGxQRPUcnTPWTBLCkm2OpP4ZYsadowqpkZ2kyzRMYALyjQ9il-TZ_VczpHID4y_s1a5p_arhxDNR5prc6KE_JxF8gHITncSfy1lszWoS15qXnshoSZvyzOfEIuuhOUG6ToJPctty9CkX9tbwXryGn",
      description: "Tingkatkan rasa percaya diri berbicara bahasa Inggris dalam situasi sehari-hari, presentasi sekolah, dan diskusi internasional.",
      chapters: [
        {
          id: "chap-e1",
          chapterNumber: "01",
          title: "Everyday Conversations & Idioms",
          description: "Greeting, small talk, and active listening techniques.",
          lessons: [
            {
              id: "lesson-e1-1",
              title: "Natural English Greetings & Expressions",
              type: "video",
              duration: "16:40",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
              description: "Belajar frasa percakapan kasual dan formal dari native speaker.",
              summary: "Gunakan open-ended questions untuk membangun percakapan yang mengalir."
            }
          ]
        }
      ]
    },

    {
      id: "course-phys-11",
      title: "Fisika Kuantum & Mekanika Dasar",
      subject: "Fisika",
      category: "Sains",
      grade: "SMA",
      gradeFull: "SMA Kelas XI-XII",
      level: "Lanjutan",
      price: 120000,
      priceFormatted: "Rp 120.000",
      isFree: false,
      rating: 4.8,
      reviewCount: 740,
      totalLessons: 20,
      totalExercises: 15,
      durationHours: 9,
      accentColor: "#F59E0B",
      teacherId: "teacher-04",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuBxadww47C7ZtxSB70sLuxnbNmxfPhdm3MTaPLSvkjLGtRvK44OCvaqUmZ7TNn72qSeqqCDETVB0MU3rAil46Uepli9R9bbGUT9Q8AQlCDOnuwcWDVwRPf_Wx9HkrOnl5NbsDVXQjPFmMYVRjYIqzul5gV_7O-HhLjN3wQGN5BplgOxs4SjwrHoNg1AZ48k4jQbEHeRYxn1whYHqltwHrPnlPsKYgyOfBFOqTvRr0v0NHAw5jPDpOSb",
      description: "Eksplorasi hukum gerak Newton, usaha energi, hingga gelombang elektromagnetik dan fisika modern.",
      chapters: [
        {
          id: "chap-f1",
          chapterNumber: "01",
          title: "Hukum Newton & Dinamika Gerak",
          description: "Gaya gesek, tegangan tali, dan diagram benda bebas.",
          lessons: [
            {
              id: "lesson-f1-1",
              title: "Hukum Newton I, II, dan III",
              type: "video",
              duration: "18:20",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
              description: "Analisis gaya-gaya dalam keadaan seimbang dan bergerak dipercepat.",
              summary: "Sigma F = m . a adalah inti dari dinamika mekanika klasik Newton."
            }
          ]
        }
      ]
    }
  ],

  quizzes: {
    "quiz-m2": {
      id: "quiz-m2",
      title: "Latihan — Operasi Matriks",
      courseId: "course-math-11",
      lessonId: "lesson-m2-4",
      timeLimitSeconds: 300,
      questions: [
        {
          id: "q1",
          question: "Jika matriks $A = \\begin{pmatrix} 2 & 3 \\\\ 1 & 4 \\end{pmatrix}$ dan $B = \\begin{pmatrix} 5 & 1 \\\\ 0 & 2 \\end{pmatrix}$, maka matriks hasil dari $A + B$ adalah ...",
          options: [
            "\\begin{pmatrix} 7 & 4 \\\\ 1 & 6 \\end{pmatrix}",
            "\\begin{pmatrix} 10 & 3 \\\\ 0 & 8 \\end{pmatrix}",
            "\\begin{pmatrix} 7 & 2 \\\\ 1 & 2 \\end{pmatrix}",
            "\\begin{pmatrix} 3 & -2 \\\\ 1 & 2 \\end{pmatrix}"
          ],
          correctIndex: 0,
          explanation: "Penjumlahan matriks dilakukan dengan menjumlahkan elemen seletak: (2+5=7, 3+1=4, 1+0=1, 4+2=6). Hasilnya [[7, 4], [1, 6]]."
        },
        {
          id: "q2",
          question: "Diketahui matriks $P = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$. Nilai dari perkalian skalar $2P$ adalah ...",
          options: [
            "\\begin{pmatrix} 2 & 4 \\\\ 6 & 8 \\end{pmatrix}",
            "\\begin{pmatrix} 3 & 4 \\\\ 5 & 6 \\end{pmatrix}",
            "\\begin{pmatrix} 2 & 2 \\\\ 3 & 4 \\end{pmatrix}",
            "\\begin{pmatrix} 1 & 4 \\\\ 6 & 4 \\end{pmatrix}"
          ],
          correctIndex: 0,
          explanation: "Perkalian skalar mengalikan setiap elemen dengan 2: [2(1), 2(2); 2(3), 2(4)] = [[2, 4], [6, 8]]."
        },
        {
          id: "q3",
          question: "Diberikan matriks $A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ dan $B = \\begin{pmatrix} 2 & 0 \\\\ 1 & 3 \\end{pmatrix}$. Hasil dari perkalian $A \\times B$ adalah ...",
          options: [
            "\\begin{pmatrix} 4 & 6 \\\\ 1 & 3 \\end{pmatrix}",
            "\\begin{pmatrix} 2 & 0 \\\\ 0 & 3 \\end{pmatrix}",
            "\\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}",
            "\\begin{pmatrix} 2 & 6 \\\\ 1 & 3 \\end{pmatrix}"
          ],
          correctIndex: 0,
          explanation: "Baris x Kolom: C11=(1)(2)+(2)(1)=4, C12=(1)(0)+(2)(3)=6, C21=(0)(2)+(1)(1)=1, C22=(0)(0)+(1)(3)=3. Hasil [[4, 6], [1, 3]]."
        },
        {
          id: "q4",
          question: "Syarat utama agar dua matriks $A_{m \\times n}$ dan $B_{p \\times q}$ dapat dikalikan ($A \\times B$) adalah ...",
          options: [
            "Jumlah kolom matriks A sama dengan jumlah baris matriks B (n = p)",
            "Ordo matriks A dan matriks B harus sama persis",
            "Determinan kedua matriks tidak boleh nol",
            "Jumlah baris A sama dengan jumlah kolom B (m = q)"
          ],
          correctIndex: 0,
          explanation: "Perkalian dua matriks hanya terdefinisi jika banyak kolom matriks pertama sama dengan banyak baris matriks kedua (n = p)."
        },
        {
          id: "q5",
          question: "Diketahui matriks $M = \\begin{pmatrix} 4 & 7 \\\\ 2 & 6 \\end{pmatrix}$. Berapakah nilai determinan dari matriks $M$?",
          options: [
            "10",
            "38",
            "-10",
            "14"
          ],
          correctIndex: 0,
          explanation: "Determinan 2x2 = ad - bc = (4*6) - (7*2) = 24 - 14 = 10."
        }
      ]
    },

    "quiz-m1": {
      id: "quiz-m1",
      title: "Kuis — Pengenalan Matriks",
      courseId: "course-math-11",
      lessonId: "lesson-m1-3",
      timeLimitSeconds: 180,
      questions: [
        {
          id: "qm1_1",
          question: "Matriks yang hanya memiliki satu baris disebut ...",
          options: ["Matriks Baris", "Matriks Kolom", "Matriks Persegi", "Matriks Identitas"],
          correctIndex: 0,
          explanation: "Matriks baris adalah matriks dengan susunan ordo 1 x n."
        },
        {
          id: "qm1_2",
          question: "Jika matriks $A$ berordo $3 \\times 2$, maka banyaknya elemen pada matriks $A$ adalah ...",
          options: ["6 elemen", "5 elemen", "9 elemen", "3 elemen"],
          correctIndex: 0,
          explanation: "Total elemen = baris x kolom = 3 x 2 = 6 elemen."
        }
      ]
    },

    "quiz-p1": {
      id: "quiz-p1",
      title: "Latihan — HTML Semantik",
      courseId: "course-prog-web",
      lessonId: "lesson-p1-2",
      timeLimitSeconds: 180,
      questions: [
        {
          id: "qp1_1",
          question: "Tag HTML5 yang paling tepat untuk mendefinisikan navigasi utama situs adalah ...",
          options: ["<nav>", "<navigation>", "<menu>", "<navbar>"],
          correctIndex: 0,
          explanation: "<nav> adalah tag semantik resmi HTML5 untuk navigasi."
        }
      ]
    }
  },

  achievements: [
    {
      id: "badge-first-step",
      name: "Langkah Pertama",
      description: "Menyelesaikan materi belajar pertamamu di EduFuture.",
      icon: "emoji_events",
      unlockedAt: "2026-08-10",
      tier: "Bronze"
    },
    {
      id: "badge-math-wizard",
      name: "Math Wizard",
      description: "Selesaikan 1 Bab Matematika dengan akurasi di atas 80%.",
      icon: "functions",
      unlockedAt: "2026-08-14",
      tier: "Gold"
    },
    {
      id: "badge-streak-master",
      name: "Streak Master",
      description: "Pertahankan streak belajar selama 5 hari berturut-turut.",
      icon: "local_fire_department",
      unlockedAt: "2026-08-16",
      tier: "Silver"
    },
    {
      id: "badge-quiz-ace",
      name: "Quiz Ace",
      description: "Raih nilai sempurna 100 pada kuis latihan soal.",
      icon: "military_tech",
      unlockedAt: null,
      tier: "Gold"
    },
    {
      id: "badge-night-owl",
      name: "Night Owl",
      description: "Belajar dan selesaikan materi pada malam hari (20:00 - 04:00).",
      icon: "bedtime",
      unlockedAt: null,
      tier: "Bronze"
    },
    {
      id: "badge-speed-demon",
      name: "Speed Demon",
      description: "Selesaikan kuis 5 soal dalam waktu kurang dari 2 menit.",
      icon: "bolt",
      unlockedAt: null,
      tier: "Silver"
    }
  ],

  leaderboard: [
    { rank: 1, name: "Aisyah Putri", school: "SMAN 8 Jakarta", xp: 1250, streak: 14, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBJAd4_NCF51YNSC1vw9laCPw6GTVHNOQlyuY97bLDwOqKcaVhwThvYTwQ0at5Xg_affAed2BZOOXxZmwb13JvPv195b-GPJo-IcOeKzbXkeFR5_qi6ulaskmimBEgRtZzU6J5kz9RNKANSWBcsaoJnWn4xhR0TSLCMkGj6zSj-5AHNrWMuLrc7Up4-pkPORoZwBjqEad1gsjfWJBLObsxQctM-S0U8YP75BQSzG8MljRvHHtrJNObj" },
    { rank: 2, name: "Farhan Ramadhan", school: "SMA Labschool", xp: 980, streak: 9, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAn3HY_kXSi9g5Ct1B34BSbkxlZTjOz6Lq9zi141DHhznlw1Gs5f8JqGJFY8IrEK7tiHI7J8mz1QYa1CngInXfBz9SEHtacg0lpVHKElTHVo8lPymbRNjvxWuhXjM5md0O6Mw1PNxEhXSIcXLsxi0SKe6POBg9LSk2ZuvC2wWnr-99DhxRFkSLVKQtvgsWt3getQOvWNWuRsw35Aly1gSnbUIDysnx2G_USUaqO5LMjCIDRKupnFe2" },
    { rank: 3, name: "Nawaf (Kamu)", school: "SMAN 1 Jakarta", xp: 380, streak: 5, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDmC3_rL0KjjBf8jkd5rf7XMxXOJlZP9DObbd8GD23vCv_1E8ddEeTilfzLuanqcaML003O-Kiogl_7ETwD-PKwv_-Kv1Qhsuyi2SbZe5hrk6t4gUwHD6uYmTGxnHWW0LT-deYYLWNck7m00-RzKTx1uUZjPVGtJavyLq5SClQwfxidcAMumDGOYj_EBj_Zxq-Dy9__fOEBI4q_7uIzvUyH4nzogHxZWhvdFRLpoaUVWEu-aYNsA0th" },
    { rank: 4, name: "Devi Anggraini", school: "SMAN 3 Bandung", xp: 340, streak: 4, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDTpzdhB523FQ3-fPsBr4yYqeIpfR6nLepYIC8XuDNHDX_8fv7chcTO1NeIMNBE25bZxECZDJdeQvaS6JZQNC9qQEuJC5f0bn3_nRzPhyqR1NMW3Ay8DMkcwYZmvDr1f_u1KE3vDSa-n5TH33YW-7BMlj1FAtrjLYql6L0zGGdvYdio-FOMH2Hp4QlC1N6u2FNIDI7pUKWcBeJeX4Zfxan4d6Dutfn6NKEde16lzxO5FZwiq9w5CwPs" },
    { rank: 5, name: "Rizky Pratama", school: "SMKN 1 Surabaya", xp: 290, streak: 3, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBJAfnGMqPSfB8hCGR4623taEujdsy83fTGiOR1I_EWEMbnGWyR9Z-ih2JGkj4qnIGeXCdoJl6jJ3osB9v2HvE0afm3fMN3DQOqW1bPp3IDfr2GG0RSs3wx2XYH7O0usBBZ3EyRWMCmlXCb8UEX3i5iIi6K0HIAzUzo6GJBNH7od2OPqfcuLUac3auFtV4Qrm7awgDlyxW8INYiGZS0wemQE9dqRniD0vRg4qAHPXPxj6z-IxWBoKXV" }
  ],

  weeklySchedule: [
    { day: "Senin", time: "16:00 - 17:30", subject: "Matematika", topic: "Latihan Soal Matriks & Invers", completed: true },
    { day: "Selasa", time: "19:00 - 20:00", subject: "Bahasa Inggris", topic: "Daily Conversation Session", completed: true },
    { day: "Rabu", time: "16:30 - 18:00", subject: "Fisika", topic: "Hukum Newton & Gaya Gesek", completed: false },
    { day: "Kamis", time: "19:30 - 21:00", subject: "Informatika", topic: "HTML Semantic & Box Model", completed: false },
    { day: "Sabtu", time: "09:00 - 11:00", subject: "Tryout UTBK", topic: "Simulasi Penalaran Matematika", completed: false }
  ]
};

if (typeof window !== "undefined") {
  window.INITIAL_DATA = INITIAL_DATA;
}
