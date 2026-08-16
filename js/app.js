/**
 * EduFuture LMS - Core Application Controller
 * Handles Landing Page default view, Login/Register auth gating,
 * Subscription & Payment Gateway Checkout modal, Video playback,
 * Quiz engine, Gamification, and Role switching.
 */

class LMSApp {
  constructor() {
    this.currentView = store.isLoggedIn() ? "dashboard" : "landing";
    this.activeCourseId = "course-math-11";
    this.activeLessonId = "lesson-m2-2";
    this.activeQuizId = null;
    this.activeCheckoutItem = null; // { type: 'course'|'subscription', id: '...', name: '...', price: 120000 }
    this.activePaymentMethod = "qris";
    this.appliedVoucher = null;

    this.quizState = {
      quizId: null,
      currentQuestionIndex: 0,
      userAnswers: {},
      timerInterval: null,
      secondsRemaining: 300
    };
    this.quizResult = null;

    this.exploreFilters = {
      search: "",
      category: "Semua",
      sortBy: "popular"
    };

    this.init();
  }

  init() {
    this.handleHashChange();
    window.addEventListener("hashchange", () => this.handleHashChange());

    store.subscribe(() => {
      this.render();
    });

    this.render();
  }

  handleHashChange() {
    const hash = window.location.hash.replace("#", "");
    if (!hash || hash === "") {
      this.navigate(store.isLoggedIn() ? "dashboard" : "landing", false);
      return;
    }

    const [route, param1, param2] = hash.split("/");

    // Public routes that don't require login
    if (route === "landing") {
      this.navigate("landing", false);
      return;
    } else if (route === "pricing") {
      this.navigate("pricing", false);
      return;
    } else if (route === "explore") {
      this.navigate("explore", false);
      return;
    } else if (route === "course" && param1) {
      this.activeCourseId = param1;
      this.navigate("course-detail", false);
      return;
    }

    // Protected routes: Check login status first
    if (!store.isLoggedIn()) {
      this.showToast("Perhatian 🔒", "Silakan Masuk atau Daftar terlebih dahulu untuk mengakses fitur ini.", "warning");
      this.showLoginModal();
      this.navigate("landing", false);
      return;
    }

    if (route === "dashboard") {
      this.navigate("dashboard", false);
    } else if (route === "learn" && param1 && param2) {
      this.activeCourseId = param1;
      this.activeLessonId = param2;
      this.navigate("video-learn", false);
    } else if (route === "quiz" && param1) {
      this.startQuiz(param1, false);
    } else if (route === "progress") {
      this.navigate("progress", false);
    } else if (route === "achievements") {
      this.navigate("achievements", false);
    } else if (route === "schedule") {
      this.navigate("schedule", false);
    } else if (route === "teacher") {
      store.setRole("teacher");
      this.navigate("teacher-dashboard", false);
    } else if (route === "admin") {
      store.setRole("admin");
      this.navigate("admin-dashboard", false);
    }
  }

  navigate(viewName, updateHash = true) {
    if (this.currentView === "quiz" && viewName !== "quiz") {
      if (this.quizState.timerInterval) clearInterval(this.quizState.timerInterval);
    }

    // Auth gate for protected pages
    const protectedViews = ["dashboard", "video-learn", "quiz", "quiz-result", "progress", "achievements", "schedule", "teacher-dashboard", "admin-dashboard"];
    if (protectedViews.includes(viewName) && !store.isLoggedIn()) {
      this.showToast("Akses Terkunci 🔒", "Silakan masuk ke akunmu terlebih dahulu untuk mulai belajar.", "warning");
      this.showLoginModal();
      return;
    }

    this.currentView = viewName;

    if (updateHash) {
      if (viewName === "course-detail") {
        window.location.hash = `course/${this.activeCourseId}`;
      } else if (viewName === "video-learn") {
        window.location.hash = `learn/${this.activeCourseId}/${this.activeLessonId}`;
      } else if (viewName === "quiz" && this.activeQuizId) {
        window.location.hash = `quiz/${this.activeQuizId}`;
      } else if (viewName === "teacher-dashboard") {
        window.location.hash = "teacher";
      } else if (viewName === "admin-dashboard") {
        window.location.hash = "admin";
      } else {
        window.location.hash = viewName;
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    this.render();
  }

  // --- MAIN RENDERER ---
  render() {
    const appRoot = document.getElementById("app");
    if (!appRoot) return;

    const user = store.getCurrentUser();
    const isLoggedIn = store.isLoggedIn();

    if (this.currentView === "landing" || (!isLoggedIn && (this.currentView === "landing" || this.currentView === "pricing"))) {
      appRoot.innerHTML = this.currentView === "pricing" ? this.renderPricingPage() : this.renderLandingPage();
    } else {
      appRoot.innerHTML = `
        <div class="bg-background text-on-background min-h-screen flex flex-col md:flex-row">
          ${this.renderSidebar(user)}
          <div class="flex-1 md:ml-64 flex flex-col min-h-screen">
            ${this.renderTopNav(user)}
            <main class="flex-1 max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop py-6 w-full animate-fade-in-up">
              ${this.renderMainContent(user)}
            </main>
          </div>
        </div>
      `;
    }

    this.attachEventListeners();
  }

  renderMainContent(user) {
    switch (this.currentView) {
      case "dashboard":
        return this.renderStudentDashboard(user);
      case "explore":
        return this.renderExploreClasses();
      case "course-detail":
        return this.renderCourseDetail();
      case "video-learn":
        return this.renderVideoLearning();
      case "quiz":
        return this.renderQuizRoom();
      case "quiz-result":
        return this.renderQuizResult();
      case "progress":
        return this.renderProgressDashboard(user);
      case "achievements":
        return this.renderAchievements(user);
      case "schedule":
        return this.renderSchedule(user);
      case "pricing":
        return this.renderPricingPage();
      case "teacher-dashboard":
        return this.renderTeacherDashboard();
      case "admin-dashboard":
        return this.renderAdminDashboard();
      default:
        return this.renderStudentDashboard(user);
    }
  }

  // --- NAVIGATION BARS ---
  renderTopNav(user) {
    const isLoggedIn = store.isLoggedIn();

    return `
      <header class="bg-surface/85 backdrop-blur-md sticky top-0 z-40 flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop py-3 border-b border-outline-variant/60">
        <!-- Search bar -->
        <div class="relative flex-1 max-w-md hidden md:block">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
          <input 
            type="text" 
            id="global-search-input"
            value="${this.exploreFilters.search}" 
            placeholder="Cari materi, kelas, rumus..." 
            class="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant/80 rounded-full text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-sm"
          />
        </div>

        <!-- Mobile Brand -->
        <div class="flex items-center gap-2 md:hidden cursor-pointer" onclick="app.navigate('dashboard')">
          <span class="material-symbols-outlined text-primary text-2xl font-bold">school</span>
          <span class="font-extrabold text-primary text-xl">EduFuture</span>
        </div>

        <!-- Right Side Actions -->
        <div class="flex items-center gap-3 ml-auto">
          ${isLoggedIn ? `
            <!-- Role Switcher -->
            <div class="flex items-center bg-surface-container rounded-lg p-1 border border-outline-variant/50">
              <button onclick="app.switchRole('student')" class="px-2.5 py-1 text-xs rounded font-semibold transition-all ${user.role === 'student' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:text-primary'}">Siswa</button>
              <button onclick="app.switchRole('teacher')" class="px-2.5 py-1 text-xs rounded font-semibold transition-all ${user.role === 'teacher' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:text-primary'}">Guru</button>
              <button onclick="app.switchRole('admin')" class="px-2.5 py-1 text-xs rounded font-semibold transition-all ${user.role === 'admin' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:text-primary'}">Admin</button>
            </div>

            <!-- Subscription Badge -->
            <button onclick="app.navigate('pricing')" class="hidden sm:flex items-center gap-1 bg-gradient-to-r from-amber-500/15 to-amber-600/15 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/30 hover:scale-105 transition-all">
              <span class="material-symbols-outlined text-[15px] text-amber-500 filled">workspace_premium</span>
              <span>${user.isPremiumSubscriber ? 'Akses Premium ✓' : 'Upgrade Premium'}</span>
            </button>

            <!-- XP Pill -->
            <div class="hidden sm:flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full font-bold text-xs border border-primary/20">
              <span class="material-symbols-outlined text-[16px] text-primary filled">bolt</span>
              <span>${user.xp} XP</span>
            </div>

            <!-- Notification -->
            <button class="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-full relative" onclick="app.showNotificationModal()">
              <span class="material-symbols-outlined text-[22px]">notifications</span>
              <span class="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-surface"></span>
            </button>

            <!-- Profile & Target Trigger -->
            <div class="flex items-center gap-2 pl-2 border-l border-outline-variant/60 cursor-pointer" onclick="app.showOnboardingModal()">
              <img src="${user.avatar}" alt="${user.name}" class="w-9 h-9 rounded-full object-cover border-2 border-primary/30" />
              <div class="hidden lg:flex flex-col text-left">
                <span class="font-bold text-xs text-on-surface leading-tight">${user.name}</span>
                <span class="text-[11px] text-on-surface-variant">${user.grade}</span>
              </div>
            </div>
          ` : `
            <button onclick="app.showLoginModal()" class="bg-primary text-white hover:bg-primary-container px-4 py-2 rounded-xl text-xs font-bold shadow transition-all">
              Masuk / Daftar
            </button>
          `}
        </div>
      </header>
    `;
  }

  renderSidebar(user) {
    const navItems = [
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      { id: "explore", label: "Explore Classes", icon: "explore" },
      { id: "pricing", label: "Paket Berlangganan", icon: "workspace_premium" },
      { id: "schedule", label: "Jadwal Belajar", icon: "calendar_today" },
      { id: "progress", label: "Statistik & Progres", icon: "trending_up" },
      { id: "achievements", label: "Achievements & XP", icon: "military_tech" }
    ];

    return `
      <nav class="hidden md:flex bg-surface h-screen w-64 fixed left-0 top-0 border-r border-outline-variant/60 flex-col py-6 z-50">
        <!-- Logo -->
        <div class="px-6 mb-6 flex items-center justify-between">
          <div class="flex items-center gap-2 cursor-pointer" onclick="app.navigate('dashboard')">
            <span class="material-symbols-outlined text-primary text-3xl filled">school</span>
            <span class="font-display-sm text-2xl font-extrabold text-primary tracking-tight">EduFuture</span>
          </div>
        </div>

        <!-- Student Profile Card in Sidebar -->
        <div class="mx-4 mb-4 p-3 bg-surface-container-low rounded-xl border border-outline-variant/40 flex items-center gap-3">
          <div class="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-extrabold text-sm">
            ${user.name.charAt(0)}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-xs text-on-surface truncate">${user.name}</div>
            <div class="text-[11px] text-primary font-semibold flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px] text-amber-500 filled">local_fire_department</span>
              ${user.streak} Hari Streak
            </div>
          </div>
        </div>

        <!-- Links -->
        <div class="flex flex-col flex-grow overflow-y-auto px-4 space-y-1.5">
          ${navItems.map(item => {
            const isActive = this.currentView === item.id || 
              (item.id === "explore" && (this.currentView === "course-detail" || this.currentView === "video-learn" || this.currentView === "quiz"));
            return `
              <button 
                onclick="app.navigate('${item.id}')" 
                class="flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-semibold w-full text-left ${
                  isActive 
                    ? 'bg-primary-container text-on-primary-container shadow-sm font-bold' 
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }"
              >
                <span class="material-symbols-outlined text-[20px] ${isActive ? 'filled' : ''}">${item.icon}</span>
                <span>${item.label}</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- Logout & Controls -->
        <div class="px-4 mt-auto border-t border-outline-variant/60 pt-4 flex flex-col gap-2">
          <button onclick="app.showOnboardingModal()" class="text-left px-3 py-2 text-xs text-on-surface-variant hover:text-primary rounded-lg flex items-center gap-2">
            <span class="material-symbols-outlined text-[16px]">account_circle</span> Profil & Target
          </button>
          <button onclick="app.logout()" class="text-left px-3 py-2 text-xs text-error hover:bg-error-container/30 rounded-lg flex items-center gap-2 font-bold">
            <span class="material-symbols-outlined text-[16px]">logout</span> Keluar (Logout)
          </button>
        </div>
      </nav>
    `;
  }

  // --- 1. PUBLIC LANDING PAGE ---
  renderLandingPage() {
    const courses = store.getCourses();
    const plans = store.getState().subscriptionPlans;

    return `
      <div class="bg-surface text-on-surface min-h-screen">
        <!-- Landing Header -->
        <header class="sticky top-0 z-50 w-full bg-surface/90 backdrop-blur-md border-b border-outline-variant/60 px-margin-mobile md:px-margin-desktop py-3.5">
          <div class="max-w-container-max-width mx-auto flex justify-between items-center">
            <div class="flex items-center gap-2 cursor-pointer" onclick="window.scrollTo({top:0, behavior:'smooth'})">
              <span class="material-symbols-outlined text-primary text-3xl filled">school</span>
              <span class="font-extrabold text-2xl text-primary tracking-tight">EduFuture</span>
            </div>

            <nav class="hidden md:flex gap-8 items-center text-sm font-semibold text-on-surface-variant">
              <a href="#" onclick="window.scrollTo({top:0, behavior:'smooth'}); return false;" class="text-primary font-bold">Beranda</a>
              <a href="#kelas" class="hover:text-primary transition-colors">Daftar Kelas</a>
              <a href="#harga" class="hover:text-primary transition-colors">Paket & Harga</a>
              <a href="#fitur" class="hover:text-primary transition-colors">Keunggulan</a>
              <a href="#testimoni" class="hover:text-primary transition-colors">Testimoni</a>
            </nav>

            <div class="flex items-center gap-3">
              <button onclick="app.showLoginModal('login')" class="text-on-surface-variant hover:text-primary font-bold text-xs px-3 py-2 transition-all">
                Masuk
              </button>
              <button onclick="app.showLoginModal('register')" class="bg-primary text-white hover:bg-primary-container px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:scale-105 transition-all">
                Mulai Belajar
              </button>
            </div>
          </div>
        </header>

        <!-- Hero Section -->
        <main>
          <section class="max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div class="md:col-span-6 flex flex-col gap-6">
              <div class="inline-flex items-center gap-2 bg-primary/10 text-primary font-bold text-xs px-3.5 py-1.5 rounded-full w-fit border border-primary/20">
                <span class="material-symbols-outlined text-[16px] filled">stars</span>
                Platform Belajar Online Terdepan Siswa SMP/SMA/SMK
              </div>

              <h1 class="text-4xl md:text-5xl font-extrabold text-on-surface leading-tight tracking-tight">
                Belajar Lebih Pintar.<br />
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Pahami Konsep, Raih Impianmu.</span>
              </h1>

              <p class="text-on-surface-variant text-base leading-relaxed">
                Tingkatkan pemahaman belajar sekolah dan persiapan UTBK dengan video materi animasi interaktif, latihan adaptif, dan bimbingan AI Tutor cerdas.
              </p>

              <div class="flex flex-wrap gap-4 pt-2">
                <button onclick="app.showLoginModal('register')" class="bg-primary text-white hover:bg-primary-container px-7 py-3.5 rounded-xl font-bold text-sm shadow-lg hover:scale-105 transition-all flex items-center gap-2">
                  <span>Daftar & Coba Gratis</span>
                  <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
                <a href="#harga" class="bg-surface-container hover:bg-surface-container-high text-on-surface px-6 py-3.5 rounded-xl font-bold text-sm border border-outline-variant/60 transition-all flex items-center gap-2">
                  <span class="material-symbols-outlined text-[18px] text-amber-500 filled">workspace_premium</span>
                  <span>Lihat Paket Berlangganan</span>
                </a>
              </div>

              <!-- Trust Rating -->
              <div class="flex items-center gap-6 pt-4 border-t border-outline-variant/40 text-xs text-on-surface-variant">
                <div class="flex -space-x-2">
                  ${store.getState().leaderboard.slice(0, 3).map(l => `<img src="${l.avatar}" class="w-9 h-9 rounded-full border-2 border-surface object-cover shadow-sm" />`).join("")}
                </div>
                <div>
                  <div class="text-amber-500 font-bold flex items-center gap-1 text-sm">
                    <span class="material-symbols-outlined text-[16px] filled">star</span> 4.9/5 dari 10.000+ Siswa
                  </div>
                  <span class="text-on-surface-variant">98% Siswa Berhasil Masuk PTN Pilihan</span>
                </div>
              </div>
            </div>

            <!-- Hero Graphics -->
            <div class="md:col-span-6 relative">
              <div class="w-full h-80 md:h-[440px] rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/60 bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent p-4 flex items-center justify-center">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuD2c3wQXiGImJhV8aiac5hiFJKlLwMzdXtn9rw7prdkpus2ZLWp5dlGriK0RN1Idlbk2isS3n6xW1tIJ6VSQLeCN76CT_fOWqt0rCdnibowk35mTZeualjHOMbLMDelEXI0XVyBjn4a4YT7E_3OvLxq2xBpJ9y6p_s1TXerO1RFefXlVfP9odzuwCNDTPuW23CABCTRrqCroH4IHIvrgQDDPbhRbdHFeVwLz8RJTnI9AHIF3x55A272" alt="EduFuture LMS" class="w-full h-full object-contain" />
              </div>
            </div>
          </section>

          <!-- Featured Courses Section (Stay on Landing Page) -->
          <section class="max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop py-16 border-t border-outline-variant/40" id="kelas">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
              <div>
                <span class="text-xs font-bold text-primary uppercase tracking-wider">Katalog Materi Lengkap</span>
                <h2 class="text-2xl md:text-3xl font-extrabold text-on-surface mt-1">Daftar Kelas & Kurikulum</h2>
                <p class="text-xs text-on-surface-variant mt-1">Pilih kelas yang kamu minati, pelajari silabusnya, dan mulai belajar.</p>
              </div>

              <!-- Filter chips right on landing page -->
              <div class="flex overflow-x-auto gap-2 max-w-full pb-1 hide-scrollbar">
                ${["Semua", "SMP", "SMA", "SMK", "Matematika", "Bahasa Inggris", "Sains", "Informatika"].map(cat => `
                  <button 
                    onclick="app.setLandingCategory('${cat}')" 
                    class="whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      (app.landingCategory || 'Semua') === cat 
                        ? 'bg-primary text-white shadow-sm font-bold' 
                        : 'bg-surface-container border border-outline-variant/60 text-on-surface-variant hover:text-primary'
                    }"
                  >
                    ${cat}
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              ${courses.filter(c => {
                const cat = app.landingCategory || 'Semua';
                return cat === 'Semua' || c.grade === cat || c.category === cat || c.subject.includes(cat);
              }).map(c => `
                <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-4 hover-shadow transition-all flex flex-col justify-between group">
                  <div>
                    <div class="h-40 w-full rounded-xl overflow-hidden mb-3 bg-surface-container relative cursor-pointer" onclick="app.showPublicCourseModal('${c.id}')">
                      <img src="${c.thumbnail}" alt="${c.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div class="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-md font-bold text-xs text-primary shadow">
                        ${c.priceFormatted}
                      </div>
                      <div class="absolute bottom-2.5 left-2.5 bg-surface-container-highest/90 backdrop-blur-sm px-2 py-0.5 rounded-md font-bold text-[10px] text-primary">
                        ${c.grade} • ${c.subject}
                      </div>
                    </div>
                    <h3 class="font-bold text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 cursor-pointer" onclick="app.showPublicCourseModal('${c.id}')">${c.title}</h3>
                    <p class="text-[11px] text-on-surface-variant line-clamp-2 mt-1">${c.description}</p>
                  </div>

                  <div class="mt-4 pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
                    <button onclick="app.showPublicCourseModal('${c.id}')" class="flex-1 bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold py-2 rounded-xl text-xs transition-all text-center">
                      Lihat Silabus
                    </button>
                    <button onclick="app.startCheckout('course', '${c.id}')" class="flex-1 bg-primary hover:bg-primary-container text-white font-bold py-2 rounded-xl text-xs transition-all shadow-sm text-center">
                      Daftar Kelas
                    </button>
                  </div>
                </div>
              `).join("")}
            </div>
          </section>

          <!-- Pricing Section -->
          <section class="bg-surface-container-low/60 border-y border-outline-variant/40 py-20" id="harga">
            <div class="max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop">
              <div class="text-center max-w-2xl mx-auto mb-12">
                <span class="text-xs font-bold text-primary uppercase tracking-wider">Investasi Masa Depan</span>
                <h2 class="text-3xl font-extrabold text-on-surface mt-1">Pilihan Paket Berlangganan</h2>
                <p class="text-on-surface-variant text-sm mt-2">Dapatkan akses tanpa batas ke ratusan materi, latihan soal, dan bimbingan tutor berpengalaman.</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${plans.map(p => `
                  <div class="bg-surface-container-lowest rounded-2xl border ${p.recommended ? 'border-primary ring-2 ring-primary/20 shadow-xl' : 'border-outline-variant/80'} p-6 flex flex-col justify-between relative">
                    ${p.badge ? `
                      <span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow">
                        ${p.badge}
                      </span>
                    ` : ''}

                    <div>
                      <h3 class="font-extrabold text-lg text-on-surface">${p.name}</h3>
                      <div class="my-4">
                        <span class="text-3xl font-extrabold text-primary">${p.priceFormatted}</span>
                        <span class="text-xs text-on-surface-variant font-medium"> / ${p.period}</span>
                      </div>

                      <ul class="space-y-2.5 my-6 text-xs text-on-surface">
                        ${p.features.map(f => `
                          <li class="flex items-center gap-2">
                            <span class="material-symbols-outlined text-accent text-[18px]">check_circle</span>
                            <span>${f}</span>
                          </li>
                        `).join("")}
                      </ul>
                    </div>

                    <button 
                      onclick="app.startCheckout('subscription', '${p.id}')" 
                      class="w-full py-3 rounded-xl font-bold text-xs transition-all shadow ${
                        p.recommended ? 'bg-primary hover:bg-primary-container text-white' : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                      }"
                    >
                      Pilih Paket Ini
                    </button>
                  </div>
                `).join("")}
              </div>
            </div>
          </section>
        </main>

        <!-- Footer -->
        <footer class="bg-surface-container-lowest border-t border-outline-variant/60 py-12">
          <div class="max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop text-center text-xs text-on-surface-variant">
            <div class="flex items-center justify-center gap-2 mb-3">
              <span class="material-symbols-outlined text-primary text-2xl filled">school</span>
              <span class="font-extrabold text-lg text-primary">EduFuture</span>
            </div>
            <p>© 2026 EduFuture LMS Platform. Hak cipta dilindungi undang-undang.</p>
          </div>
        </footer>
      </div>
    `;
  }

  // --- 2. PRICING & SUBSCRIPTION PAGE ---
  renderPricingPage() {
    const plans = store.getState().subscriptionPlans;

    return `
      <div class="max-w-container-max-width mx-auto px-margin-mobile md:px-margin-desktop py-12 flex flex-col gap-10 animate-fade-in-up">
        <!-- Top Back Header -->
        <div class="flex items-center justify-between">
          <button onclick="app.navigate(store.isLoggedIn() ? 'dashboard' : 'landing')" class="flex items-center gap-2 text-on-surface-variant hover:text-primary font-bold text-sm">
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
            <span>Kembali</span>
          </button>
        </div>

        <div class="text-center max-w-2xl mx-auto">
          <span class="text-xs font-bold text-primary uppercase tracking-wider">Akses Belajar Premium</span>
          <h1 class="text-3xl md:text-4xl font-extrabold text-on-surface mt-2">Pilih Paket Belajar Terbaik Untukmu</h1>
          <p class="text-on-surface-variant text-sm mt-2">Buka kunci seluruh bab, video resolusi tinggi, kuis, dan konsultasi AI tanpa batasan.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto w-full">
          ${plans.map(p => `
            <div class="bg-surface-container-lowest rounded-2xl border ${p.recommended ? 'border-primary ring-4 ring-primary/15 shadow-xl' : 'border-outline-variant/80'} p-7 flex flex-col justify-between relative hover-shadow">
              ${p.badge ? `
                <span class="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                  ${p.badge}
                </span>
              ` : ''}

              <div>
                <h3 class="font-extrabold text-xl text-on-surface">${p.name}</h3>
                <div class="my-5">
                  <span class="text-3xl font-extrabold text-primary">${p.priceFormatted}</span>
                  <span class="text-xs text-on-surface-variant font-medium"> / ${p.period}</span>
                </div>

                <div class="border-t border-outline-variant/40 pt-4 mb-6">
                  <span class="text-xs font-bold text-on-surface uppercase tracking-wider block mb-3">Fasilitas yang didapat:</span>
                  <ul class="space-y-3 text-xs text-on-surface">
                    ${p.features.map(f => `
                      <li class="flex items-center gap-2.5">
                        <span class="material-symbols-outlined text-accent text-[18px] filled">check_circle</span>
                        <span>${f}</span>
                      </li>
                    `).join("")}
                  </ul>
                </div>
              </div>

              <button 
                onclick="app.startCheckout('subscription', '${p.id}')" 
                class="w-full py-3.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                  p.recommended ? 'bg-primary hover:bg-primary-container text-white hover:scale-105' : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                }"
              >
                Langganan Sekarang
              </button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  setLandingCategory(cat) {
    this.landingCategory = cat;
    this.render();
    const section = document.getElementById("kelas");
    if (section) section.scrollIntoView({ behavior: "smooth" });
  }

  showPublicCourseModal(courseId) {
    const course = store.getCourse(courseId);
    if (!course) return;

    const teacher = store.getState().teachers.find(t => t.id === course.teacherId) || store.getState().teachers[0];

    const modalHtml = `
      <div id="public-course-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-xl w-full rounded-2xl border border-outline-variant p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
          <!-- Header -->
          <div class="flex justify-between items-start pb-3 border-b border-outline-variant/60">
            <div>
              <span class="text-[10px] font-bold bg-primary/10 text-primary px-2.5 py-0.5 rounded-full uppercase">${course.grade} • ${course.subject}</span>
              <h3 class="font-extrabold text-lg text-on-surface mt-1">${course.title}</h3>
            </div>
            <button onclick="document.getElementById('public-course-modal').remove()" class="text-on-surface-variant hover:text-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Thumbnail & Teacher -->
          <div class="my-4 relative h-48 w-full rounded-xl overflow-hidden bg-surface-container">
            <img src="${course.thumbnail}" alt="${course.title}" class="w-full h-full object-cover" />
            <div class="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-lg font-bold text-xs text-primary shadow">
              ${course.priceFormatted}
            </div>
          </div>

          <div class="flex items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/50 mb-4">
            <img src="${teacher.avatar}" alt="${teacher.name}" class="w-10 h-10 rounded-full object-cover" />
            <div>
              <span class="text-xs font-bold text-on-surface block">${teacher.name}</span>
              <span class="text-[11px] text-on-surface-variant">${teacher.title}</span>
            </div>
          </div>

          <!-- Syllabus Preview -->
          <div class="space-y-3 mb-6">
            <span class="text-xs font-bold text-on-surface uppercase tracking-wider block">Silabus & Materi Pembelajaran:</span>
            ${course.chapters.map(chap => `
              <div class="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
                <div class="flex justify-between items-center mb-1.5">
                  <span class="text-xs font-bold text-on-surface">BAB ${chap.chapterNumber}: ${chap.title}</span>
                  <span class="text-[10px] text-primary font-semibold">${chap.lessons.length} Sesi</span>
                </div>
                <ul class="space-y-1 text-[11px] text-on-surface-variant">
                  ${chap.lessons.map(les => `
                    <li class="flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[14px] text-primary">${les.type === 'video' ? 'play_circle' : les.type === 'material' ? 'description' : 'task_alt'}</span>
                      <span>${les.title} (${les.duration})</span>
                    </li>
                  `).join("")}
                </ul>
              </div>
            `).join("")}
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-3 pt-3 border-t border-outline-variant/60">
            <button onclick="document.getElementById('public-course-modal').remove(); app.showLoginModal('register')" class="flex-1 bg-surface-container hover:bg-surface-container-high text-on-surface font-bold py-3 rounded-xl text-xs transition-all">
              Coba Bab 1 Gratis
            </button>
            <button onclick="document.getElementById('public-course-modal').remove(); app.startCheckout('course', '${course.id}')" class="flex-1 bg-primary hover:bg-primary-container text-white font-bold py-3 rounded-xl text-xs transition-all shadow-md">
              Beli Kelas (${course.priceFormatted})
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("public-course-modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  // --- 3. PAYMENT / CHECKOUT MODAL SYSTEM ---
  startCheckout(type, itemId) {
    if (!store.isLoggedIn()) {
      this.showToast("Login Diperlukan 🔒", "Silakan masuk ke akunmu terlebih dahulu sebelum melakukan pembayaran.", "warning");
      this.showLoginModal();
      return;
    }

    if (type === "course") {
      const course = store.getCourse(itemId);
      if (!course) return;
      this.activeCheckoutItem = {
        type: "course",
        id: course.id,
        name: course.title,
        price: course.price,
        formattedPrice: course.priceFormatted,
        thumbnail: course.thumbnail,
        subtitle: `${course.grade} • ${course.subject}`
      };
    } else {
      const plan = store.getState().subscriptionPlans.find(p => p.id === itemId) || store.getState().subscriptionPlans[0];
      this.activeCheckoutItem = {
        type: "subscription",
        id: plan.id,
        name: plan.name,
        price: plan.price,
        formattedPrice: plan.priceFormatted,
        thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuD2c3wQXiGImJhV8aiac5hiFJKlLwMzdXtn9rw7prdkpus2ZLWp5dlGriK0RN1Idlbk2isS3n6xW1tIJ6VSQLeCN76CT_fOWqt0rCdnibowk35mTZeualjHOMbLMDelEXI0XVyBjn4a4YT7E_3OvLxq2xBpJ9y6p_s1TXerO1RFefXlVfP9odzuwCNDTPuW23CABCTRrqCroH4IHIvrgQDDPbhRbdHFeVwLz8RJTnI9AHIF3x55A272",
        subtitle: `Akses Penuh Seluruh Materi (${plan.period})`
      };
    }

    this.appliedVoucher = null;
    this.activePaymentMethod = "qris";
    this.showCheckoutModal();
  }

  showCheckoutModal() {
    const item = this.activeCheckoutItem;
    if (!item) return;

    const discountAmount = this.appliedVoucher ? Math.round((item.price * this.appliedVoucher.discountPercent) / 100) : 0;
    const adminFee = 1000;
    const finalTotal = item.price - discountAmount + adminFee;

    const modalHtml = `
      <div id="checkout-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-lg w-full rounded-2xl border border-outline-variant p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
          <!-- Header -->
          <div class="flex justify-between items-center pb-3 border-b border-outline-variant/60">
            <div>
              <span class="text-[11px] font-bold text-primary uppercase">Payment Gateway</span>
              <h3 class="font-extrabold text-lg text-on-surface">Pembayaran & Aktivasi Kelas</h3>
            </div>
            <button onclick="document.getElementById('checkout-modal').remove()" class="text-on-surface-variant hover:text-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Item Summary -->
          <div class="flex items-center gap-3.5 p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/50 my-4">
            <img src="${item.thumbnail}" alt="${item.name}" class="w-14 h-14 rounded-lg object-cover" />
            <div class="flex-1 min-w-0">
              <span class="text-[10px] font-bold text-primary uppercase">${item.subtitle}</span>
              <h4 class="font-bold text-sm text-on-surface truncate">${item.name}</h4>
              <span class="text-xs font-extrabold text-primary">${item.formattedPrice}</span>
            </div>
          </div>

          <!-- Voucher Input -->
          <div class="mb-4">
            <label class="block text-xs font-bold text-on-surface mb-1">Punya Kode Voucher Promo?</label>
            <div class="flex gap-2">
              <input type="text" id="voucher-input" placeholder="Contoh: EDUJUARA" class="flex-1 px-3 py-2 text-xs border border-outline-variant rounded-xl bg-surface uppercase font-bold" />
              <button onclick="app.applyVoucherCode()" class="bg-surface-container hover:bg-surface-container-high text-primary font-bold px-4 py-2 rounded-xl text-xs">Terapkan</button>
            </div>
            ${this.appliedVoucher ? `
              <div class="text-xs text-accent font-bold mt-1.5 flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">check_circle</span>
                Voucher ${this.appliedVoucher.code} Aktif (-${this.appliedVoucher.discountPercent}%)
              </div>
            ` : ''}
          </div>

          <!-- Payment Methods -->
          <div class="space-y-2 mb-4">
            <label class="block text-xs font-bold text-on-surface mb-1">Pilih Metode Pembayaran:</label>
            ${store.getState().paymentMethods.map(pm => `
              <label onclick="app.selectPaymentMethod('${pm.id}')" class="flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                this.activePaymentMethod === pm.id ? 'border-primary bg-primary/10 font-bold' : 'border-outline-variant/60 bg-surface hover:bg-surface-container'
              }">
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined text-primary text-[20px]">${pm.icon}</span>
                  <div>
                    <span class="text-xs text-on-surface block">${pm.name}</span>
                    <span class="text-[10px] text-on-surface-variant">${pm.type}</span>
                  </div>
                </div>
                <input type="radio" name="payment-method" ${this.activePaymentMethod === pm.id ? 'checked' : ''} class="text-primary" />
              </label>
            `).join("")}
          </div>

          <!-- QRIS / VA Preview Box -->
          <div class="p-4 bg-surface-container-low rounded-xl border border-outline-variant/60 mb-4 text-center">
            ${this.activePaymentMethod === 'qris' ? `
              <div class="flex flex-col items-center">
                <span class="text-[11px] font-bold text-on-surface-variant mb-2">QRIS Standar Bank Indonesia</span>
                <!-- Simulated QR Barcode -->
                <div class="w-36 h-36 bg-white p-2 rounded-xl border-2 border-outline-variant flex items-center justify-center shadow-inner">
                  <svg viewBox="0 0 100 100" class="w-full h-full text-slate-800 fill-current">
                    <rect width="30" height="30" x="10" y="10"></rect>
                    <rect width="20" height="20" x="15" y="15" fill="white"></rect>
                    <rect width="10" height="10" x="20" y="20"></rect>
                    <rect width="30" height="30" x="60" y="10"></rect>
                    <rect width="20" height="20" x="65" y="15" fill="white"></rect>
                    <rect width="10" height="10" x="70" y="20"></rect>
                    <rect width="30" height="30" x="10" y="60"></rect>
                    <rect width="20" height="20" x="15" y="65" fill="white"></rect>
                    <rect width="10" height="10" x="20" y="70"></rect>
                    <rect width="10" height="10" x="45" y="45"></rect>
                    <rect width="15" height="10" x="60" y="60"></rect>
                    <rect width="10" height="15" x="75" y="75"></rect>
                  </svg>
                </div>
                <span class="text-[10px] text-on-surface-variant mt-2">Batas waktu bayar: <strong>14:59</strong></span>
              </div>
            ` : `
              <div class="text-left text-xs">
                <span class="text-[11px] text-on-surface-variant block">Nomor Virtual Account:</span>
                <div class="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-outline-variant my-1 font-mono font-bold text-sm text-primary">
                  <span>8809 1238 4910 2314</span>
                  <button onclick="app.copyVANumber('8809123849102314')" class="text-xs text-primary font-sans font-bold hover:underline">Salin</button>
                </div>
                <span class="text-[10px] text-on-surface-variant">Otomatis terverifikasi dalam 1-2 detik setelah transfer.</span>
              </div>
            `}
          </div>

          <!-- Total Breakdown -->
          <div class="space-y-1.5 text-xs text-on-surface-variant border-t border-outline-variant/60 pt-3 mb-4">
            <div class="flex justify-between">
              <span>Harga Normal</span>
              <span>${item.formattedPrice}</span>
            </div>
            ${this.appliedVoucher ? `
              <div class="flex justify-between text-accent font-bold">
                <span>Potongan Promo (${this.appliedVoucher.code})</span>
                <span>- Rp ${discountAmount.toLocaleString('id-ID')}</span>
              </div>
            ` : ''}
            <div class="flex justify-between">
              <span>Biaya Layanan & PPN</span>
              <span>Rp 1.000</span>
            </div>
            <div class="flex justify-between text-sm font-extrabold text-on-surface border-t border-outline-variant/40 pt-2">
              <span>Total Pembayaran</span>
              <span class="text-primary text-base">Rp ${finalTotal.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <!-- Submit Button -->
          <button 
            onclick="app.confirmPaymentSuccess()"
            class="w-full bg-accent hover:bg-accent/90 text-white font-bold py-3.5 rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
          >
            <span class="material-symbols-outlined text-[18px]">verified</span>
            <span>Simulasi Bayar Sekarang (Berhasil)</span>
          </button>
        </div>
      </div>
    `;

    document.getElementById("checkout-modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  selectPaymentMethod(pmId) {
    this.activePaymentMethod = pmId;
    this.showCheckoutModal();
  }

  applyVoucherCode() {
    const input = document.getElementById("voucher-input");
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    const voucher = store.getState().vouchers[code];

    if (voucher) {
      this.appliedVoucher = voucher;
      this.showToast("Voucher Diterapkan! 🎉", voucher.description, "success");
      this.showCheckoutModal();
    } else {
      this.showToast("Voucher Tidak Valid", "Gunakan kode EDUJUARA untuk diskon 50%!", "warning");
    }
  }

  copyVANumber(num) {
    navigator.clipboard?.writeText(num);
    this.showToast("Disalin! 📋", "Nomor Virtual Account disalin ke clipboard.", "info");
  }

  confirmPaymentSuccess() {
    const item = this.activeCheckoutItem;
    if (!item) return;

    document.getElementById("checkout-modal")?.remove();

    if (item.type === "course") {
      store.purchaseCourse(item.id, this.activePaymentMethod, this.appliedVoucher?.code || "");
    } else {
      store.purchaseSubscription(item.id, this.activePaymentMethod, this.appliedVoucher?.code || "");
    }

    this.launchConfetti();
    this.showPaymentSuccessModal(item);
  }

  showPaymentSuccessModal(item) {
    const modalHtml = `
      <div id="payment-success-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-md w-full rounded-2xl border border-outline-variant p-8 shadow-2xl text-center">
          <div class="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto mb-4">
            <span class="material-symbols-outlined text-3xl filled">check_circle</span>
          </div>

          <span class="text-xs font-bold text-accent uppercase tracking-wider">Pembayaran Berhasil!</span>
          <h2 class="text-2xl font-extrabold text-on-surface mt-1">Akses Kelas Telah Terbuka 🎉</h2>
          <p class="text-xs text-on-surface-variant mt-1.5 mb-6">
            Terima kasih! Kamu sekarang memiliki akses tak terbatas untuk <strong>${item.name}</strong>.
          </p>

          <button 
            onclick="app.finishPaymentAndLearn('${item.type}', '${item.id}')"
            class="w-full bg-primary hover:bg-primary-container text-white font-bold py-3.5 rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 hover:scale-105"
          >
            <span>Mulai Belajar Sekarang</span>
            <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  finishPaymentAndLearn(type, itemId) {
    document.getElementById("payment-success-modal")?.remove();
    if (type === "course") {
      this.openLesson(itemId, "lesson-m2-2");
    } else {
      this.navigate("dashboard");
    }
  }

  // --- 4. AUTH MODAL (LOGIN & REGISTER) ---
  showLoginModal(tab = "login") {
    const modalHtml = `
      <div id="auth-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-md w-full rounded-2xl border border-outline-variant p-6 shadow-2xl">
          <div class="flex justify-between items-center mb-4">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary text-2xl filled">school</span>
              <span class="font-extrabold text-xl text-primary">EduFuture</span>
            </div>
            <button onclick="document.getElementById('auth-modal').remove()" class="text-on-surface-variant hover:text-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Tab Switcher -->
          <div class="flex border-b border-outline-variant/60 mb-5">
            <button onclick="app.switchAuthTab('login')" id="tab-btn-login" class="flex-1 pb-2.5 text-xs font-bold ${tab === 'login' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant'}">Masuk Akun</button>
            <button onclick="app.switchAuthTab('register')" id="tab-btn-register" class="flex-1 pb-2.5 text-xs font-bold ${tab === 'register' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant'}">Daftar Siswa Baru</button>
          </div>

          <!-- Quick 1-Click Demo Login Box -->
          <div class="p-3 bg-surface-container rounded-xl border border-outline-variant/60 mb-4">
            <span class="text-[11px] font-bold text-on-surface-variant uppercase block mb-2">⚡ Masuk Instan (1-Click Demo):</span>
            <div class="grid grid-cols-3 gap-2">
              <button onclick="app.quickLoginDemo('student')" class="bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold py-2 rounded-lg text-xs transition-all">Siswa (Nawaf)</button>
              <button onclick="app.quickLoginDemo('teacher')" class="bg-secondary/10 hover:bg-secondary text-secondary hover:text-white font-bold py-2 rounded-lg text-xs transition-all">Guru (Budi)</button>
              <button onclick="app.quickLoginDemo('admin')" class="bg-slate-200 hover:bg-slate-700 text-slate-800 hover:text-white font-bold py-2 rounded-lg text-xs transition-all">Admin</button>
            </div>
          </div>

          <form onsubmit="app.handleAuthSubmit(event)" class="space-y-3.5 text-xs font-semibold text-on-surface">
            <div id="auth-name-field" class="${tab === 'register' ? '' : 'hidden'}">
              <label class="block mb-1 text-on-surface-variant">Nama Lengkap:</label>
              <input type="text" id="auth-name" placeholder="Nama kamu" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface text-xs" />
            </div>

            <div>
              <label class="block mb-1 text-on-surface-variant">Email / Nomor Handphone:</label>
              <input type="text" id="auth-email" value="nawaf@student.edufuture.id" placeholder="nama@email.com" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface text-xs" required />
            </div>

            <div>
              <label class="block mb-1 text-on-surface-variant">Kata Sandi:</label>
              <input type="password" id="auth-password" value="edufuture123" placeholder="••••••••" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface text-xs" required />
            </div>

            <button type="submit" id="auth-submit-btn" class="w-full bg-primary hover:bg-primary-container text-white py-3 rounded-xl font-bold shadow-md mt-4 transition-all">
              ${tab === 'login' ? 'Masuk ke Platform' : 'Daftar Sekarang (+25 XP)'}
            </button>
          </form>
        </div>
      </div>
    `;

    document.getElementById("auth-modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  switchAuthTab(tab) {
    const nameField = document.getElementById("auth-name-field");
    const submitBtn = document.getElementById("auth-submit-btn");
    const tabLogin = document.getElementById("tab-btn-login");
    const tabReg = document.getElementById("tab-btn-register");

    if (tab === "login") {
      nameField?.classList.add("hidden");
      if (submitBtn) submitBtn.innerText = "Masuk ke Platform";
      tabLogin?.classList.add("text-primary", "border-b-2", "border-primary");
      tabLogin?.classList.remove("text-on-surface-variant");
      tabReg?.classList.remove("text-primary", "border-b-2", "border-primary");
      tabReg?.classList.add("text-on-surface-variant");
    } else {
      nameField?.classList.remove("hidden");
      if (submitBtn) submitBtn.innerText = "Daftar Sekarang (+25 XP)";
      tabReg?.classList.add("text-primary", "border-b-2", "border-primary");
      tabReg?.classList.remove("text-on-surface-variant");
      tabLogin?.classList.remove("text-primary", "border-b-2", "border-primary");
      tabLogin?.classList.add("text-on-surface-variant");
    }
  }

  quickLoginDemo(role) {
    document.getElementById("auth-modal")?.remove();
    if (role === "teacher") {
      store.login({ role: "teacher", name: "Budi Santoso, M.Pd" });
      this.showToast("Login Berhasil 👨‍🏫", "Masuk sebagai Guru (Pak Budi).", "success");
      this.navigate("teacher-dashboard");
    } else if (role === "admin") {
      store.login({ role: "admin", name: "Admin EduFuture" });
      this.showToast("Login Berhasil 🛡️", "Masuk sebagai Administrator.", "success");
      this.navigate("admin-dashboard");
    } else {
      store.login({ role: "student", name: "Nawaf" });
      this.showToast("Login Berhasil 🎓", "Selamat datang kembali, Nawaf!", "success");
      this.navigate("dashboard");
    }
  }

  handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value;
    const name = document.getElementById("auth-name")?.value || "Nawaf";
    
    store.login({ email, name, role: "student" });
    document.getElementById("auth-modal")?.remove();
    this.launchConfetti();
    this.showToast("Selamat Datang! 🎉", `Halo ${name}, kamu berhasil masuk ke EduFuture.`, "success");
    this.navigate("dashboard");
  }

  logout() {
    store.logout();
    this.showToast("Sampai Jumpa 👋", "Kamu telah keluar dari akun.", "info");
    this.navigate("landing");
  }

  // --- 5. STUDENT DASHBOARD VIEW ---
  renderStudentDashboard(user) {
    const mathCourse = store.getCourse("course-math-11");
    const mathProgress = store.calculateCourseProgress("course-math-11");

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-24 md:pb-0">
        <!-- Main Column (Left 8 Cols) -->
        <div class="xl:col-span-8 flex flex-col gap-6">
          <!-- Personalized Greeting Banner -->
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-primary-container to-secondary-container rounded-2xl p-6 text-white shadow-md">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm">Selamat Belajar</span>
                <span class="text-xs text-white/90">🔥 ${user.streak} Hari Streak</span>
              </div>
              <h2 class="font-headline-lg text-2xl md:text-3xl font-extrabold">Halo, ${user.name}! 👋</h2>
              <p class="text-white/90 text-sm mt-1 max-w-md">Target: <strong>${user.target}</strong>. Ayo tuntaskan materi hari ini!</p>
            </div>
            <button onclick="app.showOnboardingModal()" class="mt-4 md:mt-0 bg-white text-primary hover:bg-white/90 px-4 py-2 rounded-xl text-xs font-bold shadow transition-all">
              Atur Target Belajar
            </button>
          </div>

          <!-- Hero: Continue Learning Card -->
          <section class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow overflow-hidden group hover-shadow relative">
            <div class="h-2 w-full bg-primary-container absolute top-0 left-0"></div>
            <div class="p-6 flex flex-col md:flex-row gap-6 items-center">
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-2">
                  <span class="bg-primary-container/10 text-primary px-2.5 py-1 rounded-md font-bold text-xs uppercase tracking-wider">Lanjutkan Belajar</span>
                  <span class="text-xs text-on-surface-variant">• BAB 02: Operasi Matriks</span>
                </div>
                <h3 class="font-title-md text-lg font-bold text-on-surface mb-2">Matematika Kelas XI — Master Matriks</h3>
                <p class="text-xs text-on-surface-variant mb-4">Video Pembahasan: Perkalian Skalar & Perkalian Matriks (22:10)</p>
                
                <div class="mb-4">
                  <div class="flex justify-between items-center mb-1">
                    <span class="text-xs text-on-surface-variant font-semibold">Progres Kelas</span>
                    <span class="text-xs font-bold text-primary">${mathProgress}%</span>
                  </div>
                  <div class="h-2.5 bg-surface-container-high w-full rounded-full overflow-hidden">
                    <div class="h-full bg-primary rounded-full transition-all duration-500" style="width: ${mathProgress}%;"></div>
                  </div>
                </div>

                <div class="flex flex-wrap gap-3">
                  <button 
                    onclick="app.openLesson('course-math-11', 'lesson-m2-2')" 
                    class="bg-primary text-white hover:bg-primary-container px-6 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
                  >
                    <span>Lanjutkan Belajar</span>
                    <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                  <button 
                    onclick="app.openCourse('course-math-11')" 
                    class="bg-surface-container-low hover:bg-surface-container text-on-surface px-4 py-2.5 rounded-xl text-sm font-semibold border border-outline-variant/60 transition-all"
                  >
                    Lihat Silabus
                  </button>
                </div>
              </div>

              <div class="w-full md:w-48 h-32 rounded-xl overflow-hidden hidden md:block relative bg-surface-container-low border border-outline-variant/40">
                <img src="${mathCourse.thumbnail}" alt="Course Preview" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
            </div>
          </section>

          <!-- 2-Col Grid: Target Belajar & AI Study Recommendation -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow p-6 flex flex-col justify-between">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-bold text-base text-on-surface flex items-center gap-2">
                  <span class="material-symbols-outlined text-amber-500 filled text-[20px]">target</span>
                  Target Belajar Minggu Ini
                </h3>
                <span class="text-xs bg-surface-container px-2 py-0.5 rounded font-semibold text-on-surface-variant">Senin - Minggu</span>
              </div>

              <div class="flex items-center justify-center my-3">
                <div class="w-28 h-28 rounded-full flex items-center justify-center relative">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#eaedff" stroke-width="10"></circle>
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#4143d5" stroke-width="10" stroke-dasharray="264" stroke-dashoffset="${264 - (264 * 12 / 15)}" stroke-linecap="round" class="transition-all duration-1000"></circle>
                  </svg>
                  <div class="absolute flex flex-col items-center justify-center">
                    <span class="text-2xl font-extrabold text-on-surface">12</span>
                    <span class="text-[10px] text-on-surface-variant uppercase font-bold">/ 15 Jam</span>
                  </div>
                </div>
              </div>

              <p class="text-xs text-on-surface-variant text-center mt-2">
                Hebat! Sisa <strong>3 jam lagi</strong> untuk mencapai target mingguanmu! 🎉
              </p>
            </div>

            <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow p-6 flex flex-col justify-between relative overflow-hidden">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-bold text-base text-on-surface flex items-center gap-2">
                  <span class="material-symbols-outlined text-secondary filled text-[20px]">smart_toy</span>
                  AI Study Assistant
                </h3>
                <span class="bg-secondary/10 text-secondary text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">Smart Insight</span>
              </div>

              <div class="p-3 bg-surface-container rounded-xl border border-outline-variant/60 my-2">
                <div class="flex items-center gap-2 text-xs font-bold text-on-surface mb-1">
                  <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  Rekomendasi AI untuk Nawaf:
                </div>
                <p class="text-xs text-on-surface-variant">
                  Kuasai <strong>Perkalian Matriks & Determinan</strong> sebelum lanjut ke SPLDV. Tonton video 22 menit dan coba 5 latihan soal.
                </p>
              </div>

              <button 
                onclick="app.startQuiz('quiz-m2')" 
                class="w-full bg-secondary text-white hover:bg-secondary-container py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>Mulai Latihan Sekarang</span>
                <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          <!-- Recommended Courses Grid -->
          <section>
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-bold text-lg text-on-surface">Rekomendasi Kelas Untukmu</h3>
              <button onclick="app.navigate('explore')" class="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                Lihat Semua <span class="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${store.getCourses().slice(0, 3).map(c => `
                <div class="bg-surface-container-lowest rounded-xl border border-outline-variant/80 p-4 hover-shadow cursor-pointer transition-all flex flex-col justify-between" onclick="app.openCourse('${c.id}')">
                  <div class="h-28 w-full rounded-lg overflow-hidden mb-3 bg-surface-container">
                    <img src="${c.thumbnail}" alt="${c.title}" class="w-full h-full object-cover hover:scale-105 transition-transform" />
                  </div>
                  <div>
                    <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-surface-container text-primary">${c.grade} • ${c.subject}</span>
                    <h4 class="font-bold text-sm text-on-surface mt-1 line-clamp-2">${c.title}</h4>
                  </div>
                  <div class="flex items-center justify-between mt-4 pt-2 border-t border-outline-variant/40 text-xs">
                    <span class="text-amber-500 font-bold flex items-center gap-0.5">
                      <span class="material-symbols-outlined text-[14px] filled">star</span> ${c.rating}
                    </span>
                    <span class="font-bold text-primary">${c.priceFormatted}</span>
                  </div>
                </div>
              `).join("")}
            </div>
          </section>
        </div>

        <!-- Right Side Column (Right 4 Cols) -->
        <div class="xl:col-span-4 flex flex-col gap-6">
          <!-- Daily Challenge Card -->
          <div class="bg-gradient-to-br from-amber-500/10 to-amber-600/5 rounded-2xl border border-amber-500/20 p-5">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-extrabold text-amber-600 uppercase tracking-wider flex items-center gap-1">
                <span class="material-symbols-outlined text-[16px] filled">flag</span> Tantangan Harian
              </span>
              <span class="text-xs font-bold text-amber-700">+50 XP</span>
            </div>
            <h4 class="font-bold text-sm text-on-surface mb-1">Selesaikan 1 Kuis Matriks Hari Ini</h4>
            <p class="text-xs text-on-surface-variant mb-4">Kerjakan minimal 5 soal dengan skor di atas 70%.</p>
            
            ${user.dailyChallengeCompleted ? `
              <div class="bg-accent/15 text-accent p-2 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">check_circle</span> Tantangan Selesai (+50 XP)
              </div>
            ` : `
              <button onclick="app.claimDailyChallenge()" class="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">celebration</span> Klaim Daily Bonus
              </button>
            `}
          </div>

          <!-- Schedule Widget -->
          <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow p-5">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-bold text-sm text-on-surface flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-[18px]">calendar_month</span>
                Jadwal Hari Ini & Besok
              </h3>
              <button onclick="app.navigate('schedule')" class="text-xs text-primary font-bold hover:underline">Kelola</button>
            </div>

            <div class="space-y-3">
              ${store.getState().weeklySchedule.slice(0, 3).map(sch => `
                <div class="flex items-start gap-3 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40">
                  <div class="w-2 h-2 rounded-full mt-1.5 ${sch.completed ? 'bg-accent' : 'bg-primary'}"></div>
                  <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center">
                      <span class="font-bold text-xs text-on-surface">${sch.subject}</span>
                      <span class="text-[10px] text-on-surface-variant">${sch.day}</span>
                    </div>
                    <p class="text-xs text-on-surface-variant truncate">${sch.topic}</p>
                    <span class="text-[10px] text-primary font-semibold">${sch.time}</span>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Leaderboard Widget -->
          <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow p-5">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-bold text-sm text-on-surface flex items-center gap-2">
                <span class="material-symbols-outlined text-amber-500 filled text-[18px]">military_tech</span>
                Leaderboard Kelas
              </h3>
              <button onclick="app.navigate('achievements')" class="text-xs text-primary font-bold hover:underline">Semua</button>
            </div>

            <div class="space-y-2.5">
              ${store.getState().leaderboard.slice(0, 4).map(st => `
                <div class="flex items-center justify-between p-2 rounded-xl ${st.name.includes('Kamu') ? 'bg-primary/10 border border-primary/30 font-bold' : 'hover:bg-surface-container'}">
                  <div class="flex items-center gap-2.5">
                    <span class="w-5 text-center text-xs font-extrabold ${st.rank === 1 ? 'text-amber-500' : st.rank === 2 ? 'text-slate-400' : 'text-on-surface-variant'}">#${st.rank}</span>
                    <img src="${st.avatar}" alt="${st.name}" class="w-7 h-7 rounded-full object-cover" />
                    <div>
                      <span class="text-xs text-on-surface block leading-tight">${st.name}</span>
                      <span class="text-[10px] text-on-surface-variant">${st.school}</span>
                    </div>
                  </div>
                  <span class="text-xs font-extrabold text-primary">${st.xp} XP</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- 6. EXPLORE CLASSES VIEW ---
  renderExploreClasses() {
    const allCourses = store.getCourses();
    const categories = ["Semua", "SMP", "SMA", "SMK", "Matematika", "Bahasa Inggris", "Sains", "Informatika"];

    let filtered = allCourses.filter(c => {
      const matchSearch = !this.exploreFilters.search || 
        c.title.toLowerCase().includes(this.exploreFilters.search.toLowerCase()) ||
        c.subject.toLowerCase().includes(this.exploreFilters.search.toLowerCase()) ||
        c.description.toLowerCase().includes(this.exploreFilters.search.toLowerCase());

      const matchCat = this.exploreFilters.category === "Semua" || 
        c.grade === this.exploreFilters.category || 
        c.category === this.exploreFilters.category ||
        c.subject.includes(this.exploreFilters.category);

      return matchSearch && matchCat;
    });

    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div>
          <h1 class="font-headline-lg text-2xl md:text-3xl font-extrabold text-on-surface">Temukan Kelas yang Cocok Untukmu</h1>
          <p class="text-on-surface-variant text-sm mt-1">Eksplorasi modul belajar terstruktur dari guru terbaik di Indonesia.</p>
        </div>

        <!-- Search & Filter Bar -->
        <div class="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          <div class="relative flex-1 max-w-xl">
            <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input 
              type="text" 
              id="explore-search-input"
              value="${this.exploreFilters.search}" 
              placeholder="Cari mata pelajaran, materi, atau kurikulum..."
              class="w-full pl-12 pr-4 py-3 bg-surface-container-lowest border border-outline-variant/80 rounded-xl text-on-surface font-body-md text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
              oninput="app.updateExploreSearch(this.value)"
            />
          </div>

          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-on-surface-variant">Urutkan:</span>
            <select class="bg-surface-container-lowest border border-outline-variant/80 rounded-xl px-3 py-2 text-xs font-semibold text-on-surface cursor-pointer">
              <option value="popular">Terpopuler</option>
              <option value="rating">Rating Tertinggi</option>
              <option value="new">Materi Terbaru</option>
            </select>
          </div>
        </div>

        <!-- Category Chips -->
        <div class="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
          ${categories.map(cat => `
            <button 
              onclick="app.setExploreCategory('${cat}')" 
              class="whitespace-nowrap px-4 py-2 rounded-full font-semibold text-xs transition-all ${
                this.exploreFilters.category === cat 
                  ? 'bg-primary-container text-white shadow-sm font-bold' 
                  : 'bg-surface-container-lowest border border-outline-variant/80 text-on-surface-variant hover:border-primary hover:text-primary'
              }"
            >
              ${cat}
            </button>
          `).join("")}
        </div>

        <!-- Courses Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          ${filtered.map(course => {
            const hasAccess = store.hasCourseAccess(course.id);
            const progress = store.calculateCourseProgress(course.id);
            const teacher = store.getState().teachers.find(t => t.id === course.teacherId) || store.getState().teachers[0];

            return `
              <div class="group bg-surface-container-lowest rounded-2xl border border-outline-variant/80 overflow-hidden shadow-sm hover-shadow transition-all flex flex-col justify-between">
                <div class="relative h-44 w-full bg-surface-container overflow-hidden cursor-pointer" onclick="app.openCourse('${course.id}')">
                  <img src="${course.thumbnail}" alt="${course.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md font-bold text-xs text-primary shadow">
                    ${course.priceFormatted}
                  </div>
                  <div class="absolute bottom-3 left-3 bg-surface-container-highest/90 backdrop-blur-sm px-2.5 py-1 rounded-md font-bold text-[11px] text-primary">
                    ${course.grade} • ${course.subject}
                  </div>
                </div>

                <div class="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-[11px] text-on-surface-variant font-medium">${course.totalLessons} Materi • ${course.totalExercises} Latihan</span>
                      <div class="flex items-center gap-1 text-amber-500 font-bold text-xs">
                        <span class="material-symbols-outlined text-[14px] filled">star</span>
                        <span>${course.rating}</span>
                      </div>
                    </div>

                    <h3 class="font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-2 mb-2 cursor-pointer" onclick="app.openCourse('${course.id}')">${course.title}</h3>
                    <p class="text-xs text-on-surface-variant line-clamp-2 mb-4">${course.description}</p>
                  </div>

                  <div class="pt-3 border-t border-outline-variant/40">
                    <div class="flex items-center gap-2 mb-3">
                      <img src="${teacher.avatar}" alt="${teacher.name}" class="w-6 h-6 rounded-full object-cover" />
                      <span class="text-xs text-on-surface-variant font-medium truncate">${teacher.name}</span>
                    </div>

                    ${hasAccess ? `
                      <div class="mb-2">
                        <div class="flex justify-between text-[11px] font-bold mb-1">
                          <span class="text-on-surface-variant">Progres</span>
                          <span class="text-primary">${progress}%</span>
                        </div>
                        <div class="h-1.5 bg-surface-container w-full rounded-full overflow-hidden">
                          <div class="h-full bg-accent rounded-full" style="width: ${progress}%;"></div>
                        </div>
                      </div>
                      <button onclick="app.openCourse('${course.id}')" class="w-full bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold py-2 rounded-xl text-xs transition-all text-center">
                        Lanjutkan Belajar
                      </button>
                    ` : `
                      <button onclick="app.startCheckout('course', '${course.id}')" class="w-full bg-primary hover:bg-primary-container text-white font-bold py-2.5 rounded-xl text-xs transition-all text-center shadow-sm flex items-center justify-center gap-1.5">
                        <span class="material-symbols-outlined text-[16px]">shopping_cart</span>
                        <span>Beli Kelas (${course.priceFormatted})</span>
                      </button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // --- 7. COURSE DETAIL VIEW ---
  renderCourseDetail() {
    const course = store.getCourse(this.activeCourseId);
    if (!course) return `<div class="p-8 text-center">Kelas tidak ditemukan.</div>`;

    const teacher = store.getState().teachers.find(t => t.id === course.teacherId) || store.getState().teachers[0];
    const hasAccess = store.hasCourseAccess(course.id);
    const progress = store.calculateCourseProgress(course.id);
    const isBookmarked = store.isBookmarked(course.id);

    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <!-- Top Back Bar -->
        <div class="flex items-center justify-between">
          <button onclick="app.navigate('explore')" class="flex items-center gap-2 text-on-surface-variant hover:text-primary font-bold text-sm">
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
            <span>Kembali ke Jelajah Kelas</span>
          </button>

          <div class="flex items-center gap-2">
            <button onclick="app.toggleBookmark('${course.id}')" class="p-2 rounded-full border border-outline-variant/80 hover:text-primary transition-all ${isBookmarked ? 'text-primary bg-primary/10' : 'text-on-surface-variant'}">
              <span class="material-symbols-outlined text-[20px] ${isBookmarked ? 'filled' : ''}">bookmark</span>
            </button>
            <button onclick="app.shareCourse()" class="p-2 rounded-full border border-outline-variant/80 text-on-surface-variant hover:text-primary transition-all">
              <span class="material-symbols-outlined text-[20px]">share</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Left Column (8 Cols) -->
          <div class="lg:col-span-8 flex flex-col gap-6">
            <!-- Hero Thumbnail Banner -->
            <div class="relative h-64 md:h-80 w-full rounded-2xl overflow-hidden border border-outline-variant/60 shadow-sm">
              <img src="${course.thumbnail}" alt="${course.title}" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-6">
                <div class="text-white">
                  <span class="bg-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">${course.grade} • ${course.subject}</span>
                  <h1 class="text-2xl md:text-3xl font-extrabold mt-2 leading-tight">${course.title}</h1>
                </div>
              </div>
            </div>

            <!-- Stats & Teacher -->
            <div class="flex flex-wrap items-center justify-between gap-4 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80">
              <div class="flex items-center gap-3">
                <img src="${teacher.avatar}" alt="${teacher.name}" class="w-12 h-12 rounded-full object-cover border-2 border-primary/20" />
                <div>
                  <div class="flex items-center gap-1">
                    <span class="font-bold text-sm text-on-surface">${teacher.name}</span>
                    <span class="material-symbols-outlined text-primary text-[16px] filled">verified</span>
                  </div>
                  <span class="text-xs text-on-surface-variant">${teacher.title}</span>
                </div>
              </div>

              <div class="flex items-center gap-6 text-xs text-on-surface-variant font-semibold">
                <div class="flex items-center gap-1.5 text-amber-500 font-bold">
                  <span class="material-symbols-outlined text-[18px] filled">star</span>
                  <span>${course.rating} (${course.reviewCount} ulasan)</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px]">menu_book</span>
                  <span>${course.totalLessons} Materi</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px]">schedule</span>
                  <span>${course.durationHours} Jam</span>
                </div>
              </div>
            </div>

            <!-- Description -->
            <div class="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/80">
              <h3 class="font-bold text-base text-on-surface mb-2">Tentang Kelas Ini</h3>
              <p class="text-sm text-on-surface-variant leading-relaxed">${course.description}</p>
            </div>

            <!-- Curriculum Accordion -->
            <div class="flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-lg text-on-surface">Kurikulum & Silabus Pembelajaran</h3>
                <span class="text-xs text-on-surface-variant">${course.chapters.length} Bab • ${course.totalLessons} Sesi</span>
              </div>

              <div class="space-y-4">
                ${course.chapters.map(chap => `
                  <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 overflow-hidden shadow-sm">
                    <div class="p-5 flex items-center justify-between bg-surface-container-low/50">
                      <div>
                        <div class="flex items-center gap-2">
                          <span class="text-[10px] font-bold text-primary uppercase tracking-wider">BAB ${chap.chapterNumber}</span>
                          ${chap.isTrial ? '<span class="bg-accent/15 text-accent text-[10px] font-bold px-2 py-0.5 rounded">TRIAL GRATIS</span>' : ''}
                        </div>
                        <h4 class="font-bold text-base text-on-surface mt-0.5">${chap.title}</h4>
                        <p class="text-xs text-on-surface-variant mt-0.5">${chap.description}</p>
                      </div>
                      <span class="text-xs font-semibold text-on-surface-variant">${chap.lessons.length} Aktivitas</span>
                    </div>

                    <div class="p-4 flex flex-col gap-2 border-t border-outline-variant/40">
                      ${chap.lessons.map(les => {
                        const isDone = store.isLessonCompleted(les.id);
                        const isLocked = store.isLessonLocked(course.id, les.id);

                        return `
                          <div 
                            onclick="${isLocked ? `app.handleLockedLessonClick('${course.id}', '${les.id}')` : `app.openLesson('${course.id}', '${les.id}')`}" 
                            class="flex items-center justify-between p-3 rounded-xl transition-all ${
                              isLocked 
                                ? 'opacity-50 bg-surface-container-low/30 cursor-pointer' 
                                : 'cursor-pointer hover:bg-surface-container hover:translate-x-1'
                            }"
                          >
                            <div class="flex items-center gap-3">
                              <div class="w-8 h-8 rounded-full flex items-center justify-center ${
                                isDone 
                                  ? 'bg-accent/15 text-accent' 
                                  : isLocked 
                                  ? 'bg-surface-container text-outline' 
                                  : 'bg-primary/10 text-primary'
                              }">
                                <span class="material-symbols-outlined text-[18px] ${isDone ? 'filled' : ''}">
                                  ${isDone ? 'check_circle' : isLocked ? 'lock' : les.type === 'video' ? 'play_circle' : les.type === 'material' ? 'description' : 'task_alt'}
                                </span>
                              </div>
                              <div>
                                <span class="font-semibold text-xs text-on-surface block">${les.title}</span>
                                <span class="text-[11px] text-on-surface-variant uppercase font-medium">${les.type} • ${les.duration}</span>
                              </div>
                            </div>

                            <div class="flex items-center gap-2">
                              ${isDone ? '<span class="text-[11px] font-bold text-accent">Selesai ✓</span>' : ''}
                              ${isLocked ? '<span class="text-[11px] text-outline font-bold flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">lock</span> Premium</span>' : ''}
                              ${!isDone && !isLocked ? '<span class="material-symbols-outlined text-primary text-[18px]">play_arrow</span>' : ''}
                            </div>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <!-- Right Column Actions (4 Cols) -->
          <div class="lg:col-span-4 flex flex-col gap-6">
            <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 ambient-shadow p-6 sticky top-20 flex flex-col gap-4">
              <div>
                <span class="text-xs text-on-surface-variant">Biaya Pendaftaran Kelas</span>
                <div class="text-2xl font-extrabold text-primary">${course.priceFormatted}</div>
              </div>

              ${hasAccess ? `
                <div class="p-4 bg-primary/5 rounded-xl border border-primary/20">
                  <div class="flex justify-between text-xs font-bold mb-1.5">
                    <span class="text-on-surface">Progres Belajarmu</span>
                    <span class="text-primary">${progress}%</span>
                  </div>
                  <div class="h-2 bg-surface-container w-full rounded-full overflow-hidden">
                    <div class="h-full bg-primary rounded-full transition-all" style="width: ${progress}%;"></div>
                  </div>
                </div>

                <button 
                  onclick="app.openLesson('${course.id}', 'lesson-m2-2')" 
                  class="w-full bg-primary hover:bg-primary-container text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span class="material-symbols-outlined text-[18px]">play_circle</span>
                  <span>Lanjutkan Belajar</span>
                </button>
              ` : `
                <button 
                  onclick="app.startCheckout('course', '${course.id}')" 
                  class="w-full bg-primary hover:bg-primary-container text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span class="material-symbols-outlined text-[18px]">shopping_cart</span>
                  <span>Beli Akses Penuh (${course.priceFormatted})</span>
                </button>
                <button 
                  onclick="app.openLesson('${course.id}', 'lesson-m1-1')" 
                  class="w-full bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold py-2.5 rounded-xl text-xs transition-all text-center"
                >
                  Coba Bab 1 Gratis
                </button>
              `}

              <div class="pt-4 border-t border-outline-variant/40 space-y-2 text-xs text-on-surface-variant font-medium">
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-accent text-[16px]">check</span> Akses seluruh video materi Full HD
                </div>
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-accent text-[16px]">check</span> Latihan soal & pembahasan detail
                </div>
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-accent text-[16px]">check</span> Tanya AI Study Assistant 24/7
                </div>
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-accent text-[16px]">check</span> Sertifikat kelulusan terverifikasi
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  handleLockedLessonClick(courseId, lessonId) {
    this.showToast("Materi Premium 🔒", "Materi ini memerlukan akses berbayar. Silakan aktifkan kelas atau langganan.", "warning");
    this.startCheckout("course", courseId);
  }

  // --- 8. VIDEO LEARNING ROOM VIEW ---
  renderVideoLearning() {
    const course = store.getCourse(this.activeCourseId);
    if (!course) return `<div class="p-8">Kelas tidak ditemukan.</div>`;

    let activeLesson = null;
    let activeChapter = null;
    for (const chap of course.chapters) {
      const found = chap.lessons.find(l => l.id === this.activeLessonId);
      if (found) {
        activeLesson = found;
        activeChapter = chap;
        break;
      }
    }

    if (!activeLesson) {
      activeLesson = course.chapters[0].lessons[0];
      activeChapter = course.chapters[0];
    }

    // Access check
    if (!store.hasAccessToLesson(course.id, activeLesson.id)) {
      this.handleLockedLessonClick(course.id, activeLesson.id);
      return `<div class="p-8 text-center">Membuka pembayaran...</div>`;
    }

    const isCompleted = store.isLessonCompleted(activeLesson.id);
    const userNote = store.getNote(activeLesson.id);

    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <!-- Top Back Bar -->
        <div class="flex items-center justify-between">
          <button onclick="app.openCourse('${course.id}')" class="flex items-center gap-2 text-on-surface-variant hover:text-primary font-bold text-sm">
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
            <span>Kembali ke ${course.title}</span>
          </button>

          <div class="flex items-center gap-3">
            <span class="text-xs bg-surface-container px-3 py-1 rounded-full font-bold text-primary">BAB ${activeChapter.chapterNumber}: ${activeChapter.title}</span>
          </div>
        </div>

        <!-- Learning Layout -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-8 flex flex-col gap-6">
            <!-- Video Player -->
            <div class="bg-black rounded-2xl overflow-hidden shadow-lg relative aspect-video flex items-center justify-center border border-outline-variant/50">
              ${activeLesson.type === 'video' ? `
                <video 
                  id="main-video-player"
                  class="w-full h-full object-contain" 
                  controls 
                  poster="${course.thumbnail}"
                  onended="app.handleVideoEnded('${course.id}', '${activeLesson.id}')"
                >
                  <source src="${activeLesson.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}" type="video/mp4">
                  Browser kamu tidak mendukung pemutaran video.
                </video>
              ` : `
                <div class="bg-surface-container-lowest w-full h-full p-8 overflow-y-auto text-on-surface">
                  ${activeLesson.contentHtml || `
                    <div class="space-y-4">
                      <h2 class="text-2xl font-bold text-primary">${activeLesson.title}</h2>
                      <p class="text-sm text-on-surface-variant leading-relaxed">${activeLesson.description}</p>
                    </div>
                  `}
                </div>
              `}
            </div>

            <!-- Lesson Header & Actions -->
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80">
              <div>
                <span class="text-xs text-primary font-bold uppercase tracking-wider">${activeLesson.type.toUpperCase()} • ${activeLesson.duration}</span>
                <h2 class="text-xl font-bold text-on-surface mt-0.5">${activeLesson.title}</h2>
              </div>

              <button 
                onclick="app.markLessonDone('${course.id}', '${activeLesson.id}')"
                class="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-sm ${
                  isCompleted 
                    ? 'bg-accent/15 text-accent border border-accent/30' 
                    : 'bg-primary hover:bg-primary-container text-white hover:scale-105'
                }"
              >
                <span class="material-symbols-outlined text-[18px] ${isCompleted ? 'filled' : ''}">check_circle</span>
                <span>${isCompleted ? 'Sudah Selesai ✓' : 'Tandai Selesai (+10 XP)'}</span>
              </button>
            </div>

            <!-- Tab Sections -->
            <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6">
              <div class="flex border-b border-outline-variant/40 mb-4 gap-6">
                <button class="pb-3 text-sm font-bold text-primary border-b-2 border-primary">Deskripsi Materi</button>
                <button onclick="app.showNotesModal('${activeLesson.id}')" class="pb-3 text-sm font-semibold text-on-surface-variant hover:text-primary flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px]">edit_note</span> Catatan Pribadi
                </button>
                <button onclick="app.askAIHelper('${activeLesson.title}')" class="pb-3 text-sm font-semibold text-on-surface-variant hover:text-secondary flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] text-secondary">smart_toy</span> Tanya AI Tutor
                </button>
              </div>

              <div class="text-sm text-on-surface-variant leading-relaxed">
                <p class="mb-3">${activeLesson.description}</p>
                ${activeLesson.summary ? `
                  <div class="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/40">
                    <strong class="text-on-surface font-bold">Poin Kunci:</strong> ${activeLesson.summary}
                  </div>
                ` : ''}
              </div>

              ${userNote ? `
                <div class="mt-4 p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-xs">
                  <strong class="text-amber-700 block mb-1">📝 Catatanmu untuk sesi ini:</strong>
                  <span class="text-on-surface">${userNote}</span>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Playlist Sidebar -->
          <div class="xl:col-span-4 flex flex-col gap-4">
            <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-5 ambient-shadow">
              <h3 class="font-bold text-base text-on-surface mb-3 flex items-center justify-between">
                <span>Daftar Sesi Pembelajaran</span>
                <span class="text-xs text-primary font-bold">${store.calculateCourseProgress(course.id)}%</span>
              </h3>

              <div class="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                ${course.chapters.map(chap => `
                  <div class="border border-outline-variant/40 rounded-xl overflow-hidden">
                    <div class="bg-surface-container-low px-4 py-2 font-bold text-xs text-on-surface uppercase tracking-wider flex justify-between">
                      <span>BAB ${chap.chapterNumber} — ${chap.title}</span>
                    </div>
                    <div class="divide-y divide-outline-variant/30">
                      ${chap.lessons.map(les => {
                        const isCurrent = les.id === activeLesson.id;
                        const isDone = store.isLessonCompleted(les.id);
                        const isLocked = store.isLessonLocked(course.id, les.id);

                        return `
                          <div 
                            onclick="${isLocked ? `app.handleLockedLessonClick('${course.id}', '${les.id}')` : `app.openLesson('${course.id}', '${les.id}')`}" 
                            class="p-3 flex items-center justify-between transition-colors ${
                              isCurrent 
                                ? 'bg-primary/10 border-l-4 border-primary font-bold' 
                                : isLocked 
                                ? 'opacity-40 cursor-pointer' 
                                : 'cursor-pointer hover:bg-surface-container'
                            }"
                          >
                            <div class="flex items-center gap-2.5">
                              <span class="material-symbols-outlined text-[18px] ${isDone ? 'text-accent filled' : isCurrent ? 'text-primary' : 'text-outline'}">
                                ${isDone ? 'check_circle' : isLocked ? 'lock' : les.type === 'video' ? 'play_circle' : les.type === 'material' ? 'description' : 'task_alt'}
                              </span>
                              <div class="min-w-0">
                                <span class="text-xs text-on-surface truncate block">${les.title}</span>
                                <span class="text-[10px] text-on-surface-variant">${les.duration}</span>
                              </div>
                            </div>

                            ${isCurrent ? '<span class="text-[10px] bg-primary text-white px-2 py-0.5 rounded font-bold">Aktif</span>' : ''}
                          </div>
                        `;
                      }).join("")}
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- 9. QUIZ / EXERCISE ROOM VIEW ---
  renderQuizRoom() {
    const quiz = store.getQuiz(this.activeQuizId || "quiz-m2");
    if (!quiz) return `<div class="p-8">Kuis tidak ditemukan.</div>`;

    const qIndex = this.quizState.currentQuestionIndex;
    const currentQ = quiz.questions[qIndex];
    const totalQ = quiz.questions.length;
    const selectedOption = this.quizState.userAnswers[qIndex];

    const minutes = Math.floor(this.quizState.secondsRemaining / 60);
    const seconds = this.quizState.secondsRemaining % 60;
    const formattedTimer = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    return `
      <div class="max-w-3xl mx-auto flex flex-col gap-6 pb-24 md:pb-0">
        <!-- Top Quiz Header -->
        <div class="flex items-center justify-between bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/80 shadow-sm">
          <div>
            <span class="text-xs text-primary font-bold uppercase tracking-wider">${quiz.title}</span>
            <h2 class="font-bold text-base text-on-surface">Soal ${qIndex + 1} dari ${totalQ}</h2>
          </div>

          <div class="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full font-bold text-xs border border-primary/20">
            <span class="material-symbols-outlined text-[18px]">timer</span>
            <span id="quiz-countdown">${formattedTimer}</span>
          </div>
        </div>

        <div class="h-2 bg-surface-container w-full rounded-full overflow-hidden">
          <div class="h-full bg-primary rounded-full transition-all duration-300" style="width: ${((qIndex + 1) / totalQ) * 100}%;"></div>
        </div>

        <!-- Question Card -->
        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 md:p-8 shadow-sm">
          <h3 class="text-base md:text-lg font-bold text-on-surface leading-relaxed mb-6">
            ${currentQ.question}
          </h3>

          <div class="space-y-3">
            ${currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const optionLetters = ["A", "B", "C", "D"];
              return `
                <label 
                  onclick="app.selectQuizAnswer(${qIndex}, ${idx})"
                  class="quiz-option-label flex items-center gap-4 p-4 rounded-xl border ${
                    isSelected 
                      ? 'border-primary bg-primary/10 shadow-sm' 
                      : 'border-outline-variant/80 bg-surface-container-lowest hover:border-primary/60'
                  }"
                >
                  <div class="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    isSelected ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'
                  }">
                    ${optionLetters[idx]}
                  </div>
                  <span class="text-sm text-on-surface font-medium">${opt}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div class="flex items-center gap-3 w-full sm:w-auto">
            <button 
              onclick="app.prevQuestion()" 
              class="px-5 py-2.5 rounded-xl border border-outline-variant/80 text-on-surface hover:bg-surface-container text-xs font-bold transition-all disabled:opacity-30"
              ${qIndex === 0 ? 'disabled' : ''}
            >
              ← Sebelumnya
            </button>
            <button 
              onclick="app.nextQuestion(${totalQ})" 
              class="px-5 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high text-xs font-bold transition-all"
            >
              ${qIndex === totalQ - 1 ? 'Tinjau Soal' : 'Berikutnya →'}
            </button>
          </div>

          <button 
            onclick="app.confirmSubmitQuiz()" 
            class="w-full sm:w-auto bg-accent hover:bg-accent/90 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <span class="material-symbols-outlined text-[16px]">task_alt</span>
            <span>Kirim & Selesaikan Kuis</span>
          </button>
        </div>

        <!-- Question Palette -->
        <div class="p-4 bg-surface-container-lowest rounded-2xl border border-outline-variant/80 flex items-center justify-center gap-2 flex-wrap">
          <span class="text-xs text-on-surface-variant mr-2 font-semibold">Navigasi:</span>
          ${quiz.questions.map((_, idx) => {
            const isAnswered = this.quizState.userAnswers[idx] !== undefined;
            const isCurrent = idx === qIndex;
            return `
              <button 
                onclick="app.jumpToQuestion(${idx})"
                class="w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  isCurrent 
                    ? 'ring-2 ring-primary bg-primary text-white' 
                    : isAnswered 
                    ? 'bg-accent/20 text-accent border border-accent/40' 
                    : 'bg-surface-container text-on-surface-variant'
                }"
              >
                ${idx + 1}
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // --- 10. QUIZ RESULT VIEW ---
  renderQuizResult() {
    if (!this.quizResult) {
      return `<div class="p-8 text-center"><button onclick="app.navigate('dashboard')" class="bg-primary text-white px-4 py-2 rounded-xl">Kembali ke Dashboard</button></div>`;
    }

    const res = this.quizResult;
    const ai = res.aiRecommendation;

    return `
      <div class="max-w-3xl mx-auto flex flex-col gap-6 pb-24 md:pb-0 animate-fade-in-up">
        <!-- Result Hero -->
        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-8 ambient-shadow text-center relative overflow-hidden">
          <div class="h-2 w-full bg-gradient-to-r from-primary to-secondary absolute top-0 left-0"></div>

          <span class="text-xs font-bold text-primary uppercase tracking-wider">Hasil Evaluasi Kuis</span>
          
          <div class="my-4 flex items-center justify-center">
            <div class="w-32 h-32 rounded-full border-8 ${res.score >= 80 ? 'border-accent text-accent' : res.score >= 60 ? 'border-amber-500 text-amber-500' : 'border-error text-error'} flex flex-col items-center justify-center shadow-inner">
              <span class="text-4xl font-extrabold leading-none">${res.score}</span>
              <span class="text-[11px] font-bold uppercase mt-0.5">Nilai Akhir</span>
            </div>
          </div>

          <h2 class="text-2xl font-extrabold text-on-surface">
            ${res.score >= 80 ? 'Luar Biasa! Kerja Bagus! 🎉' : res.score >= 60 ? 'Cukup Bagus, Ayo Tingkatkan! 👍' : 'Jangan Menyerah, Pelajari Lagi! 💪'}
          </h2>
          <p class="text-xs text-on-surface-variant mt-1">Kamu mendapatkan tambahan <strong>+20 XP</strong> ${res.score >= 80 ? 'dan <strong>+30 XP Bonus Nilai Tinggi!</strong>' : ''}</p>

          <div class="grid grid-cols-3 gap-3 max-w-md mx-auto my-6">
            <div class="p-3 bg-accent/10 rounded-xl border border-accent/20">
              <span class="text-lg font-bold text-accent">${res.correct}</span>
              <span class="text-[11px] text-on-surface-variant block font-semibold">Benar</span>
            </div>
            <div class="p-3 bg-error/10 rounded-xl border border-error/20">
              <span class="text-lg font-bold text-error">${res.wrong}</span>
              <span class="text-[11px] text-on-surface-variant block font-semibold">Salah</span>
            </div>
            <div class="p-3 bg-surface-container rounded-xl border border-outline-variant/60">
              <span class="text-lg font-bold text-on-surface">${res.unanswered}</span>
              <span class="text-[11px] text-on-surface-variant block font-semibold">Kosong</span>
            </div>
          </div>

          <div class="flex flex-wrap justify-center gap-3">
            <button onclick="app.startQuiz('${this.activeQuizId || 'quiz-m2'}')" class="bg-surface-container hover:bg-surface-container-high text-on-surface px-5 py-2.5 rounded-xl text-xs font-bold transition-all">
              Ulangi Kuis
            </button>
            <button onclick="app.openCourse('${this.activeCourseId || 'course-math-11'}')" class="bg-primary hover:bg-primary-container text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md">
              Lanjut ke Materi Berikutnya
            </button>
          </div>
        </div>

        <!-- AI Recommendation -->
        ${ai ? `
          <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 ambient-shadow">
            <div class="flex items-center gap-2 mb-2">
              <span class="material-symbols-outlined text-secondary filled text-[22px]">smart_toy</span>
              <h3 class="font-bold text-base text-on-surface">${ai.title}</h3>
            </div>
            <p class="text-xs text-on-surface-variant mb-4">${ai.summary}</p>

            <div class="p-4 bg-surface-container rounded-xl border border-outline-variant/60">
              <span class="text-xs font-bold text-primary uppercase tracking-wider block mb-2">Langkah Tindak Lanjut Rekomendasi:</span>
              <ul class="space-y-2 text-xs text-on-surface">
                ${ai.actionSteps.map(step => `
                  <li class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-secondary text-[16px]">arrow_circle_right</span>
                    <span>${step}</span>
                  </li>
                `).join("")}
              </ul>
            </div>
          </div>
        ` : ''}

        <!-- Pembahasan -->
        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 ambient-shadow">
          <h3 class="font-bold text-lg text-on-surface mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined text-primary text-[22px]">fact_check</span>
            Pembahasan Lengkap Soal
          </h3>

          <div class="space-y-6">
            ${res.answerDetails.map((det, idx) => `
              <div class="p-4 rounded-xl border ${det.isCorrect ? 'border-accent/30 bg-accent/5' : 'border-error/30 bg-error/5'}">
                <div class="flex items-center justify-between mb-2">
                  <span class="font-bold text-xs ${det.isCorrect ? 'text-accent' : 'text-error'}">Soal ${idx + 1} • ${det.isCorrect ? 'Benar ✓' : 'Salah ✕'}</span>
                </div>
                <h4 class="font-bold text-sm text-on-surface mb-3">${det.question}</h4>

                <div class="text-xs space-y-1 mb-3">
                  <p class="text-on-surface-variant">Jawabanmu: <strong class="${det.isCorrect ? 'text-accent' : 'text-error'}">${det.userAnswer !== undefined ? det.options[det.userAnswer] : 'Tidak dijawab'}</strong></p>
                  ${!det.isCorrect ? `<p class="text-accent font-bold">Kunci Jawaban Benar: ${det.options[det.correctAnswer]}</p>` : ''}
                </div>

                <div class="p-3 bg-surface-container rounded-lg text-xs text-on-surface-variant leading-relaxed">
                  <strong class="text-on-surface font-bold">💡 Pembahasan:</strong>
                  <p class="mt-1">${det.explanation}</p>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // --- 11. PROGRESS & ACHIEVEMENTS VIEW ---
  renderProgressDashboard(user) {
    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div>
          <h1 class="font-headline-lg text-2xl md:text-3xl font-extrabold text-on-surface">Statistik & Progres Belajar</h1>
          <p class="text-on-surface-variant text-sm mt-1">Pantau perkembangan jam belajar, pemahaman materi, dan kekuatan akademismu.</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80 shadow-sm">
            <span class="text-xs text-on-surface-variant font-semibold">Total Jam Belajar</span>
            <div class="text-2xl font-extrabold text-primary mt-1">12.5 Jam</div>
          </div>
          <div class="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80 shadow-sm">
            <span class="text-xs text-on-surface-variant font-semibold">Materi Diselesaikan</span>
            <div class="text-2xl font-extrabold text-secondary mt-1">${user.completedLessons.length} Modul</div>
          </div>
          <div class="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80 shadow-sm">
            <span class="text-xs text-on-surface-variant font-semibold">Rata-Rata Kuis</span>
            <div class="text-2xl font-extrabold text-accent mt-1">92.5%</div>
          </div>
          <div class="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/80 shadow-sm">
            <span class="text-xs text-on-surface-variant font-semibold">Streak Belajar</span>
            <div class="text-2xl font-extrabold text-amber-500 mt-1">${user.streak} Hari 🔥</div>
          </div>
        </div>

        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 ambient-shadow">
          <h3 class="font-bold text-base text-on-surface mb-6">Distribusi Jam Belajar Mingguan</h3>
          <div class="grid grid-cols-7 gap-3 items-end h-48 pt-4 pb-2 border-b border-outline-variant/40">
            ${[
              { day: "Sen", hours: 2.5, max: 4 },
              { day: "Sel", hours: 3.0, max: 4 },
              { day: "Rab", hours: 1.5, max: 4 },
              { day: "Kam", hours: 2.0, max: 4 },
              { day: "Jum", hours: 1.0, max: 4 },
              { day: "Sab", hours: 2.5, max: 4 },
              { day: "Min", hours: 0.0, max: 4 }
            ].map(item => `
              <div class="flex flex-col items-center gap-2 h-full justify-end">
                <span class="text-[10px] font-bold text-primary">${item.hours}h</span>
                <div class="w-full max-w-[36px] bg-primary/20 rounded-t-lg relative overflow-hidden" style="height: ${(item.hours / item.max) * 100}%;">
                  <div class="w-full h-full bg-primary rounded-t-lg"></div>
                </div>
                <span class="text-xs text-on-surface-variant font-semibold">${item.day}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  renderAchievements(user) {
    const levelData = store.calculateLevel(user.xp);
    const badges = store.getState().achievements;

    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div>
          <h1 class="font-headline-lg text-2xl md:text-3xl font-extrabold text-on-surface">Pencapaian & Lencana Juara</h1>
          <p class="text-on-surface-variant text-sm mt-1">Kumpulkan XP dari setiap aktivitas belajar dan buka lencana juara!</p>
        </div>

        <div class="bg-gradient-to-r from-primary-container to-secondary rounded-2xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl font-extrabold border border-white/30">
              Lv.${levelData.level}
            </div>
            <div>
              <span class="text-xs uppercase tracking-widest text-white/80 font-bold">Gelar Siswa</span>
              <h2 class="text-2xl font-extrabold">${levelData.title}</h2>
              <p class="text-xs text-white/90 mt-1">${user.xp} Total XP terkumpul</p>
            </div>
          </div>
        </div>

        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 ambient-shadow">
          <h3 class="font-bold text-lg text-on-surface mb-4">Koleksi Lencana</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            ${badges.map(b => `
              <div class="p-4 rounded-xl border flex items-center gap-3.5 ${b.unlockedAt ? 'bg-surface-container-lowest border-amber-500/40' : 'bg-surface-container-low/50 opacity-50'}">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center ${b.unlockedAt ? 'bg-amber-500/20 text-amber-600' : 'bg-surface-container text-outline'}">
                  <span class="material-symbols-outlined text-[26px] ${b.unlockedAt ? 'filled' : ''}">${b.icon}</span>
                </div>
                <div>
                  <h4 class="font-bold text-sm text-on-surface">${b.name}</h4>
                  <p class="text-xs text-on-surface-variant leading-tight mt-0.5">${b.description}</p>
                  <span class="text-[10px] font-bold ${b.unlockedAt ? 'text-accent' : 'text-outline'} mt-1 block">${b.unlockedAt ? 'Terbuka ✓' : '🔒 Terkunci'}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  renderSchedule(user) {
    const schedules = store.getState().weeklySchedule;

    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div>
          <h1 class="font-headline-lg text-2xl md:text-3xl font-extrabold text-on-surface">Jadwal & Rencana Belajar</h1>
          <p class="text-on-surface-variant text-sm mt-1">Atur waktu belajarmu agar tetap konsisten.</p>
        </div>

        <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/80 p-6 ambient-shadow space-y-4">
          ${schedules.map((sch, idx) => `
            <div class="flex items-center justify-between p-4 rounded-xl border ${sch.completed ? 'bg-accent/5 border-accent/30' : 'bg-surface-container-low border-outline-variant/60'}">
              <div class="flex items-center gap-4">
                <button onclick="app.toggleScheduleComplete(${idx})" class="w-6 h-6 rounded-full border-2 flex items-center justify-center ${sch.completed ? 'bg-accent border-accent text-white' : 'border-outline'}">
                  <span class="material-symbols-outlined text-[14px]">done</span>
                </button>
                <div>
                  <span class="font-bold text-sm text-on-surface">${sch.subject}</span>
                  <p class="text-xs text-on-surface-variant">${sch.topic}</p>
                  <span class="text-xs text-primary font-semibold">${sch.time}</span>
                </div>
              </div>
              <span class="text-xs font-bold ${sch.completed ? 'text-accent' : 'text-on-surface-variant'}">${sch.completed ? 'Selesai ✓' : 'Akan Datang'}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  renderTeacherDashboard() {
    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/80 shadow-sm">
          <span class="text-xs bg-primary/10 text-primary px-2.5 py-0.5 rounded font-bold uppercase">Dashboard Pendidik</span>
          <h1 class="text-2xl font-extrabold text-on-surface mt-1">Selamat Datang, Pak Budi Santoso, M.Pd! 👨‍🏫</h1>
          <p class="text-xs text-on-surface-variant">Kelola materi kelas matematika, bank soal, dan pantau perkembangan 1.240 siswa.</p>
        </div>
        <div class="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/80">
          <h3 class="font-bold text-base text-on-surface mb-3">Kelas Aktif: Matematika Kelas XI (Master Matriks)</h3>
          <button onclick="app.openCourse('course-math-11')" class="bg-primary text-white font-bold px-4 py-2 rounded-xl text-xs">Buka Silabus & Kelola Materi</button>
        </div>
      </div>
    `;
  }

  renderAdminDashboard() {
    return `
      <div class="flex flex-col gap-6 pb-24 md:pb-0">
        <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/80 shadow-sm">
          <span class="text-xs bg-error/10 text-error px-2.5 py-0.5 rounded font-bold uppercase">Admin Panel</span>
          <h1 class="text-2xl font-extrabold text-on-surface mt-1">EduFuture Platform Control 🛡️</h1>
          <p class="text-xs text-on-surface-variant">104.200 Siswa Terdaftar • 520 Guru • Server Uptime 99.98%</p>
        </div>
      </div>
    `;
  }

  // --- ACTIONS & HANDLERS ---
  openCourse(courseId) {
    this.activeCourseId = courseId;
    this.navigate("course-detail");
  }

  openLesson(courseId, lessonId) {
    if (!store.isLoggedIn()) {
      this.showToast("Login Diperlukan 🔒", "Silakan masuk terlebih dahulu untuk memulai belajar.", "warning");
      this.showLoginModal();
      return;
    }

    if (!store.hasAccessToLesson(courseId, lessonId)) {
      this.handleLockedLessonClick(courseId, lessonId);
      return;
    }

    const course = store.getCourse(courseId);
    let targetLesson = null;
    for (const chap of course.chapters) {
      const found = chap.lessons.find(l => l.id === lessonId);
      if (found) {
        targetLesson = found;
        break;
      }
    }

    if (targetLesson && targetLesson.type === "quiz") {
      this.startQuiz(targetLesson.quizDataId || "quiz-m2");
    } else {
      this.activeCourseId = courseId;
      this.activeLessonId = lessonId;
      this.navigate("video-learn");
    }
  }

  markLessonDone(courseId, lessonId) {
    const res = store.completeLesson(courseId, lessonId);
    if (res && res.isNew) {
      this.launchConfetti();
      this.showToast(
        "Materi Selesai! 🎉",
        `Selamat! Kamu mendapatkan +${res.xpResult.xpAdded} XP. Progres kelas kini ${res.courseProgress}%.`,
        "success"
      );
    } else {
      this.showToast("Info", "Materi ini sudah diselesaikan sebelumnya.", "info");
    }
    this.render();
  }

  handleVideoEnded(courseId, lessonId) {
    this.markLessonDone(courseId, lessonId);
  }

  startQuiz(quizId, updateHash = true) {
    const quiz = store.getQuiz(quizId);
    if (!quiz) return;

    this.activeQuizId = quizId;
    this.quizState = {
      quizId,
      currentQuestionIndex: 0,
      userAnswers: {},
      timerInterval: null,
      secondsRemaining: quiz.timeLimitSeconds || 300
    };

    if (this.quizState.timerInterval) clearInterval(this.quizState.timerInterval);
    this.quizState.timerInterval = setInterval(() => {
      this.quizState.secondsRemaining--;
      const timerEl = document.getElementById("quiz-countdown");
      if (timerEl) {
        const m = Math.floor(this.quizState.secondsRemaining / 60);
        const s = this.quizState.secondsRemaining % 60;
        timerEl.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      }

      if (this.quizState.secondsRemaining <= 0) {
        clearInterval(this.quizState.timerInterval);
        this.submitQuiz();
      }
    }, 1000);

    this.navigate("quiz", updateHash);
  }

  selectQuizAnswer(questionIndex, optionIndex) {
    this.quizState.userAnswers[questionIndex] = optionIndex;
    this.render();
  }

  nextQuestion(total) {
    if (this.quizState.currentQuestionIndex < total - 1) {
      this.quizState.currentQuestionIndex++;
      this.render();
    }
  }

  prevQuestion() {
    if (this.quizState.currentQuestionIndex > 0) {
      this.quizState.currentQuestionIndex--;
      this.render();
    }
  }

  jumpToQuestion(idx) {
    this.quizState.currentQuestionIndex = idx;
    this.render();
  }

  confirmSubmitQuiz() {
    const unanswered = Object.keys(this.quizState.userAnswers).length;
    const quiz = store.getQuiz(this.activeQuizId);
    if (unanswered < quiz.questions.length) {
      if (confirm(`Kamu baru menjawab ${unanswered} dari ${quiz.questions.length} soal. Kirim sekarang?`)) {
        this.submitQuiz();
      }
    } else {
      this.submitQuiz();
    }
  }

  submitQuiz() {
    if (this.quizState.timerInterval) clearInterval(this.quizState.timerInterval);
    const result = store.submitQuiz(this.activeQuizId, this.quizState.userAnswers);
    this.quizResult = result;

    this.launchConfetti();
    this.showToast(
      "Kuis Selesai!",
      `Skor kamu: ${result.score}/100. Benar: ${result.correct}, Salah: ${result.wrong}.`,
      result.score >= 80 ? "success" : "warning"
    );

    this.navigate("quiz-result");
  }

  claimDailyChallenge() {
    const res = store.completeDailyChallenge();
    if (res) {
      this.launchConfetti();
      this.showToast("Daily Challenge Berhasil! 🎯", "+50 XP telah ditambahkan!", "success");
      this.render();
    }
  }

  toggleScheduleComplete(index) {
    const sch = store.getState().weeklySchedule[index];
    if (sch) {
      sch.completed = !sch.completed;
      store.persist();
      this.render();
    }
  }

  toggleBookmark(courseId) {
    const isBookmarked = store.toggleBookmark(courseId);
    this.showToast("Bookmark", isBookmarked ? "Disimpan ke bookmark." : "Dihapus dari bookmark.", "info");
    this.render();
  }

  shareCourse() {
    navigator.clipboard?.writeText(window.location.href);
    this.showToast("Tautan Disalin! 📋", "Link berhasil disalin ke clipboard.", "info");
  }

  switchRole(newRole) {
    store.setRole(newRole);
    if (newRole === "teacher") {
      this.navigate("teacher-dashboard");
    } else if (newRole === "admin") {
      this.navigate("admin-dashboard");
    } else {
      this.navigate("dashboard");
    }
    this.showToast("Mode Pengguna", `Beralih ke mode ${newRole.toUpperCase()}.`, "info");
  }

  updateExploreSearch(val) {
    this.exploreFilters.search = val;
    this.render();
  }

  setExploreCategory(cat) {
    this.exploreFilters.category = cat;
    this.render();
  }

  showOnboardingModal() {
    const user = store.getCurrentUser();
    const modalHtml = `
      <div id="onboarding-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-md w-full rounded-2xl border border-outline-variant p-6 shadow-2xl">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-lg text-on-surface">Target & Profil Belajar</h3>
            <button onclick="document.getElementById('onboarding-modal').remove()" class="text-on-surface-variant hover:text-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form onsubmit="app.handleOnboardingSubmit(event)" class="space-y-3.5 text-xs font-semibold text-on-surface">
            <div>
              <label class="block mb-1 text-on-surface-variant">Nama Siswa:</label>
              <input type="text" id="ob-name" value="${user.name}" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface" required />
            </div>
            <div>
              <label class="block mb-1 text-on-surface-variant">Jenjang & Kelas:</label>
              <select id="ob-grade" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface">
                <option ${user.grade.includes('SMA Kelas XI') ? 'selected' : ''}>SMA Kelas XI</option>
                <option ${user.grade.includes('SMA Kelas XII') ? 'selected' : ''}>SMA Kelas XII (UTBK)</option>
                <option ${user.grade.includes('SMP Kelas IX') ? 'selected' : ''}>SMP Kelas IX</option>
                <option ${user.grade.includes('SMK') ? 'selected' : ''}>SMK Kelas X-XII</option>
              </select>
            </div>
            <div>
              <label class="block mb-1 text-on-surface-variant">Asal Sekolah:</label>
              <input type="text" id="ob-school" value="${user.school}" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface" />
            </div>
            <div>
              <label class="block mb-1 text-on-surface-variant">Target Belajar:</label>
              <input type="text" id="ob-target" value="${user.target}" class="w-full p-2.5 rounded-xl border border-outline-variant bg-surface" />
            </div>

            <button type="submit" class="w-full bg-primary hover:bg-primary-container text-white py-3 rounded-xl font-bold shadow mt-2">
              Simpan Target Belajar (+25 XP)
            </button>
          </form>
        </div>
      </div>
    `;
    document.getElementById("onboarding-modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  handleOnboardingSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("ob-name").value;
    const grade = document.getElementById("ob-grade").value;
    const school = document.getElementById("ob-school").value;
    const target = document.getElementById("ob-target").value;

    store.updateProfile({ name, grade, school, target });
    store.addXP(25, "Memperbarui Profil Target");
    document.getElementById("onboarding-modal")?.remove();
    this.showToast("Profil Tersimpan! 🎯", "Rekomendasi belajar telah diperbarui.", "success");
    this.render();
  }

  showNotesModal(lessonId) {
    const existing = store.getNote(lessonId);
    const modalHtml = `
      <div id="notes-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in-up">
        <div class="bg-surface-container-lowest max-w-lg w-full rounded-2xl border border-outline-variant p-6 shadow-2xl">
          <div class="flex justify-between items-center mb-3">
            <h3 class="font-bold text-base text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-amber-500">edit_note</span>
              Catatan Pribadi
            </h3>
            <button onclick="document.getElementById('notes-modal').remove()" class="text-on-surface-variant">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <textarea id="note-input" rows="6" placeholder="Tulis rumus atau poin penting..." class="w-full p-3 rounded-xl border border-outline-variant bg-surface text-xs text-on-surface">${existing}</textarea>

          <div class="flex justify-end gap-2 mt-4">
            <button onclick="document.getElementById('notes-modal').remove()" class="px-4 py-2 rounded-xl text-xs font-semibold border border-outline-variant text-on-surface-variant">Batal</button>
            <button onclick="app.saveLessonNote('${lessonId}')" class="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-white shadow">Simpan</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("notes-modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  saveLessonNote(lessonId) {
    const text = document.getElementById("note-input").value;
    store.saveNote(lessonId, text);
    document.getElementById("notes-modal")?.remove();
    this.showToast("Catatan Tersimpan 📝", "Catatan telah disimpan.", "success");
    this.render();
  }

  askAIHelper(topic) {
    this.showToast(
      "AI Tutor 🤖",
      `"Halo! Untuk materi '${topic}', fokus pada ordo perkalian dan teliti perhitungan matriks."`,
      "info"
    );
  }

  showNotificationModal() {
    this.showToast("Notifikasi", "Kamu memiliki 1 kuis latihan baru & jadwal sesi belajar besok pukul 16:00.", "info");
  }

  showToast(title, message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="material-symbols-outlined text-[22px] ${type === 'success' ? 'text-accent' : type === 'warning' ? 'text-amber-500' : 'text-primary'}">
        ${type === 'success' ? 'check_circle' : type === 'warning' ? 'warning' : 'info'}
      </span>
      <div>
        <strong class="text-xs font-bold block">${title}</strong>
        <span class="text-[11px] text-on-surface-variant leading-tight">${message}</span>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "toastSlideOut 0.3s ease-in forwards";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  launchConfetti() {
    const colors = ["#5B5FEF", "#7C3AED", "#22C55E", "#F59E0B", "#3B82F6"];
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = Math.random() * 2 + 1.5 + "s";
      piece.style.width = Math.random() * 8 + 6 + "px";
      piece.style.height = Math.random() * 8 + 6 + "px";
      document.body.appendChild(piece);

      setTimeout(() => piece.remove(), 3000);
    }
  }

  attachEventListeners() {
    const globalSearch = document.getElementById("global-search-input");
    if (globalSearch) {
      globalSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          this.exploreFilters.search = e.target.value;
          this.navigate("explore");
        }
      });
    }
  }
}

window.app = new LMSApp();
