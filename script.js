/* ==========================================================================
   HaoVideo (好视频) — Vanilla JS Learning Engine + GSAP Animations
   100% client-side: no backend, no alert(), localStorage persistence
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "haovideo_state_v1";
  const XP_PER_LEVEL = 100;
  const XP_SAVE_WORD = 10;
  const XP_QUIZ_CORRECT = 25;

  /* ------------------------------------------------------------------------
     Preloaded Demo Lesson: Coffee Shop Chat (咖啡馆聊天)
     Works immediately on load without needing an uploaded video or API key.
     ------------------------------------------------------------------------ */
  const DEMO_LESSON = {
    title: "Coffee Shop Chat",
    sub: "咖啡馆聊天",
    duration: 32,
    lines: [
      {
        start: 0,
        end: 4,
        art: "☕",
        english: "Hello! Welcome to the coffee shop.",
        words: [
          { zh: "你好", pinyin: "nǐ hǎo", meaning: "hello; hi", pos: "greeting" },
          { zh: "！", punct: true },
          { zh: "欢迎", pinyin: "huān yíng", meaning: "welcome", pos: "verb" },
          { zh: "来到", pinyin: "lái dào", meaning: "to come to", pos: "verb" },
          { zh: "咖啡馆", pinyin: "kā fēi guǎn", meaning: "coffee shop; café", pos: "noun" },
          { zh: "。", punct: true }
        ]
      },
      {
        start: 4,
        end: 8,
        art: "📋",
        english: "What would you like to drink today?",
        words: [
          { zh: "你", pinyin: "nǐ", meaning: "you", pos: "pronoun" },
          { zh: "今天", pinyin: "jīn tiān", meaning: "today", pos: "noun" },
          { zh: "想", pinyin: "xiǎng", meaning: "would like; want", pos: "verb" },
          { zh: "喝", pinyin: "hē", meaning: "to drink", pos: "verb" },
          { zh: "什么", pinyin: "shén me", meaning: "what", pos: "pronoun" },
          { zh: "？", punct: true }
        ]
      },
      {
        start: 8,
        end: 12,
        art: "🧋",
        english: "I want one cup of iced latte, please.",
        words: [
          { zh: "我", pinyin: "wǒ", meaning: "I; me", pos: "pronoun" },
          { zh: "想要", pinyin: "xiǎng yào", meaning: "want; would like", pos: "verb" },
          { zh: "一杯", pinyin: "yì bēi", meaning: "one cup of", pos: "phrase" },
          { zh: "冰拿铁", pinyin: "bīng ná tiě", meaning: "iced latte", pos: "noun" },
          { zh: "，", punct: true },
          { zh: "谢谢", pinyin: "xiè xie", meaning: "thank you", pos: "expression" },
          { zh: "。", punct: true }
        ]
      },
      {
        start: 12,
        end: 16,
        art: "🍯",
        english: "Do you need sugar or milk?",
        words: [
          { zh: "需要", pinyin: "xū yào", meaning: "to need", pos: "verb" },
          { zh: "加", pinyin: "jiā", meaning: "to add", pos: "verb" },
          { zh: "糖", pinyin: "táng", meaning: "sugar", pos: "noun" },
          { zh: "或者", pinyin: "huò zhě", meaning: "or", pos: "conjunction" },
          { zh: "牛奶", pinyin: "niú nǎi", meaning: "milk", pos: "noun" },
          { zh: "吗", pinyin: "ma", meaning: "(question marker)", pos: "particle" },
          { zh: "？", punct: true }
        ]
      },
      {
        start: 16,
        end: 20,
        art: "🙂",
        english: "No, thank you. Less ice is fine.",
        words: [
          { zh: "不用", pinyin: "bú yòng", meaning: "no need; no thanks", pos: "expression" },
          { zh: "了", pinyin: "le", meaning: "(change of state)", pos: "particle" },
          { zh: "，", punct: true },
          { zh: "少冰", pinyin: "shǎo bīng", meaning: "less ice", pos: "phrase" },
          { zh: "就", pinyin: "jiù", meaning: "then; just", pos: "adverb" },
          { zh: "好", pinyin: "hǎo", meaning: "good; fine", pos: "adjective" },
          { zh: "。", punct: true }
        ]
      },
      {
        start: 20,
        end: 24,
        art: "🥐",
        english: "That croissant looks really delicious!",
        words: [
          { zh: "那个", pinyin: "nà ge", meaning: "that", pos: "pronoun" },
          { zh: "可颂", pinyin: "kě sòng", meaning: "croissant", pos: "noun" },
          { zh: "看起来", pinyin: "kàn qǐ lái", meaning: "looks like", pos: "phrase" },
          { zh: "很", pinyin: "hěn", meaning: "very", pos: "adverb" },
          { zh: "好吃", pinyin: "hǎo chī", meaning: "delicious; tasty", pos: "adjective" },
          { zh: "！", punct: true }
        ]
      },
      {
        start: 24,
        end: 28,
        art: "💳",
        english: "How much is it altogether?",
        words: [
          { zh: "请问", pinyin: "qǐng wèn", meaning: "excuse me; may I ask", pos: "expression" },
          { zh: "一共", pinyin: "yí gòng", meaning: "altogether; in total", pos: "adverb" },
          { zh: "多少", pinyin: "duō shao", meaning: "how much; how many", pos: "pronoun" },
          { zh: "钱", pinyin: "qián", meaning: "money", pos: "noun" },
          { zh: "？", punct: true }
        ]
      },
      {
        start: 28,
        end: 32,
        art: "🎉",
        english: "Thirty-five yuan. Have a great day!",
        words: [
          { zh: "一共", pinyin: "yí gòng", meaning: "altogether", pos: "adverb" },
          { zh: "三十五", pinyin: "sān shí wǔ", meaning: "thirty-five", pos: "number" },
          { zh: "块", pinyin: "kuài", meaning: "yuan (spoken)", pos: "measure" },
          { zh: "，", punct: true },
          { zh: "祝你", pinyin: "zhù nǐ", meaning: "wish you", pos: "phrase" },
          { zh: "开心", pinyin: "kāi xīn", meaning: "happy; joyful", pos: "adjective" },
          { zh: "！", punct: true }
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------------
     State & Persistence
     ------------------------------------------------------------------------ */
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    const defaults = {
      xp: 0,
      streak: 1,
      lastActiveDate: todayKey(),
      savedWords: [],
      wordMeaningCache: {},
      checkpointsEnabled: true,
      autoDub: true,
      showPinyin: true
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return { ...defaults, ...parsed };
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on restricted private browsers
    }
  }

  function updateDailyStreakOnActivity() {
    const today = todayKey();
    if (state.lastActiveDate === today) return;
    const prev = new Date(state.lastActiveDate + "T00:00:00");
    const now = new Date(today + "T00:00:00");
    const diffDays = Math.round((now - prev) / 86400000);
    state.streak = diffDays === 1 ? state.streak + 1 : 1;
    state.lastActiveDate = today;
    saveState();
    renderHud();
  }

  let state = loadState();
  let lesson = JSON.parse(JSON.stringify(DEMO_LESSON));
  let currentLineIndex = 0;
  let activeWord = null;
  let isLocalVideoLoaded = false;
  let localVideoUrl = null;
  let demoPlaying = false;
  let demoCurrentTime = 0;
  let demoTimer = null;
  let triggeredCheckpoints = new Set();
  let openSheetId = null;

  // Quiz runtime state
  let quizQuestions = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizEarnedXp = 0;
  let quizLocked = false;

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);

  const el = {
    fxLayer: $("fxLayer"),
    toastBanner: $("toastBanner"),
    streakBtn: $("streakBtn"),
    streakCount: $("streakCount"),
    openVocabBtn: $("openVocabBtn"),
    vocabCount: $("vocabCount"),
    levelBadge: $("levelBadge"),
    xpProgressBar: $("xpProgressBar"),
    xpFill: $("xpFill"),
    xpLabel: $("xpLabel"),

    videoPlayer: $("videoPlayer"),
    demoStage: $("demoStage"),
    lessonBadge: $("lessonBadge"),
    demoTime: $("demoTime"),
    demoArt: $("demoArt"),
    demoSceneTitle: $("demoSceneTitle"),
    demoSceneSub: $("demoSceneSub"),
    demoPlayBtn: $("demoPlayBtn"),
    demoPlayIcon: $("demoPlayIcon"),
    demoPlayText: $("demoPlayText"),
    demoProgressTrack: $("demoProgressTrack"),
    demoProgressFill: $("demoProgressFill"),

    videoUploadInput: $("videoUploadInput"),
    uploadVideoBtn: $("uploadVideoBtn"),
    openTranscriptBtn: $("openTranscriptBtn"),
    liveListenBar: $("liveListenBar"),
    liveListenBtn: $("liveListenBtn"),
    liveListenIcon: $("liveListenIcon"),
    liveListenLabel: $("liveListenLabel"),
    liveListenHint: $("liveListenHint"),
    videoStatusText: $("videoStatusText"),
    autoDubToggleBtn: $("autoDubToggleBtn"),
    checkpointToggleBtn: $("checkpointToggleBtn"),

    prevLineBtn: $("prevLineBtn"),
    nextLineBtn: $("nextLineBtn"),
    lineCounter: $("lineCounter"),
    speakLineBtn: $("speakLineBtn"),
    dubAllBtn: $("dubAllBtn"),
    dubAllIcon: $("dubAllIcon"),
    dubAllLabel: $("dubAllLabel"),
    wordTokens: $("wordTokens"),
    englishText: $("englishText"),

    startQuizBtn: $("startQuizBtn"),
    restoreDemoBtn: $("restoreDemoBtn"),
    togglePinyinBtn: $("togglePinyinBtn"),

    backdrop: $("backdrop"),
    wordPopup: $("wordPopup"),
    closeWordPopupBtn: $("closeWordPopupBtn"),
    popupPinyin: $("popupPinyin"),
    popupZh: $("popupZh"),
    popupPos: $("popupPos"),
    popupMeaning: $("popupMeaning"),
    popupSpeakBtn: $("popupSpeakBtn"),
    popupSaveBtn: $("popupSaveBtn"),
    popupSaveLabel: $("popupSaveLabel"),

    vocabDrawer: $("vocabDrawer"),
    closeVocabBtn: $("closeVocabBtn"),
    vocabList: $("vocabList"),
    vocabDrawerSub: $("vocabDrawerSub"),
    quizSavedBtn: $("quizSavedBtn"),

    transcriptModal: $("transcriptModal"),
    closeTranscriptBtn: $("closeTranscriptBtn"),
    sourceLangSelect: $("sourceLangSelect"),
    transcriptInput: $("transcriptInput"),
    transcriptStatus: $("transcriptStatus"),
    translateBtn: $("translateBtn"),
    translateBtnLabel: $("translateBtnLabel"),
    loadDemoFromModalBtn: $("loadDemoFromModalBtn"),

    quizModal: $("quizModal"),
    closeQuizBtn: $("closeQuizBtn"),
    quizProgressFill: $("quizProgressFill"),
    quizBody: $("quizBody"),
    quizTypeBadge: $("quizTypeBadge"),
    quizHeading: $("quizHeading"),
    quizPromptCard: $("quizPromptCard"),
    quizOptions: $("quizOptions"),
    quizFeedback: $("quizFeedback"),
    feedbackText: $("feedbackText"),
    quizNextBtn: $("quizNextBtn")
  };

  /* ------------------------------------------------------------------------
     GSAP Safe Helpers (graceful fallback if CDN is slow/offline)
     ------------------------------------------------------------------------ */
  const hasGsap = () => typeof window.gsap !== "undefined";

  function showToast(message) {
    el.toastBanner.textContent = message;
    if (hasGsap()) {
      window.gsap.killTweensOf(el.toastBanner);
      window.gsap.fromTo(
        el.toastBanner,
        { y: -90, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "back.out(1.6)",
          onComplete: () => {
            window.gsap.to(el.toastBanner, {
              y: -90,
              opacity: 0,
              delay: 1.9,
              duration: 0.28,
              ease: "power2.in"
            });
          }
        }
      );
    } else {
      el.toastBanner.style.opacity = "1";
      el.toastBanner.style.transform = "translate(-50%, 0)";
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => {
        el.toastBanner.style.opacity = "0";
        el.toastBanner.style.transform = "translate(-50%, -120px)";
      }, 2200);
    }
  }

  function spawnXpBurst(text, sourceEl) {
    const badge = document.createElement("div");
    badge.className = "xp-burst";
    badge.textContent = text;
    const rect = sourceEl
      ? sourceEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight * 0.45, width: 0, height: 0 };
    badge.style.left = `${Math.max(54, Math.min(window.innerWidth - 54, rect.left + rect.width / 2))}px`;
    badge.style.top = `${Math.max(60, rect.top)}px`;
    el.fxLayer.appendChild(badge);

    if (hasGsap()) {
      window.gsap.fromTo(
        badge,
        { scale: 0.4, opacity: 0, y: 8 },
        {
          scale: 1.12,
          opacity: 1,
          y: -48,
          duration: 0.55,
          ease: "back.out(2)",
          onComplete: () => {
            window.gsap.to(badge, {
              opacity: 0,
              y: -80,
              duration: 0.35,
              ease: "power1.in",
              onComplete: () => badge.remove()
            });
          }
        }
      );
    } else {
      setTimeout(() => badge.remove(), 900);
    }
  }

  function spawnConfettiBurst(count = 20) {
    const colors = ["#58CC02", "#FFC800", "#FF5A36", "#1CB0F6", "#FF8FB1"];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.42;

    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "confetti-dot";
      dot.style.background = colors[i % colors.length];
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      el.fxLayer.appendChild(dot);

      if (hasGsap()) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 70 + Math.random() * 120;
        window.gsap.to(dot, {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 30,
          rotation: Math.random() * 360,
          scale: 0.4,
          opacity: 0,
          duration: 0.8 + Math.random() * 0.35,
          ease: "power2.out",
          onComplete: () => dot.remove()
        });
      } else {
        setTimeout(() => dot.remove(), 800);
      }
    }
  }

  function pulseElement(target) {
    if (!target || !hasGsap()) return;
    window.gsap.fromTo(
      target,
      { scale: 1 },
      { scale: 1.18, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.out" }
    );
  }

  function shakeElement(target) {
    if (!target || !hasGsap()) return;
    window.gsap.fromTo(
      target,
      { x: 0 },
      { x: -8, duration: 0.06, repeat: 5, yoyo: true, ease: "power1.inOut", clearProps: "x" }
    );
  }

  /* ------------------------------------------------------------------------
     XP, Level, Streak & HUD Rendering
     ------------------------------------------------------------------------ */
  function awardXp(amount, sourceEl, label = "") {
    const oldLevel = Math.floor(state.xp / XP_PER_LEVEL) + 1;
    state.xp += amount;
    updateDailyStreakOnActivity();
    saveState();
    renderHud();

    const newLevel = Math.floor(state.xp / XP_PER_LEVEL) + 1;
    spawnXpBurst(label ? `+${amount} XP ${label}` : `+${amount} XP`, sourceEl);
    pulseElement(el.levelBadge);

    if (newLevel > oldLevel) {
      spawnConfettiBurst(26);
      showToast(`Level Up! You reached Lv. ${newLevel} 🎉`);
    }
  }

  function renderHud() {
    const level = Math.floor(state.xp / XP_PER_LEVEL) + 1;
    const xpInLevel = state.xp % XP_PER_LEVEL;
    const pct = Math.min(100, Math.round((xpInLevel / XP_PER_LEVEL) * 100));

    el.levelBadge.textContent = `Lv. ${level}`;
    el.xpLabel.textContent = `${xpInLevel} / ${XP_PER_LEVEL} XP`;
    el.xpFill.style.width = `${pct}%`;
    el.xpProgressBar.setAttribute("aria-valuenow", String(xpInLevel));

    el.streakCount.textContent = String(state.streak);
    el.vocabCount.textContent = String(state.savedWords.length);

    el.autoDubToggleBtn.setAttribute("aria-pressed", String(state.autoDub));
    el.checkpointToggleBtn.setAttribute("aria-pressed", String(state.checkpointsEnabled));
    el.togglePinyinBtn.setAttribute("aria-pressed", String(state.showPinyin));
    el.togglePinyinBtn.textContent = `Pinyin: ${state.showPinyin ? "ON" : "OFF"}`;
    document.body.classList.toggle("hide-pinyin", !state.showPinyin);

    if (isLocalVideoLoaded) {
      el.videoPlayer.muted = Boolean(state.autoDub);
    }
  }

  /* ------------------------------------------------------------------------
     Speech Synthesis (zh-CN) & Continuous Chinese Voice Dubbing
     ------------------------------------------------------------------------ */
  let isDubbingAll = false;
  let lastDubbedLineIndex = -1;

  function speakChinese(text, onEnd = null, rate = 0.88) {
    if (!text) {
      if (typeof onEnd === "function") onEnd();
      return;
    }
    if (!("speechSynthesis" in window)) {
      showToast("Speech audio not supported on this browser.");
      if (typeof onEnd === "function") onEnd();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = rate;
      utter.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang.toLowerCase() === "zh-cn") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
      if (zhVoice) utter.voice = zhVoice;

      if (typeof onEnd === "function") {
        utter.onend = onEnd;
        utter.onerror = onEnd;
      }

      window.speechSynthesis.speak(utter);
    } catch {
      showToast("Tap again to enable speech audio.");
      if (typeof onEnd === "function") onEnd();
    }
  }

  function stopDubbingAll() {
    isDubbingAll = false;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    if (el.dubAllBtn) {
      el.dubAllBtn.classList.remove("is-dubbing");
      el.dubAllIcon.textContent = "🗣️";
      el.dubAllLabel.textContent = "Dub All";
    }
  }

  function startDubbingFromLine(idx) {
    if (!isDubbingAll || !lesson.lines.length) return;
    if (idx >= lesson.lines.length) {
      stopDubbingAll();
      showToast("Finished Chinese dub! Try the Practice Quiz 🎯");
      return;
    }
    setCurrentLine(idx, true);
    const lineText = getPlainSentence(lesson.lines[idx]);
    speakChinese(lineText, () => {
      if (!isDubbingAll) return;
      setTimeout(() => startDubbingFromLine(idx + 1), 220);
    }, 0.9);
  }

  function toggleDubAll() {
    if (isDubbingAll) {
      stopDubbingAll();
      return;
    }
    pausePlayback();
    isDubbingAll = true;
    el.dubAllBtn.classList.add("is-dubbing");
    el.dubAllIcon.textContent = "⏹";
    el.dubAllLabel.textContent = "Stop Dub";
    const startIdx = currentLineIndex >= lesson.lines.length - 1 ? 0 : currentLineIndex;
    startDubbingFromLine(startIdx);
  }

  // Pre-warm voices on mobile Chrome/Safari
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }

  /* ------------------------------------------------------------------------
     Format Time Helper
     ------------------------------------------------------------------------ */
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  /* ------------------------------------------------------------------------
     Video Playback & Demo Lesson Sync
     ------------------------------------------------------------------------ */
  function pausePlayback() {
    stopDubbingAll();
    if (isLocalVideoLoaded && !el.videoPlayer.paused) {
      el.videoPlayer.pause();
    }
    if (demoPlaying) {
      demoPlaying = false;
      clearInterval(demoTimer);
      demoTimer = null;
      updateDemoControls();
    }
  }

  function updateDemoControls() {
    const total = lesson.duration || Math.max(1, lesson.lines.length * 4);
    const pct = Math.min(100, (demoCurrentTime / total) * 100);
    el.demoTime.textContent = `${formatTime(demoCurrentTime)} / ${formatTime(total)}`;
    el.demoProgressFill.style.width = `${pct}%`;
    el.demoProgressTrack.setAttribute("aria-valuenow", String(Math.round(pct)));
    el.demoPlayIcon.textContent = demoPlaying ? "⏸" : "▶";
    el.demoPlayText.textContent = demoPlaying ? "Pause" : "Play Lesson";
  }

  function toggleDemoPlay() {
    if (isLocalVideoLoaded) return;
    if (demoPlaying) {
      pausePlayback();
      return;
    }
    stopDubbingAll();
    const total = lesson.duration || lesson.lines.length * 4;
    if (demoCurrentTime >= total - 0.1) {
      demoCurrentTime = 0;
      lastDubbedLineIndex = -1;
      triggeredCheckpoints.clear();
      setCurrentLine(0, true);
    }
    demoPlaying = true;
    updateDemoControls();

    // Speak the starting line immediately when Auto-Dub is ON
    if (state.autoDub && lesson.lines[currentLineIndex] && lastDubbedLineIndex !== currentLineIndex) {
      lastDubbedLineIndex = currentLineIndex;
      speakChinese(getPlainSentence(lesson.lines[currentLineIndex]), null, 0.9);
    }

    demoTimer = setInterval(() => {
      demoCurrentTime += 0.2;
      if (demoCurrentTime >= total) {
        demoCurrentTime = total;
        pausePlayback();
        showToast("Lesson finished! Try the Practice Quiz 🎯");
        return;
      }
      updateDemoControls();
      syncLineToTime(demoCurrentTime);
    }, 200);
  }

  function syncLineToTime(timeSec) {
    const idx = lesson.lines.findIndex((line, i) => {
      const nextStart = lesson.lines[i + 1] ? lesson.lines[i + 1].start : Infinity;
      return timeSec >= line.start && timeSec < Math.min(line.end + 0.01, nextStart);
    });
    if (idx !== -1 && idx !== currentLineIndex) {
      setCurrentLine(idx, false);
      // Automatically dub the newly active line in Chinese when Auto-Dub is ON
      if (state.autoDub && !openSheetId && lastDubbedLineIndex !== idx) {
        lastDubbedLineIndex = idx;
        speakChinese(getPlainSentence(lesson.lines[idx]), null, 0.92);
      }
      // Optional pause-checkpoint every 3rd line (line index 3 and 6)
      if (
        state.checkpointsEnabled &&
        idx > 0 &&
        idx % 3 === 0 &&
        !triggeredCheckpoints.has(idx) &&
        !openSheetId
      ) {
        triggeredCheckpoints.add(idx);
        pausePlayback();
        showToast("Checkpoint! Quick mini-quiz time 🎯");
        setTimeout(() => startQuiz(false, 2), 350);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Render 3-Layer Interactive Subtitles
     ------------------------------------------------------------------------ */
  function isWordSaved(zh) {
    return state.savedWords.some((w) => w.zh === zh);
  }

  function getPlainSentence(line) {
    return line.words.map((w) => w.zh).join("");
  }

  function setCurrentLine(index, seekMedia = false) {
    if (!lesson.lines.length) return;
    currentLineIndex = Math.max(0, Math.min(lesson.lines.length - 1, index));
    const line = lesson.lines[currentLineIndex];

    if (seekMedia) {
      if (isLocalVideoLoaded && !isNaN(el.videoPlayer.duration)) {
        el.videoPlayer.currentTime = Math.min(line.start, el.videoPlayer.duration);
      } else {
        demoCurrentTime = line.start;
        updateDemoControls();
      }
    }

    el.lineCounter.textContent = `${currentLineIndex + 1} / ${lesson.lines.length}`;
    el.englishText.textContent = line.english;
    el.demoArt.textContent = line.art || "🎬";
    el.demoSceneTitle.textContent = lesson.title || "Custom Lesson";
    el.demoSceneSub.textContent = `${lesson.sub || "Tap Play or tap any word"} · Line ${currentLineIndex + 1}`;

    el.wordTokens.innerHTML = "";
    line.words.forEach((w) => {
      if (w.punct) {
        const p = document.createElement("span");
        p.className = "word-punct";
        p.textContent = w.zh;
        el.wordTokens.appendChild(p);
        return;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word-chip";
      if (isWordSaved(w.zh)) btn.classList.add("is-saved");
      if (activeWord && activeWord.zh === w.zh) btn.classList.add("is-active");
      btn.setAttribute("aria-label", `${w.zh} (${w.pinyin}): ${w.meaning}`);

      const py = document.createElement("span");
      py.className = "word-pinyin";
      py.textContent = w.pinyin || "";

      const zh = document.createElement("span");
      zh.className = "word-zh";
      zh.textContent = w.zh;

      btn.appendChild(py);
      btn.appendChild(zh);

      btn.addEventListener("click", () => handleWordTap(w, btn));
      el.wordTokens.appendChild(btn);
    });

    if (hasGsap()) {
      window.gsap.fromTo(
        el.wordTokens.children,
        { opacity: 0, y: 10, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.28,
          stagger: 0.03,
          ease: "back.out(1.4)",
          clearProps: "transform"
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
     Sheet / Modal Manager (Zero alert() popups)
     ------------------------------------------------------------------------ */
  function openSheet(sheetEl) {
    closeAllSheets(true);
    openSheetId = sheetEl.id;
    el.backdrop.classList.remove("is-hidden");
    sheetEl.classList.remove("is-hidden");

    if (hasGsap()) {
      window.gsap.fromTo(el.backdrop, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      window.gsap.fromTo(
        sheetEl,
        { y: "100%", opacity: 0.6 },
        { y: "0%", opacity: 1, duration: 0.34, ease: "back.out(1.15)" }
      );
    }
  }

  function closeAllSheets(instant = false) {
    const sheets = [el.wordPopup, el.vocabDrawer, el.transcriptModal, el.quizModal];
    const openEl = openSheetId ? $(openSheetId) : null;
    openSheetId = null;
    activeWord = null;

    document.querySelectorAll(".word-chip.is-active").forEach((c) => c.classList.remove("is-active"));

    if (instant || !hasGsap() || !openEl) {
      el.backdrop.classList.add("is-hidden");
      sheets.forEach((s) => s.classList.add("is-hidden"));
      return;
    }

    window.gsap.to(el.backdrop, { opacity: 0, duration: 0.18 });
    window.gsap.to(openEl, {
      y: "100%",
      opacity: 0.5,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        el.backdrop.classList.add("is-hidden");
        sheets.forEach((s) => {
          s.classList.add("is-hidden");
          window.gsap.set(s, { clearProps: "transform,opacity" });
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Tap-to-Speak & Collect Word Popup
     ------------------------------------------------------------------------ */
  function handleWordTap(word, chipEl) {
    pausePlayback();
    speakChinese(word.zh);
    activeWord = word;

    document.querySelectorAll(".word-chip.is-active").forEach((c) => c.classList.remove("is-active"));
    if (chipEl) {
      chipEl.classList.add("is-active");
      pulseElement(chipEl);
    }

    activeWord = word;
    el.popupPinyin.textContent = word.pinyin || toPinyin(word.zh);
    el.popupZh.textContent = word.zh;
    el.popupPos.textContent = word.pos || "word";
    const cachedMeaning = word.meaning || (state.wordMeaningCache && state.wordMeaningCache[word.zh]);
    el.popupMeaning.textContent = cachedMeaning || "Looking up meaning...";
    updateSaveButtonState(word.zh);

    openSheet(el.wordPopup);
    // Re-assign after openSheet() closes any previously open sheet (which clears activeWord)
    activeWord = word;
    if (chipEl) chipEl.classList.add("is-active");

    if (!cachedMeaning) {
      translateFreeOnline(word.zh, "zh-CN", "en")
        .then((meaning) => {
          if (!meaning) return;
          word.meaning = meaning;
          if (!state.wordMeaningCache) state.wordMeaningCache = {};
          state.wordMeaningCache[word.zh] = meaning;
          saveState();
          if (activeWord && activeWord.zh === word.zh) {
            el.popupMeaning.textContent = meaning;
          }
        })
        .catch(() => {
          if (activeWord && activeWord.zh === word.zh && !word.meaning) {
            el.popupMeaning.textContent = "Tap Pronounce to listen";
          }
        });
    }
  }

  function updateSaveButtonState(zh) {
    const saved = isWordSaved(zh);
    el.popupSaveBtn.classList.toggle("is-saved-state", saved);
    el.popupSaveLabel.textContent = saved ? "✓ Saved (Remove)" : `+${XP_SAVE_WORD} XP Save Word`;
  }

  function toggleSaveActiveWord() {
    if (!activeWord) return;
    const idx = state.savedWords.findIndex((w) => w.zh === activeWord.zh);

    if (idx === -1) {
      state.savedWords.unshift({
        zh: activeWord.zh,
        pinyin: activeWord.pinyin || "",
        meaning: activeWord.meaning || "",
        pos: activeWord.pos || "word",
        savedAt: Date.now()
      });
      awardXp(XP_SAVE_WORD, el.popupSaveBtn);
      pulseElement(el.openVocabBtn);
      showToast(`Saved "${activeWord.zh}" to flashcards!`);
    } else {
      state.savedWords.splice(idx, 1);
      saveState();
      renderHud();
      showToast(`Removed "${activeWord.zh}" from flashcards.`);
    }

    updateSaveButtonState(activeWord.zh);
    // Refresh chips so green saved border updates immediately
    const savedZh = activeWord.zh;
    document.querySelectorAll(".word-chip").forEach((chip) => {
      const text = chip.querySelector(".word-zh")?.textContent;
      if (text === savedZh) {
        chip.classList.toggle("is-saved", isWordSaved(savedZh));
      }
    });
  }

  /* ------------------------------------------------------------------------
     Saved Vocabulary Flashcard Drawer
     ------------------------------------------------------------------------ */
  function openVocabDrawer() {
    pausePlayback();
    renderVocabList();
    openSheet(el.vocabDrawer);
  }

  function renderVocabList() {
    el.vocabDrawerSub.textContent =
      state.savedWords.length === 1
        ? "1 word saved · Tap a card to flip"
        : `${state.savedWords.length} words saved · Tap a card to flip`;

    el.vocabList.innerHTML = "";
    el.quizSavedBtn.disabled = state.savedWords.length === 0;
    el.quizSavedBtn.style.opacity = state.savedWords.length === 0 ? "0.55" : "1";

    if (!state.savedWords.length) {
      el.vocabList.innerHTML = `
        <div class="empty-state">
          <div class="empty-emoji" aria-hidden="true">📚</div>
          <p>No saved words yet!<br>Tap any Chinese word below the video to collect it and earn +10 XP.</p>
        </div>
      `;
      return;
    }

    state.savedWords.forEach((word, i) => {
      const card = document.createElement("div");
      card.className = "flashcard";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.dataset.flipped = "false";

      card.innerHTML = `
        <div class="flashcard-main">
          <span class="fc-pinyin">${escapeHtml(word.pinyin)}</span>
          <span class="fc-zh">${escapeHtml(word.zh)}</span>
          <span class="fc-hint">Tap to reveal meaning</span>
        </div>
        <div class="flashcard-actions">
          <button type="button" class="mini-icon-btn" data-action="speak" aria-label="Pronounce ${escapeHtml(word.zh)}">🔊</button>
          <button type="button" class="mini-icon-btn danger" data-action="delete" aria-label="Remove ${escapeHtml(word.zh)}">🗑</button>
        </div>
      `;

      const flipCard = () => {
        const flipped = card.dataset.flipped === "true";
        card.dataset.flipped = String(!flipped);
        card.classList.toggle("is-flipped", !flipped);
        const main = card.querySelector(".flashcard-main");
        if (!flipped) {
          main.innerHTML = `
            <span class="fc-pinyin">${escapeHtml(word.zh)} · ${escapeHtml(word.pinyin)}</span>
            <span class="fc-meaning">${escapeHtml(word.meaning)}</span>
            <span class="fc-hint">${escapeHtml(word.pos || "word")} · Tap to flip back</span>
          `;
        } else {
          main.innerHTML = `
            <span class="fc-pinyin">${escapeHtml(word.pinyin)}</span>
            <span class="fc-zh">${escapeHtml(word.zh)}</span>
            <span class="fc-hint">Tap to reveal meaning</span>
          `;
        }
        if (hasGsap()) {
          window.gsap.fromTo(card, { scaleY: 0.85 }, { scaleY: 1, duration: 0.22, ease: "back.out(1.6)" });
        }
      };

      card.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          e.stopPropagation();
          if (actionBtn.dataset.action === "speak") {
            speakChinese(word.zh);
            pulseElement(actionBtn);
          } else if (actionBtn.dataset.action === "delete") {
            state.savedWords.splice(i, 1);
            saveState();
            renderHud();
            renderVocabList();
            setCurrentLine(currentLineIndex, false);
          }
          return;
        }
        flipCard();
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flipCard();
        }
      });

      el.vocabList.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     Local Video Upload (.mp4)
     ------------------------------------------------------------------------ */
  function handleVideoUpload(file) {
    if (!file) return;
    pausePlayback();
    stopLiveListening();

    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
    }
    localVideoUrl = URL.createObjectURL(file);
    isLocalVideoLoaded = true;
    triggeredCheckpoints.clear();

    el.videoPlayer.src = localVideoUrl;
    el.videoPlayer.classList.remove("is-hidden");
    el.demoStage.classList.add("is-hidden");
    el.videoPlayer.muted = Boolean(state.autoDub);
    lastDubbedLineIndex = -1;
    el.videoPlayer.load();

    // Show Live Auto-Listen bar so users can translate video speech out loud with zero API keys
    el.liveListenBar.classList.remove("is-hidden");

    const shortName = file.name.length > 26 ? `${file.name.slice(0, 23)}...` : file.name;
    el.videoStatusText.textContent = `Video: ${shortName}`;
    showToast("Video loaded! Tap Auto-Listen or Translate Text 🌐");
  }

  function restoreDemoLesson() {
    pausePlayback();
    stopLiveListening();
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
      localVideoUrl = null;
    }
    isLocalVideoLoaded = false;
    el.videoPlayer.classList.add("is-hidden");
    el.videoPlayer.removeAttribute("src");
    el.demoStage.classList.remove("is-hidden");
    el.liveListenBar.classList.add("is-hidden");

    lesson = JSON.parse(JSON.stringify(DEMO_LESSON));
    demoCurrentTime = 0;
    triggeredCheckpoints.clear();
    el.lessonBadge.textContent = "DEMO LESSON";
    el.videoStatusText.textContent = `Loaded: ${lesson.title} (${lesson.lines.length} lines)`;
    updateDemoControls();
    setCurrentLine(0, false);
    showToast("Loaded demo lesson: Coffee Shop Chat ☕");
  }

  /* ------------------------------------------------------------------------
     Free Online Translation (No API Key) + Pinyin + Chinese Segmentation
     ------------------------------------------------------------------------ */
  async function translateFreeOnline(text, from = "en", to = "zh-CN") {
    const query = String(text || "").trim();
    if (!query) return "";

    // 1. Primary: Google Translate free client=gtx endpoint (CORS-friendly, no key)
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const out = data[0].map((part) => (part && part[0] ? part[0] : "")).join("").trim();
          if (out) return out;
        }
      }
    } catch {
      // Fall through to MyMemory
    }

    // 2. Fallback: MyMemory free translation API (no key)
    const mmFrom = from === "zh-CN" ? "zh" : from;
    const mmTo = to === "zh-CN" ? "zh" : to;
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=${encodeURIComponent(mmFrom)}|${encodeURIComponent(mmTo)}`;
    const res = await fetch(mmUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (!translated) throw new Error("Empty translation response");
    return translated.trim();
  }

  function toPinyin(zhText) {
    if (window.pinyinPro && typeof window.pinyinPro.pinyin === "function") {
      try {
        return window.pinyinPro.pinyin(zhText, { toneType: "symbol" });
      } catch {
        // Fallback below
      }
    }
    return "";
  }

  function isChinesePunct(token) {
    return /^[\s，。！？、；：“”‘’（）《》,.!?;:'"()\-—…]+$/.test(token);
  }

  function segmentChineseSentence(zhText) {
    const cleaned = String(zhText || "").trim();
    if (!cleaned) return [];

    let rawTokens = [];
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      const segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
      for (const part of segmenter.segment(cleaned)) {
        if (part.segment && part.segment.trim()) {
          rawTokens.push(part.segment.trim());
        }
      }
    } else {
      rawTokens = Array.from(cleaned).filter((ch) => ch.trim());
    }

    return rawTokens.map((tok) => {
      if (isChinesePunct(tok)) {
        return { zh: tok, punct: true };
      }
      const cached = (state.wordMeaningCache && state.wordMeaningCache[tok]) || "";
      return {
        zh: tok,
        pinyin: toPinyin(tok),
        meaning: cached,
        pos: "word"
      };
    });
  }

  /* ------------------------------------------------------------------------
     Live Auto-Listen & Translate (Web Speech API, Free, No API Key)
     ------------------------------------------------------------------------ */
  let speechRecognition = null;
  let isLiveListening = false;
  let liveLinesCreated = 0;

  function stopLiveListening() {
    isLiveListening = false;
    if (speechRecognition) {
      try {
        speechRecognition.onend = null;
        speechRecognition.stop();
      } catch {
        // Ignore stop errors
      }
      speechRecognition = null;
    }
    if (el.liveListenBtn) {
      el.liveListenBtn.classList.remove("is-listening");
      el.liveListenBtn.setAttribute("aria-pressed", "false");
      el.liveListenIcon.textContent = "🎤";
      el.liveListenLabel.textContent = "Auto-Listen & Translate";
      el.liveListenHint.textContent = "Play video out loud for live subtitles";
    }
  }

  function toggleLiveListening() {
    if (isLiveListening) {
      stopLiveListening();
      showToast("Live listening stopped.");
      return;
    }

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      showToast("Live mic isn't supported in this browser — tap Translate Text instead.");
      return;
    }

    try {
      speechRecognition = new Recognition();
      speechRecognition.lang = "en-US";
      speechRecognition.continuous = true;
      speechRecognition.interimResults = false;

      speechRecognition.onstart = () => {
        isLiveListening = true;
        liveLinesCreated = 0;
        el.liveListenBtn.classList.add("is-listening");
        el.liveListenBtn.setAttribute("aria-pressed", "true");
        el.liveListenIcon.textContent = "⏹";
        el.liveListenLabel.textContent = "Stop Listening";
        el.liveListenHint.textContent = "Listening... play your video now";
        showToast("Listening to video audio! Speak or play out loud 🎤");
      };

      speechRecognition.onresult = async (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result.isFinal) continue;
          const english = result[0].transcript.trim();
          if (!english) continue;

          el.liveListenHint.textContent = `Translating: "${english.slice(0, 20)}..."`;
          try {
            const zh = await translateFreeOnline(english, "en", "zh-CN");
            const words = segmentChineseSentence(zh);
            const currentSec = isLocalVideoLoaded ? Math.floor(el.videoPlayer.currentTime) : liveLinesCreated * 4;
            const newLine = {
              start: currentSec,
              end: currentSec + 4,
              art: "🎤",
              english,
              words: words.length ? words : [{ zh, pinyin: toPinyin(zh), meaning: english, pos: "phrase" }]
            };

            if (liveLinesCreated === 0) {
              lesson = {
                title: "Live Video Captions",
                sub: "Auto-translated live",
                duration: Math.max(currentSec + 4, 8),
                lines: [newLine]
              };
              el.lessonBadge.textContent = "LIVE";
            } else {
              lesson.lines.push(newLine);
              lesson.duration = Math.max(lesson.duration, newLine.end);
            }
            liveLinesCreated += 1;
            el.videoStatusText.textContent = `Live: ${liveLinesCreated} line(s) translated`;
            setCurrentLine(lesson.lines.length - 1, false);
            el.liveListenHint.textContent = "Listening... keep playing";
          } catch {
            el.liveListenHint.textContent = "Translation hiccup — still listening";
          }
        }
      };

      speechRecognition.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          stopLiveListening();
          showToast("Mic permission blocked. Allow mic or use Translate Text.");
        }
      };

      speechRecognition.onend = () => {
        if (isLiveListening) {
          try {
            speechRecognition.start();
          } catch {
            stopLiveListening();
          }
        }
      };

      speechRecognition.start();
    } catch {
      stopLiveListening();
      showToast("Could not start microphone. Try Translate Text instead.");
    }
  }

  /* ------------------------------------------------------------------------
     Transcript Parser & Free Online Translation
     ------------------------------------------------------------------------ */
  function setTranscriptStatus(msg, type = "info") {
    el.transcriptStatus.textContent = msg;
    el.transcriptStatus.classList.remove("is-hidden", "is-error", "is-success");
    if (type === "error") el.transcriptStatus.classList.add("is-error");
    if (type === "success") el.transcriptStatus.classList.add("is-success");
  }

  function parseTimestampToSeconds(str) {
    const m = str.match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?/);
    if (!m) return null;
    const h = Number(m[1] || 0);
    const min = Number(m[2] || 0);
    const s = Number(m[3] || 0);
    return h * 3600 + min * 60 + s;
  }

  function parseTranscriptText(rawText) {
    const cleaned = rawText.trim();
    if (!cleaned) return [];

    // Try SRT format detection
    if (cleaned.includes("-->")) {
      const blocks = cleaned.split(/\n\s*\n/);
      const items = [];
      blocks.forEach((block) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
        if (timeLineIdx !== -1) {
          const [startStr, endStr] = lines[timeLineIdx].split("-->");
          const start = parseTimestampToSeconds(startStr) ?? items.length * 4;
          const end = parseTimestampToSeconds(endStr) ?? start + 4;
          const text = lines.slice(timeLineIdx + 1).join(" ").trim();
          if (text) items.push({ start, end, english: text });
        }
      });
      if (items.length) return items;
    }

    // Plain lines or "00:05 Sentence"
    const lines = cleaned.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    return lines.map((line, i) => {
      const tsMatch = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*[-–—]?\s*(.+)$/);
      if (tsMatch) {
        const start = parseTimestampToSeconds(tsMatch[1]) ?? i * 4;
        return { start, end: start + 4, english: tsMatch[2].trim() };
      }
      return { start: i * 4, end: (i + 1) * 4, english: line };
    });
  }

  async function translateTranscriptFree() {
    const raw = el.transcriptInput.value.trim();

    if (!raw) {
      setTranscriptStatus("Please paste at least one English line first.", "error");
      return;
    }

    const parsed = parseTranscriptText(raw);
    if (!parsed.length) {
      setTranscriptStatus("Could not find any readable subtitle lines.", "error");
      return;
    }

    const sourceLang = el.sourceLangSelect ? el.sourceLangSelect.value : "en";
    el.translateBtn.disabled = true;
    el.translateBtnLabel.textContent = "Translating...";
    setTranscriptStatus(`Translating ${parsed.length} line(s) into Chinese...`);

    const emojis = ["🎬", "🗣️", "💡", "🌟", "📖", "🎧", "💬", "✨"];
    const newLines = [];
    let failedCount = 0;

    for (let i = 0; i < parsed.length; i++) {
      const base = parsed[i];
      setTranscriptStatus(`Translating line ${i + 1} of ${parsed.length}...`);
      try {
        const zh = await translateFreeOnline(base.english, sourceLang, "zh-CN");
        const words = segmentChineseSentence(zh);
        newLines.push({
          start: base.start,
          end: base.end > base.start ? base.end : base.start + 4,
          art: emojis[i % emojis.length],
          english: base.english,
          words: words.length ? words : [{ zh, pinyin: toPinyin(zh), meaning: base.english, pos: "phrase" }]
        });
      } catch {
        failedCount += 1;
      }
    }

    el.translateBtn.disabled = false;
    el.translateBtnLabel.textContent = "Translate Free";

    if (!newLines.length) {
      setTranscriptStatus("Could not reach the free online translator right now. Check your internet connection and try again.", "error");
      return;
    }

    lesson = {
      title: "Custom Transcript",
      sub: `${newLines.length} translated lines`,
      duration: Math.max(...newLines.map((l) => l.end), newLines.length * 4),
      lines: newLines
    };
    triggeredCheckpoints.clear();
    el.lessonBadge.textContent = "FREE LESSON";
    el.videoStatusText.textContent = `Translated: ${newLines.length} lines ready`;
    demoCurrentTime = 0;
    updateDemoControls();
    setCurrentLine(0, false);

    const extra = failedCount ? ` (${failedCount} skipped)` : "";
    setTranscriptStatus(`Done! Loaded ${newLines.length} interactive Chinese lines${extra}.`, "success");
    awardXp(15, el.translateBtn, "Lesson Ready");
    setTimeout(() => closeAllSheets(), 700);
  }

  /* ------------------------------------------------------------------------
     Gamified Mini-Quiz Checkpoints (Tap-the-Translation & Fill-in-the-Blank)
     ------------------------------------------------------------------------ */
  function getWordPool(preferSaved = false) {
    if (preferSaved && state.savedWords.length >= 1) {
      return [...state.savedWords];
    }
    const map = new Map();
    lesson.lines.forEach((line) => {
      line.words.forEach((w) => {
        if (!w.punct && w.zh && w.meaning && !map.has(w.zh)) {
          map.set(w.zh, { ...w, line });
        }
      });
    });
    return Array.from(map.values());
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildQuizQuestions(preferSaved = false, maxCount = 5) {
    const allLessonWords = getWordPool(false);
    const sourceWords = preferSaved ? getWordPool(true) : allLessonWords;
    if (sourceWords.length === 0) return [];

    const selected = shuffle(sourceWords).slice(0, Math.min(maxCount, sourceWords.length));

    return selected.map((target, idx) => {
      // Alternate between Tap-the-Translation and Fill-in-the-Blank when line context exists
      const canFillBlank = Boolean(target.line && target.line.words.filter((w) => !w.punct).length >= 3);
      const type = canFillBlank && idx % 2 === 1 ? "fill" : "translate";

      const distractorPool = shuffle(
        allLessonWords.filter((w) => w.zh !== target.zh && w.meaning !== target.meaning)
      ).slice(0, 3);

      while (distractorPool.length < 3) {
        distractorPool.push({ zh: "好", pinyin: "hǎo", meaning: "good" });
      }

      const options = shuffle([target, ...distractorPool]);
      return { type, target, options };
    });
  }

  function startQuiz(preferSaved = false, maxCount = 5) {
    pausePlayback();
    quizQuestions = buildQuizQuestions(preferSaved, maxCount);
    if (!quizQuestions.length) {
      showToast("Save or load a few words first to start a quiz!");
      return;
    }
    quizIndex = 0;
    quizScore = 0;
    quizEarnedXp = 0;
    quizLocked = false;

    openSheet(el.quizModal);
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    quizLocked = false;
    el.quizFeedback.classList.add("is-hidden");
    el.quizFeedback.classList.remove("is-wrong");

    const pct = Math.round((quizIndex / quizQuestions.length) * 100);
    el.quizProgressFill.style.width = `${pct}%`;

    // Completion summary
    if (quizIndex >= quizQuestions.length) {
      el.quizProgressFill.style.width = "100%";
      el.quizTypeBadge.textContent = "QUIZ COMPLETE";
      el.quizHeading.textContent = quizScore === quizQuestions.length ? "Perfect score! 太棒了!" : "Great practice! 加油!";
      el.quizPromptCard.innerHTML = `
        <div class="quiz-summary">
          <div class="summary-emoji" aria-hidden="true">${quizScore === quizQuestions.length ? "🏆" : "🌟"}</div>
          <div class="summary-score">${quizScore} / ${quizQuestions.length} Correct</div>
          <div class="summary-xp">+${quizEarnedXp} XP Earned</div>
        </div>
      `;
      el.quizOptions.innerHTML = "";
      el.quizOptions.classList.remove("is-grid-2");

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "btn-save-xp full-width";
      doneBtn.textContent = "Back to Lesson";
      doneBtn.addEventListener("click", () => closeAllSheets());
      el.quizOptions.appendChild(doneBtn);

      if (quizScore > 0) spawnConfettiBurst(24);
      return;
    }

    const q = quizQuestions[quizIndex];
    const { target, options } = q;

    if (q.type === "translate") {
      el.quizTypeBadge.textContent = "TAP THE TRANSLATION";
      el.quizHeading.textContent = "What does this mean?";
      el.quizPromptCard.innerHTML = `
        <span class="quiz-pinyin-big">${escapeHtml(target.pinyin)}</span>
        <div class="quiz-zh-big">${escapeHtml(target.zh)}</div>
        <button type="button" class="speak-line-btn" id="quizSpeakBtn">🔊 Hear Word</button>
      `;
      $("quizSpeakBtn")?.addEventListener("click", () => speakChinese(target.zh));
      el.quizOptions.classList.remove("is-grid-2");
    } else {
      el.quizTypeBadge.textContent = "FILL IN THE BLANK";
      el.quizHeading.textContent = "Complete the sentence:";
      const blankedHtml = q.target.line.words
        .map((w) => {
          if (w.zh === target.zh) return `<span class="quiz-blank">___</span>`;
          return escapeHtml(w.zh);
        })
        .join("");

      el.quizPromptCard.innerHTML = `
        <div class="quiz-sentence">${blankedHtml}</div>
        <div class="quiz-en-hint">"${escapeHtml(q.target.line.english)}"</div>
      `;
      el.quizOptions.classList.add("is-grid-2");
    }

    el.quizOptions.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      if (q.type === "fill") {
        btn.classList.add("zh-opt");
        btn.textContent = opt.zh;
      } else {
        btn.textContent = opt.meaning;
      }
      btn.addEventListener("click", () => handleQuizAnswer(btn, opt, q));
      el.quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(clickedBtn, selectedOpt, q) {
    if (quizLocked) return;
    quizLocked = true;

    const isCorrect = selectedOpt.zh === q.target.zh;
    const allBtns = Array.from(el.quizOptions.querySelectorAll(".quiz-option-btn"));
    allBtns.forEach((b) => {
      b.disabled = true;
      const matchesTarget =
        q.type === "fill" ? b.textContent === q.target.zh : b.textContent === q.target.meaning;
      if (matchesTarget) b.classList.add("is-correct");
    });

    if (isCorrect) {
      quizScore += 1;
      quizEarnedXp += XP_QUIZ_CORRECT;
      speakChinese(q.target.zh);
      awardXp(XP_QUIZ_CORRECT, clickedBtn);
      spawnConfettiBurst(16);
      pulseElement(clickedBtn);
      el.quizFeedback.classList.remove("is-wrong");
      el.feedbackText.textContent = `Awesome! ${q.target.zh} (${q.target.pinyin}) = "${q.target.meaning}"`;
    } else {
      clickedBtn.classList.add("is-wrong");
      shakeElement(clickedBtn);
      el.quizFeedback.classList.add("is-wrong");
      el.feedbackText.textContent = `Not quite — the answer is ${q.target.zh} (${q.target.pinyin}): "${q.target.meaning}"`;
    }

    el.quizFeedback.classList.remove("is-hidden");
    el.quizNextBtn.textContent = quizIndex + 1 >= quizQuestions.length ? "See Results" : "Continue";
  }

  /* ------------------------------------------------------------------------
     Utility
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Event Binding & Initialization
     ------------------------------------------------------------------------ */
  function bindEvents() {
    el.streakBtn.addEventListener("click", () => {
      pulseElement(el.streakBtn);
      showToast(`🔥 ${state.streak}-day streak! Keep learning daily.`);
    });

    el.openVocabBtn.addEventListener("click", openVocabDrawer);
    el.closeVocabBtn.addEventListener("click", () => closeAllSheets());

    el.demoPlayBtn.addEventListener("click", toggleDemoPlay);
    el.demoProgressTrack.addEventListener("click", (e) => {
      const rect = el.demoProgressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const total = lesson.duration || lesson.lines.length * 4;
      demoCurrentTime = ratio * total;
      updateDemoControls();
      syncLineToTime(demoCurrentTime);
    });

    // Local HTML5 video events
    el.videoPlayer.addEventListener("timeupdate", () => {
      if (isLocalVideoLoaded) syncLineToTime(el.videoPlayer.currentTime);
    });

    el.uploadVideoBtn.addEventListener("click", () => el.videoUploadInput.click());
    el.videoUploadInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleVideoUpload(file);
      e.target.value = "";
    });

    el.openTranscriptBtn.addEventListener("click", () => {
      pausePlayback();
      el.transcriptStatus.classList.add("is-hidden");
      openSheet(el.transcriptModal);
    });
    el.closeTranscriptBtn.addEventListener("click", () => closeAllSheets());

    el.liveListenBtn.addEventListener("click", toggleLiveListening);
    el.translateBtn.addEventListener("click", translateTranscriptFree);
    el.loadDemoFromModalBtn.addEventListener("click", () => {
      restoreDemoLesson();
      closeAllSheets();
    });

    el.autoDubToggleBtn.addEventListener("click", () => {
      state.autoDub = !state.autoDub;
      saveState();
      renderHud();
      if (!state.autoDub) {
        stopDubbingAll();
        if (isLocalVideoLoaded) el.videoPlayer.muted = false;
      } else if (isLocalVideoLoaded) {
        el.videoPlayer.muted = true;
      }
      showToast(state.autoDub ? "Chinese Auto-Dub ON 🗣️" : "Auto-Dub OFF (original audio)");
    });

    el.checkpointToggleBtn.addEventListener("click", () => {
      state.checkpointsEnabled = !state.checkpointsEnabled;
      saveState();
      renderHud();
      showToast(state.checkpointsEnabled ? "Quiz checkpoints ON" : "Quiz checkpoints OFF");
    });

    el.prevLineBtn.addEventListener("click", () => {
      setCurrentLine(currentLineIndex - 1, true);
    });

    el.nextLineBtn.addEventListener("click", () => {
      setCurrentLine(currentLineIndex + 1, true);
    });

    el.speakLineBtn.addEventListener("click", () => {
      stopDubbingAll();
      const line = lesson.lines[currentLineIndex];
      if (!line) return;
      pulseElement(el.speakLineBtn);
      speakChinese(getPlainSentence(line));
    });

    el.dubAllBtn.addEventListener("click", toggleDubAll);

    el.closeWordPopupBtn.addEventListener("click", () => closeAllSheets());
    el.popupSpeakBtn.addEventListener("click", () => {
      if (activeWord) {
        speakChinese(activeWord.zh);
        pulseElement(el.popupSpeakBtn);
      }
    });
    el.popupSaveBtn.addEventListener("click", toggleSaveActiveWord);

    el.startQuizBtn.addEventListener("click", () => startQuiz(false, 5));
    el.quizSavedBtn.addEventListener("click", () => startQuiz(true, 5));
    el.closeQuizBtn.addEventListener("click", () => closeAllSheets());
    el.quizNextBtn.addEventListener("click", () => {
      quizIndex += 1;
      renderQuizQuestion();
    });

    el.restoreDemoBtn.addEventListener("click", restoreDemoLesson);
    el.togglePinyinBtn.addEventListener("click", () => {
      state.showPinyin = !state.showPinyin;
      saveState();
      renderHud();
    });

    el.backdrop.addEventListener("click", () => closeAllSheets());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && openSheetId) closeAllSheets();
    });
  }

  function init() {
    renderHud();
    bindEvents();
    updateDemoControls();
    setCurrentLine(0, false);

    if (hasGsap()) {
      window.gsap.from(".hud", { y: -16, opacity: 0, duration: 0.4, ease: "power2.out" });
      window.gsap.from(".video-section, .subtitle-card, .bottom-cta", {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform"
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
