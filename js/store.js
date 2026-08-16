/**
 * Store & State Management with LocalStorage Persistence
 * Implements full LMS rules, authentication status, and payment access checks.
 */

class LMSStore {
  constructor() {
    this.STORAGE_KEY = "EDUFUTURE_LMS_STATE_V2";
    this.listeners = [];
    this.init();
  }

  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.state = JSON.parse(saved);
        if (!this.state.courses) this.state.courses = INITIAL_DATA.courses;
        if (!this.state.quizzes) this.state.quizzes = INITIAL_DATA.quizzes;
        if (!this.state.teachers) this.state.teachers = INITIAL_DATA.teachers;
        if (!this.state.achievements) this.state.achievements = INITIAL_DATA.achievements;
        if (!this.state.leaderboard) this.state.leaderboard = INITIAL_DATA.leaderboard;
        if (!this.state.weeklySchedule) this.state.weeklySchedule = INITIAL_DATA.weeklySchedule;
        if (!this.state.subscriptionPlans) this.state.subscriptionPlans = INITIAL_DATA.subscriptionPlans;
        if (!this.state.paymentMethods) this.state.paymentMethods = INITIAL_DATA.paymentMethods;
        if (!this.state.vouchers) this.state.vouchers = INITIAL_DATA.vouchers;
        if (!this.state.auth) this.state.auth = INITIAL_DATA.auth;
      } catch (e) {
        console.error("Failed to parse saved state, resetting", e);
        this.state = JSON.parse(JSON.stringify(INITIAL_DATA));
      }
    } else {
      this.state = JSON.parse(JSON.stringify(INITIAL_DATA));
      this.persist();
    }
  }

  persist() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  getState() {
    return this.state;
  }

  // --- AUTHENTICATION ---
  isLoggedIn() {
    return !!(this.state.auth && this.state.auth.isLoggedIn);
  }

  login(userData = null) {
    this.state.auth.isLoggedIn = true;
    if (userData) {
      this.state.currentUser = { ...this.state.currentUser, ...userData };
    }
    this.persist();
    return this.state.currentUser;
  }

  logout() {
    this.state.auth.isLoggedIn = false;
    this.persist();
  }

  getCurrentUser() {
    return this.state.currentUser;
  }

  setRole(role) {
    this.state.currentUser.role = role;
    this.persist();
  }

  updateProfile(updates) {
    this.state.currentUser = { ...this.state.currentUser, ...updates };
    this.persist();
  }

  // --- PAYMENT & ACCESS CONTROL ---
  hasAccessToLesson(courseId, lessonId) {
    if (!this.isLoggedIn()) return false;

    const user = this.state.currentUser;
    const course = this.getCourse(courseId);
    if (!course) return false;

    // If user is premium subscriber or has purchased this course
    if (user.isPremiumSubscriber || (user.purchasedCourses && user.purchasedCourses.includes(courseId))) {
      return true;
    }

    // Check if lesson is within a free trial chapter
    for (const chap of course.chapters) {
      const les = chap.lessons.find(l => l.id === lessonId);
      if (les) {
        if (chap.isTrial || course.isFree) return true;
        break;
      }
    }

    return false;
  }

  hasCourseAccess(courseId) {
    if (!this.isLoggedIn()) return false;
    const user = this.state.currentUser;
    const course = this.getCourse(courseId);
    if (!course) return false;

    return course.isFree || user.isPremiumSubscriber || (user.purchasedCourses && user.purchasedCourses.includes(courseId));
  }

  purchaseCourse(courseId, paymentMethodId, voucherCode = "") {
    const user = this.state.currentUser;
    const course = this.getCourse(courseId);
    if (!course) return null;

    if (!user.purchasedCourses) user.purchasedCourses = [];
    if (!user.enrolledCourses) user.enrolledCourses = [];

    if (!user.purchasedCourses.includes(courseId)) {
      user.purchasedCourses.push(courseId);
    }
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
    }

    // Add transaction record
    if (!this.state.transactions) this.state.transactions = [];
    const transaction = {
      id: "TRX-" + Date.now().toString().slice(-6),
      itemType: "course",
      itemId: courseId,
      itemName: course.title,
      price: course.price,
      paymentMethod: paymentMethodId,
      voucherCode,
      date: new Date().toISOString(),
      status: "SUCCESS"
    };
    this.state.transactions.unshift(transaction);

    this.addXP(50, `Membeli Kelas ${course.title}! 🏆`);
    this.persist();

    return transaction;
  }

  purchaseSubscription(planId, paymentMethodId, voucherCode = "") {
    const user = this.state.currentUser;
    const plan = this.state.subscriptionPlans.find(p => p.id === planId) || this.state.subscriptionPlans[0];

    user.isPremiumSubscriber = true;
    user.activePlan = plan.name;

    // Enroll in all available courses
    this.state.courses.forEach(c => {
      if (!user.enrolledCourses.includes(c.id)) user.enrolledCourses.push(c.id);
      if (!user.purchasedCourses.includes(c.id)) user.purchasedCourses.push(c.id);
    });

    if (!this.state.transactions) this.state.transactions = [];
    const transaction = {
      id: "TRX-SUB-" + Date.now().toString().slice(-6),
      itemType: "subscription",
      itemId: planId,
      itemName: plan.name,
      price: plan.price,
      paymentMethod: paymentMethodId,
      voucherCode,
      date: new Date().toISOString(),
      status: "SUCCESS"
    };
    this.state.transactions.unshift(transaction);

    this.addXP(100, `Upgrade ke ${plan.name}! 🌟`);
    this.persist();

    return transaction;
  }

  // --- XP & GAMIFICATION ---
  addXP(amount, reason = "") {
    this.state.currentUser.xp += amount;
    const oldLevel = this.state.currentUser.level;
    const newLevelData = this.calculateLevel(this.state.currentUser.xp);
    this.state.currentUser.level = newLevelData.level;
    this.state.currentUser.levelTitle = newLevelData.title;

    let leveledUp = false;
    if (newLevelData.level > oldLevel) {
      leveledUp = true;
    }

    this.checkBadges();
    this.persist();

    return {
      xpAdded: amount,
      totalXp: this.state.currentUser.xp,
      reason,
      leveledUp,
      newLevel: newLevelData.level,
      newTitle: newLevelData.title
    };
  }

  calculateLevel(xp) {
    if (xp >= 1000) return { level: 5, title: "Master", nextXp: 2000, currentBase: 1000 };
    if (xp >= 500) return { level: 4, title: "Achiever", nextXp: 1000, currentBase: 500 };
    if (xp >= 250) return { level: 3, title: "Learner", nextXp: 500, currentBase: 250 };
    if (xp >= 100) return { level: 2, title: "Explorer", nextXp: 250, currentBase: 100 };
    return { level: 1, title: "Beginner", nextXp: 100, currentBase: 0 };
  }

  completeDailyChallenge() {
    if (!this.state.currentUser.dailyChallengeCompleted) {
      this.state.currentUser.dailyChallengeCompleted = true;
      const result = this.addXP(50, "Menyelesaikan Daily Challenge! 🎯");
      this.persist();
      return result;
    }
    return null;
  }

  checkBadges() {
    const user = this.state.currentUser;
    const completedCount = user.completedLessons.length;

    if (completedCount >= 1 && !user.badges.includes("badge-first-step")) {
      user.badges.push("badge-first-step");
      this.unlockBadge("badge-first-step");
    }

    const math1Completed = ["lesson-m1-1", "lesson-m1-2", "lesson-m1-3"].every(id => user.completedLessons.includes(id));
    if (math1Completed && !user.badges.includes("badge-math-wizard")) {
      user.badges.push("badge-math-wizard");
      this.unlockBadge("badge-math-wizard");
    }

    if (user.streak >= 5 && !user.badges.includes("badge-streak-master")) {
      user.badges.push("badge-streak-master");
      this.unlockBadge("badge-streak-master");
    }
  }

  unlockBadge(badgeId) {
    const badge = this.state.achievements.find(b => b.id === badgeId);
    if (badge && !badge.unlockedAt) {
      badge.unlockedAt = new Date().toISOString().split("T")[0];
    }
  }

  // --- COURSES & LESSONS ---
  getCourses() {
    return this.state.courses;
  }

  getCourse(courseId) {
    return this.state.courses.find(c => c.id === courseId);
  }

  enrollCourse(courseId) {
    if (!this.state.currentUser.enrolledCourses.includes(courseId)) {
      this.state.currentUser.enrolledCourses.push(courseId);
      this.addXP(15, "Mendaftar ke Kelas Baru");
      this.persist();
      return true;
    }
    return false;
  }

  isLessonCompleted(lessonId) {
    return this.state.currentUser.completedLessons.includes(lessonId);
  }

  isLessonLocked(courseId, lessonId) {
    const course = this.getCourse(courseId);
    if (!course) return false;

    // Check payment access first
    if (!this.hasAccessToLesson(courseId, lessonId)) {
      return true; // Locked because unpaid/premium
    }

    const allLessons = [];
    course.chapters.forEach(chap => {
      chap.lessons.forEach(les => allLessons.push(les));
    });

    const index = allLessons.findIndex(l => l.id === lessonId);
    if (index <= 0) return false;

    const prevLesson = allLessons[index - 1];
    return !this.isLessonCompleted(prevLesson.id);
  }

  completeLesson(courseId, lessonId) {
    const user = this.state.currentUser;
    const course = this.getCourse(courseId);
    if (!course) return null;

    let lesson = null;
    for (const chap of course.chapters) {
      const found = chap.lessons.find(l => l.id === lessonId);
      if (found) {
        lesson = found;
        break;
      }
    }

    if (!lesson) return null;

    const alreadyCompleted = user.completedLessons.includes(lessonId);
    if (!alreadyCompleted) {
      user.completedLessons.push(lessonId);
      
      let xpBonus = 10;
      let reason = `Menyelesaikan ${lesson.type === 'video' ? 'Video' : lesson.type === 'material' ? 'Materi' : 'Latihan'}: ${lesson.title}`;
      if (lesson.type === "video") xpBonus = 10;
      else if (lesson.type === "material") xpBonus = 10;
      else if (lesson.type === "quiz") xpBonus = 20;

      const xpResult = this.addXP(xpBonus, reason);
      this.persist();
      return {
        isNew: true,
        xpResult,
        courseProgress: this.calculateCourseProgress(courseId)
      };
    }

    return {
      isNew: false,
      courseProgress: this.calculateCourseProgress(courseId)
    };
  }

  calculateCourseProgress(courseId) {
    const course = this.getCourse(courseId);
    if (!course) return 0;

    let totalLessons = 0;
    let completedCount = 0;

    course.chapters.forEach(chap => {
      chap.lessons.forEach(les => {
        totalLessons++;
        if (this.isLessonCompleted(les.id)) {
          completedCount++;
        }
      });
    });

    if (totalLessons === 0) return 0;
    return Math.round((completedCount / totalLessons) * 100);
  }

  // --- QUIZ LOGIC ---
  getQuiz(quizId) {
    return this.state.quizzes[quizId];
  }

  submitQuiz(quizId, userAnswers) {
    const quiz = this.getQuiz(quizId);
    if (!quiz) return null;

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    const answerDetails = [];

    quiz.questions.forEach((q, idx) => {
      const userSelected = userAnswers[idx];
      const isCorrect = userSelected === q.correctIndex;
      if (userSelected === undefined || userSelected === null) {
        unanswered++;
      } else if (isCorrect) {
        correct++;
      } else {
        wrong++;
      }

      answerDetails.push({
        questionId: q.id,
        question: q.question,
        options: q.options,
        userAnswer: userSelected,
        correctAnswer: q.correctIndex,
        isCorrect,
        explanation: q.explanation
      });
    });

    const score = Math.round((correct / quiz.questions.length) * 100);

    const attemptRecord = {
      id: "attempt-" + Date.now(),
      quizId,
      courseId: quiz.courseId,
      lessonId: quiz.lessonId,
      title: quiz.title,
      score,
      correct,
      wrong,
      unanswered,
      date: new Date().toISOString().split("T")[0],
      answerDetails
    };

    this.state.currentUser.quizHistory.unshift(attemptRecord);

    if (quiz.courseId && quiz.lessonId) {
      this.completeLesson(quiz.courseId, quiz.lessonId);
    }

    let bonusXpResult = null;
    if (score >= 80) {
      bonusXpResult = this.addXP(30, `Skor Kuis Istimewa (${score})! 🎉`);
    }

    if (score === 100 && !this.state.currentUser.badges.includes("badge-quiz-ace")) {
      this.state.currentUser.badges.push("badge-quiz-ace");
      this.unlockBadge("badge-quiz-ace");
    }

    const aiRecommendation = this.generateAIRecommendation(quiz, score, wrong, answerDetails);

    this.persist();

    return {
      score,
      correct,
      wrong,
      unanswered,
      total: quiz.questions.length,
      answerDetails,
      bonusXpResult,
      aiRecommendation
    };
  }

  generateAIRecommendation(quiz, score, wrongCount, answerDetails) {
    if (score >= 90) {
      return {
        status: "success",
        title: "Pemahaman Sangat Kuat! 🌟",
        summary: `Kamu menguasai topik "${quiz.title}" dengan sempurna (${score}%). Kamu siap melangkah ke materi berikutnya!`,
        actionSteps: [
          "Lanjutkan ke bab berikutnya untuk menjaga momentum belajar.",
          "Coba tantangan Tryout Tingkat Lanjut di menu Tryout.",
          "Pertahankan streak belajar harianmu."
        ],
        recommendedLessonId: "lesson-m3-1",
        recommendedLessonTitle: "Determinan Matriks 2x2 dan 3x3"
      };
    } else if (score >= 70) {
      return {
        status: "warning",
        title: "Konsep Dasar Bagus, Perlu Ketelitian 💡",
        summary: `Skor kamu ${score}%. Ada ${wrongCount} soal yang perlu dicermati kembali, terutama pada teknik eliminasi perhitungan cepat.`,
        actionSteps: [
          "Buka Pembahasan Soal untuk melihat langkah pengerjaan yang keliru.",
          "Baca modul rangkuman singkat rumus cepat.",
          "Ulangi latihan soal untuk memastikan skor 100%."
        ],
        recommendedLessonId: "lesson-m2-3",
        recommendedLessonTitle: "Modul Bacaan: Sifat & Trik Perkalian Cepat"
      };
    } else {
      return {
        status: "danger",
        title: "AI Mendeteksi Konsep Perlu Diperkuat ⚠️",
        summary: `Skor kamu ${score}%. AI mendeteksi kamu masih ragu pada prinsip dasar perkalian matriks & determinan. Pelajari kembali video konsep berikut!`,
        actionSteps: [
          "Tonton ulang Video: Konsep Perkalian Skalar & Perkalian Matriks (22:10).",
          "Catat kaidah ordo (kolom A = baris B).",
          "Kerjakan ulang kuis ini besok untuk menguji ingatan jangka panjang."
        ],
        recommendedLessonId: "lesson-m2-2",
        recommendedLessonTitle: "Video: Perkalian Skalar & Perkalian Matriks"
      };
    }
  }

  // --- NOTES & BOOKMARKS ---
  saveNote(lessonId, noteText) {
    this.state.currentUser.lessonNotes[lessonId] = noteText;
    this.persist();
  }

  getNote(lessonId) {
    return this.state.currentUser.lessonNotes[lessonId] || "";
  }

  toggleBookmark(itemId) {
    const list = this.state.currentUser.bookmarks;
    const index = list.indexOf(itemId);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.push(itemId);
    }
    this.persist();
    return list.includes(itemId);
  }

  isBookmarked(itemId) {
    return this.state.currentUser.bookmarks.includes(itemId);
  }

  resetAllData() {
    this.state = JSON.parse(JSON.stringify(INITIAL_DATA));
    this.persist();
  }
}

window.store = new LMSStore();
