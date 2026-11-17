/**
 * 샬롬 바이블 (Shalom Bible) - 프리미엄 성경 & 찬송가 통합 PWA
 * 갈보리교회 성가대앱 검증 코어 엔진 기반 1:1 이식
 */

const BIBLE_CANON_BOOKS = [
  // 구약 39권
  '창세기', '출애굽기', '레위기', '민수기', '신명기',
  '여호수아', '사사기', '룻기', '사무엘상', '사무엘하', '열왕기상', '열왕기하', '역대상', '역대하',
  '에스라', '느헤미야', '에스더', '욥기', '시편', '잠언', '전도서', '아가',
  '이사야', '예레미야', '예레미야애가', '에스겔', '다니엘',
  '호세아', '요엘', '아모스', '오바댜', '요나', '미가', '나훔', '하박국', '스바냐', '학개', '스가랴', '말라기',
  // 신약 27권
  '마태복음', '마가복음', '누가복음', '요한복음',
  '사도행전',
  '로마서', '고린도전서', '고린도후서', '갈라디아서', '에베소서', '빌립보서', '골로새서',
  '데살로니가전서', '데살로니가후서', '디모데전서', '디모데후서', '디도서', '빌레몬서', '히브리서',
  '야고보서', '베드로전서', '베드로후서', '요한일서', '요한이서', '요한삼서', '유다서',
  '요한계시록'
];

const BIBLE_OT_BOOKS = [
  '창세기', '출애굽기', '레위기', '민수기', '신명기',
  '여호수아', '사사기', '룻기', '사무엘상', '사무엘하', '열왕기상', '열왕기하', '역대상', '역대하',
  '에스라', '느헤미야', '에스더', '욥기', '시편', '잠언', '전도서', '아가',
  '이사야', '예레미야', '예레미야애가', '에스겔', '다니엘',
  '호세아', '요엘', '아모스', '오바댜', '요나', '미가', '나훔', '하박국', '스바냐', '학개', '스가랴', '말라기'
];

const BIBLE_NT_BOOKS = [
  '마태복음', '마가복음', '누가복음', '요한복음',
  '사도행전',
  '로마서', '고린도전서', '고린도후서', '갈라디아서', '에베소서', '빌립보서', '골로새서',
  '데살로니가전서', '데살로니가후서', '디모데전서', '디모데후서', '디도서', '빌레몬서', '히브리서',
  '야고보서', '베드로전서', '베드로후서', '요한일서', '요한이서', '요한삼서', '유다서',
  '요한계시록'
];

const BIBLE_VERSES = [
  { text: "여호와는 나의 목자시니 내게 부족함이 없으리로다", ref: "시편 23:1" },
  { text: "내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라", ref: "빌립보서 4:13" },
  { text: "두려워하지 말라 내가 너와 함께 함이라 놀라지 말라 나는 네 하나님이 됨이라 내가 너를 굳세게 하리라 참으로 너를 도와 주리라", ref: "이사야 41:10" }
];

class ShalomBibleApp {
  constructor() {
    this.currentTab = 'bible';
    this.version = '1.0.1';

    // ----------------------------------------------------
    // 피치 파이프 상태
    // ----------------------------------------------------
    this.pitchAudioCtx = null;
    this.activePitchVoice = null;
    this.pitchState = {
      octave: 4,
      timbre: 'piano',
      activeKeyIndex: 0,
      activeFreq: 261.63
    };
    this.pitchNotes = [
      { name: '도', ko: '도', eng: 'C', freq: 261.63, isBlack: false },
      { name: '도#', ko: '도#', eng: 'C#', freq: 277.18, isBlack: true },
      { name: '레', ko: '레', eng: 'D', freq: 293.66, isBlack: false },
      { name: '레#', ko: '레#', eng: 'D#', freq: 311.13, isBlack: true },
      { name: '미', ko: '미', eng: 'E', freq: 329.63, isBlack: false },
      { name: '파', ko: '파', eng: 'F', freq: 349.23, isBlack: false },
      { name: '파#', ko: '파#', eng: 'F#', freq: 369.99, isBlack: true },
      { name: '솔', ko: '솔', eng: 'G', freq: 392.00, isBlack: false },
      { name: '솔#', ko: '솔#', eng: 'G#', freq: 415.30, isBlack: true },
      { name: '라', ko: '라', eng: 'A', freq: 440.00, isBlack: false },
      { name: '라#', ko: '라#', eng: 'A#', freq: 466.16, isBlack: true },
      { name: '시', ko: '시', eng: 'B', freq: 493.88, isBlack: false },
      { name: '도', ko: '도', eng: 'C', freq: 523.25, isBlack: false }
    ];

    // ----------------------------------------------------
    // 찬송가 645장 상태
    // ----------------------------------------------------
    this.hymnsData = [];
    this.currentHymnCat = 'all';

    // ----------------------------------------------------
    // 성경 뷰어 및 릴스 상태 (성가대앱 호환)
    // ----------------------------------------------------
    this.bibleFullData = null;
    this.bibleFullDataPromise = null;
    this.bibleBooksMeta = null;
    this.bibleReaderCurrentBook = localStorage.getItem('sb_book') || '창세기';
    this.bibleReaderCurrentChapter = parseInt(localStorage.getItem('sb_chapter') || '1', 10);
    this.bibleReaderFontSize = parseInt(localStorage.getItem('sb_fontsize') || '18', 10);
    this.bibleReaderTheme = localStorage.getItem('calvary_bible_theme') || localStorage.getItem('calvary_bible_reader_theme') || 'sepia';
    this.bibleReaderSelectedVerses = new Set();
    this.bibleSearchKeyword = '';
    this.bibleRecentSearches = this.getRecentBibleSearches ? this.getRecentBibleSearches() : [];

    this.currentBibleTheme = 'ALL';
    this.currentBibleReelIndex = 0;
    this.filteredBibleVerses = [];
    this.currentSessionDailyVerse = null;

    // 말씀 카드 생성기 상태
    this.cardSelectedBg = 'assets/bible-themes/theme-dawn-grace.jpg';
    this.cardVerseData = null;

    // 말씀 낭독 상태
    this.ttsGender = localStorage.getItem('calvary_bible_tts_gender') || 'male';
    this.ttsSpeed = parseFloat(localStorage.getItem('calvary_bible_tts_speed') || '1.0');
    this._speechQueueToken = 0;
    this.isSpeakingVerse = false;
    this.isSpeakingChapter = false;
    this.chapterSpeechCurrentVerse = 0;
    this.chapterSpeechPausedBook = null;
    this.chapterSpeechPausedChapter = null;
    this.chapterSpeechPausedVerse = 0;

    // 📖 NIV 영어 성경 대조 전역 상태 (기본 ON 설정: 전체 권/장/절 일괄 대조)
    const savedNiv = localStorage.getItem('calvary_bible_niv_mode');
    this.isNivGlobalMode = (savedNiv === null) ? true : (savedNiv === 'true');
    this.activeNivChapter = null;
    this.bibleNivDb = null;
    this.openedNivVerses = new Set();
    this.closedNivVerses = new Set();

    // 🔤 맞춤 독서 글꼴 상태 (한글 기본: 고운바탕, 영문 기본: Charter)
    this.readerFontKo = localStorage.getItem('calvary_bible_font_ko') || 'gowun';
    this.readerFontEn = localStorage.getItem('calvary_bible_font_en') || 'charter';
  }

  // ----------------------------------------------------
  // 초기화
  // ----------------------------------------------------
  async init() {
    this.applyBibleReaderFonts();
    this.syncBibleReaderSettingsUI();
    this.initTabbarDragGestures();
    this.initCommonBottomSheetGestures();

    // 창 크기 변경 시 하단 서리 알약 위치 자동 보정
    window.addEventListener('resize', () => {
      const activeBtn = document.querySelector('.app-tabbar .tab-item.active');
      if (activeBtn) this.updateTabLiquidPill(activeBtn, true);
    });

    // Web Speech 음성 엔진 프리로드 (모바일 사파리 및 크롬 한국어 음성 준비)
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          try { window.speechSynthesis.getVoices(); } catch (e) {}
        };
      }
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js?v=429').then(reg => {
        reg.update();
      }).catch(err => console.log('SW fail:', err));
    }

    // 병렬 데이터 로드 (오류 발생 시에도 안전하게 화면 렌더링 지속)
    const initLoads = [
      this.loadBibleFullDb().catch(err => console.warn('Bible DB 로드 비동기 대기:', err)),
      this.loadHymnsData().catch(err => console.warn('Hymns 로드 비동기 대기:', err))
    ];
    if (this.isNivGlobalMode) {
      initLoads.push(this.loadBibleNivDb().catch(err => console.warn('NIV DB 로드 비동기 대기:', err)));
    }
    try {
      await Promise.allSettled(initLoads);
    } catch (e) {}

    // 보관함 기존 데이터 분리 마이그레이션 (성경말씀, 말씀카드, 찬송가)
    this.migrateLegacySavedData();

    // 초기 화면 렌더링
    this.renderHymnList();
    this.initHymnScrollListener();
    this.initBibleReelsScrollListener();
    this.filterBibleReels('ALL');
    this.updateBibleSavedBadge();
    this.updateBibleReaderSavedBadge();
    this.updateHymnSavedHeaderCount();

    // 성경통독 뷰어 초기화 및 표시 (기본 창세기 1장 상단부터 표시, 특정 구절 고정 선택 없음)
    this.clearVerseSelection();
    await this.openBibleReader(this.bibleReaderCurrentBook || '창세기', this.bibleReaderCurrentChapter || 1);
    this.clearVerseSelection();

    // 활성 탭 상태 명시 (상단 헤더 우측 액션 버튼 가시성 제어)
    document.body.setAttribute('data-active-tab', 'bible');

    // 하단 알약 인디케이터 초기 배치
    requestAnimationFrame(() => {
      const activeBtn = document.querySelector('.app-tabbar .tab-item[data-tab="bible"]');
      this.updateTabLiquidPill(activeBtn, true);
    });

    // 상단 시간대별 웰컴 문구 초기화 및 실시간 동기화
    this.updateHeaderGreeting();
    setInterval(() => this.updateHeaderGreeting(), 60000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.updateHeaderGreeting();
    });

    // 🌊 성가대앱 100% 동일: 스크롤 다운 시 하단 메뉴 자동 숨김, 스크롤 업 시 복원
    this.initGlobalScrollNav();

    // ✨ 처음 접속 사용자 웰컴 인트로 안내 모달 팝업
    setTimeout(() => {
      this.checkWelcomeIntroPrompt();
    }, 600);

    console.log('갈보리 바이블 코어 엔진 로드 완료.');
  }

  // ----------------------------------------------------
  // 성가대앱 원본 100% 동일: 스크롤 시 하단 메뉴 자동 숨김 및 복원
  // ----------------------------------------------------
  initGlobalScrollNav() {
    let lastScrollY = window.scrollY;
    let ticking = false;
    const tabbar = document.querySelector('.app-tabbar');
    if (!tabbar) return;

    window.addEventListener('scroll', () => {
      // 🖐️ 스크롤 이동 중 및 직후 우발적인 구절 터치 선택 방지 플래그
      this._isUserScrolling = true;
      clearTimeout(this._scrollEndTimer);
      this._scrollEndTimer = setTimeout(() => {
        this._isUserScrolling = false;
      }, 150);

      // 🌟 성경 말씀 스크롤 시 독서 설정 팝오버 스르륵 자동 닫기
      if (!this._suppressScrollClose) {
        this.closeBibleReaderSettingsPopover();
      }

      // 📜 구절 선택 팝업메뉴가 열려 있을 때 화면을 위/아래로 스크롤하면 부드럽게 스르륵 자동 닫기
      if (this.selectedVerseData && !this._isProgrammaticScroll) {
        const currentY = window.scrollY || document.documentElement.scrollTop || 0;
        const scrollDiff = Math.abs(currentY - (this._verseSelectScrollTop || 0));
        if (scrollDiff > 8) {
          this.clearVerseSelection();
        }
      }

      // 🌊 성경 스크롤 시 우측 상단 플로팅 아일랜드 메뉴 표시 (어떤 요소에도 가려지지 않는 최상위 앵커링)
      const floatActions = document.getElementById('floatingBibleActions');
      if (floatActions) {
        const isBibleTab = (this.currentTab === 'bible' || !this.currentTab);
        if (window.scrollY > 48 && isBibleTab) {
          floatActions.classList.remove('hidden');
        } else {
          floatActions.classList.add('hidden');
        }
      }

      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

          if (currentY <= 20 || (maxScroll > 0 && currentY >= maxScroll - 40)) {
            tabbar.classList.remove('nav-hidden');
            lastScrollY = Math.max(0, currentY);
            ticking = false;
            return;
          }

          const delta = currentY - lastScrollY;
          if (delta > 12 && currentY > 40) {
            tabbar.classList.add('nav-hidden');
            lastScrollY = currentY;
          } else if (delta < -8) {
            tabbar.classList.remove('nav-hidden');
            lastScrollY = currentY;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // 성경 본문 마우스 휠 및 모바일 터치 드래그 스크롤 시 독서 설정 및 구절 팝업메뉴 스르륵 자동 닫기
    window.addEventListener('wheel', (e) => {
      if (this.selectedVerseData && !this._isProgrammaticScroll) {
        if (Math.abs(e.deltaY) > 5) {
          this.clearVerseSelection();
        }
      }
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (this.selectedVerseData && !this._isProgrammaticScroll) {
        const currentY = window.scrollY || document.documentElement.scrollTop || 0;
        const scrollDiff = Math.abs(currentY - (this._verseSelectScrollTop || 0));
        if (scrollDiff > 8) {
          this.clearVerseSelection();
        }
      }
      if (this._suppressScrollClose) return;
      const popover = document.getElementById('bibleReaderSettingsPopover');
      if (popover && !popover.classList.contains('hidden') && !popover.classList.contains('closing')) {
        if (!popover.contains(e.target) && !e.target.closest('#btnBibleReaderSettings')) {
          this.closeBibleReaderSettingsPopover();
        }
      }
    }, { passive: true });

    // 독서 설정 팝오버 바깥 클릭/터치 시 자동 닫기
    document.addEventListener('click', (e) => {
      const popover = document.getElementById('bibleReaderSettingsPopover');
      const btn = document.getElementById('btnBibleReaderSettings');
      if (popover && !popover.classList.contains('hidden') && !popover.classList.contains('closing')) {
        if (!popover.contains(e.target) && !btn?.contains(e.target)) {
          this.closeBibleReaderSettingsPopover();
        }
      }
    });
  }

  // ----------------------------------------------------
  // 상단 시간대별 동적 웰컴 문구
  // - 오전 (06:00~11:59): 오늘도 은혜로 시작하는 아침
  // - 오후 (12:00~17:59): 지친 일상 속, 말씀 한 줄의 평안
  // - 저녁 (18:00~05:59): 오늘 하루도 주님의 은혜였습니다
  // ----------------------------------------------------
  updateHeaderGreeting() {
    const subEl = document.getElementById('appGreetingSub');
    if (!subEl) return;
    const hour = new Date().getHours();
    let greeting = '';
    if (hour >= 6 && hour < 12) {
      greeting = '오늘도 은혜로 시작하는 아침';
    } else if (hour >= 12 && hour < 18) {
      greeting = '지친 일상 속, 말씀 한 줄의 평안';
    } else {
      greeting = '오늘 하루도 주님의 은혜였습니다';
    }
    if (subEl.textContent !== greeting) {
      subEl.style.opacity = '0';
      setTimeout(() => {
        subEl.textContent = greeting;
        subEl.style.opacity = '1';
      }, 150);
    }
  }

  // ----------------------------------------------------
  // 햅틱 진동 피드백
  // ----------------------------------------------------
  triggerHapticFeedback(type = 'light') {
    if (!navigator.vibrate) return;
    try {
      if (type === 'light') navigator.vibrate(10);
      else if (type === 'medium') navigator.vibrate(25);
      else if (type === 'heavy') navigator.vibrate([15, 30, 20]);
    } catch (e) {}
  }

  // ----------------------------------------------------
  // 하단 네이티브 프로스티드 글래스 도크 & 서리 알약 (Liquid Pill)
  // ----------------------------------------------------
  updateTabLiquidPill(targetBtn, isInitial = false) {
    const bar = document.querySelector('.app-tabbar');
    const pill = document.getElementById('tabLiquidPill');
    if (!bar || !pill) return;

    const btn = targetBtn || bar.querySelector('.tab-item.active') || bar.querySelector('.tab-item');
    if (!btn) return;

    requestAnimationFrame(() => {
      const buttons = Array.from(bar.querySelectorAll('.tab-item'));
      const btnIndex = buttons.indexOf(btn);

      let left, width;
      if (btnIndex >= 0 && buttons.length === 5) {
        const computedBar = window.getComputedStyle(bar);
        const padLeft = parseFloat(computedBar.paddingLeft) || 8;
        const padRight = parseFloat(computedBar.paddingRight) || 8;
        const gap = parseFloat(computedBar.gap) || 4;
        const innerWidth = bar.clientWidth - padLeft - padRight;
        const colWidth = (innerWidth - (gap * (buttons.length - 1))) / buttons.length;

        left = padLeft + (btnIndex * (colWidth + gap));
        width = colWidth;
      } else {
        left = btn.offsetLeft;
        width = btn.offsetWidth;
      }

      if (isInitial) {
        pill.classList.remove('is-dragging');
        pill.style.transition = 'none';
        pill.style.width = `${width}px`;
        pill.style.transform = `translate3d(${left}px, 0, 0)`;
        pill.style.opacity = '1';
        void pill.offsetHeight;
        pill.style.transition = '';
      } else {
        pill.style.opacity = '1';
        pill.style.width = `${width}px`;
        pill.style.transform = `translate3d(${left}px, 0, 0)`;
      }
    });
  }

  pulseBottomNavDock() {
    const bar = document.querySelector('.app-tabbar');
    if (!bar) return;
    bar.classList.remove('dock-pulse');
    void bar.offsetWidth;
    bar.classList.add('dock-pulse');
  }

  initTabbarDragGestures() {
    const bar = document.querySelector('.app-tabbar');
    const pill = document.getElementById('tabLiquidPill');
    if (!bar || !pill) return;

    let isTracking = false;
    let isDragging = false;
    let startX = 0;
    let currentTargetBtn = null;
    let suppressClick = false;

    bar.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);

    const onPointerDown = (e) => {
      if (e.button && e.button !== 0) return;
      isTracking = true;
      isDragging = false;
      startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      currentTargetBtn = e.target.closest('.tab-item');
    };

    const onPointerMove = (e) => {
      if (!isTracking) return;
      const curX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const dx = curX - startX;

      if (!isDragging && Math.abs(dx) > 6) {
        isDragging = true;
        pill.classList.add('is-dragging');
      }

      if (isDragging) {
        const barRect = bar.getBoundingClientRect();
        const clampedX = Math.max(barRect.left + 4, Math.min(barRect.right - 4, curX));
        const relX = clampedX - barRect.left;
        const pillWidth = pill.offsetWidth || 56;
        const pillLeft = relX - (pillWidth / 2);
        pill.style.transform = `translate3d(${pillLeft}px, 0, 0)`;

        const hoveredEl = document.elementFromPoint(clampedX, barRect.top + (barRect.height / 2));
        const hoveredBtn = hoveredEl ? hoveredEl.closest('.tab-item') : null;
        if (hoveredBtn && hoveredBtn !== currentTargetBtn) {
          currentTargetBtn = hoveredBtn;
          this.triggerHapticFeedback('light');
        }
      }
    };

    const onPointerUp = (e) => {
      if (!isTracking) return;
      isTracking = false;

      if (isDragging) {
        isDragging = false;
        suppressClick = true;
        pill.classList.remove('is-dragging');

        if (currentTargetBtn) {
          const tabId = currentTargetBtn.dataset.tab;
          if (tabId) this.switchTab(tabId);
        } else {
          this.updateTabLiquidPill();
        }
      }
    };

    bar.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    bar.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp, { passive: true });
  }

  // ----------------------------------------------------
  // 📱 [공통 UI/UX] 바텀시트 제스처 스와이프다운 닫기 엔진
  // - 바 주변(핸들 및 상단 헤더 영역)을 아래로 쓸어내리거나 탭하면 스르륵 닫힙니다.
  // 성가대앱 성경책 기능 호환 및 앞으로 추가될 모든 바텀시트에 공통 적용
  // ----------------------------------------------------
  initCommonBottomSheetGestures() {
    const bottomSheets = [
      {
        id: 'bibleBookPickerSheet',
        card: '.bible-picker-sheet-modal',
        handles: ['.bible-picker-drag-handle', '.bible-picker-sheet-header'],
        close: (withAnim) => this.closeBibleBookPicker(withAnim)
      },
      {
        id: 'bibleDeepSheet',
        card: '.bible-sheet-card',
        handles: ['.bible-sheet-handle', '.bible-sheet-header'],
        close: (withAnim) => this.closeBibleDeepSheet(withAnim)
      },
      {
        id: 'bibleCustomSheet',
        card: '.bible-sheet-card.bible-sheet-custom',
        handles: ['.bible-sheet-handle', '.bible-sheet-header'],
        close: (withAnim) => this.closeBibleCustomSheet(withAnim)
      },
      {
        id: 'bibleReaderSavedSheet',
        card: '.bible-sheet-saved-card',
        handles: ['.bible-sheet-handle', '.bible-sheet-header'],
        close: (withAnim) => this.closeBibleReaderSavedSheet(withAnim)
      },
      {
        id: 'bibleSearchSheet',
        card: '.bible-sheet-search-card',
        handles: ['.bible-sheet-handle', '.bible-search-header'],
        close: (withAnim) => this.closeBibleSearchSheet(withAnim)
      }
    ];

    bottomSheets.forEach(cfg => this.registerBottomSheetSwipeDown(cfg));
  }

  // 📱 재사용 가능한 공통 바텀시트 제스처 등록 메서드 (향후 추가될 모든 바텀시트 호환)
  registerBottomSheetSwipeDown(config) {
    const { id, card, handles, close } = config;
    const overlayEl = document.getElementById(id);
    if (!overlayEl) return;
    const cardEl = overlayEl.querySelector(card);
    if (!cardEl) return;

    let startY = 0;
    let currentY = 0;
    let deltaY = 0;
    let isDragging = false;
    let startTime = 0;

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button, input, select, textarea, a, .bible-picker-tab')) return;

      isDragging = true;
      startY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      currentY = startY;
      deltaY = 0;
      startTime = Date.now();

      cardEl.style.transition = 'none';
      overlayEl.style.transition = 'none';
      cardEl.classList.add('is-sheet-dragging');

      try {
        if (e.target.setPointerCapture && e.pointerId !== undefined) {
          e.target.setPointerCapture(e.pointerId);
        }
      } catch (err) {}

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      currentY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : currentY);
      deltaY = currentY - startY;

      if (deltaY > 0) {
        cardEl.style.transform = `translateY(${deltaY}px)`;
        const opacityRatio = Math.max(0.12, 1 - (deltaY / 380));
        overlayEl.style.opacity = `${opacityRatio}`;
      } else {
        cardEl.style.transform = `translateY(${deltaY * 0.16}px)`;
      }
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      cardEl.classList.remove('is-sheet-dragging');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      const elapsed = Date.now() - startTime;
      const velocity = deltaY / Math.max(elapsed, 1);

      // 아래로 60px 이상 내렸거나, 20px 이상 빠른 속도(flick)로 내렸을 때 스르륵 닫기
      if (deltaY > 60 || (deltaY > 20 && velocity > 0.35)) {
        this.triggerHapticFeedback('light');
        this.dismissBottomSheetWithAnimation(overlayEl, cardEl, () => close(false));
      } else {
        cardEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
        cardEl.style.transform = 'translateY(0)';
        overlayEl.style.transition = 'opacity 0.2s ease';
        overlayEl.style.opacity = '1';
        setTimeout(() => {
          if (!isDragging) {
            cardEl.style.transition = '';
            cardEl.style.transform = '';
            overlayEl.style.transition = '';
            overlayEl.style.opacity = '';
          }
        }, 230);
      }
    };

    handles.forEach(sel => {
      overlayEl.querySelectorAll(sel).forEach(el => {
        el.addEventListener('pointerdown', onPointerDown);
        // 핸들 바 자체를 살짝 탭(클릭)했을 때도 아래로 스르륵 닫히도록 지원
        if (el.classList.contains('bible-picker-drag-handle') || el.classList.contains('bible-sheet-handle')) {
          el.addEventListener('click', (e) => {
            if (deltaY === 0) {
              this.triggerHapticFeedback('light');
              this.dismissBottomSheetWithAnimation(overlayEl, cardEl, () => close(false));
            }
          });
        }
      });
    });
  }

  // 📱 바텀시트 스르륵 슬라이드다운 퇴장 애니메이션 공통 실행 헬퍼
  dismissBottomSheetWithAnimation(overlayEl, cardEl, doneCallback) {
    if (!overlayEl || overlayEl.classList.contains('hidden')) return;
    if (overlayEl._isDismissing) return;
    overlayEl._isDismissing = true;

    if (cardEl) {
      cardEl.style.transition = 'transform 0.22s cubic-bezier(0.32, 0, 0.67, 0)';
      cardEl.style.transform = 'translateY(100%)';
    }
    overlayEl.style.transition = 'opacity 0.22s ease-out';
    overlayEl.style.opacity = '0';

    setTimeout(() => {
      overlayEl._isDismissing = false;
      if (cardEl) {
        cardEl.style.transition = '';
        cardEl.style.transform = '';
      }
      overlayEl.style.transition = '';
      overlayEl.style.opacity = '';
      if (typeof doneCallback === 'function') {
        doneCallback();
      } else {
        overlayEl.classList.add('hidden');
      }
    }, 220);
  }

  // ----------------------------------------------------
  // 5대 메인 탭 전환
  // ----------------------------------------------------
  switchTab(tabId) {
    if (tabId === this.currentTab && tabId === 'meditation') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (tabId === 'reels') {
      this.openBibleReelsModal();
      return;
    }

    this.stopVerseSpeech();
    this.triggerHapticFeedback('light');
    this.pulseBottomNavDock();

    if (tabId !== 'bible') {
      document.getElementById('floatingBibleActions')?.classList.add('hidden');
    }

    this.currentTab = tabId;
    document.body.setAttribute('data-active-tab', tabId);

    // 📌 상단 우측 버튼(검색, Aa, 보관함)은 성경 본문 탭(bible)에서만 표시
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
      headerActions.style.display = (tabId === 'bible') ? 'flex' : 'none';
    }

    let targetTabBtn = null;
    document.querySelectorAll('.app-tabbar .tab-item').forEach(btn => {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
      if (isActive) targetTabBtn = btn;
    });
    this.updateTabLiquidPill(targetTabBtn);

    // 메인 탭 컨테이너 활성화
    document.querySelectorAll('.app-content .tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `tab-${tabId}`);
    });

    if (tabId === 'saved') {
      this.renderSavedTabList();
    }

    if (tabId === 'hymn') {
      this.updateHymnSavedHeaderCount();
      this.initHymnScrollListener();
      setTimeout(() => {
        this.setupHymnSentinelObserver();
        const sentinel = document.getElementById('hymnScrollSentinel');
        if (sentinel && sentinel.style.display !== 'none') {
          const rect = sentinel.getBoundingClientRect();
          const vh = window.innerHeight || document.documentElement.clientHeight || 800;
          if (rect.top <= vh + 600) {
            this.appendNextHymnBatch(true);
          }
        }
      }, 60);
    }

    document.body.style.overflow = '';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ----------------------------------------------------
  // 새찬송가 645장 데이터 로드 및 렌더링
  // ----------------------------------------------------
  async loadHymnsData() {
    try {
      const res = await fetch('data/hymns.json');
      this.hymnsData = await res.json();
    } catch (e) {
      console.error('Hymns load error:', e);
    }
  }

  toggleHymnSavedView() {
    this.triggerHapticFeedback('light');
    this.isHymnSavedOnlyView = !this.isHymnSavedOnlyView;
    const btn = document.getElementById('btnHymnSavedToggle');
    if (btn) btn.classList.toggle('active', this.isHymnSavedOnlyView);

    const searchInput = document.getElementById('hymnSearchInput');
    const keyword = searchInput ? searchInput.value : '';
    this.renderHymnList(keyword, this.currentHymnCat || 'all');
  }

  updateHymnSavedHeaderCount() {
    const el = document.getElementById('hymnSavedHeaderCount');
    const count = this.getSavedHymnNums().length;
    if (el) el.textContent = String(count);
  }

  filterHymns(keyword = '', cat = 'all') {
    this.currentHymnCat = cat;
    this.renderHymnList(keyword, cat);
  }

  renderHymnList(keyword = '', cat = 'all') {
    const container = document.getElementById('hymnListContainer');
    if (!container) return;

    this.updateHymnSavedHeaderCount();

    let list = Array.isArray(this.hymnsData) ? this.hymnsData : [];

    if (this.isHymnSavedOnlyView) {
      const savedNums = this.getSavedHymnNums();
      list = list.filter(h => savedNums.includes(h.num));
    }

    if (cat !== 'all') {
      const keys = cat.split('|');
      list = list.filter(h => h.cat && keys.some(k => h.cat.includes(k)));
    }
    if (keyword) {
      const q = keyword.toLowerCase().trim();
      list = list.filter(h => h.num.toString() === q || h.title.toLowerCase().includes(q) || (h.cat && h.cat.toLowerCase().includes(q)));
    }

    this.hymnFilteredList = list;
    this.hymnRenderedCount = 0;
    this._isAppendingHymn = false;

    if (list.length === 0) {
      const emptyMsg = this.isHymnSavedOnlyView
        ? `
          <div style="padding: 50px 20px; text-align: center; color: var(--text-muted);">
            <div style="font-size: 38px; margin-bottom: 12px;">🔖</div>
            <p style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px;">보관된 찬송가가 없습니다</p>
            <p style="font-size: 13px; line-height: 1.6; color: var(--text-secondary);">원하는 찬송가 카드의 책갈피 아이콘을 눌러<br>나만의 찬송가 보관함에 담아보세요.</p>
          </div>
        `
        : `
          <div style="padding: 40px 20px; text-align: center; color: var(--text-muted);">
            <p style="font-size: 16px;">일치하는 찬송가가 없습니다.</p>
            <p style="font-size: 13px; margin-top: 4px;">장 번호(예: 1) 또는 제목을 입력해 보세요.</p>
          </div>
        `;
      container.innerHTML = emptyMsg;
      return;
    }

    // 1. 카드 전용 서브 컨테이너와 하단 고정 센티넬 구조 생성
    container.innerHTML = `
      <div id="hymnCardsSubContainer" style="display: flex; flex-direction: column; gap: 8px;"></div>
      <div id="hymnScrollSentinel" class="hymn-scroll-sentinel" onclick="app.appendNextHymnBatch(true)" style="cursor: pointer;" title="터치하여 더 불러오기">
        <span class="hymn-spinner"></span>
        <span id="hymnSentinelText">찬송가 불러오는 중...</span>
      </div>
    `;

    // 2. 첫 50개 카드 렌더링
    this.appendNextHymnBatch(false);

    // 3. 센티넬 감지 옵저버 연결 및 스크롤 리스너 활성화
    this.setupHymnSentinelObserver();
    this.initHymnScrollListener();
  }

  appendNextHymnBatch(isAppend = true) {
    if (this._isAppendingHymn) return;
    this._isAppendingHymn = true;

    try {
      const subContainer = document.getElementById('hymnCardsSubContainer');
      const sentinel = document.getElementById('hymnScrollSentinel');
      const sentinelText = document.getElementById('hymnSentinelText');
      if (!subContainer || !Array.isArray(this.hymnFilteredList)) return;

      const total = this.hymnFilteredList.length;
      const start = this.hymnRenderedCount;

      if (start >= total) {
        if (sentinel) sentinel.style.display = 'none';
        return;
      }

      const batchSize = 50;
      const end = Math.min(start + batchSize, total);
      const batch = this.hymnFilteredList.slice(start, end);
      this.hymnRenderedCount = end;

      const savedHymnNums = this.getSavedHymnNums();
      const batchHtml = batch.map(h => {
        const isSaved = savedHymnNums.includes(h.num);
        return `
        <div class="hymn-card-item hymn-card-fade-in" id="hymn_card_${h.num}" onclick="app.openHymnPlayer(${h.num})">
          <div class="hymn-card-left">
            <span class="hymn-num-badge">${h.num}장</span>
            <div class="hymn-info">
              <h4 class="hymn-title">${h.num}장. ${h.title}</h4>
              <span class="hymn-meta">${h.cat || '찬송'}</span>
            </div>
          </div>
          <div class="hymn-card-actions">
            <!-- 찬송가 보관(책갈피) 버튼 -->
            <button type="button" class="btn-hymn-action-icon btn-hymn-bookmark ${isSaved ? 'is-saved' : ''}" onclick="event.stopPropagation(); app.toggleHymnSave(${h.num})" title="${isSaved ? '보관 해제' : '찬송가 보관'}" aria-label="찬송가 보관">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            </button>
            <!-- 악보 보기 버튼 (간결하고 깔끔한 아이콘 버튼) -->
            <button type="button" class="btn-hymn-action-icon btn-hymn-play-action" title="악보 보기" aria-label="악보 보기">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
            </button>
          </div>
        </div>
      `;
      }).join('');

      subContainer.insertAdjacentHTML('beforeend', batchHtml);

      if (sentinel && sentinelText) {
        if (this.hymnRenderedCount >= total) {
          sentinel.style.display = 'none';
        } else {
          sentinel.style.display = 'flex';
          sentinelText.textContent = `찬송가 더 보기 (${this.hymnRenderedCount} / ${total}장)`;
        }
      }
    } finally {
      setTimeout(() => {
        this._isAppendingHymn = false;
      }, 50);
    }
  }

  setupHymnSentinelObserver() {
    if (this.hymnScrollObserver) {
      try { this.hymnScrollObserver.disconnect(); } catch (e) {}
      this.hymnScrollObserver = null;
    }
    const sentinel = document.getElementById('hymnScrollSentinel');
    if (!sentinel) return;

    if ('IntersectionObserver' in window) {
      try {
        this.hymnScrollObserver = new IntersectionObserver((entries) => {
          if (entries[0] && entries[0].isIntersecting) {
            this.appendNextHymnBatch(true);
          }
        }, {
          root: null,
          rootMargin: '0px 0px 600px 0px',
          threshold: 0
        });
        this.hymnScrollObserver.observe(sentinel);
      } catch (e) {
        console.warn('Hymn IntersectionObserver warning:', e);
      }
    }
  }

  initHymnScrollListener() {
    if (this._hymnScrollListenerAttached) return;
    this._hymnScrollListenerAttached = true;

    const checkTrigger = () => {
      const tabHymn = document.getElementById('tab-hymn');
      if (!tabHymn || !tabHymn.classList.contains('active')) return;
      const sentinel = document.getElementById('hymnScrollSentinel');
      if (!sentinel || sentinel.style.display === 'none') return;

      const rect = sentinel.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.top <= vh + 600) {
        this.appendNextHymnBatch(true);
      }
    };

    let ticking = false;
    const onScrollOrWheel = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        checkTrigger();
      });
    };

    window.addEventListener('scroll', onScrollOrWheel, { passive: true });
    window.addEventListener('wheel', onScrollOrWheel, { passive: true });
    window.addEventListener('touchmove', onScrollOrWheel, { passive: true });
    window.addEventListener('resize', onScrollOrWheel, { passive: true });
    document.addEventListener('scroll', onScrollOrWheel, { passive: true });
  }

  openHymnPlayer(hymnNum) {
    if (!Array.isArray(this.hymnsData)) return;
    const hymn = this.hymnsData.find(h => h.num === hymnNum);
    if (!hymn) return;

    this.currentHymnNum = hymnNum;

    const modal = document.getElementById('modalHymnPlayer');
    const numEl = document.getElementById('playerHymnNum');
    const titleEl = document.getElementById('playerHymnTitle');
    const themeEl = document.getElementById('playerHymnTheme');
    const curNumEl = document.getElementById('playerHymnCurNum');
    const sheetImg = document.getElementById('hymnSheetImg');
    const sheetBody = document.getElementById('hymnSheetBody');
    const header = document.querySelector('.hymn-sheet-modal-header');
    const footer = document.querySelector('.hymn-sheet-modal-footer');

    if (numEl) numEl.textContent = `새찬송가 ${hymn.num}장`;
    if (titleEl) titleEl.textContent = hymn.title;
    if (themeEl) themeEl.textContent = hymn.cat || '찬송';
    if (curNumEl) curNumEl.textContent = hymn.num;

    if (header) header.classList.remove('is-hidden');
    if (footer) footer.classList.remove('is-hidden');

    const pad = String(hymn.num).padStart(3, '0');
    if (sheetImg) {
      sheetImg.src = `assets/hymns/${pad}.jpg`;
      sheetImg.alt = `새찬송가 ${hymn.num}장 ${hymn.title} 악보`;
    }
    this.resetHymnZoom(false);
    this.updateHymnPlayerBookmarkBtn(hymn.num);

    if (sheetBody) {
      sheetBody.scrollTop = 0;
      sheetBody.scrollLeft = 0;
    }

    if (!this._hymnSwipeInit && sheetBody) {
      this._hymnSwipeInit = true;
      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let isPinching = false;
      let initialPinchDist = 0;
      let initialScale = 1.0;
      let wasMultiTouch = false;
      let multiTouchCooldown = false;
      let lastTapTime = 0;
      let panLastX = 0;
      let panLastY = 0;

      sheetBody.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 2) {
          isPinching = true;
          wasMultiTouch = true;
          multiTouchCooldown = true;
          initialScale = this.hymnZoomScale || 1.0;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          initialPinchDist = Math.hypot(dx, dy);
          return;
        }

        if (e.touches && e.touches.length === 1) {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          panLastX = e.touches[0].clientX;
          panLastY = e.touches[0].clientY;
          startTime = Date.now();
        }
      }, { passive: false });

      sheetBody.addEventListener('touchmove', (e) => {
        // ✌️ 두 손가락 핀치 줌 (부드러운 실시간 확대/축소)
        if (isPinching && e.touches && e.touches.length === 2) {
          if (e.cancelable) e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (initialPinchDist > 5) {
            const factor = dist / initialPinchDist;
            const targetScale = Math.max(1.0, Math.min(3.2, initialScale * factor));
            this.setHymnZoom(targetScale, false, true);
          }
          return;
        }

        // ☝️ 확대 상태(> 1.05배)에서의 한 손가락 패닝 이동
        if (e.touches && e.touches.length === 1 && (this.hymnZoomScale || 1.0) > 1.05) {
          if (e.cancelable) e.preventDefault();
          const currentX = e.touches[0].clientX;
          const currentY = e.touches[0].clientY;
          const deltaX = currentX - panLastX;
          const deltaY = currentY - panLastY;
          panLastX = currentX;
          panLastY = currentY;

          this.hymnPanX = (this.hymnPanX || 0) + deltaX;
          this.hymnPanY = (this.hymnPanY || 0) + deltaY;
          this.setHymnZoom(this.hymnZoomScale, false, true);
        }
      }, { passive: false });

      const onTouchEndOrCancel = (e) => {
        if (isPinching) {
          isPinching = false;
          setTimeout(() => {
            wasMultiTouch = false;
            multiTouchCooldown = false;
          }, 400);
          return;
        }

        if (wasMultiTouch || multiTouchCooldown) {
          return;
        }

        const currentScale = this.hymnZoomScale || 1.0;
        // 🌟 악보가 확대되어 있는 상태에서는 다음 곡/이전 곡 넘김을 일체 차단
        if (currentScale > 1.05) {
          return;
        }

        if (e.changedTouches && e.changedTouches.length === 1) {
          const diffX = e.changedTouches[0].clientX - startX;
          const diffY = e.changedTouches[0].clientY - startY;
          const duration = Date.now() - startTime;
          const absX = Math.abs(diffX);
          const absY = Math.abs(diffY);

          // 1) 아래로 스와이프 (Swipe down > 65px) -> 악보 뷰어 닫기
          if (diffY > 65 && absY > absX * 1.25) {
            this.closeHymnPlayer();
            return;
          }
          // 2) 좌/우 스와이프 (Swipe left/right > 50px) -> 다음 곡/이전 곡 (100% 정상 배율에서만 작동)
          if (absX > 50 && absX > absY * 1.25) {
            if (diffX < 0) {
              this.navHymn(1);
            } else {
              this.navHymn(-1);
            }
            return;
          }
          // 3) 탭 (더블 탭 확대/원래대로 토글, 단일 탭 상하단 바 표시/숨김)
          if (absX < 8 && absY < 8 && duration < 320) {
            const now = Date.now();
            if (now - lastTapTime < 320) {
              if (currentScale > 1.05) {
                this.resetHymnZoom(true);
              } else {
                this.setHymnZoom(1.7, true, true);
              }
              lastTapTime = 0;
            } else {
              lastTapTime = now;
              setTimeout(() => {
                if (Date.now() - lastTapTime >= 300 && lastTapTime !== 0) {
                  this.toggleHymnControls();
                }
              }, 300);
            }
          }
        }
      };

      sheetBody.addEventListener('touchend', onTouchEndOrCancel, { passive: true });
      sheetBody.addEventListener('touchcancel', onTouchEndOrCancel, { passive: true });
    }

    if (!this._hymnKeyInit) {
      this._hymnKeyInit = true;
      window.addEventListener('keydown', (e) => {
        const modal = document.getElementById('modalHymnPlayer');
        if (!modal || modal.classList.contains('hidden')) return;
        if (e.key === 'Escape') {
          this.closeHymnPlayer();
        } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          this.navHymn(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          this.navHymn(-1);
        }
      });
    }

    if (modal) modal.classList.remove('hidden');
  }

  toggleHymnControls() {
    const header = document.querySelector('.hymn-sheet-modal-header');
    const footer = document.querySelector('.hymn-sheet-modal-footer');
    if (header) header.classList.toggle('is-hidden');
    if (footer) footer.classList.toggle('is-hidden');
  }

  navHymn(delta) {
    if (!this.currentHymnNum) this.currentHymnNum = 1;
    let nextNum = this.currentHymnNum + delta;
    if (nextNum < 1) nextNum = 645;
    if (nextNum > 645) nextNum = 1;
    this.triggerHapticFeedback('light');
    this.openHymnPlayer(nextNum);
  }

  // 🔍 찬송가 악보 줌 & 패닝 정밀 엔진
  setHymnZoom(scale, smooth = true, clampPan = true) {
    const sheetImg = document.getElementById('hymnSheetImg');
    const wrap = document.getElementById('hymnSheetImgWrap');
    const badge = document.getElementById('btnHymnZoomBadge');
    const badgeText = document.getElementById('hymnZoomLevelText');

    let targetScale = Math.max(1.0, Math.min(3.2, scale));
    if (targetScale <= 1.02) {
      targetScale = 1.0;
      this.hymnPanX = 0;
      this.hymnPanY = 0;
    }
    this.hymnZoomScale = targetScale;

    if (clampPan && wrap && sheetImg) {
      const cw = wrap.clientWidth || 360;
      const ch = wrap.clientHeight || 500;
      const iw = (sheetImg.offsetWidth || cw * 0.9) * targetScale;
      const ih = (sheetImg.offsetHeight || ch * 0.8) * targetScale;
      const maxPanX = Math.max(0, (iw - cw) / 2 + 40);
      const maxPanY = Math.max(0, (ih - ch) / 2 + 60);

      this.hymnPanX = Math.max(-maxPanX, Math.min(maxPanX, this.hymnPanX || 0));
      this.hymnPanY = Math.max(-maxPanY, Math.min(maxPanY, this.hymnPanY || 0));
    }

    if (sheetImg) {
      sheetImg.style.transition = smooth ? 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
      sheetImg.style.transform = `translate3d(${this.hymnPanX || 0}px, ${this.hymnPanY || 0}px, 0) scale(${this.hymnZoomScale})`;
    }

    if (badgeText) {
      badgeText.textContent = `${Math.round(this.hymnZoomScale * 100)}%`;
    }
    if (badge) {
      badge.classList.toggle('is-zoomed', this.hymnZoomScale > 1.05);
    }
  }

  adjustHymnZoom(delta) {
    this.triggerHapticFeedback('light');
    const current = this.hymnZoomScale || 1.0;
    let next = Math.round((current + delta) * 10) / 10;
    if (next < 1.0) next = 1.0;
    if (next > 3.0) next = 3.0;
    this.setHymnZoom(next, true, true);
  }

  cycleHymnZoom() {
    this.triggerHapticFeedback('light');
    const current = this.hymnZoomScale || 1.0;
    let next = 1.0;
    if (current < 1.25) next = 1.4;
    else if (current < 1.65) next = 1.85;
    else if (current < 2.2) next = 2.4;
    else next = 1.0;
    this.setHymnZoom(next, true, true);
  }

  resetHymnZoom(smooth = true) {
    this.hymnPanX = 0;
    this.hymnPanY = 0;
    this.setHymnZoom(1.0, smooth, false);
  }

  toggleHymnSheetZoom() {
    this.cycleHymnZoom();
  }

  closeHymnPlayer() {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalHymnPlayer');
    if (modal) modal.classList.add('hidden');
    this.resetHymnZoom(false);
    const header = document.querySelector('.hymn-sheet-modal-header');
    const footer = document.querySelector('.hymn-sheet-modal-footer');
    if (header) header.classList.remove('is-hidden');
    if (footer) footer.classList.remove('is-hidden');
  }

  // ----------------------------------------------------
  // 새찬송가 즐겨찾기(보관함) 관리
  // ----------------------------------------------------
  getSavedHymnNums() {
    try {
      const raw = localStorage.getItem('calvary_saved_hymns');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  saveHymnNums(nums) {
    try {
      localStorage.setItem('calvary_saved_hymns', JSON.stringify(nums));
    } catch (e) {}
  }

  isHymnSaved(num) {
    return this.getSavedHymnNums().includes(num);
  }

  toggleHymnSave(num) {
    this.triggerHapticFeedback('light');
    let list = this.getSavedHymnNums();
    const idx = list.indexOf(num);
    const hymn = Array.isArray(this.hymnsData) ? this.hymnsData.find(h => h.num === num) : null;
    const title = hymn ? `${num}장 ${hymn.title}` : `${num}장 찬송가`;
    let isNowSaved = false;

    if (idx >= 0) {
      list.splice(idx, 1);
      isNowSaved = false;
      this.showToast(`'${title}' 보관함에서 해제되었습니다.`);
    } else {
      list.push(num);
      isNowSaved = true;
      this.showToast(`⭐ '${title}' 보관함에 저장되었습니다.`);
    }

    this.saveHymnNums(list);

    // 1. 찬송가 목록 카드 북마크 UI 동기화
    const cardBtn = document.querySelector(`#hymn_card_${num} .btn-hymn-bookmark`);
    if (cardBtn) {
      cardBtn.classList.toggle('is-saved', isNowSaved);
      const svg = cardBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isNowSaved ? 'currentColor' : 'none');
    }

    // 2. 전체화면 악보 모달 북마크 UI 동기화
    this.updateHymnPlayerBookmarkBtn(num);

    // 3. 상단 뱃지 및 보관함 탭 실시간 동기화
    this.updateHymnSavedHeaderCount();
    if (this.currentTab === 'saved') {
      this.renderSavedTabList();
    }
    if (this.isHymnSavedOnlyView) {
      const searchInput = document.getElementById('hymnSearchInput');
      const keyword = searchInput ? searchInput.value : '';
      this.renderHymnList(keyword, this.currentHymnCat || 'all');
    }
  }

  toggleCurrentHymnSave() {
    if (this.currentHymnNum) {
      this.toggleHymnSave(this.currentHymnNum);
    }
  }

  updateHymnPlayerBookmarkBtn(num) {
    const btn = document.getElementById('btnHymnSheetBookmark');
    const icon = document.getElementById('iconHymnSheetBookmark');
    if (!btn) return;
    const isSaved = this.isHymnSaved(num);
    btn.classList.toggle('is-saved', isSaved);
    btn.setAttribute('title', isSaved ? '보관 해제' : '찬송가 보관');
    if (icon) {
      icon.setAttribute('fill', isSaved ? 'currentColor' : 'none');
    }
  }

  // ----------------------------------------------------
  // 홈 화면 추가 (PWA 앱 설치 안내 모달)
  // ----------------------------------------------------
  openInstallPrompt() {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalPwaInstallGuide');
    if (modal) modal.classList.remove('hidden');
  }

  closeInstallPrompt() {
    const modal = document.getElementById('modalPwaInstallGuide');
    if (modal) modal.classList.add('hidden');
  }

  // ----------------------------------------------------
  // ✨ 처음 접속 사용자 웰컴 인트로 & 전체 메뉴 안내 모달
  // ----------------------------------------------------
  checkWelcomeIntroPrompt() {
    try {
      const seen = localStorage.getItem('calvary_welcome_guide_seen');
      if (!seen) {
        this.openWelcomeIntro('features');
      }
    } catch (e) {}
  }

  openWelcomeIntro(defaultTab = 'features') {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalWelcomeIntro');
    if (modal) {
      this.switchWelcomeIntroTab(defaultTab);
      modal.classList.remove('hidden');
    }
  }

  closeWelcomeIntro(saveSeen = false) {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalWelcomeIntro');
    if (modal) {
      modal.classList.add('hidden');
    }
    const chk = document.getElementById('chkWelcomeDontShowAgain');
    if (saveSeen || (chk && chk.checked)) {
      try {
        localStorage.setItem('calvary_welcome_guide_seen', 'true');
      } catch (e) {}
    }
  }

  switchWelcomeIntroTab(tabName) {
    this.triggerHapticFeedback('light');
    const btnFeatures = document.getElementById('btnWelcomeTabFeatures');
    const btnInstall = document.getElementById('btnWelcomeTabInstall');
    const panelFeatures = document.getElementById('welcomePanelFeatures');
    const panelInstall = document.getElementById('welcomePanelInstall');

    if (tabName === 'install') {
      if (btnFeatures) {
        btnFeatures.classList.remove('active');
        btnFeatures.setAttribute('aria-selected', 'false');
      }
      if (btnInstall) {
        btnInstall.classList.add('active');
        btnInstall.setAttribute('aria-selected', 'true');
      }
      if (panelFeatures) panelFeatures.classList.add('hidden');
      if (panelInstall) panelInstall.classList.remove('hidden');
    } else {
      if (btnFeatures) {
        btnFeatures.classList.add('active');
        btnFeatures.setAttribute('aria-selected', 'true');
      }
      if (btnInstall) {
        btnInstall.classList.remove('active');
        btnInstall.setAttribute('aria-selected', 'false');
      }
      if (panelFeatures) panelFeatures.classList.remove('hidden');
      if (panelInstall) panelInstall.classList.add('hidden');
    }
  }

  // ----------------------------------------------------
  // 🌿 말씀묵상 탭 핸들러 (성가대앱 100% 동일 엔진 & Solar/EXAONE 모델 연동)
  // ----------------------------------------------------
  selectTabMedPreset(btnEl) {
    this.triggerHapticFeedback('light');
    const wrap = document.getElementById('tabMedPresetsWrap');
    if (wrap) {
      wrap.querySelectorAll('.bible-preset-btn').forEach(b => b.classList.remove('active'));
    }
    btnEl.classList.add('active');
    const input = document.getElementById('tabMeditationInput');
    const query = btnEl.getAttribute('data-query') || btnEl.textContent.trim();
    if (input) {
      input.value = query;
    }
    this.updateTabMedInputClearBtn();
    this.submitTabMeditation();
  }

  fillMeditationPrompt(prompt) {
    const ta = document.getElementById('tabMeditationInput');
    if (ta) {
      ta.value = prompt;
      ta.focus();
    }
    this.updateTabMedInputClearBtn();
  }

  updateTabMedInputClearBtn() {
    const input = document.getElementById('tabMeditationInput');
    const clearBtn = document.getElementById('btnTabMedInputClear');
    if (!input || !clearBtn) return;
    if (input.value && input.value.trim().length > 0) {
      clearBtn.classList.remove('hidden');
    } else {
      clearBtn.classList.add('hidden');
    }
  }

  clearTabMeditationInput() {
    this.triggerHapticFeedback('light');
    const input = document.getElementById('tabMeditationInput');
    const clearBtn = document.getElementById('btnTabMedInputClear');
    if (input) {
      input.value = '';
      input.focus();
    }
    if (clearBtn) clearBtn.classList.add('hidden');
    document.querySelectorAll('#tabMedPresetsWrap .bible-preset-btn').forEach(b => b.classList.remove('active'));
  }

  resetTabMeditation() {
    this.triggerHapticFeedback('light');
    const input = document.getElementById('tabMeditationInput');
    const clearBtn = document.getElementById('btnTabMedInputClear');
    const resultCard = document.getElementById('tabMedResultCard');
    const verifiedBox = document.getElementById('tabMedVerifiedBox');
    const resultContent = document.getElementById('tabMedResultContent');

    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }

    if (input) {
      input.value = '';
    }
    if (clearBtn) clearBtn.classList.add('hidden');
    document.querySelectorAll('#tabMedPresetsWrap .bible-preset-btn').forEach(b => b.classList.remove('active'));

    if (resultCard) {
      resultCard.classList.add('hidden');
    }
    if (verifiedBox) {
      verifiedBox.classList.add('hidden');
      verifiedBox.innerHTML = '';
    }
    if (resultContent) {
      resultContent.textContent = '';
    }

    this.activeTabMedVerse = null;

    // 입력창으로 부드럽게 스크롤 & 포커스
    const formCard = document.querySelector('.meditation-form-card') || input;
    if (formCard) {
      formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (input) {
      setTimeout(() => {
        try { input.focus(); } catch (e) {}
      }, 250);
    }
    this.showToast('새로운 말씀 묵상을 시작합니다.');
  }

  async submitTabMeditation() {
    this.triggerHapticFeedback('light');
    const input = document.getElementById('tabMeditationInput');
    const btn = document.getElementById('btnTabMedSubmit');
    const resultCard = document.getElementById('tabMedResultCard');
    const verifiedBox = document.getElementById('tabMedVerifiedBox');
    const resultContent = document.getElementById('tabMedResultContent');
    if (!input || !resultCard || !resultContent) return;

    let userSituation = input.value.trim();
    if (!userSituation) {
      // 아무것도 입력하지 않고 '시작하기'를 누른 경우 에러로 막지 않고 기본 은혜로운 묵상 주제로 자동 선택
      userSituation = '마음이 지치고 평안과 쉼이 필요합니다.';
      input.value = userSituation;
      const firstPreset = document.querySelector('#tabMedPresetsWrap .bible-preset-btn');
      if (firstPreset) firstPreset.classList.add('active');
    }

    if (btn) {
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.innerHTML = `<span>✨ 말씀 묵상 작성 중<span class="btn-dots-wave"><span>.</span><span>.</span><span>.</span></span></span>`;
    }
    resultCard.classList.remove('hidden');

    const fallbackVerse = this.findVerifiedVerseForSituation(userSituation);
    this.activeTabMedVerse = fallbackVerse;

    // 🌟 사용자의 기도제목 상황에 꼭 맞는 추천 성구를 시작 즉시 화면 상단에 아름답게 노출 (빈 상자 노출 원천 방지)
    const renderVerifiedBox = (ref, text, tag = '기도 맞춤 성구') => {
      if (!verifiedBox) return;
      verifiedBox.classList.remove('hidden');
      verifiedBox.innerHTML = `
        <div class="bible-verified-header">
          <span class="bible-verified-ref">${ref}</span>
          <span class="bible-verified-tag">${tag}</span>
        </div>
        <div class="bible-verified-quote">“${text}”</div>
      `;
    };

    renderVerifiedBox(fallbackVerse.ref, fallbackVerse.text, '기도 맞춤 성구');

    const prompt = `성도의 기도제목 및 마음 상태: ${userSituation}

[필수 작성 규칙]
1. 반드시 첫 번째 줄에 [추천성구] 성경권명 장:절 (예: [추천성구] 빌립보서 4:6-7) 형식으로 한 줄만 적으십시오.
2. 둘째 줄부터 [말씀 묵상]과 [함께 드리는 기도]를 작성하십시오.

[추천성구] 성경책이름 장:절
[말씀 묵상]
(성도의 무거운 마음을 위로하고 회복시키는 깊고 은혜로운 묵상 3~4문장)

[함께 드리는 기도]
(성도의 상황을 감싸안으며 하늘의 평강과 승리를 간구하는 기도 3~4문장, "예수님의 이름으로 기도드립니다. 아멘."으로 마침)`;

    const fallbackText = `[말씀 묵상]
${fallbackVerse.deepMeditation || fallbackVerse.meditation}

[함께 드리는 기도]
${fallbackVerse.prayer || `사랑과 은혜의 하나님 아버지, ${fallbackVerse.ref} 말씀의 약속을 의지하여 기도하오니 제 마음에 하늘의 평안과 선한 응답을 허락하여 주옵소서. 예수님의 이름으로 기도드립니다. 아멘.`}`;

    let verseUpdatedByAi = false;
    const onRefDetected = async (aiRefStr) => {
      if (verseUpdatedByAi) return;
      if (!aiRefStr) return;
      const lookupResult = await this.lookupBibleVerse(aiRefStr);
      if (lookupResult && lookupResult.found && lookupResult.text) {
        verseUpdatedByAi = true;
        this.activeTabMedVerse = { ref: lookupResult.ref, text: lookupResult.text };
        renderVerifiedBox(lookupResult.ref, lookupResult.text, '개역개정');
      }
    };

    setTimeout(() => {
      try {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (e) {}
    }, 80);

    try {
      await this.streamExaoneToElement(prompt, resultContent, fallbackText, onRefDetected);
    } catch (err) {
      renderVerifiedBox(fallbackVerse.ref, fallbackVerse.text, '기도 맞춤 성구');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.innerHTML = `<span id="btnTabMedSubmitLabel">✨ 말씀 묵상 시작하기</span>`;
      }
      setTimeout(() => {
        try {
          resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } catch (e) {}
      }, 120);
    }
  }

  generateCardFromTabMed() {
    if (!this.activeTabMedVerse) return;
    const resultContent = document.getElementById('tabMedResultContent');
    let rawMeditation = '';
    if (resultContent) {
      const text = resultContent.innerText || '';
      const match = text.match(/\[말씀 묵상\]([\s\S]*?)(?:\[함께 드리는 기도\]|$)/);
      rawMeditation = (match ? match[1] : text).trim();
    }

    const { ref, text } = this.activeTabMedVerse;
    const m = ref.match(/^(.+?)\s*(\d+):(\d+)/);
    const book = m ? m[1].trim() : '시편';
    const chapter = m ? parseInt(m[2], 10) : 1;
    const verse = m ? parseInt(m[3], 10) : 1;

    this.selectedVerseData = { book, chapter, verse, text, contextMeditation: rawMeditation };
    this.generateSelectedVerseImage();
  }

  async copyTabMeditationResult(btnEl) {
    this.triggerHapticFeedback('light');
    const resultContent = document.getElementById('tabMedResultContent');
    if (!resultContent) return;
    const v = this.activeTabMedVerse;
    const verseHeader = v ? `"${v.text}"\n— ${v.ref} (개역개정) —\n\n` : '';
    const text = `[말씀 묵상과 기도]\n\n${verseHeader}${resultContent.innerText.trim()}`;
    
    // 클립보드 실제 복사 실행
    await this.copyToClipboard(text);

    // 복사 완료 즉각 시각적 피드백 제공
    const btn = (btnEl instanceof HTMLElement) ? btnEl : (document.querySelector('#tabMedResultCard .btn-tab-med-copy') || document.querySelector('#tabMedResultCard .btn-bible-sheet-copy'));
    if (btn) {
      const origHtml = btn.innerHTML;
      btn.classList.add('is-copied');
      btn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>복사 완료!</span>
      `;
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = origHtml;
      }, 2200);
    }
    this.showToast('말씀과 기도문이 복사되었습니다.');
  }

  // ----------------------------------------------------
  // 보관함 탭 렌더링
  // ----------------------------------------------------
  setSavedTabFilter(filter = 'all') {
    this.triggerHapticFeedback('light');
    this.currentSavedFilter = filter;
    document.querySelectorAll('#tab-saved .saved-segment-btn').forEach(btn => btn.classList.remove('active'));
    const btnMap = {
      all: 'segSavedAll',
      verse: 'segSavedVerse',
      card: 'segSavedCard',
      hymn: 'segSavedHymn'
    };
    const targetBtn = document.getElementById(btnMap[filter]);
    if (targetBtn) targetBtn.classList.add('active');
    this.renderSavedTabList();
  }

  async renderSavedTabList() {
    const listEl = document.getElementById('savedTabListContainer');
    const totalBadge = document.getElementById('savedTabCountBadge');
    if (!listEl) return;

    const filter = this.currentSavedFilter || 'all';
    const savedVerses = this.getSavedVerseRefs();
    const savedCards = this.getSavedCardRefs();
    const savedHymns = this.getSavedHymnNums();

    const verseCount = savedVerses.length;
    const cardCount = savedCards.length;
    const hymnCount = savedHymns.length;
    const totalCount = verseCount + cardCount + hymnCount;

    // 상단 및 세그먼트 카운트 뱃지 동기화
    if (totalBadge) totalBadge.textContent = `전체 ${totalCount}`;
    const badgeAll = document.getElementById('segBadgeAll');
    const badgeVerse = document.getElementById('segBadgeVerse');
    const badgeCard = document.getElementById('segBadgeCard');
    const badgeHymn = document.getElementById('segBadgeHymn');
    if (badgeAll) badgeAll.textContent = String(totalCount);
    if (badgeVerse) badgeVerse.textContent = String(verseCount);
    if (badgeCard) badgeCard.textContent = String(cardCount);
    if (badgeHymn) badgeHymn.textContent = String(hymnCount);

    let activeCount = 0;
    if (filter === 'all') activeCount = totalCount;
    else if (filter === 'verse') activeCount = verseCount;
    else if (filter === 'card') activeCount = cardCount;
    else if (filter === 'hymn') activeCount = hymnCount;

    if (activeCount === 0) {
      let emptyMsg = '';
      let btnLabel = '';
      let btnAction = '';
      if (filter === 'verse') {
        emptyMsg = '보관된 성경말씀이 없습니다.<br>성경통독에서 마음에 와닿는 구절을 터치하여 <strong>[보관]</strong>해 보세요.';
        btnLabel = '성경 읽으러 가기';
        btnAction = "app.switchTab('bible')";
      } else if (filter === 'card') {
        emptyMsg = '보관된 말씀카드가 없습니다.<br>말씀카드에서 <strong>[아멘 · 보관]</strong>을 눌러 은혜를 모아보세요.';
        btnLabel = '말씀카드 둘러보기';
        btnAction = "app.openBibleReelsModal('ALL')";
      } else if (filter === 'hymn') {
        emptyMsg = '보관된 찬송가가 없습니다.<br>새찬송가 목록이나 악보에서 북마크 아이콘을 눌러보세요.';
        btnLabel = '새찬송가 보러 가기';
        btnAction = "app.switchTab('hymn')";
      } else {
        emptyMsg = '보관함이 비어 있습니다.<br>은혜로운 말씀 구절과 카드, 즐겨 부르는 찬양을 보관해 보세요.';
        btnLabel = '성경 읽으러 가기';
        btnAction = "app.switchTab('bible')";
      }

      listEl.innerHTML = `
        <div class="saved-empty-state">
          <div class="saved-empty-icon-wrap">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <p class="saved-empty-title">보관된 항목이 없습니다</p>
          <p class="saved-empty-desc">${emptyMsg}</p>
          <button type="button" class="btn-theme-select active" style="margin: 0 auto; padding: 8px 18px; font-size: 13px; border-radius: 9999px; cursor: pointer;" onclick="${btnAction}">
            <span>${btnLabel}</span>
          </button>
        </div>
      `;
      return;
    }

    // 성경 전체 데이터베이스 로드 보장 (구절 본문 표시용)
    if ((filter === 'all' || filter === 'verse') && verseCount > 0 && !this.bibleFullDb) {
      try { await this.loadBibleFullDb(); } catch (e) {}
    }

    let html = '';

    // 1) 성경말씀 카드 렌더러
    const renderVerseCards = () => {
      return savedVerses.map(ref => {
        const parsed = this.parseBibleReference(ref);
        let text = '';
        let displayRef = ref;
        if (parsed) {
          const unit = this.getBibleChapterUnit(parsed.book);
          displayRef = `${parsed.book} ${parsed.chapter}${unit} ${parsed.start}절`;
          if (this.bibleFullDb && this.bibleFullDb[parsed.book] && this.bibleFullDb[parsed.book][parsed.chapter - 1]) {
            text = this.bibleFullDb[parsed.book][parsed.chapter - 1][parsed.start - 1] || '';
          }
        }
        if (!text) {
          const reelItem = (window.BIBLE_REELS_DATA || []).find(r => r.ref === ref);
          if (reelItem) text = reelItem.text;
        }
        const b = parsed ? parsed.book : '시편';
        const ch = parsed ? parsed.chapter : 1;
        const vs = parsed ? parsed.start : 1;
        const safeRef = ref.replace(/'/g, "\\'");

        return `
          <div class="saved-card-item" onclick="app.openBibleReaderFromSaved('${b}', ${ch}, ${vs})">
            <div class="saved-card-top">
              <div class="saved-card-title-group">
                <span class="saved-card-ref">${displayRef}</span>
              </div>
              <button type="button" class="btn-saved-delete" onclick="event.stopPropagation(); app.removeVerseBookmark('${safeRef}')" title="보관 해제" aria-label="보관 해제">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="saved-card-content">${text ? `"${text}"` : '성경 본문으로 이동하여 읽기'}</div>
            <div class="saved-card-footer">
              <span class="saved-card-meta">개역개정</span>
              <span class="saved-card-action-hint">
                본문 읽기
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </span>
            </div>
          </div>
        `;
      }).join('');
    };

    // 2) 말씀카드 렌더러
    const renderCardCards = () => {
      const pool = window.BIBLE_REELS_DATA || [];
      return savedCards.map(ref => {
        const item = pool.find(r => r.ref === ref) || { ref, text: '은혜로운 말씀 카드입니다.', themeLabel: '말씀' };
        const safeRef = ref.replace(/'/g, "\\'");
        return `
          <div class="saved-card-item" onclick="app.openBibleReelByRef('${safeRef}')">
            <div class="saved-card-top">
              <div class="saved-card-title-group">
                <span class="saved-theme-tag">${item.themeLabel || '은혜'}</span>
                <span class="saved-card-ref">${item.ref}</span>
              </div>
              <button type="button" class="btn-saved-delete" onclick="event.stopPropagation(); app.removeCardBookmark('${safeRef}')" title="보관 해제" aria-label="보관 해제">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="saved-card-content">"${item.text}"</div>
            ${item.meditation ? `<div class="saved-card-meditation">${item.meditation}</div>` : ''}
            <div class="saved-card-footer">
              <span class="saved-card-meta">말씀카드</span>
              <span class="saved-card-action-hint">
                카드 묵상
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </span>
            </div>
          </div>
        `;
      }).join('');
    };

    // 3) 찬송가 렌더러
    const renderHymnCards = () => {
      return savedHymns.map(num => {
        const h = Array.isArray(this.hymnsData) ? this.hymnsData.find(item => item.num === num) : null;
        const title = h ? h.title : '';
        const cat = h ? (h.cat || '찬송') : '찬송';
        return `
          <div class="saved-card-item" onclick="app.openHymnPlayer(${num})">
            <div class="saved-card-top">
              <div class="saved-card-title-group">
                <span class="saved-hymn-num-tag">${num}장</span>
                <span class="saved-card-ref">${title}</span>
              </div>
              <button type="button" class="btn-saved-delete" onclick="event.stopPropagation(); app.toggleHymnSave(${num})" title="보관 해제" aria-label="보관 해제">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="saved-card-footer" style="margin-top: 2px;">
              <span class="saved-card-meta">${cat}</span>
              <span class="saved-card-action-hint">
                악보 보기
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </span>
            </div>
          </div>
        `;
      }).join('');
    };

    if (filter === 'all') {
      if (verseCount > 0) {
        html += `<div class="saved-section-header"><span class="saved-section-title">성경말씀</span><span class="saved-section-count">${verseCount}</span></div>`;
        html += renderVerseCards();
      }
      if (cardCount > 0) {
        html += `<div class="saved-section-header"><span class="saved-section-title">말씀카드</span><span class="saved-section-count">${cardCount}</span></div>`;
        html += renderCardCards();
      }
      if (hymnCount > 0) {
        html += `<div class="saved-section-header"><span class="saved-section-title">새찬송가</span><span class="saved-section-count">${hymnCount}</span></div>`;
        html += renderHymnCards();
      }
    } else if (filter === 'verse') {
      html = renderVerseCards();
    } else if (filter === 'card') {
      html = renderCardCards();
    } else if (filter === 'hymn') {
      html = renderHymnCards();
    }

    listEl.innerHTML = html;
  }

  openBibleReaderFromSaved(book, chapter, verse = 1) {
    this.switchTab('bible');
    this.openBibleReader(book, chapter, verse, null, true);
  }

  openBibleReelByRef(ref) {
    this.triggerHapticFeedback('light');
    this.openBibleReelsModal('saved');
    setTimeout(() => {
      const track = document.getElementById('bibleReelsTrack');
      if (!track) return;
      const slides = track.querySelectorAll('.bible-reel-slide');
      for (let i = 0; i < slides.length; i++) {
        if (slides[i].dataset.ref === ref) {
          track.scrollTop = i * track.clientHeight;
          break;
        }
      }
    }, 120);
  }

  removeVerseBookmark(ref) {
    this.triggerHapticFeedback('light');
    let list = this.getSavedVerseRefs().filter(r => r !== ref);
    this.saveVerseRefs(list);
    let meta = this.getSavedVerseMeta();
    delete meta[ref];
    this.saveVerseMeta(meta);
    this.renderSavedTabList();
    this.syncSelectedVerseSaveButton();
    this.showToast(`[${ref}] 성경말씀 보관이 해제되었습니다.`);
  }

  removeCardBookmark(ref) {
    this.triggerHapticFeedback('light');
    let list = this.getSavedCardRefs().filter(r => r !== ref);
    this.saveCardRefs(list);
    let meta = this.getSavedCardMeta();
    delete meta[ref];
    this.saveCardMeta(meta);
    this.renderSavedTabList();
    this.showToast(`[${ref}] 말씀카드 보관이 해제되었습니다.`);
  }

  // ----------------------------------------------------
  // 모달 헬퍼
  // ----------------------------------------------------
  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  async copyToClipboard(text, customToastMsg) {
    if (!text) return false;
    let success = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        success = true;
      }
    } catch (err) {
      console.warn('navigator.clipboard failed, trying fallback execCommand', err);
    }

    if (!success) {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.width = '2em';
        textArea.style.height = '2em';
        textArea.style.padding = '0';
        textArea.style.border = 'none';
        textArea.style.outline = 'none';
        textArea.style.boxShadow = 'none';
        textArea.style.background = 'transparent';
        textArea.setAttribute('readonly', '');
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        textArea.setSelectionRange(0, 99999);
        success = document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (e) {
        console.error('execCommand copy fallback failed:', e);
      }
    }

    if (customToastMsg) {
      this.showToast(customToastMsg);
    }
    return success;
  }

  showToast(msg, duration = 2500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ----------------------------------------------------
  // Choir Pitch Pipe & Bible Methods (100% 원본 이식)
  // ----------------------------------------------------

  unlockMobileAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    // 모바일 브라우저 절전/전환으로 인해 closed 되었거나 인스턴스가 없으면 즉시 신규 생성
    if (!this.pitchAudioCtx || this.pitchAudioCtx.state === 'closed') {
      try {
        this.pitchAudioCtx = new AudioCtx();
        this.isAudioHardwareUnlocked = false;
      } catch (e) {
        return null;
      }
    }

    // 1. iOS 15+ AudioSession API를 미디어 재생(playback) 모드로 설정하여 무음 스위치 우회
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (e) {}
    }

    if (this.pitchAudioCtx) {
      if (this.pitchAudioCtx.state === 'suspended') {
        try {
          this.pitchAudioCtx.resume().catch(() => {});
        } catch (e) {}
      }

      // 최초 1회 하드웨어 무음 버퍼 결합 (오디오 출력단 깨우기)
      if (!this.isAudioHardwareUnlocked) {
        this.isAudioHardwareUnlocked = true;

        try {
          const buf = this.pitchAudioCtx.createBuffer(1, 1, 22050);
          const src = this.pitchAudioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(this.pitchAudioCtx.destination);
          src.start(0);
        } catch (e) {}
      }
    }

    return this.pitchAudioCtx;
  }

  initPitchAudioContext() {
    return this.unlockMobileAudio();
  }

  resetAllPracticeHelpers() {
    this.stopCurrentPitchVoice(0.05);
  }

  openPitchPipeModal() {
    this.resetAllPracticeHelpers();
    const ctx = this.unlockMobileAudio();
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume().catch(() => {}); } catch(e) {}
    }
    this.openModal('modalPitchPipe');
    this.updatePitchOctaveLabels();
    this.updatePitchDisplay(0, 4);
    this.triggerHapticFeedback('light');
  }

  closePitchPipeModal() {
    this.stopCurrentPitchVoice(0.1);
    this.closeModal('modalPitchPipe');
    this.triggerHapticFeedback('light');
  }

  setPitchTimbre(timbre) {
    if (timbre !== 'piano' && timbre !== 'organ') return;
    this.pitchState.timbre = timbre;
    const btnPiano = document.getElementById('btnTimbrePiano');
    const btnOrgan = document.getElementById('btnTimbreOrgan');
    if (btnPiano) btnPiano.classList.toggle('active', timbre === 'piano');
    if (btnOrgan) btnOrgan.classList.toggle('active', timbre === 'organ');

    const timbreIndicator = document.getElementById('pitchTimbreIndicator');
    if (timbreIndicator) {
      timbreIndicator.textContent = timbre === 'piano' ? '🎹 맑은 피아노' : '⛪ 파이프 오르간';
    }
  }

  shiftPitchOctave(delta) {
    const nextOctave = Math.max(2, Math.min(5, (this.pitchState.octave || 4) + delta));
    if (nextOctave === this.pitchState.octave) return;
    this.pitchState.octave = nextOctave;
    this.updatePitchOctaveLabels();

    const activeIdx = this.pitchState.activeKeyIndex !== null ? this.pitchState.activeKeyIndex : 0;
    this.updatePitchDisplay(activeIdx, nextOctave);
  }

  updatePitchOctaveLabels() {
    const oct = this.pitchState.octave || 4;
    for (let i = 0; i <= 12; i++) {
      const el = document.getElementById(`lbl_eng_${i}`);
      if (!el) continue;
      const note = this.pitchNotes[i];
      const keyOct = (i === 12) ? oct + 1 : oct;
      el.textContent = `${note.eng}${keyOct}`;
    }

    const octBadge = document.getElementById('pitchCurrentOctaveLabel');
    if (octBadge) {
      let desc = `${oct} 옥타브`;
      if (oct === 4) desc = '4 옥타브 (가온 보통)';
      else if (oct === 3) desc = '3 옥타브 (남성/테너)';
      else if (oct === 2) desc = '2 옥타브 (베이스 저음)';
      else if (oct === 5) desc = '5 옥타브 (여성 고음)';
      octBadge.textContent = desc;
    }

    const btnDown = document.getElementById('btnOctaveDown');
    const btnUp = document.getElementById('btnOctaveUp');
    if (btnDown) btnDown.disabled = (oct <= 2);
    if (btnUp) btnUp.disabled = (oct >= 5);
  }

  calculateNoteFrequency(semitoneIndex, octave) {
    const midiNumber = (octave + 1) * 12 + semitoneIndex;
    const freq = 440 * Math.pow(2, (midiNumber - 69) / 12);
    return Math.round(freq * 100) / 100;
  }

  updatePitchDisplay(noteIndex, octave, customKo = null) {
    const note = this.pitchNotes[noteIndex] || this.pitchNotes[0];
    const keyOct = (noteIndex === 12) ? octave + 1 : octave;
    const freq = this.calculateNoteFrequency(noteIndex, octave);

    const elKo = document.getElementById('pitchNoteKorean');
    const elEng = document.getElementById('pitchNoteEnglish');
    const elFreq = document.getElementById('pitchFreqValue');

    let koText = customKo || note.ko || note.name;
    if (!customKo) {
      if (noteIndex === 0 && octave === 4) koText = '가온 도';
      else if (noteIndex === 0 && octave === 3) koText = '낮은 도';
      else if (noteIndex === 0 && octave === 2) koText = '아주 낮은 도';
      else if (noteIndex === 0 && octave === 5) koText = '높은 도';
      else if (noteIndex === 9 && octave === 4) koText = '라 (표준음)';
      else if (noteIndex === 12) koText = '높은 도';
    }

    if (elKo) elKo.textContent = koText;
    if (elEng) elEng.innerHTML = `${note.eng}${keyOct} <span class="pitch-octave-tag" id="pitchOctaveTag">${keyOct} 옥타브</span>`;
    if (elFreq) elFreq.innerHTML = `${freq.toFixed(2)} <span class="freq-unit">Hz</span>`;
  }

  setSoundWaveActive(isActive) {
    const wave = document.getElementById('pitchSoundWave');
    const screen = document.getElementById('pitchDisplayScreen');
    if (wave) wave.classList.toggle('is-sounding', isActive);
    if (screen) screen.classList.toggle('is-active', isActive);
  }

  playPartPreset(partKey) {
    this.unlockMobileAudio();

    document.querySelectorAll('.pitch-chip').forEach(c => c.classList.remove('is-active-preset'));
    const chip = document.getElementById(`chip_${partKey}`);
    if (chip) chip.classList.add('is-active-preset');

    let targetOctave = 4;
    let targetIndex = 0;
    let customLabel = '';

    switch (partKey) {
      case 'soprano':
        targetOctave = 4;
        targetIndex = 12; // C5 (523.25 Hz)
        customLabel = '소프라노 (높은 도)';
        break;
      case 'alto':
        targetOctave = 4;
        targetIndex = 9; // A4 (440.00 Hz)
        customLabel = '알토 (라)';
        break;
      case 'tenor':
        targetOctave = 4;
        targetIndex = 0; // C4 (261.63 Hz)
        customLabel = '테너 (가온 도)';
        break;
      case 'bass':
        targetOctave = 3;
        targetIndex = 0; // C3 (130.81 Hz)
        customLabel = '베이스 (낮은 도)';
        break;
      case 'ref440':
      default:
        targetOctave = 4;
        targetIndex = 9; // A4 (440.00 Hz)
        customLabel = '표준 기준음 (라)';
        break;
    }

    this.pitchState.octave = targetOctave;
    this.updatePitchOctaveLabels();
    this.updatePitchDisplay(targetIndex, targetOctave, customLabel);

    this.triggerHapticFeedback('light');
    this.playPitchNoteTone(targetIndex, targetOctave, 2.4);

    setTimeout(() => {
      if (chip) chip.classList.remove('is-active-preset');
    }, 2400);
  }

  handlePianoKeyStart(index, event) {
    // 모바일 터치와 데스크톱 마우스 중복 호출 방지 (touch-action: none 적용)
    if (event) {
      if (event.type === 'touchstart') {
        this.lastPianoTouchTime = Date.now();
      } else if (event.type === 'mousedown') {
        if (this.lastPianoTouchTime && (Date.now() - this.lastPianoTouchTime < 500)) {
          return;
        }
      }
    }
    this.triggerHapticFeedback('light'); // 📳 피치 건반 타건감 햅틱 피드백
    this.unlockMobileAudio();
    const oct = this.pitchState.octave || 4;
    this.updatePitchDisplay(index, oct);
    this.pitchState.pressStartTime = Date.now();
    this.startPitchVoice(index, oct);

    const onEndHandler = () => {
      window.removeEventListener('mouseup', onEndHandler);
      window.removeEventListener('touchend', onEndHandler);
      window.removeEventListener('touchcancel', onEndHandler);
      this.handlePianoKeyEnd(index);
    };
    window.addEventListener('mouseup', onEndHandler);
    window.addEventListener('touchend', onEndHandler);
    window.addEventListener('touchcancel', onEndHandler);
  }

  handlePianoKeyEnd(index) {
    const elapsed = Date.now() - (this.pitchState.pressStartTime || 0);
    const minHoldMs = 700; // 어쿠스틱 피아노의 자연스러운 최소 울림 시간 (0.7초)
    if (elapsed < minHoldMs) {
      const remaining = minHoldMs - elapsed;
      if (this.pitchState.releaseTimer) clearTimeout(this.pitchState.releaseTimer);
      this.pitchState.releaseTimer = setTimeout(() => {
        this.stopCurrentPitchVoice();
      }, remaining);
    } else {
      this.stopCurrentPitchVoice();
    }
  }

  playPitchNoteTone(index, octave, duration = 2.4) {
    this.stopCurrentPitchVoice();
    const ctx = this.unlockMobileAudio();
    if (!ctx) return;

    const playFn = () => {
      const freq = this.calculateNoteFrequency(index, octave);
      const voice = this.synthesizeTone(freq, this.pitchState.timbre, duration, ctx);
      if (!voice) return;

      this.pitchState.activeVoice = voice;
      this.pitchState.activeKeyIndex = index;
      this.highlightPianoKey(index, true);
      this.setSoundWaveActive(true);

      if (this.pitchState.safetyTimer) clearTimeout(this.pitchState.safetyTimer);
      this.pitchState.safetyTimer = setTimeout(() => {
        this.highlightPianoKey(index, false);
        this.setSoundWaveActive(false);
        this.pitchState.activeVoice = null;
        this.pitchState.activeKeyIndex = null;
      }, duration * 1000 + 100);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(playFn).catch(playFn);
    } else {
      playFn();
    }
  }

  startPitchVoice(index, octave) {
    this.stopCurrentPitchVoice();
    const ctx = this.unlockMobileAudio();
    if (!ctx) return;

    const startFn = () => {
      const freq = this.calculateNoteFrequency(index, octave);
      const voice = this.synthesizeTone(freq, this.pitchState.timbre, null, ctx);
      if (!voice) return;

      this.pitchState.activeVoice = voice;
      this.pitchState.activeKeyIndex = index;
      this.highlightPianoKey(index, true);
      this.setSoundWaveActive(true);

      if (this.pitchState.safetyTimer) clearTimeout(this.pitchState.safetyTimer);
      this.pitchState.safetyTimer = setTimeout(() => {
        this.stopCurrentPitchVoice();
      }, 8000);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(startFn).catch(startFn);
    } else {
      startFn();
    }
  }

  stopCurrentPitchVoice() {
    if (this.pitchState.safetyTimer) {
      clearTimeout(this.pitchState.safetyTimer);
      this.pitchState.safetyTimer = null;
    }
    if (this.pitchState.releaseTimer) {
      clearTimeout(this.pitchState.releaseTimer);
      this.pitchState.releaseTimer = null;
    }
    if (this.pitchState.activeVoice) {
      try {
        if (typeof this.pitchState.activeVoice.stop === 'function') {
          this.pitchState.activeVoice.stop();
        }
      } catch (e) {}
      this.pitchState.activeVoice = null;
    }
    if (this.pitchState.activeKeyIndex !== null) {
      this.highlightPianoKey(this.pitchState.activeKeyIndex, false);
      this.pitchState.activeKeyIndex = null;
    }
    this.setSoundWaveActive(false);
  }

  highlightPianoKey(index, isHighlight) {
    const key = document.getElementById(`pkey_${index}`);
    if (key) {
      key.classList.toggle('is-pressed', isHighlight);
    }
  }

  synthesizeTone(freq, timbre = 'piano', duration = null, ctxParam = null) {
    const ctx = ctxParam || this.pitchAudioCtx;
    if (!ctx) return null;

    const baseTime = Math.max(ctx.currentTime, 0.001);
    const now = baseTime + 0.015; // 15ms 미세 룩어헤드로 스케줄링 안정성 확보

    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    masterGain.gain.setValueAtTime(0.85, now);

    if (timbre === 'piano') {
      // 🎹 맑은 어쿠스틱 피아노 (해머 타현의 맑은 어택 & 그랜드 피아노 감쇠)
      const harmonics = [
        { mult: 1.0, gain: 0.65 }, // 기음 (풍부한 바디감)
        { mult: 2.0, gain: 0.22 }, // 옥타브 배음
        { mult: 3.0, gain: 0.08 }, // 3배음
        { mult: 4.0, gain: 0.03 }  // 4배음
      ];

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.setTargetAtTime(800, now + 0.02, 0.7);
      filter.connect(masterGain);

      const noteGain = ctx.createGain();
      noteGain.connect(filter);

      // 12ms 타현 어택 후 자연스러운 지수 감쇠 (어쿠스틱 피아노 현의 공명)
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(1.0, now + 0.012);
      noteGain.gain.setTargetAtTime(0, now + 0.02, 0.75);

      const maxSec = (duration || 2.4) + 0.5;
      const oscs = harmonics.map(h => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * h.mult, now);

        const hGain = ctx.createGain();
        hGain.gain.setValueAtTime(h.gain, now);
        osc.connect(hGain);
        hGain.connect(noteGain);

        osc.start(now);
        osc.stop(now + maxSec + 0.5);
        return osc;
      });

      return {
        stop: () => {
          try {
            const stopTime = ctx.currentTime;
            noteGain.gain.cancelScheduledValues(stopTime);
            noteGain.gain.setTargetAtTime(0, stopTime, 0.04);
            setTimeout(() => {
              oscs.forEach(o => { try { o.stop(); } catch(e){} });
            }, 250);
          } catch (e) {}
        }
      };
    } else {
      // ⛪ 파이프 오르간 (장엄한 파이프 오르간 합창 스톱 8'+4'+2⅔'+2' & 지속 서스테인)
      // 교회 오르간 특유의 풍성한 코러스 배음 구조 (Triangle + Sine + 미세 디튜닝)
      const organPipes = [
        { type: 'triangle', mult: 1.0, detune: 0, gain: 0.38 },   // 8' 메인 플루트/프린시펄
        { type: 'sine',     mult: 1.0, detune: 4, gain: 0.22 },   // 8' 코러스 디튜닝
        { type: 'triangle', mult: 2.0, detune: -3, gain: 0.20 },  // 4' 옥타브 스톱
        { type: 'sine',     mult: 3.0, detune: 2, gain: 0.10 },   // 2 2/3' 퀸트 스톱
        { type: 'sine',     mult: 4.0, detune: 0, gain: 0.08 }    // 2' 수퍼옥타브
      ];

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(4500, now);
      filter.connect(masterGain);

      const noteGain = ctx.createGain();
      noteGain.connect(filter);

      // 오르간은 건반을 누르는 동안 계속 소리가 유지됨 (서스테인 0.85 유지)
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(0.85, now + 0.035);

      if (duration) {
        // 프리셋 버튼 청음 시 duration 후 성당 잔향(리버브)처럼 0.35초 동안 페이드아웃
        const sustainEnd = Math.max(0.1, duration - 0.35);
        noteGain.gain.setValueAtTime(0.85, now + sustainEnd);
        noteGain.gain.setTargetAtTime(0, now + sustainEnd, 0.12);
      }

      // 성당 파이프 공명 트레몰로 (LFO)
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(5.2, now); // 5.2Hz 부드러운 오르간 바이브레이션
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(freq * 0.008, now);
      lfo.connect(lfoGain);

      const maxSec = (duration || 3.0) + 0.8;
      const oscs = organPipes.map(pipe => {
        const osc = ctx.createOscillator();
        osc.type = pipe.type;
        osc.frequency.setValueAtTime(freq * pipe.mult, now);
        osc.detune.setValueAtTime(pipe.detune, now);
        lfoGain.connect(osc.frequency);

        const pGain = ctx.createGain();
        pGain.gain.setValueAtTime(pipe.gain, now);
        osc.connect(pGain);
        pGain.connect(noteGain);

        osc.start(now);
        osc.stop(now + maxSec + 0.5);
        return osc;
      });
      lfo.start(now);
      lfo.stop(now + maxSec + 0.5);

      return {
        stop: () => {
          try {
            const stopTime = ctx.currentTime;
            noteGain.gain.cancelScheduledValues(stopTime);
            // 오르간 건반을 뗄 때 성당 잔향처럼 0.18초 부드러운 릴리즈
            noteGain.gain.setTargetAtTime(0, stopTime, 0.08);
            setTimeout(() => {
              oscs.forEach(o => { try { o.stop(); } catch(e){} });
              try { lfo.stop(); } catch(e){}
            }, 350);
          } catch (e) {}
        }
      };
    }
  }

  // ====================================================
  // 📖 성경 말씀 묵상 릴스 & K-EXAONE 2.5 AI 맞춤 묵상
  // ====================================================
  getBiblePool() {
    if (window.BIBLE_REELS_DATA && window.BIBLE_REELS_DATA.length > 0) {
      return window.BIBLE_REELS_DATA;
    }
    return BIBLE_VERSES.map(v => ({
      ref: v.ref,
      text: v.text,
      theme: 'peace',
      themeLabel: '마음의 평안',
      meditation: '주님의 말씀이 오늘 우리의 걸음을 가장 선하고 평안한 길로 인도하십니다.'
    }));
  }

  shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // ----------------------------------------------------
  // 보관함 스토리지 분리 (1. 성경말씀, 2. 말씀카드, 3. 새찬송가)
  // ----------------------------------------------------
  // 1) 📖 성경말씀 (Bible Reader 구절 책갈피)
  getSavedVerseRefs() {
    try {
      const raw = localStorage.getItem('calvary_saved_verses');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  saveVerseRefs(list) {
    try {
      localStorage.setItem('calvary_saved_verses', JSON.stringify(list));
    } catch (e) {}
    this.updateBibleReaderSavedBadge();
    if (this.currentTab === 'saved') this.renderSavedTabList();
  }

  getSavedVerseMeta() {
    try {
      const raw = localStorage.getItem('calvary_saved_verses_meta');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  saveVerseMeta(meta) {
    try {
      localStorage.setItem('calvary_saved_verses_meta', JSON.stringify(meta));
    } catch (e) {}
  }

  // 2) ✨ 말씀카드 (Bible Reels/Cards 묵상 카드)
  getSavedCardRefs() {
    try {
      const raw = localStorage.getItem('calvary_saved_cards');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  saveCardRefs(list) {
    try {
      localStorage.setItem('calvary_saved_cards', JSON.stringify(list));
    } catch (e) {}
    this.updateBibleSavedBadge();
    if (this.currentTab === 'saved') this.renderSavedTabList();
  }

  getSavedCardMeta() {
    try {
      const raw = localStorage.getItem('calvary_saved_cards_meta');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  saveCardMeta(meta) {
    try {
      localStorage.setItem('calvary_saved_cards_meta', JSON.stringify(meta));
    } catch (e) {}
  }

  // 하위 호환성 (레거시 코드 지원)
  getSavedBibleRefs() {
    return this.getSavedCardRefs();
  }

  getSavedBibleMeta() {
    return this.getSavedCardMeta();
  }

  saveBibleRefs(list) {
    this.saveCardRefs(list);
  }

  saveBibleMeta(meta) {
    this.saveCardMeta(meta);
  }

  // 기존 사용자 데이터 1회 마이그레이션 (기존 calvary_saved_bible_refs -> verses / cards 분리)
  migrateLegacySavedData() {
    try {
      const legacyRaw = localStorage.getItem('calvary_saved_bible_refs');
      if (!legacyRaw) return;
      const legacyList = JSON.parse(legacyRaw);
      if (!Array.isArray(legacyList) || legacyList.length === 0) return;

      const currentVerses = this.getSavedVerseRefs();
      const currentCards = this.getSavedCardRefs();

      // 아직 신규 분리 스토리지가 없는 경우에만 1회 마이그레이션
      if (currentVerses.length === 0 && currentCards.length === 0) {
        const legacyMetaRaw = localStorage.getItem('calvary_saved_bible_meta');
        const legacyMeta = legacyMetaRaw ? JSON.parse(legacyMetaRaw) : {};
        const cardRefSet = new Set((window.BIBLE_REELS_DATA || []).map(r => r.ref));

        const migratedCards = [];
        const migratedCardsMeta = {};
        const migratedVerses = [];
        const migratedVersesMeta = {};

        legacyList.forEach(ref => {
          const m = legacyMeta[ref] || { savedAt: Date.now() };
          if (cardRefSet.has(ref)) {
            migratedCards.push(ref);
            migratedCardsMeta[ref] = m;
          } else {
            migratedVerses.push(ref);
            migratedVersesMeta[ref] = m;
          }
        });

        if (migratedCards.length > 0) {
          this.saveCardRefs(migratedCards);
          this.saveCardMeta(migratedCardsMeta);
        }
        if (migratedVerses.length > 0) {
          this.saveVerseRefs(migratedVerses);
          this.saveVerseMeta(migratedVersesMeta);
        }
      }
    } catch (e) {
      console.warn('Legacy saved data migration failed:', e);
    }
  }

  // 3) 메뉴별 독립 건수 뱃지 업데이트 (각 메뉴는 자신만의 보관함 건수만 엄격히 표시)
  updateBibleSavedBadge() {
    const badge = document.getElementById('bibleSavedCountBadge');
    if (badge) {
      badge.textContent = String(this.getSavedCardRefs().length);
    }
  }

  updateBibleReaderSavedBadge() {
    const count = this.getSavedVerseRefs().length;
    ['bibleReaderSavedBadge', 'bibleTopSavedBadge', 'bibleFloatSavedBadge'].forEach(id => {
      const b = document.getElementById(id);
      if (b) {
        b.textContent = String(count);
        b.classList.toggle('hidden', count === 0);
      }
    });
    const btn = document.getElementById('btnBibleReaderSaved');
    if (btn) {
      btn.classList.toggle('has-saved', count > 0);
    }
  }

  openBibleReelsModal(initialTheme = 'ALL') {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalBibleReels');
    if (!modal) return;

    this.currentBibleTheme = initialTheme;
    this.updateBibleSavedBadge();
    this.filterBibleReels(initialTheme);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('bible-reels-open');
    document.getElementById('floatingBibleActions')?.classList.add('hidden');

    this.initBibleReelsScrollListener();
  }

  initBibleReelsScrollListener() {
    if (this._bibleScrollBound) return;
    this._bibleScrollBound = true;
    const track = document.getElementById('bibleReelsTrack');
    if (track) {
      track.addEventListener('scroll', () => {
        const h = track.clientHeight || 1;
        const idx = Math.round(track.scrollTop / h);
        const total = (this.filteredBibleVerses || []).length;
        if (total > 0) {
          const cur = Math.min(Math.max(idx + 1, 1), total);
          const counterEl = document.getElementById('bibleReelHeaderCount');
          if (counterEl) {
            counterEl.textContent = `${String(cur).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
          }
          this.updateBibleStoryProgress(cur - 1, total);
        }
      }, { passive: true });

      // 🌟 좌우 스와이프 제스처 (상단 주제 넘김 & 전환 효과)
      let touchStartX = 0;
      let touchStartY = 0;
      let touchStartTime = 0;
      let isHorizontalSwipe = false;

      track.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
        isHorizontalSwipe = false;
      }, { passive: true });

      track.addEventListener('touchmove', (e) => {
        if (e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        if (!isHorizontalSwipe && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          isHorizontalSwipe = true;
        }
      }, { passive: true });

      track.addEventListener('touchend', (e) => {
        if (!isHorizontalSwipe) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        const dt = Date.now() - touchStartTime;

        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2 && dt < 600) {
          if (dx < -42) {
            this.stepBibleTheme(1);
          } else if (dx > 42) {
            this.stepBibleTheme(-1);
          }
        }
        isHorizontalSwipe = false;
      }, { passive: true });
    }

    // 키보드 좌우 방향키로도 주제 전환 지원 (말씀카드 탭 활성 시)
    window.addEventListener('keydown', (e) => {
      if (this.currentTab !== 'reels') return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.stepBibleTheme(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.stepBibleTheme(-1);
      }
    });
  }

  updateBibleStoryProgress(activeIndex, total) {
    const progEl = document.getElementById('bibleStoryProgress');
    if (!progEl) return;
    if (total <= 0) {
      progEl.innerHTML = '';
      return;
    }
    const segs = progEl.querySelectorAll('.bible-story-seg');
    if (segs.length !== total) {
      progEl.innerHTML = Array.from({ length: total }, (_, i) => {
        const cls = i < activeIndex ? 'passed' : (i === activeIndex ? 'active' : '');
        return `<div class="bible-story-seg ${cls}" onclick="app.jumpToBibleReel(${i})" title="${i + 1}번째 말씀"></div>`;
      }).join('');
    } else {
      segs.forEach((seg, i) => {
        seg.classList.toggle('passed', i < activeIndex);
        seg.classList.toggle('active', i === activeIndex);
      });
    }
  }

  // 🌿 10대 고해상도 은혜 테마 배경 풀 (자연 & 가을 테마 무한 순환)
  BIBLE_BG_THEMES = [
    { id: 'peace', label: '평안과 안식' },
    { id: 'comfort', label: '위로와 회복' },
    { id: 'praise', label: '찬양과 감사' },
    { id: 'strength', label: '소망과 새 힘' },
    { id: 'faith', label: '믿음과 동행' },
    { id: 'autumn_lake', label: '은혜와 평강' },
    { id: 'autumn_frost', label: '사랑과 축복' },
    { id: 'autumn_field', label: '감사와 결실' },
    { id: 'autumn_mountain', label: '영광과 소망' },
    { id: 'autumn_leaves', label: '인도와 보호' }
  ];

  getRandomBibleBgTheme() {
    const list = this.BIBLE_BG_THEMES || [];
    return list[Math.floor(Math.random() * list.length)] || { id: 'peace', label: '평안과 안식' };
  }

  jumpToBibleReel(idx) {
    this.triggerHapticFeedback('light');
    const track = document.getElementById('bibleReelsTrack');
    if (!track) return;
    const h = track.clientHeight || 1;
    track.scrollTo({ top: idx * h, behavior: 'smooth' });
  }

  closeBibleReelsModal() {
    this.triggerHapticFeedback('light');
    const modal = document.getElementById('modalBibleReels');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
    document.body.classList.remove('bible-reels-open');
    this.closeBibleDeepSheet();
    this.closeBibleCustomSheet();
    const activeTab = (this.currentTab === 'reels') ? 'bible' : (this.currentTab || 'bible');
    this.switchTab(activeTab);
  }

  toggleBibleSavedView() {
    this.triggerHapticFeedback('light');
    if (this.currentBibleTheme === 'saved') {
      this.filterBibleReels('ALL');
    } else {
      this.filterBibleReels('saved');
    }
  }

  refreshBibleReelSet() {
    this.triggerHapticFeedback('light');
    if (this.currentBibleTheme === 'ALL' && this.currentSessionDailyVerse) {
      const pool = this.getBiblePool();
      this.currentSessionDailyVerse = pool[Math.floor(Math.random() * pool.length)];
      this.renderDailyVerse();
    }
    this.filterBibleReels(this.currentBibleTheme || 'ALL');
    this.showToast('새로운 말씀 5구절이 준비되었습니다.');
  }

  stepBibleTheme(dir) {
    const THEMES = ['ALL', 'peace', 'comfort', 'praise', 'strength', 'faith'];
    let curIdx = THEMES.indexOf(this.currentBibleTheme);
    if (curIdx === -1) curIdx = 0;
    const nextIdx = curIdx + dir;
    if (nextIdx < 0 || nextIdx >= THEMES.length) {
      this.triggerHapticFeedback(true);
      return;
    }
    const animDir = dir > 0 ? -1 : 1;
    this.filterBibleReels(THEMES[nextIdx], animDir);
    this.triggerHapticFeedback(false);
  }

  filterBibleReels(theme, animDir = 0) {
    if (animDir === 0) {
      this.triggerHapticFeedback('light');
    }
    this.currentBibleTheme = theme;
    const bar = document.getElementById('bibleThemeBar');
    if (bar) {
      let activeChip = null;
      bar.querySelectorAll('.bible-theme-chip').forEach(btn => {
        const isMatch = btn.getAttribute('data-theme') === theme;
        btn.classList.toggle('active', isMatch);
        if (isMatch) activeChip = btn;
      });
      if (activeChip && typeof activeChip.scrollIntoView === 'function') {
        activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
    const topSavedBtn = document.getElementById('btnBibleTopSaved');
    if (topSavedBtn) {
      topSavedBtn.classList.toggle('active', theme === 'saved');
    }

    const pool = this.getBiblePool();
    const savedRefs = this.getSavedCardRefs();
    const PICK_COUNT = 5;

    let rawPicked = [];
    if (theme === 'saved') {
      rawPicked = pool.filter(v => savedRefs.includes(v.ref)).map(v => ({ ...v, isToday: false }));
    } else if (theme === 'ALL') {
      const firstVerse = this.currentSessionDailyVerse || pool[Math.floor(Math.random() * pool.length)];
      const restPool = this.shuffleArray(pool.filter(v => v.ref !== firstVerse.ref));
      rawPicked = [{ ...firstVerse, isToday: true }, ...restPool.slice(0, PICK_COUNT - 1).map(v => ({ ...v, isToday: false }))];
    } else {
      const themePool = this.shuffleArray(pool.filter(v => v.theme === theme));
      rawPicked = themePool.slice(0, PICK_COUNT).map(v => ({ ...v, isToday: false }));
    }

    // 🌿 10대 은혜 배경 풀에서 겹치지 않게 순환 배정 (릴스 카드를 넘길 때마다 다채로운 배경 감상)
    const shuffledBgs = this.shuffleArray([...this.BIBLE_BG_THEMES]);
    this.filteredBibleVerses = rawPicked.map((v, idx) => {
      const bg = shuffledBgs[idx % shuffledBgs.length];
      return {
        ...v,
        cardTheme: bg ? bg.id : (v.theme || 'peace'),
        cardBgLabel: bg ? bg.label : (v.themeLabel || '은혜')
      };
    });

    this.renderBibleReels();

    const track = document.getElementById('bibleReelsTrack');
    if (track) {
      track.scrollTop = 0;
      if (animDir !== 0) {
        track.classList.remove('slide-from-right', 'slide-from-left');
        void track.offsetWidth;
        track.classList.add(animDir < 0 ? 'slide-from-right' : 'slide-from-left');
        setTimeout(() => {
          if (track) track.classList.remove('slide-from-right', 'slide-from-left');
        }, 320);
      }
    }
  }

  renderBibleReels() {
    const track = document.getElementById('bibleReelsTrack');
    const counterEl = document.getElementById('bibleReelHeaderCount');
    if (!track) return;

    const list = this.filteredBibleVerses || [];
    const savedRefs = this.getSavedCardRefs();

    if (list.length === 0) {
      if (counterEl) counterEl.textContent = '00 / 00';
      this.updateBibleStoryProgress(0, 0);
      track.innerHTML = `
        <div class="bible-reel-slide">
          <div class="bible-empty-state">
            <div class="bible-empty-icon-wrap" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <h3 class="bible-empty-title">보관된 말씀이 없습니다</h3>
            <p class="bible-empty-desc">마음에 와닿는 성경 말씀 카드에서 <strong>[아멘 · 보관]</strong> 버튼을 누르시면 이곳에 차곡차곡 모아집니다.</p>
            <button type="button" class="btn-bible-empty-action" onclick="app.filterBibleReels('ALL')">
              <span>말씀 둘러보기</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>
      `;
      return;
    }

    if (counterEl) {
      counterEl.textContent = `01 / ${String(list.length).padStart(2, '0')}`;
    }
    this.updateBibleStoryProgress(0, list.length);

    track.innerHTML = list.map((item, i) => {
      const isSaved = savedRefs.includes(item.ref);
      const seqStr = `${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
      const badgeLabel = item.isToday ? `오늘의 말씀 · ${item.themeLabel}` : item.themeLabel;

      return `
        <div class="bible-reel-slide" data-slide-index="${i}" data-ref="${item.ref}">
          <article class="bible-reel-card theme-${item.cardTheme || item.theme || 'peace'}">
            <div class="bible-card-meta">
              <span class="bible-card-theme-tag">${badgeLabel}</span>
              <div class="bible-meta-right">
                ${this.currentBibleTheme !== 'saved' ? `
                  <button type="button" class="btn-bible-mini-refresh" onclick="app.refreshBibleReelSet()" title="새로운 말씀 5구절 뽑기">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                    <span>새 말씀</span>
                  </button>
                ` : ''}
                <span class="bible-card-seq">${seqStr}</span>
              </div>
            </div>

            <div class="bible-card-main">
              <p class="bible-card-verse-text">${item.text}</p>
              <div class="bible-ref-row">
                <p class="bible-card-verse-ref">${item.ref}</p>
                <span class="bible-verified-tag">개역개정</span>
              </div>
            </div>

            <div class="bible-card-bottom">
              <div class="bible-reflection-box">
                <div class="bible-reflection-header">
                  <span class="bible-reflection-badge">말씀 묵상</span>
                </div>
                <p class="bible-reflection-text">${item.meditation}</p>
              </div>

              <div class="bible-card-actions">
                <button type="button" class="btn-bible-icon-action ${isSaved ? 'is-saved' : ''}" onclick="app.toggleBibleSave('${item.ref}', this)" aria-label="${isSaved ? '보관됨' : '말씀 보관하기'}" title="${isSaved ? '보관됨' : '말씀 보관하기'}">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="${isSaved ? '#FDE047' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                </button>
                <button type="button" class="btn-bible-icon-action btn-bible-icon-primary" onclick="app.openBibleReaderFromReel(${i})" aria-label="성경책 펼쳐보기" title="성경책 펼쳐보기">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="4" y="2.5" width="16" height="19" rx="2.5" stroke="currentColor" stroke-width="2" fill="rgba(255, 255, 255, 0.12)"/>
                    <line x1="7.5" y1="2.5" x2="7.5" y2="21.5" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>
                    <path d="M13.75 6v11.5m-3.5-7.5h7" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
                  </svg>
                </button>
                <button type="button" class="btn-bible-icon-action" onclick="app.shareBibleVerse(${i})" aria-label="말씀 카드 공유하기" title="말씀 카드 공유하기">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                </button>
              </div>

              ${i === 0 && list.length > 1 ? `
                <div class="bible-swipe-hint">
                  <span>위아래로 말씀 넘기기 · 좌우로 주제 변경</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
              ` : ''}
            </div>
          </article>
        </div>
      `;
    }).join('');

    track.scrollTop = 0;
    track.querySelectorAll('.bible-card-main').forEach(el => { el.scrollTop = 0; });
  }

  findVerifiedVerseForSituation(situationText) {
    const pool = this.getBiblePool();
    const s = situationText || '';
    let targetTheme = null;
    if (/건강|아픈|수술|치료|병|회복|가정|가족|어머니|아버지|부모/.test(s)) {
      const healCandidates = pool.filter(v => /치료|고치|싸매|강건|돌보|그늘|지키/.test(v.text));
      if (healCandidates.length > 0) return healCandidates[Math.floor(Math.random() * healCandidates.length)];
      targetTheme = 'comfort';
    } else if (/찬양|솔로|연습|예배|감사|기쁨|노래|성가/.test(s)) {
      targetTheme = 'praise';
    } else if (/결정|지혜|진로|시험|수능|취업|길|앞길|계획/.test(s)) {
      const wisdomCandidates = pool.filter(v => /지혜|지도|인도|길|맡기|계획|등이요/.test(v.text));
      if (wisdomCandidates.length > 0) return wisdomCandidates[Math.floor(Math.random() * wisdomCandidates.length)];
      targetTheme = 'faith';
    } else if (/지치|지친|피곤|평안|불안|잠|걱정|염려|두려/.test(s)) {
      targetTheme = 'peace';
    } else if (/외롭|슬프|눈물|상처|답답|위로|마음/.test(s)) {
      targetTheme = 'comfort';
    } else if (/힘|용기|포기|낙심|이겨|극복/.test(s)) {
      targetTheme = 'strength';
    }

    const candidates = targetTheme ? pool.filter(v => v.theme === targetTheme) : pool;
    return candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  }

  // 🌟 AI 응답 텍스트 또는 프롬프트에서 성경 66권 인용 구절 정밀 추출기 (헤더 미출력 및 본문 인용까지 100% 감지)
  extractBibleRefFromText(text) {
    if (!text || typeof text !== 'string') return null;
    // 1. [추천성구], [추천말씀], [성경구절] 등의 첫 줄 또는 헤더 패턴 감지
    const headerMatch = text.match(/(?:^|\n)\s*[*_#]*\s*\[?\s*(?:추천\s*(?:성구|말씀|성경|구절)|성경\s*말씀|묵상\s*말씀)\s*\]?\s*[*_#]*\s*[:：\-]?\s*([^\n\r]+)/i);
    if (headerMatch) {
      const raw = headerMatch[1].replace(/[\[\]"“”'*_#]/g, '').trim();
      if (raw) return raw;
    }
    // 2. 본문 전체에서 성경 66권 인용 구절 패턴 감지 (예: "(빌립보서 4:6-7)", "여호수아 1:9", "이사야 41:10", "시편 23편 1절")
    const booksPattern = '창세기|출애굽기|레위기|민수기|신명기|여호수아|사사기|룻기|사무엘상|사무엘하|열왕기상|열왕기하|역대상|역대하|에스라|느헤미야|에스더|욥기|시편|잠언|전도서|아가|이사야|예레미야|예레미야애가|에스겔|다니엘|호세아|요엘|아모스|오바댜|요나|미가|나훔|하박국|스바냐|학개|스가랴|말라기|마태복음|마가복음|누가복음|요한복음|사도행전|로마서|고린도전서|고린도후서|갈라디아서|에베소서|빌립보서|골로새서|데살로니가전서|데살로니가후서|디모데전서|디모데후서|디도서|빌레몬서|히브리서|야고보서|베드로전서|베드로후서|요한일서|요한이서|요한삼서|유다서|요한계시록';
    const rx = new RegExp('(' + booksPattern + ')\\s*(\\d+)\\s*(?:장|편|:)\\s*(\\d+)\\s*절?(?:\\s*[-~]\\s*(\\d+)\\s*절?)?', 'i');
    const m = text.match(rx);
    if (m) {
      return m[0].trim();
    }
    return null;
  }

  // 📖 성경 66권(31,102절) 구절 본문 정밀 조회 (클라이언트 메모리 DB 우선 -> 서버 API 보조)
  async lookupBibleVerse(rawRef) {
    if (!rawRef || typeof rawRef !== 'string') return { found: false };
    const cleaned = rawRef.replace(/[\[\]"“”'*_#]/g, '').trim();

    // 1. 클라이언트 메모리의 개역개정 66권 DB 조회
    if (this.bibleFullDb) {
      const localResult = this.lookupBibleVerseFromDb(cleaned, this.bibleFullDb);
      if (localResult && localResult.found) return localResult;
    }

    // 2. 서버 API 엔드포인트(/api/exaone?ref=...)로 정밀 조회
    try {
      const res = await fetch(`/api/exaone?ref=${encodeURIComponent(cleaned)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.found && data.text) return data;
      }
    } catch (e) {}

    // 3. 만약 DB가 아직 로드되지 않았다면 로드 후 재조회
    try {
      const db = await this.loadBibleFullDb();
      if (db) {
        const localResult = this.lookupBibleVerseFromDb(cleaned, db);
        if (localResult && localResult.found) return localResult;
      }
    } catch (e) {}

    return { found: false };
  }

  lookupBibleVerseFromDb(rawRef, db) {
    if (!rawRef || !db) return { found: false };
    const books = db.books || db;
    let cleaned = rawRef.replace(/\[추천성구\]/g, '').replace(/[()"'“”‘’*_#]/g, '').trim();
    cleaned = cleaned.replace(/(\d+)\s*(?:장|편)\s*(\d+)\s*절?(?:\s*[-~]\s*(\d+)\s*절?)?/, '$1:$2-$3').replace(/-\s*$/, '');

    if (db.curated && db.curated[cleaned]) {
      return { found: true, ref: cleaned, text: db.curated[cleaned] };
    }

    const m = cleaned.match(/^(.+?)\s*(\d+)\s*:\s*(\d+)(?:\s*[-~]\s*(\d+))?/);
    if (!m) return { found: false };

    let bookName = m[1].trim().replace(/\s+/g, '');
    const BOOK_ALIASES = {
      '창': '창세기', '출': '출애굽기', '레': '레위기', '민': '민수기', '신': '신명기',
      '수': '여호수아', '삿': '사사기', '룻': '룻기', '삼상': '사무엘상', '삼하': '사무엘하',
      '왕상': '열왕기상', '왕하': '열왕기하', '대상': '역대상', '대하': '역대하',
      '스': '에스라', '느': '느헤미야', '에': '에스더', '욥': '욥기', '시': '시편', '시편편': '시편',
      '잠': '잠언', '전': '전도서', '아': '아가', '아가서': '아가', '사': '이사야',
      '렘': '예레미야', '애': '예레미야애가', '예레미야 애가': '예레미야애가', '겔': '에스겔',
      '단': '다니엘', '호': '호세아', '욜': '요엘', '암': '아모스', '옵': '오바댜',
      '욘': '요나', '미': '미가', '나': '나훔', '합': '하박국', '습': '스바냐',
      '학': '학개', '슥': '스가랴', '말': '말라기',
      '마': '마태복음', '막': '마가복음', '눅': '누가복음', '요': '요한복음', '행': '사도행전',
      '롬': '로마서', '고전': '고린도전서', '고후': '고린도후서', '갈': '갈라디아서',
      '엡': '에베소서', '빌': '빌립보서', '골': '골로새서', '살전': '데살로니가전서',
      '살후': '데살로니가후서', '딤전': '디모데전서', '딤후': '디모데후서', '딛': '디도서',
      '몬': '빌레몬서', '히': '히브리서', '약': '야고보서', '벧전': '베드로전서',
      '벧후': '베드로후서', '요일': '요한일서', '요이': '요한이서', '요한2서': '요한이서',
      '요삼': '요한삼서', '요한3서': '요한삼서', '유': '유다서', '계': '요한계시록'
    };
    bookName = BOOK_ALIASES[bookName] || bookName;
    const chapterNum = parseInt(m[2], 10);
    const startVerse = parseInt(m[3], 10);
    const endVerse = m[4] ? Math.min(parseInt(m[4], 10), startVerse + 4) : startVerse;

    const canonicalRef = endVerse > startVerse
      ? `${bookName} ${chapterNum}:${startVerse}-${endVerse}`
      : `${bookName} ${chapterNum}:${startVerse}`;

    if (db.curated && db.curated[canonicalRef]) {
      return { found: true, ref: canonicalRef, text: db.curated[canonicalRef] };
    }

    const bookChapters = books && books[bookName];
    if (!bookChapters || !bookChapters[chapterNum - 1]) {
      return { found: false };
    }

    const chVerses = bookChapters[chapterNum - 1];
    const collected = [];
    for (let v = startVerse; v <= endVerse; v++) {
      if (chVerses[v - 1]) {
        collected.push(chVerses[v - 1].trim());
      }
    }

    if (collected.length === 0) return { found: false };
    return { found: true, ref: canonicalRef, text: collected.join(' ') };
  }

  stepBibleReel(dir) {
    this.triggerHapticFeedback('light');
    const track = document.getElementById('bibleReelsTrack');
    if (!track) return;
    const h = track.clientHeight || 1;
    track.scrollBy({ top: dir * h, behavior: 'smooth' });
  }

  toggleBibleSave(ref, btnEl) {
    this.triggerHapticFeedback('light');
    const saved = this.getSavedCardRefs();
    const meta = this.getSavedCardMeta();
    const idx = saved.indexOf(ref);
    let isNowSaved = false;
    if (idx >= 0) {
      saved.splice(idx, 1);
      delete meta[ref];
      isNowSaved = false;
      this.showToast('보관함에서 말씀이 해제되었습니다.');
    } else {
      saved.push(ref);
      meta[ref] = { savedAt: Date.now() };
      isNowSaved = true;
      this.showToast('아멘! 말씀이 보관함에 저장되었습니다.');
    }
    this.saveCardRefs(saved);
    this.saveCardMeta(meta);

    if (this.currentBibleTheme === 'saved') {
      this.filterBibleReels('saved');
      return;
    }

    if (btnEl) {
      btnEl.classList.toggle('is-saved', isNowSaved);
      btnEl.setAttribute('aria-label', isNowSaved ? '보관됨' : '말씀 보관하기');
      btnEl.setAttribute('title', isNowSaved ? '보관됨' : '말씀 보관하기');
      const svg = btnEl.querySelector('svg');
      if (svg) svg.setAttribute('fill', isNowSaved ? '#FDE047' : 'none');
      const span = btnEl.querySelector('span');
      if (span) span.textContent = isNowSaved ? '보관됨' : '아멘 · 보관';
    }
  }

  async shareBibleVerse(indexInFiltered) {
    this.triggerHapticFeedback('light');
    const item = (this.filteredBibleVerses || [])[indexInFiltered];
    if (!item) return;

    this.showToast('말씀 카드 이미지를 생성하고 있습니다...');

    try {
      const blob = await this.generateBibleCardBlob(item);
      const fileName = `말씀카드_${item.ref.replace(/[: ]/g, '_')}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      // 모바일 웹 셰어 API 2단계 (텍스트 없이 순수 이미지 파일만 단독 공유)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file]
        });
        return;
      }

      // 데스크톱 또는 Web Share 미지원 환경: 클립보드에 이미지 복사 시도 + 파일 다운로드
      let copiedToClipboard = false;
      if (navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          copiedToClipboard = true;
        } catch (clipErr) {
          // 클립보드 미지원/권한 거부는 무시
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);

      if (copiedToClipboard) {
        this.showToast('말씀 카드가 클립보드에 복사되고 저장되었습니다. 카톡에 바로 붙여넣기(Ctrl+V) 하실 수 있습니다!');
      } else {
        this.showToast('말씀 카드 이미지가 저장되었습니다. 카카오톡이나 메시지로 공유해 보세요!');
      }
    } catch (err) {
      console.warn('Image share failed, fallback to text share:', err);
      if (err.name === 'AbortError') return; // 사용자가 공유창에서 취소 누른 경우

      const shareText = `[갈보리교회 임마누엘 성가대 오늘의 말씀]\n\n"${item.text}"\n— ${item.ref} —\n\n• 묵상: ${item.meditation}`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: `성경 말씀 묵상 (${item.ref})`,
            text: shareText
          });
          return;
        } catch (e) {}
      }
      this.copyToClipboard(shareText);
      this.showToast('말씀과 묵상이 복사되었습니다. 카카오톡에 붙여넣어 공유해 보세요.');
    }
  }

  async generateBibleCardBlob(item) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1440;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context not available'));

      const img = new Image();
      // 외부 원격 이미지일 때만 crossOrigin 설정 (로컬 상대경로는 제외하여 캔버스 테인트 방지)
      if (item.themeUrl && item.themeUrl.startsWith('http')) {
        img.crossOrigin = 'anonymous';
      }

      img.onload = () => {
        try {
          // 1. 배경 이미지 드로우 (Aspect-fill / Cover)
          const imgAspect = img.width / img.height;
          const canvasAspect = canvas.width / canvas.height;
          let drawW, drawH, drawX, drawY;
          if (imgAspect > canvasAspect) {
            drawH = canvas.height;
            drawW = canvas.height * imgAspect;
            drawX = (canvas.width - drawW) / 2;
            drawY = 0;
          } else {
            drawW = canvas.width;
            drawH = canvas.width / imgAspect;
            drawX = 0;
            drawY = (canvas.height - drawH) / 2;
          }
          ctx.drawImage(img, drawX, drawY, drawW, drawH);

          // 2. 부드러운 그라데이션 오버레이 (사진의 감동 + 텍스트 가독성 최적화)
          const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
          grad.addColorStop(0, 'rgba(0, 0, 0, 0.32)');
          grad.addColorStop(0.25, 'rgba(0, 0, 0, 0.12)');
          grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.28)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // 3. 카드 테두리 (은은한 글래스 프레임)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.lineWidth = 2;
          this._drawRoundRect(ctx, 36, 36, canvas.width - 72, canvas.height - 72, 36);
          ctx.stroke();

          // 4. 상단 메타 바 (배지)
          const badgeText = item.isToday ? `오늘의 말씀 · ${item.themeLabel}` : item.themeLabel;
          ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
          const badgeMetrics = ctx.measureText(badgeText);
          const badgeW = badgeMetrics.width + 36;
          const badgeH = 46;
          const badgeX = 80;
          const badgeY = 80;

          // 메타 배지 배경
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          this._drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 23);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // 메타 배지 텍스트
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(badgeText, badgeX + 18, badgeY + badgeH / 2);

          // 5. 하단 묵상 박스 계산 (높이를 미리 계산하여 중앙 성경 본문 가변 영역 확보)
          const boxX = 76;
          const boxW = canvas.width - 152;
          const boxPadding = 32;
          const innerTextW = boxW - boxPadding * 2;

          // 묵상 텍스트 길이에 따른 폰트 및 행간 동적 최적화 (2~3문장 수용)
          const medText = (item.meditation || '').trim();
          let medFontSize = 26;
          let medLineHeight = 42;
          if (medText.length > 120) {
            medFontSize = 23;
            medLineHeight = 37;
          } else if (medText.length > 90) {
            medFontSize = 24.5;
            medLineHeight = 39;
          } else if (medText.length > 65) {
            medFontSize = 25.5;
            medLineHeight = 41;
          }

          ctx.font = `${medFontSize}px "Gowun Batang", "Nanum Myeongjo", serif`;
          let medLines = this._wrapCanvasText(ctx, medText, innerTextW);

          // 묵상 박스 안전장치: 최대 5줄 이내로 허용하여 성경 본문 침범 없이 2~3문장 전체 수용
          if (medLines.length > 5) {
            medLines = medLines.slice(0, 5);
            const lastIdx = medLines.length - 1;
            if (!medLines[lastIdx].endsWith('.')) {
              medLines[lastIdx] = medLines[lastIdx].replace(/[,\s]+$/, '') + '...';
            }
          }

          const medHeaderH = 38;
          const boxH = boxPadding * 2 + medHeaderH + medLines.length * medLineHeight;
          const boxY = canvas.height - 100 - boxH;

          // 6. 중앙 성경 말씀 본문 (상단 배지와 하단 묵상 박스 사이 영역)
          const verseAreaTop = badgeY + badgeH + 50;
          const verseAreaBottom = boxY - 40;
          const verseAreaH = verseAreaBottom - verseAreaTop;
          const verseMaxW = canvas.width - 160;

          // 글자 수에 따른 폰트 크기 동적 조절
          let verseFontSize = 48;
          let verseLineH = 80;
          if (item.text.length > 120) {
            verseFontSize = 38;
            verseLineH = 64;
          } else if (item.text.length > 80) {
            verseFontSize = 42;
            verseLineH = 72;
          }

          ctx.font = `bold ${verseFontSize}px "Gowun Batang", "Nanum Myeongjo", serif`;
          const verseLines = this._wrapCanvasText(ctx, item.text, verseMaxW);
          const totalVerseTextH = verseLines.length * verseLineH;
          const refBlockH = 50;
          const totalContentH = totalVerseTextH + refBlockH + 24;

          // 가변 세로 중앙 정렬
          const startY = verseAreaTop + Math.max(10, (verseAreaH - totalContentH) / 2) + verseFontSize * 0.8;

          // 본문 그림자 & 드로우
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 3;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';

          verseLines.forEach((line, idx) => {
            ctx.fillText(line, 80, startY + idx * verseLineH);
          });
          ctx.restore();

          // 장절(Reference) & 개역개정 배지 (안정감 있는 우측 정렬)
          const refY = startY + (verseLines.length - 1) * verseLineH + 56;
          ctx.font = 'bold 34px "Gowun Batang", "Nanum Myeongjo", serif';
          const refMetrics = ctx.measureText(item.ref);
          const tagW = 82;
          const tagH = 34;
          const tagY = refY - 26;
          const rightMargin = 80;
          const tagX = canvas.width - rightMargin - tagW;
          const refX = tagX - 14 - refMetrics.width;

          ctx.fillStyle = '#FDE047';
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 2;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(item.ref, refX, refY);
          ctx.restore();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
          this._drawRoundRect(ctx, tagX, tagY, tagW, tagH, 17);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = 'bold 19px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
          ctx.fillStyle = '#FEF3C7';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('개역개정', tagX + tagW / 2, tagY + tagH / 2);

          // 7. 하단 말씀 묵상 글래스 박스 드로우
          ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
          this._drawRoundRect(ctx, boxX, boxY, boxW, boxH, 22);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // 묵상 헤더 (골드 불릿 + '말씀 묵상')
          ctx.beginPath();
          ctx.arc(boxX + boxPadding + 6, boxY + boxPadding + 10, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#FCD34D';
          ctx.fill();

          ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText('말씀 묵상', boxX + boxPadding + 22, boxY + boxPadding + 10);

          // 묵상 텍스트 드로우
          ctx.font = `${medFontSize}px "Gowun Batang", "Nanum Myeongjo", serif`;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.textBaseline = 'top';
          medLines.forEach((mLine, mIdx) => {
            ctx.fillText(mLine, boxX + boxPadding, boxY + boxPadding + medHeaderH + mIdx * medLineHeight);
          });

          canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas toBlob returned null'));
          }, 'image/png');
        } catch (e) {
          reject(e);
        }
      };

      img.onerror = () => {
        try {
          const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
          grad.addColorStop(0, '#1E293B');
          grad.addColorStop(1, '#0F172A');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error('Fallback blob creation failed'));
          }, 'image/png');
        } catch (e) {
          reject(e);
        }
      };

      img.src = `assets/bible-themes/${item.cardTheme || item.theme || 'peace'}.jpg`;
    });
  }

  _drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  _wrapCanvasText(ctx, text, maxWidth) {
    const raw = (text || '').trim();
    if (!raw) return [];
    const words = raw.split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine ? currentLine + ' ' + word : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else if (currentLine) {
        lines.push(currentLine);
        if (ctx.measureText(word).width > maxWidth) {
          let sub = '';
          for (const char of word) {
            if (ctx.measureText(sub + char).width > maxWidth) {
              lines.push(sub);
              sub = char;
            } else {
              sub += char;
            }
          }
          currentLine = sub;
        } else {
          currentLine = word;
        }
      } else {
        let sub = '';
        for (const char of word) {
          if (ctx.measureText(sub + char).width > maxWidth) {
            lines.push(sub);
            sub = char;
          } else {
            sub += char;
          }
        }
        currentLine = sub;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  }

  // ==========================================
  // 📖 성경 66권 전체 원문 뷰어 (Bible Reader Engine)
  // ==========================================
  get BIBLE_CANON_BOOKS() {
    return BIBLE_CANON_BOOKS;
  }

  get BIBLE_OT_BOOKS() {
    return BIBLE_OT_BOOKS;
  }

  get BIBLE_NT_BOOKS() {
    return BIBLE_NT_BOOKS;
  }

  parseBibleReference(refStr) {
    if (!refStr) return null;
    const m = refStr.match(/^([1-3]?[가-힣]+)\s*(\d+)[:장편\s]\s*(\d+)(?:-(\d+))?/);
    if (!m) return null;
    return {
      book: m[1],
      chapter: parseInt(m[2], 10),
      start: parseInt(m[3], 10),
      end: m[4] ? parseInt(m[4], 10) : parseInt(m[3], 10)
    };
  }

  getBibleChapterUnit(book) {
    return book === '시편' ? '편' : '장';
  }

  // 📖 성경 66권 영문 정식 명칭 및 장 타이틀 반환 (NIV 영문 대조용)
  getBibleEnglishTitle(book, chapter) {
    if (!book) return '';
    const bookEnMap = {
      '창세기': 'Genesis', '출애굽기': 'Exodus', '레위기': 'Leviticus', '민수기': 'Numbers', '신명기': 'Deuteronomy',
      '여호수아': 'Joshua', '사사기': 'Judges', '룻기': 'Ruth', '사무엘상': '1 Samuel', '사무엘하': '2 Samuel',
      '열왕기상': '1 Kings', '열왕기하': '2 Kings', '역대상': '1 Chronicles', '역대하': '2 Chronicles',
      '에스라': 'Ezra', '느헤미야': 'Nehemiah', '에스더': 'Esther', '욥기': 'Job', '시편': 'Psalm',
      '잠언': 'Proverbs', '전도서': 'Ecclesiastes', '아가': 'Song of Songs', '이사야': 'Isaiah',
      '예레미야': 'Jeremiah', '예레미야애가': 'Lamentations', '에스겔': 'Ezekiel', '다니엘': 'Daniel',
      '호세아': 'Hosea', '요엘': 'Joel', '아모스': 'Amos', '오바댜': 'Obadiah', '요나': 'Jonah',
      '미가': 'Micah', '나훔': 'Nahum', '하박국': 'Habakkuk', '스바냐': 'Zephaniah', '학개': 'Haggai',
      '스가랴': 'Zechariah', '말라기': 'Malachi',
      '마태복음': 'Matthew', '마가복음': 'Mark', '누가복음': 'Luke', '요한복음': 'John', '사도행전': 'Acts',
      '로마서': 'Romans', '고린도전서': '1 Corinthians', '고린도후서': '2 Corinthians', '갈라디아서': 'Galatians',
      '에베소서': 'Ephesians', '빌립보서': 'Philippians', '골로새서': 'Colossians',
      '데살로니가전서': '1 Thessalonians', '데살로니가후서': '2 Thessalonians',
      '디모데전서': '1 Timothy', '디모데후서': '2 Timothy', '디도서': 'Titus', '빌레몬서': 'Philemon',
      '히브리서': 'Hebrews', '야고보서': 'James', '베드로전서': '1 Peter', '베드로후서': '2 Peter',
      '요한일서': '1 John', '요한이서': '2 John', '요한삼서': '3 John', '유다서': 'Jude', '요한계시록': 'Revelation'
    };
    const enName = bookEnMap[book] || book;
    return chapter ? `${enName} ${chapter}` : enName;
  }

  formatBookChapter(book, chapter) {
    if (!book) return '';
    return `${book} ${chapter}${this.getBibleChapterUnit(book)}`;
  }

  isNewTestament(book) {
    return this.BIBLE_NT_BOOKS.includes(book);
  }

  getAdjacentBook(book, dir) {
    const idx = this.BIBLE_CANON_BOOKS.indexOf(book);
    if (idx < 0) return null;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= this.BIBLE_CANON_BOOKS.length) return null;
    return this.BIBLE_CANON_BOOKS[targetIdx];
  }

  async loadBibleFullDb() {
    if (this.bibleFullDb) return this.bibleFullDb;

    // 1. 브라우저 캐시 확인 (오프라인 지원 - 개역개정 검증)
    const CACHE_KEY = 'calvary-bible-cache-v2';
    try {
      if (window.caches) {
        const cache = await caches.open(CACHE_KEY);
        const match = (await cache.match('/data/bible-full.json')) || (await cache.match('data/bible-full.json'));
        if (match) {
          const json = await match.json();
          if (json && json.version && json.version.includes('NKRV')) {
            this.bibleFullDb = json.books || json;
            return this.bibleFullDb;
          }
        }
      }
    } catch (e) {}

    // 2. 네트워크 Fetch (최초 1회 CDN 압축 전송, 개역개정 4판)
    const paths = ['data/bible-full.json?v=1164', '/data/bible-full.json?v=1164', 'api/bible-full.json?v=1164', '/api/bible-full.json?v=1164'];
    let res = null;
    for (const p of paths) {
      try {
        const r = await fetch(p);
        if (r && r.ok) { res = r; break; }
      } catch (err) {}
    }

    if (!res) throw new Error('Bible DB fetch failed');
    const json = await res.json();
    this.bibleFullDb = json.books || json;

    // 3. 브라우저 캐시 영구 저장 (다음번엔 0.001초 로딩)
    try {
      if (window.caches) {
        const cache = await caches.open(CACHE_KEY);
        const copy = new Response(JSON.stringify(json), {
          headers: { 'Content-Type': 'application/json' }
        });
        await cache.put('/data/bible-full.json', copy);
      }
    } catch (e) {}

    return this.bibleFullDb;
  }

  // 📖 NIV 영어 성경 전권 원문 DB 로딩 (캐시 우선 0.001초 로딩)
  async loadBibleNivDb() {
    if (this.bibleNivDb) return this.bibleNivDb;
    const CACHE_KEY = 'calvary-bible-cache-v2';
    try {
      if (window.caches) {
        const cache = await caches.open(CACHE_KEY);
        const match = (await cache.match('/data/bible-niv.json')) || (await cache.match('data/bible-niv.json'));
        if (match) {
          const json = await match.json();
          if (json && (json.books || json['창세기'])) {
            this.bibleNivDb = json.books || json;
            return this.bibleNivDb;
          }
        }
      }
    } catch (e) {}

    const paths = ['data/bible-niv.json?v=1', '/data/bible-niv.json?v=1'];
    let res = null;
    for (const p of paths) {
      try {
        const r = await fetch(p);
        if (r && r.ok) { res = r; break; }
      } catch (err) {}
    }
    if (!res) return null;
    const json = await res.json();
    this.bibleNivDb = json.books || json;

    try {
      if (window.caches) {
        const cache = await caches.open(CACHE_KEY);
        const copy = new Response(JSON.stringify(json), {
          headers: { 'Content-Type': 'application/json' }
        });
        await cache.put('/data/bible-niv.json', copy);
      }
    } catch (e) {}

    return this.bibleNivDb;
  }

  // 📖 구절별 NIV 영어 성경 표시 여부 판별 (DOM 실시간 상태 및 개별 토글 예외 완벽 일치)
  isVerseNivOpen(book, chapter, verseNum) {
    const container = document.getElementById(`bniv_${verseNum}`);
    if (container) {
      return container.classList.contains('is-open');
    }
    const chKey = `${book}_${chapter}`;
    const vKey = `${chKey}_${verseNum}`;
    if (this.closedNivVerses.has(vKey)) return false;
    if (this.openedNivVerses.has(vKey)) return true;
    return Boolean(this.isNivGlobalMode || (this.activeNivChapter === chKey));
  }

  // 뷰포트에 표시된 구절들의 NIV 텍스트 동기화 및 슬라이드다운 상태 갱신
  updateNivVersesInView() {
    if (!this.bibleNivDb || !this.currentReaderBook || !this.currentReaderChapter) return;
    const nivBookData = this.bibleNivDb[this.currentReaderBook];
    if (!nivBookData || !nivBookData[this.currentReaderChapter - 1]) return;
    const nivVerses = nivBookData[this.currentReaderChapter - 1];
    const chKey = `${this.currentReaderBook}_${this.currentReaderChapter}`;

    nivVerses.forEach((nivText, idx) => {
      const vNum = idx + 1;
      const nivTextEl = document.querySelector(`#bniv_${vNum} .bible-verse-niv-text`);
      if (nivTextEl && (!nivTextEl.textContent.trim() || nivTextEl.textContent !== nivText)) {
        nivTextEl.textContent = nivText;
      }
      const container = document.getElementById(`bniv_${vNum}`);
      if (container) {
        const vKey = `${chKey}_${vNum}`;
        const shouldBeOpen = this.closedNivVerses.has(vKey) ? false : (
          this.openedNivVerses.has(vKey) || Boolean(this.isNivGlobalMode || (this.activeNivChapter === chKey))
        );
        container.classList.toggle('is-open', shouldBeOpen);
      }
    });

    // 🌟 상단 바 및 본문 헤딩의 영어 성경 타이틀 실시간 병행 표시 갱신
    const isNivActive = Boolean(this.isNivGlobalMode || (this.activeNivChapter === chKey));
    const enTitle = this.getBibleEnglishTitle(this.currentReaderBook, this.currentReaderChapter);
    const unit = this.getBibleChapterUnit(this.currentReaderBook);
    const titleEl = document.getElementById('bibleReaderBookTitle');
    const headingEl = document.getElementById('bibleReaderChapterHeading');

    if (titleEl) {
      titleEl.textContent = `${this.currentReaderBook} ${this.currentReaderChapter}${unit}`;
    }
    if (headingEl) {
      if (isNivActive && enTitle) {
        headingEl.innerHTML = `${this.currentReaderBook} ${this.currentReaderChapter}${unit}<span class="bible-reader-en-heading">${enTitle}</span>`;
      } else {
        headingEl.textContent = `${this.currentReaderBook} ${this.currentReaderChapter}${unit}`;
      }
    }

    this.syncNivSubToolbarButton();
  }

  async openBibleReaderWithDailyVerse() {
    this.triggerHapticFeedback('light'); // 📳 상단 십자가 성경책 버튼 터치 피드백
    if (!this.currentSessionDailyVerse) {
      const pool = (window.BIBLE_REELS_DATA && window.BIBLE_REELS_DATA.length > 0)
        ? window.BIBLE_REELS_DATA
        : (typeof BIBLE_VERSES !== 'undefined' ? BIBLE_VERSES : []);
      if (pool && pool.length > 0) {
        const randIdx = Math.floor(Math.random() * pool.length);
        this.currentSessionDailyVerse = pool[randIdx];
      }
    }

    const item = this.currentSessionDailyVerse;
    if (item && item.ref) {
      const parsed = this.parseBibleReference(item.ref);
      if (parsed) {
        await this.openBibleReader(parsed.book, parsed.chapter, parsed.start, item);
        return;
      }
    }

    await this.openBibleReader('창세기', 1, 1);
  }

  async openBibleReaderFromReel(reelIndex) {
    this.triggerHapticFeedback('light');
    const item = (this.filteredBibleVerses || [])[reelIndex];
    if (!item) return;

    const parsed = this.parseBibleReference(item.ref);
    if (!parsed) {
      this.showToast('성경 구절 정보를 찾을 수 없습니다.');
      return;
    }

    // 1. 말씀카드 전체화면 뷰 닫기
    this.closeBibleReelsModal();

    // 2. 성경 탭으로 확실히 전환
    this.switchTab('bible');

    // 3. 성경 본문 뷰어 열기 (해당 권/장으로 이동하고 해당 구절을 자동 선택)
    await this.openBibleReader(parsed.book, parsed.chapter, parsed.start, item, true);

    const unit = this.getBibleChapterUnit(parsed.book);
    this.showToast(`${parsed.book} ${parsed.chapter}${unit} ${parsed.start}절 말씀으로 이동했습니다.`);
  }

  async openBibleReader(book, chapter, targetVerse = null, sourceItem = null, autoSelect = false) {
    const isDifferentChapter = (this.currentReaderBook !== book || this.currentReaderChapter !== chapter);
    this.stopChapterSpeech(isDifferentChapter);
    const modal = document.getElementById('modalBibleReader');
    const loadingEl = document.getElementById('bibleReaderLoading');
    const verseListEl = document.getElementById('bibleReaderVerseList');
    if (!modal) return;

    this.currentReaderBook = book;
    this.currentReaderChapter = chapter;
    this.currentReaderTargetVerse = targetVerse;
    this.currentReaderSourceItem = sourceItem;

    // 🌟 마지막 읽은 성경 위치 영구 기억 (새로고침 시 자동 복원)
    localStorage.setItem('sb_book', book);
    localStorage.setItem('sb_chapter', chapter.toString());
    localStorage.setItem('calvary_last_book', book);
    localStorage.setItem('calvary_last_chapter', chapter.toString());

    // 저장된 폰트 크기 및 화면 테마 복원 (마지막 선택 테마 100% 영구 복원)
    const savedFs = localStorage.getItem('calvary_bible_reader_fs') || '18';
    document.documentElement.style.setProperty('--bible-reader-fs', `${savedFs}px`);
    this.applyBibleReaderFonts();
    let savedTheme = localStorage.getItem('calvary_bible_theme') || localStorage.getItem('calvary_bible_reader_theme') || 'sepia';
    if (!['midnight', 'sepia', 'paper', 'forest'].includes(savedTheme)) savedTheme = 'sepia';
    const targetClass = `theme-${savedTheme}`;
    ['midnight', 'sepia', 'paper', 'forest'].forEach(t => {
      const cls = `theme-${t}`;
      if (cls !== targetClass) {
        if (modal) modal.classList.remove(cls);
        document.body.classList.remove(cls);
        document.documentElement.classList.remove(cls);
      }
    });
    if (modal && !modal.classList.contains(targetClass)) modal.classList.add(targetClass);
    if (!document.body.classList.contains(targetClass)) document.body.classList.add(targetClass);
    if (!document.documentElement.classList.contains(targetClass)) document.documentElement.classList.add(targetClass);
    this.syncBibleReaderSettingsUI();
    this.updateBibleReaderSavedBadge();

    modal.classList.remove('hidden');
    document.body.style.overflow = '';

    if (!this.bibleFullDb) {
      if (loadingEl) loadingEl.classList.remove('hidden');
      if (verseListEl) verseListEl.innerHTML = '';
      try {
        await this.loadBibleFullDb();
      } catch (err) {
        console.error('Failed to load full Bible DB:', err);
        this.showToast('성경 원문을 불러오는 중 오류가 발생했습니다.');
        if (loadingEl) loadingEl.classList.add('hidden');
        return;
      }
    }

    if (this.isNivGlobalMode && !this.bibleNivDb) {
      try {
        await this.loadBibleNivDb();
      } catch (err) {
        console.warn('NIV DB 로드 오류:', err);
      }
    }

    if (loadingEl) loadingEl.classList.add('hidden');
    this.renderBibleReaderChapter(book, chapter, targetVerse, sourceItem, 0, autoSelect);

    if (!this._bibleReaderGesturesBound) {
      this._bibleReaderGesturesBound = true;
      this.initBibleReaderGestures();
    }
  }

  renderBibleReaderChapter(book, chapter, targetVerse = null, sourceItem = null, animDir = 0, autoSelect = false) {
    if (!this.bibleFullDb) return;
    const bookData = this.bibleFullDb[book];
    const unit = this.getBibleChapterUnit(book);
    if (!bookData || !bookData[chapter - 1]) {
      this.showToast(`${book} ${chapter}${unit}을 찾을 수 없습니다.`);
      return;
    }

    // 🌟 현재 읽고 있는 권/장 위치 영구 기억 (새로고침 시 마지막 읽던 위치 자동 복원)
    localStorage.setItem('sb_book', book);
    localStorage.setItem('sb_chapter', chapter.toString());
    localStorage.setItem('calvary_last_book', book);
    localStorage.setItem('calvary_last_chapter', chapter.toString());

    const verses = bookData[chapter - 1];
    const titleEl = document.getElementById('bibleReaderBookTitle');
    const headingEl = document.getElementById('bibleReaderChapterHeading');
    const badgeEl = document.getElementById('bibleReaderTestamentBadge');
    const verseListEl = document.getElementById('bibleReaderVerseList');
    const scrollArea = document.getElementById('bibleReaderScrollArea');
    const prevBtn = document.getElementById('btnBibleReaderPrevChapter');
    const nextBtn = document.getElementById('btnBibleReaderNextChapter');
    const prevLabel = document.getElementById('bibleReaderPrevLabel');
    const nextLabel = document.getElementById('bibleReaderNextLabel');

    const chKey = `${book}_${chapter}`;
    const isNivActive = Boolean(this.isNivGlobalMode || (this.activeNivChapter === chKey));
    const enTitle = this.getBibleEnglishTitle(book, chapter);

    const isNT = this.isNewTestament(book);
    if (badgeEl) badgeEl.textContent = isNT ? '신약전서' : '구약전서';
    if (titleEl) {
      titleEl.textContent = `${book} ${chapter}${unit}`;
    }
    if (headingEl) {
      if (isNivActive && enTitle) {
        headingEl.innerHTML = `${book} ${chapter}${unit}<span class="bible-reader-en-heading">${enTitle}</span>`;
      } else {
        headingEl.textContent = `${book} ${chapter}${unit}`;
      }
    }

    this.clearVerseSelection();
    const bottomNav = document.querySelector('.bible-reader-bottom-nav');
    if (bottomNav) bottomNav.classList.remove('nav-hidden');

    // 책장 넘김 전환 애니메이션 (리디북스/킨들 스타일 부드러운 물리적 모션)
    const paperEl = document.querySelector('.bible-reader-paper');
    if (paperEl && animDir) {
      const animClass = animDir > 0 ? 'page-turn-next' : 'page-turn-prev';
      paperEl.classList.remove('page-turn-next', 'page-turn-prev');
      void paperEl.offsetWidth; // Force Reflow
      paperEl.classList.add(animClass);
    }

    // 구절 리스트 렌더링 (한글 구절 + 하단 스르륵 해설 및 NIV 영어 대조 구절)
    if (verseListEl) {
      const nivBookData = (this.bibleNivDb && this.bibleNivDb[book]) ? this.bibleNivDb[book][chapter - 1] : null;
      const chKey = `${book}_${chapter}`;
      const isNivActive = Boolean(this.isNivGlobalMode || (this.activeNivChapter === chKey));

      verseListEl.innerHTML = verses.map((verseText, idx) => {
        const vNum = idx + 1;
        const isTarget = targetVerse && vNum === targetVerse;
        const nivText = (nivBookData && nivBookData[idx]) ? nivBookData[idx] : '';
        const vKey = `${chKey}_${vNum}`;
        const isNivOpen = this.closedNivVerses.has(vKey) ? false : (this.openedNivVerses.has(vKey) || isNivActive);

        return `
          <div class="bible-reader-verse ${isTarget ? 'is-target' : ''}" id="bverse_${vNum}" onclick="app.onBibleVerseClick('${book}', ${chapter}, ${vNum}, event)">
            <span class="bible-verse-num">${vNum}</span>
            <div class="bible-verse-content-col">
              <div class="bible-verse-body">${verseText}</div>
              <div class="bible-verse-niv-container ${isNivOpen ? 'is-open' : ''}" id="bniv_${vNum}">
                <div class="bible-verse-niv-inner">
                  <div class="bible-verse-niv-box">
                    <span class="bible-verse-niv-tag">NIV</span>
                    <span class="bible-verse-niv-text">${nivText}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      this.syncNivSubToolbarButton();

      // 만약 NIV 활성인데 아직 DB가 로드되지 않았다면 비동기로 로드 후 텍스트 채우기
      if (isNivActive && !this.bibleNivDb) {
        this.loadBibleNivDb().then(() => this.updateNivVersesInView());
      }
    }

    // 이전 장 / 다음 장 라벨 및 버튼 상태 (시편은 '편', 기타는 '장' 단위 지능형 변환)
    const totalChapters = bookData.length;
    if (prevBtn && prevLabel) {
      if (chapter > 1) {
        prevBtn.disabled = false;
        prevLabel.textContent = `${chapter - 1}${unit}`;
      } else {
        const prevBook = this.getAdjacentBook(book, -1);
        if (prevBook && this.bibleFullDb[prevBook]) {
          prevBtn.disabled = false;
          const prevLastCh = this.bibleFullDb[prevBook].length;
          const prevUnit = this.getBibleChapterUnit(prevBook);
          prevLabel.textContent = `${prevBook} ${prevLastCh}${prevUnit}`;
        } else {
          prevBtn.disabled = true;
          prevLabel.textContent = '처음';
        }
      }
    }

    if (nextBtn && nextLabel) {
      if (chapter < totalChapters) {
        nextBtn.disabled = false;
        nextLabel.textContent = `${chapter + 1}${unit}`;
      } else {
        const nextBook = this.getAdjacentBook(book, 1);
        if (nextBook && this.bibleFullDb[nextBook]) {
          nextBtn.disabled = false;
          const nextUnit = this.getBibleChapterUnit(nextBook);
          nextLabel.textContent = `${nextBook} 1${nextUnit}`;
        } else {
          nextBtn.disabled = true;
          nextLabel.textContent = '끝';
        }
      }
    }

    // 상단 퀵 서브바(Sub toolbar) 이전/다음 장 라벨 동기화
    const prevSubLabel = document.getElementById('bibleReaderPrevSubLabel');
    const nextSubLabel = document.getElementById('bibleReaderNextSubLabel');
    if (prevSubLabel && prevLabel) prevSubLabel.textContent = prevLabel.textContent;
    if (nextSubLabel && nextLabel) nextSubLabel.textContent = nextLabel.textContent;

    // 타겟 구절로 부드럽게 스크롤하거나, 이전/다음 장 이동 시 항상 본문 맨 상단(1절)부터 표시
    if (targetVerse) {
      this._isProgrammaticScroll = true;
      const doCenter = () => {
        this.scrollVerseToCenter(targetVerse, autoSelect, book, chapter);
      };
      setTimeout(doCenter, 40);
      setTimeout(doCenter, 200);
    } else {
      // 🌟 이전/다음 장 이동 시 항상 본문 맨 상단(장 제목 & 1절)부터 온전히 보이도록 스크롤 초기화
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }
      const resetScrollToTop = () => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        if (scrollArea) scrollArea.scrollTop = 0;
        const mainEl = document.querySelector('.bible-reader-scroll-area');
        if (mainEl) mainEl.scrollTop = 0;
      };
      resetScrollToTop();
      requestAnimationFrame(resetScrollToTop);
      setTimeout(resetScrollToTop, 20);
      setTimeout(resetScrollToTop, 80);
    }
  }

  navBibleReaderChapter(dir) {
    this.navBibleReaderChapterWithAnim(dir);
  }

  navBibleReaderChapterWithAnim(dir) {
    this.stopChapterSpeech(true);
    this.clearVerseSelection();
    if (!this.isNivGlobalMode) {
      this.activeNivChapter = null;
      this.openedNivVerses.clear();
    }
    // 🌟 이전/다음 장 전환 시 항상 맨 상단(1절 및 장 제목)부터 보이도록 스크롤 즉시 초기화
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const scrollArea = document.getElementById('bibleReaderScrollArea');
    if (scrollArea) scrollArea.scrollTop = 0;

    if (!this.bibleFullDb || !this.currentReaderBook) return;
    const bookData = this.bibleFullDb[this.currentReaderBook];
    if (!bookData) return;

    const currentCh = this.currentReaderChapter || 1;
    const targetCh = currentCh + dir;

    if (targetCh >= 1 && targetCh <= bookData.length) {
      this.currentReaderChapter = targetCh;
      this.renderBibleReaderChapter(this.currentReaderBook, targetCh, null, null, dir);
      this.triggerHapticFeedback(false);
    } else if (targetCh < 1) {
      // 이전 책의 마지막 장으로 이동
      const prevBook = this.getAdjacentBook(this.currentReaderBook, -1);
      if (prevBook && this.bibleFullDb[prevBook]) {
        this.currentReaderBook = prevBook;
        const lastCh = this.bibleFullDb[prevBook].length;
        this.currentReaderChapter = lastCh;
        this.renderBibleReaderChapter(prevBook, lastCh, null, null, dir);
        this.triggerHapticFeedback(false);
      } else {
        this.showToast('성경의 첫 번째 장(창세기 1장)입니다.');
        this.triggerHapticFeedback(true);
      }
    } else if (targetCh > bookData.length) {
      // 다음 책의 1장으로 이동
      const nextBook = this.getAdjacentBook(this.currentReaderBook, 1);
      if (nextBook && this.bibleFullDb[nextBook]) {
        this.currentReaderBook = nextBook;
        this.currentReaderChapter = 1;
        this.renderBibleReaderChapter(nextBook, 1, null, null, dir);
        this.triggerHapticFeedback(false);
      } else {
        const lastUnit = this.getBibleChapterUnit(this.currentReaderBook);
        this.showToast(`성경의 마지막 ${lastUnit}(요한계시록 22장)입니다.`);
        this.triggerHapticFeedback(true);
      }
    }
  }

  showChapterTurnCue(book, chapter, dir) {
    // 🌟 팝업 알림 제거: 상단 칩 바에 장 정보가 명확히 표시되므로 거추장스러운 플로팅 팝업 알림 완전 비활성화
    const existing = document.getElementById('bibleReaderSwipeCue');
    if (existing) existing.remove();
  }

  showEdgeTapFlash(side) {
    const flash = document.createElement('div');
    flash.className = `reader-edge-tap-flash flash-${side}`;
    const container = document.querySelector('.bible-reader-container');
    if (container) {
      container.appendChild(flash);
      setTimeout(() => {
        if (flash && flash.parentNode) flash.remove();
      }, 340);
    }
  }

  triggerHapticFeedback(type = 'light') {
    // 1. Android 및 표준 Web Vibration API 지원 기기 (갤럭시 등)
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        if (type === 'light' || type === false) {
          // 가장 섬세하고 가벼운 틱 진동 (10ms) - 네이티브 탭바 선택감
          navigator.vibrate(10);
        } else if (type === 'medium') {
          navigator.vibrate(18);
        } else if (type === true || type === 'boundary') {
          navigator.vibrate([20, 35, 20]);
        } else if (typeof type === 'number') {
          navigator.vibrate(type);
        }
        return;
      } catch (e) {}
    }

    // 2. iOS Safari (아이폰) - 애플이 navigator.vibrate를 공식 차단해 두었으므로, iOS 17.4+/18+ 스위치 햅틱 트릭 시도
    try {
      if (!this._iosHapticSwitch && document.body) {
        const sw = document.createElement('input');
        sw.type = 'checkbox';
        sw.setAttribute('switch', '');
        sw.style.position = 'fixed';
        sw.style.opacity = '0';
        sw.style.pointerEvents = 'none';
        sw.style.top = '-999px';
        sw.setAttribute('aria-hidden', 'true');
        document.body.appendChild(sw);
        this._iosHapticSwitch = sw;
      }
      if (this._iosHapticSwitch) {
        this._iosHapticSwitch.checked = !this._iosHapticSwitch.checked;
      }
    } catch (e) {}
  }

  initBibleReaderGestures() {
    const scrollArea = document.getElementById('bibleReaderScrollArea');
    const bottomNav = document.querySelector('.bible-reader-bottom-nav');
    const modal = document.getElementById('modalBibleReader');
    if (!scrollArea || !modal) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let touchHasMoved = false;
    let isHorizontalSwipe = false;
    let isVerticalScroll = false;

    // 본문 스크롤 영역 및 하단 독 터치 제스처 (스와이프 & 양끝 탭)
    const handleTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartTime = Date.now();
      touchHasMoved = false;
      isHorizontalSwipe = false;
      isVerticalScroll = false;
    };

    const handleTouchMove = (e) => {
      if (e.touches.length !== 1 || isVerticalScroll) return;
      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (absX > 4 || absY > 4) {
        touchHasMoved = true;
        this._touchMovedFlag = true;
      }

      // 수직 스크롤이 확실한 경우 터치 제스처 즉시 잠금 해제하여 본문 스크롤 허용
      if (!isHorizontalSwipe && absY > 10 && absY > absX) {
        isVerticalScroll = true;
        return;
      }

      // 수평 스와이프 의도가 명확한 경우 (수직의 1.15배 이상 & 14px 이상 이동)
      if (absX > 14 && absX > absY * 1.15) {
        isHorizontalSwipe = true;
      }
    };

    const handleTouchEnd = (e) => {
      if (touchHasMoved || this._touchMovedFlag) {
        this._gestureJustEnded = true;
        setTimeout(() => {
          this._gestureJustEnded = false;
          this._touchMovedFlag = false;
        }, 300);
      }

      if (e.changedTouches.length !== 1) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      const elapsed = Date.now() - touchStartTime;

      // 1. 좌/우 스와이프 제스처 (Swipe Left ➡️ 다음 장, Swipe Right ➡️ 이전 장)
      if (absX >= 36 && absX > absY * 1.15) {
        if (deltaX < 0) {
          this.navBibleReaderChapterWithAnim(1); // 다음 장/편
        } else {
          this.navBibleReaderChapterWithAnim(-1); // 이전 장/편
        }
        return;
      }

      // 2. 화면 양끝 탭 제스처 (리디북스/킨들 스타일: 좌측 14% 이전, 우측 14% 다음)
      // 빠른 탭(280ms 미만, 손가락 흔들림 10px 미만)일 때만 작동
      if (elapsed < 280 && absX < 10 && absY < 10) {
        const target = e.target;
        if (
          target.closest('.bible-verse-body') ||
          target.closest('.btn-dock-chapter') ||
          target.closest('.btn-dock-index') ||
          target.closest('.bible-reader-header') ||
          target.closest('.bible-reader-settings-popover') ||
          target.closest('#bibleVerseActionBar') ||
          target.closest('.bible-verse-action-bar')
        ) {
          return;
        }

        const screenWidth = window.innerWidth || document.documentElement.clientWidth;
        const edgeWidth = Math.max(50, screenWidth * 0.14);

        if (touchStartX <= edgeWidth) {
          this.navBibleReaderChapterWithAnim(-1);
          this.showEdgeTapFlash('left');
          return;
        }

        if (touchStartX >= screenWidth - edgeWidth) {
          this.navBibleReaderChapterWithAnim(1);
          this.showEdgeTapFlash('right');
          return;
        }
      }
    };

    scrollArea.addEventListener('touchstart', handleTouchStart, { passive: true });
    scrollArea.addEventListener('touchmove', handleTouchMove, { passive: true });
    scrollArea.addEventListener('touchend', handleTouchEnd, { passive: true });

    // 본문 스크롤 감지: 글자/배경 설정 팝오버 자동 닫기 및 하단 독 스마트 숨김/복원
    let lastReaderScrollTop = 0;
    let isReaderScrollTicking = false;
    const READER_HIDE_THRESHOLD = 26;
    const READER_SHOW_THRESHOLD = 16;

    scrollArea.addEventListener('scroll', () => {
      if (this._suppressScrollClose) return;
      this.closeBibleReaderSettingsPopover();

      // 📜 구절 선택 팝업메뉴가 열려 있을 때 본문을 위/아래로 자연스럽게 스크롤하면 팝업메뉴 자동 해제
      if (this.selectedVerseData && !this._isProgrammaticScroll) {
        const currentY = scrollArea.scrollTop || window.scrollY || 0;
        const scrollDiff = Math.abs(currentY - (this._verseSelectScrollTop || 0));
        if (scrollDiff > 8) {
          this.clearVerseSelection();
        }
      }

      if (!isReaderScrollTicking) {
        window.requestAnimationFrame(() => {
          const currentY = scrollArea.scrollTop;
          const scrollHeight = scrollArea.scrollHeight;
          const clientHeight = scrollArea.clientHeight;
          const maxScroll = scrollHeight - clientHeight;
          const bottomNavEl = document.querySelector('.app-tabbar') || document.querySelector('.bible-reader-bottom-nav');

          if (bottomNavEl) {
            // 1. 최상단(30px 이내)이거나 마지막 구절에 도달했을 때(바닥 60px 이내): 하단 메뉴 자연스럽게 노출
            if (currentY <= 30 || (maxScroll > 0 && currentY >= maxScroll - 60)) {
              bottomNavEl.classList.remove('nav-hidden');
              lastReaderScrollTop = Math.max(0, currentY);
              isReaderScrollTicking = false;
              return;
            }

            // iOS 바운스 오버스크롤 방지
            if (maxScroll > 0 && currentY > maxScroll) {
              isReaderScrollTicking = false;
              return;
            }

            const delta = currentY - lastReaderScrollTop;

            // 2. 아래로 스크롤하여 성경을 읽어내려갈 때: 하단 메뉴를 아래로 쏙 숨겨 성경 말씀에만 몰입
            if (delta > READER_HIDE_THRESHOLD && currentY > 50) {
              if (!bottomNavEl.classList.contains('nav-hidden')) {
                bottomNavEl.classList.add('nav-hidden');
              }
              lastReaderScrollTop = currentY;
            } else if (delta < -READER_SHOW_THRESHOLD) {
              // 3. 위로 살짝 스크롤할 때: 하단 메뉴 부드럽게 복구
              if (bottomNavEl.classList.contains('nav-hidden')) {
                bottomNavEl.classList.remove('nav-hidden');
              }
              lastReaderScrollTop = currentY;
            }
          }
          isReaderScrollTicking = false;
        });
        isReaderScrollTicking = true;
      }
    }, { passive: true });

    // 설정 팝오버 내부 터치/클릭 이벤트가 외부로 전파되어 설정창이 닫히는 현상 방지
    const popover = document.getElementById('bibleReaderSettingsPopover');
    if (popover) {
      ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click'].forEach(evtType => {
        popover.addEventListener(evtType, (e) => e.stopPropagation(), { passive: false });
      });
    }

    // 본문 빈 곳 탭 시 구절 선택 해제, 설정 팝오버 닫기 및 하단 독 토글
    scrollArea.addEventListener('click', (e) => {
      if (!e.target.closest('#bibleReaderSettingsPopover') && !e.target.closest('#btnBibleReaderSettings')) {
        this.closeBibleReaderSettingsPopover();
      }
      if (!e.target.closest('.bible-reader-verse') && !e.target.closest('#bibleVerseActionBar')) {
        const hadSelected = !!this.selectedVerseData;
        this.clearVerseSelection();
        const bottomNavEl = document.querySelector('.app-tabbar') || document.querySelector('.bible-reader-bottom-nav');
        if (bottomNavEl) {
          if (!hadSelected) {
            bottomNavEl.classList.toggle('nav-hidden');
          } else {
            bottomNavEl.classList.remove('nav-hidden');
          }
        }
      }
    });

    if (bottomNav) {
      bottomNav.addEventListener('touchstart', handleTouchStart, { passive: true });
      bottomNav.addEventListener('touchmove', handleTouchMove, { passive: true });
      bottomNav.addEventListener('touchend', handleTouchEnd, { passive: true });
    }

    // PC 데스크톱 키보드 좌/우 방향키 지원
    window.addEventListener('keydown', (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        this.navBibleReaderChapterWithAnim(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        this.navBibleReaderChapterWithAnim(-1);
      } else if (e.key === 'Escape') {
        this.closeBibleReader();
      }
    });
  }

  setBibleReaderFontSize(size, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    let currentFs = Math.max(15, Math.min(24, parseInt(size, 10)));
    localStorage.setItem('calvary_bible_reader_fs', currentFs);
    document.documentElement.style.setProperty('--bible-reader-fs', `${currentFs}px`);
    this.syncBibleReaderSettingsUI();
    this.showToast(`글자 크기: ${currentFs}px`);
    setTimeout(() => { this._suppressScrollClose = false; }, 500);
  }

  changeBibleReaderFontSize(delta, e) {
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const LEVELS = [14, 15, 16, 17, 18, 19, 20, 22, 24];
    let currentFs = parseInt(localStorage.getItem('calvary_bible_reader_fs') || '18', 10);
    let idx = LEVELS.indexOf(currentFs);
    if (idx === -1) {
      idx = LEVELS.reduce((closest, val, i) => Math.abs(val - currentFs) < Math.abs(LEVELS[closest] - currentFs) ? i : closest, 0);
    }
    const targetIdx = Math.max(0, Math.min(LEVELS.length - 1, idx + delta));
    const nextFs = LEVELS[targetIdx];
    this.setBibleReaderFontSize(nextFs, e);
  }

  setBibleReaderTheme(theme = 'sepia', e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const validThemes = ['midnight', 'sepia', 'paper', 'forest'];
    if (!validThemes.includes(theme)) theme = 'sepia';

    // 사용자가 선택한 테마 색상으로 쉴드 및 DOM 0초 즉각 동기화
    if (typeof window.applyCriticalTheme === 'function') {
      window.applyCriticalTheme(theme);
    }

    const modal = document.getElementById('modalBibleReader');
    validThemes.forEach(t => {
      if (modal) modal.classList.remove(`theme-${t}`);
      document.body.classList.remove(`theme-${t}`);
      document.documentElement.classList.remove(`theme-${t}`);
    });
    if (modal) modal.classList.add(`theme-${theme}`);
    document.body.classList.add(`theme-${theme}`);
    document.documentElement.classList.add(`theme-${theme}`);
    document.documentElement.style.colorScheme = (theme === 'midnight') ? 'dark' : 'light';

    localStorage.setItem('calvary_bible_theme', theme);
    localStorage.setItem('calvary_bible_reader_theme', theme);
    this.syncBibleReaderSettingsUI();

    const themeNames = {
      midnight: '🌙 미드나잇 다크',
      sepia: '📜 웜 아이보리 (눈이 편한 성경책 미색)',
      paper: '☀️ 클린 화이트 (선명한 주간)',
      forest: '🌿 소프트 그린 (초록빛 힐링)'
    };
    this.showToast(`독서 배경: ${themeNames[theme] || theme}`);
    setTimeout(() => { this._suppressScrollClose = false; }, 500);
  }

  toggleBibleReaderSettingsPopover(e, triggerBtn) {
    this.triggerHapticFeedback('light');
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    const popover = document.getElementById('bibleReaderSettingsPopover');
    const targetBtn = triggerBtn || e?.currentTarget || document.getElementById('btnBibleReaderSettings');
    if (!popover) return;
    const isHidden = popover.classList.contains('hidden');
    if (isHidden) {
      popover.classList.remove('hidden', 'closing');
      if (targetBtn) {
        targetBtn.setAttribute('aria-expanded', 'true');
        const rect = targetBtn.getBoundingClientRect();
        popover.style.top = Math.max(52, rect.bottom + 8) + 'px';
        const rightOffset = Math.max(14, window.innerWidth - rect.right - 8);
        popover.style.right = rightOffset + 'px';
      }
      this.syncBibleReaderSettingsUI();
    } else {
      this.closeBibleReaderSettingsPopover();
    }
  }

  closeBibleReaderSettingsPopover() {
    const popover = document.getElementById('bibleReaderSettingsPopover');
    const btn = document.getElementById('btnBibleReaderSettings');
    if (!popover || popover.classList.contains('hidden') || popover.classList.contains('closing')) return;
    popover.classList.add('closing');
    setTimeout(() => {
      popover.classList.add('hidden');
      popover.classList.remove('closing');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }, 180);
  }

  syncBibleReaderSettingsUI() {
    const currentFs = parseInt(localStorage.getItem('calvary_bible_reader_fs') || '18', 10);
    const fsDisplay = document.getElementById('bibleReaderFsDisplay');
    if (fsDisplay) fsDisplay.textContent = `${currentFs}px`;

    // 폰트 트랙 도트(인디케이터) 상태 동기화
    document.querySelectorAll('#bibleReaderFsTrack .fs-track-tick').forEach(tick => {
      const level = parseInt(tick.dataset?.level || '18', 10);
      tick.classList.toggle('active', level <= currentFs);
      tick.classList.toggle('current', level === currentFs);
    });

    // 테마 버튼 액티브 상태 동기화
    const currentTheme = localStorage.getItem('calvary_bible_theme') || localStorage.getItem('calvary_bible_reader_theme') || 'sepia';
    document.querySelectorAll('.btn-theme-swatch, .btn-reader-theme-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === currentTheme);
    });

    // 🎙️ 낭독 목소리 세그먼트 토글 동기화 (남자 / 여자)
    const currentGender = localStorage.getItem('calvary_bible_tts_gender') || 'male';
    document.querySelectorAll('.voice-toggle .btn-segmented-pill').forEach(btn => {
      const isActive = btn.dataset.voice === currentGender;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    // ⚡ 낭독 속도 세그먼트 토글 동기화 (0.8x, 0.9x, 1.0x, 1.1x)
    const currentSpeed = parseFloat(localStorage.getItem('calvary_bible_tts_speed') || '1.0');
    document.querySelectorAll('.speed-toggle .btn-segmented-pill').forEach(btn => {
      const btnSpeed = parseFloat(btn.dataset.speed || '0.9');
      const isActive = Math.abs(btnSpeed - currentSpeed) < 0.05;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    // 📖 NIV 영어 대조 세그먼트 토글 동기화 (전체 성경 전역 설정 기준)
    const isNiv = Boolean(this.isNivGlobalMode);
    const badge = document.getElementById('bibleReaderNivBadge');
    if (badge) {
      badge.textContent = isNiv ? 'ON' : 'OFF';
      badge.style.background = isNiv ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)';
      badge.style.color = isNiv ? '#10B981' : '#F59E0B';
    }
    const btnOff = document.getElementById('btnNivToggleOff');
    const btnOn = document.getElementById('btnNivToggleOn');
    if (btnOff) {
      btnOff.classList.toggle('active', !isNiv);
      btnOff.setAttribute('aria-checked', !isNiv ? 'true' : 'false');
    }
    if (btnOn) {
      btnOn.classList.toggle('active', isNiv);
      btnOn.setAttribute('aria-checked', isNiv ? 'true' : 'false');
    }

    // 🔤 한글 글꼴 세그먼트 토글 동기화
    const currentFontKo = this.readerFontKo || localStorage.getItem('calvary_bible_font_ko') || 'gowun';
    document.querySelectorAll('.font-ko-toggle .btn-segmented-pill').forEach(btn => {
      const isActive = btn.dataset.fontKo === currentFontKo;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    // 🔤 영문 글꼴 세그먼트 토글 동기화
    const currentFontEn = this.readerFontEn || localStorage.getItem('calvary_bible_font_en') || 'charter';
    document.querySelectorAll('.font-en-toggle .btn-segmented-pill').forEach(btn => {
      const isActive = btn.dataset.fontEn === currentFontEn;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    this.syncNivSubToolbarButton();
  }

  getBibleFontKoFamily(fontKey) {
    const map = {
      gowun: "'Gowun Batang', 'Nanum Myeongjo', Georgia, serif",
      ridi: "'RIDI Batang', 'RIDIBatang', 'Gowun Batang', serif",
      myeongjo: "'Nanum Myeongjo', 'Gowun Batang', serif",
      pretendard: "'Pretendard Variable', 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    };
    return map[fontKey] || map.gowun;
  }

  getBibleFontEnFamily(fontKey) {
    const map = {
      charter: "'Charter', 'Iowan Old Style', 'Georgia', serif",
      georgia: "'Georgia', 'Times New Roman', serif",
      merriweather: "'Merriweather', 'Georgia', serif",
      sans: "-apple-system, BlinkMacSystemFont, 'Pretendard', system-ui, sans-serif"
    };
    return map[fontKey] || map.charter;
  }

  applyBibleReaderFonts() {
    const koKey = this.readerFontKo || localStorage.getItem('calvary_bible_font_ko') || 'gowun';
    const enKey = this.readerFontEn || localStorage.getItem('calvary_bible_font_en') || 'charter';
    const koFamily = this.getBibleFontKoFamily(koKey);
    const enFamily = this.getBibleFontEnFamily(enKey);
    document.documentElement.style.setProperty('--bible-font-ko', koFamily);
    document.documentElement.style.setProperty('--bible-font-en', enFamily);
  }

  setBibleReaderFontKo(fontKey, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const validFonts = ['gowun', 'ridi', 'myeongjo', 'pretendard'];
    if (!validFonts.includes(fontKey)) fontKey = 'gowun';
    this.readerFontKo = fontKey;
    localStorage.setItem('calvary_bible_font_ko', fontKey);
    this.applyBibleReaderFonts();
    this.syncBibleReaderSettingsUI();
    const names = {
      gowun: '고운바탕 (기본)',
      ridi: '리디바탕 (전자책 표준)',
      myeongjo: '나눔명조',
      pretendard: '프리텐다드 (고딕)'
    };
    this.showToast(`한글 글꼴: ${names[fontKey] || fontKey}`);
    setTimeout(() => { this._suppressScrollClose = false; }, 400);
  }

  setBibleReaderFontEn(fontKey, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const validFonts = ['charter', 'georgia', 'merriweather', 'sans'];
    if (!validFonts.includes(fontKey)) fontKey = 'charter';
    this.readerFontEn = fontKey;
    localStorage.setItem('calvary_bible_font_en', fontKey);
    this.applyBibleReaderFonts();
    this.syncBibleReaderSettingsUI();
    const names = {
      charter: 'Charter (기본)',
      georgia: 'Georgia',
      merriweather: 'Merriweather',
      sans: '산세리프 (System)'
    };
    this.showToast(`영문 글꼴: ${names[fontKey] || fontKey}`);
    setTimeout(() => { this._suppressScrollClose = false; }, 400);
  }

  setBibleTtsGender(gender, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    this.ttsGender = gender === 'female' ? 'female' : 'male';
    localStorage.setItem('calvary_bible_tts_gender', this.ttsGender);
    this.syncBibleReaderSettingsUI();
    const label = this.ttsGender === 'female' ? '여자' : '남자';
    this.showToast(`낭독 목소리: ${label}`);
    if (this.isSpeakingVerse) {
      this.startVerseSpeech();
    }
    setTimeout(() => { this._suppressScrollClose = false; }, 400);
  }

  setBibleTtsSpeed(speed, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const numSpeed = parseFloat(speed) || 0.9;
    this.ttsSpeed = numSpeed;
    localStorage.setItem('calvary_bible_tts_speed', numSpeed.toString());
    this.syncBibleReaderSettingsUI();
    this.showToast(`낭독 속도: ${numSpeed}x`);
    if (this.isSpeakingVerse) {
      this.startVerseSpeech();
    }
    setTimeout(() => { this._suppressScrollClose = false; }, 400);
  }

  // 📖 NIV 영어 대조 모드 설정 (전체 성경 66권 모든 권/장/절 일괄 대조 및 영구 기억)
  async setBibleNivMode(enabled, e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    this.isNivGlobalMode = Boolean(enabled);
    localStorage.setItem('calvary_bible_niv_mode', enabled ? 'true' : 'false');

    if (enabled) {
      this.closedNivVerses.clear();
      if (!this.bibleNivDb) {
        await this.loadBibleNivDb();
      }
      this.showToast('NIV 영어 성경 대조 활성화 (모든 성경 말씀 적용)');
    } else {
      this.activeNivChapter = null;
      this.openedNivVerses.clear();
      this.closedNivVerses.clear();
      this.showToast('개역개정 단독 보기 모드 (영어 성경 꺼짐)');
    }

    this.updateNivVersesInView();
    this.syncBibleReaderSettingsUI();
    this.syncSelectedVerseNivButton();
    setTimeout(() => { this._suppressScrollClose = false; }, 400);
  }

  async toggleBibleNivMode(e) {
    await this.setBibleNivMode(!this.isNivGlobalMode, e);
  }

  syncNivSubToolbarButton() {
    const btn = document.getElementById('btnSubToolbarNivToggle');
    if (!btn) return;
    btn.classList.toggle('active', Boolean(this.isNivGlobalMode));
  }

  closeBibleReader() {
    this.stopChapterSpeech(true);
    this.clearVerseSelection();
    this.closeBibleReaderSettingsPopover();
    this.closeBibleReaderSavedSheet();
    this.closeBibleSearchSheet();
    this.closeBibleBookPicker();
    this.switchTab('reels');
  }

  // ==========================================
  // 📌 성경 구절 선택 및 플로팅 옵션 액션 바 (보관, 공유, 이미지, AI)
  // ==========================================
  onBibleVerseClick(book, chapter, verseNum, e) {
    if (e) e.stopPropagation();
    // 제스처 스와이프 또는 스크롤 동작 중/직후의 우발적 탭은 무시
    if (this._gestureJustEnded || this._isUserScrolling || this._touchMovedFlag) return;

    if (!this.bibleFullDb || !this.bibleFullDb[book]) return;
    const bookData = this.bibleFullDb[book];
    if (!bookData[chapter - 1] || !bookData[chapter - 1][verseNum - 1]) return;
    const verseText = bookData[chapter - 1][verseNum - 1];

    // 성가대 앱 방식: 이미 선택된 구절을 다시 탭하면 메뉴 닫힘 (토글)
    const isAlreadySelected = Boolean(
      (this.selectedVerseData &&
       this.selectedVerseData.book === book &&
       Number(this.selectedVerseData.chapter) === Number(chapter) &&
       Number(this.selectedVerseData.verse) === Number(verseNum)) ||
      (e && e.target && e.target.closest('.bible-reader-verse.is-selected'))
    );

    if (isAlreadySelected) {
      this.clearVerseSelection();
      this.triggerHapticFeedback('light');
      return;
    }

    this.selectBibleVerse(book, chapter, verseNum, verseText);
  }

  selectBibleVerse(book, chapter, verseNum, text, ensureVisible = true) {
    this.stopVerseSpeech();
    document.querySelectorAll('.bible-reader-verse.is-selected').forEach(el => el.classList.remove('is-selected'));

    const targetEl = document.getElementById(`bverse_${verseNum}`);
    if (targetEl) targetEl.classList.add('is-selected');

    this._verseSelectScrollTop = window.scrollY || document.documentElement.scrollTop || 0;

    this.selectedVerseData = { book, chapter, verse: verseNum, text };
    this.syncSelectedVerseSaveButton();
    this.syncSelectedVerseNivButton();

    // 🌟 사용자가 듣기 버튼을 누르기 전 0.5~1초 동안 백그라운드에서 즉시 사전 로드 (딜레이 0초 실현)
    this.preloadVerseSpeech(book, chapter, verseNum, text);

    const bar = document.getElementById('bibleVerseActionBar');
    if (bar && targetEl) {
      targetEl.after(bar);
      bar.classList.remove('closing');
      bar.classList.remove('hidden');
      if (ensureVisible) {
        this.ensureVerseActionVisible(targetEl, bar);
      }
    }

    // 구절 선택 시 하단 독을 숨겨서 본문에만 온전히 집중되도록 지원
    const bottomNav = document.querySelector('.app-tabbar') || document.querySelector('.bible-reader-bottom-nav');
    if (bottomNav) bottomNav.classList.add('nav-hidden');

    this.triggerHapticFeedback(false);
  }

  ensureVerseActionVisible(targetEl, bar) {
    if (!targetEl || !bar) return;

    this._isProgrammaticScroll = true;
    setTimeout(() => {
      const barRect = bar.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const viewHeight = window.innerHeight || document.documentElement.clientHeight;
      const bottomSafe = 84; // 하단 탭바 여백

      // 만약 액션 바 하단이 뷰포트 하단을 넘어가면 부드럽게 스크롤 보정
      if (barRect.bottom > viewHeight - bottomSafe) {
        const offset = barRect.bottom - (viewHeight - bottomSafe);
        window.scrollBy({ top: offset, behavior: 'smooth' });
      } else if (targetRect.top < 70) {
        const offset = targetRect.top - 70;
        window.scrollBy({ top: offset, behavior: 'smooth' });
      }

      setTimeout(() => {
        this._verseSelectScrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        this._isProgrammaticScroll = false;
      }, 350);
    }, 60);
  }

  // 🎯 성경 구절을 화면의 정확한 수직 정중앙에 위치시키는 정밀 스크롤 엔진
  scrollVerseToCenter(verseNum, autoSelect = false, book = null, chapter = null) {
    const targetEl = document.getElementById(`bverse_${verseNum}`);
    if (!targetEl) return;

    this._isProgrammaticScroll = true;

    // 1. 요청 시 구절 선택 및 액션바 표시 (화면 하단 밀림 방지를 위해 ensureVisible = false 전달)
    if (autoSelect && book && chapter && this.bibleFullDb && this.bibleFullDb[book]) {
      const verseText = (this.bibleFullDb[book][chapter - 1] && this.bibleFullDb[book][chapter - 1][verseNum - 1]) || '';
      this.selectBibleVerse(book, chapter, verseNum, verseText, false);
    }

    // 2. 화면 세로 정중앙 위치 정밀 계산
    const rect = targetEl.getBoundingClientRect();
    const currentScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const targetAbsoluteTop = rect.top + currentScrollY;
    const targetHeight = targetEl.offsetHeight || 50;
    const vh = window.innerHeight || document.documentElement.clientHeight;

    // 상단 고정 헤더(상단바 + 서브 툴바 약 95px)와 하단 탭바 여백을 감안한 뷰포트 정확한 수직 중심
    const headerOffset = 95;
    const bottomOffset = 70;
    const visibleCenterY = headerOffset + (vh - headerOffset - bottomOffset) / 2;

    const desiredScrollY = Math.max(0, Math.round(targetAbsoluteTop + (targetHeight / 2) - visibleCenterY));

    // 3. window 스크롤 (부드러운 정중앙 이동)
    window.scrollTo({
      top: desiredScrollY,
      behavior: 'smooth'
    });
    this._verseSelectScrollTop = desiredScrollY;

    // 4. scrollArea 스크롤 (컨테이너 스크롤 모드 지원)
    const scrollArea = document.getElementById('bibleReaderScrollArea');
    if (scrollArea && scrollArea.scrollHeight > scrollArea.clientHeight) {
      const areaRect = scrollArea.getBoundingClientRect();
      const areaTargetTop = (rect.top - areaRect.top) + scrollArea.scrollTop;
      const areaDesired = Math.max(0, Math.round(areaTargetTop + (targetHeight / 2) - (scrollArea.clientHeight / 2)));
      scrollArea.scrollTo({
        top: areaDesired,
        behavior: 'smooth'
      });
    }

    // 5. 스크롤 완료 후 사용자 인터랙션 스크롤 감지 플래그 복구
    setTimeout(() => {
      this._isProgrammaticScroll = false;
      this._verseSelectScrollTop = window.scrollY || document.documentElement.scrollTop || desiredScrollY;
    }, 500);
  }

  syncSelectedVerseSaveButton() {
    const btn = document.getElementById('btnVerseActionSave');
    const txt = document.getElementById('btnVerseActionSaveText');
    const svg = document.getElementById('iconVerseBookmark');
    if (!this.selectedVerseData || !btn) return;
    const { book, chapter, verse } = this.selectedVerseData;
    const ref = `${book} ${chapter}:${verse}`;
    const isSaved = this.getSavedVerseRefs().includes(ref);
    btn.classList.toggle('is-saved', isSaved);
    if (txt) txt.textContent = isSaved ? '보관됨' : '보관';
    if (svg) {
      svg.setAttribute('fill', isSaved ? '#F59E0B' : 'none');
      svg.style.color = isSaved ? '#F59E0B' : 'currentColor';
    }
  }

  // 📌 선택된 구절의 NIV 영문 개별 토글 (현재 권/장에 한정 스르륵 열림 / 닫힘)
  async toggleSelectedVerseNiv(e) {
    this.triggerHapticFeedback('light');
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    if (!this.selectedVerseData) return;
    const { book, chapter, verse: vNum } = this.selectedVerseData;
    const vKey = `${book}_${chapter}_${vNum}`;
    const container = document.getElementById(`bniv_${vNum}`);
    if (!container) return;

    if (!this.bibleNivDb) {
      await this.loadBibleNivDb();
      this.updateNivVersesInView();
    }

    const isOpen = container.classList.contains('is-open');
    if (isOpen) {
      container.classList.remove('is-open');
      this.openedNivVerses.delete(vKey);
      this.closedNivVerses.add(vKey); // 🌟 사용자가 특정 구절을 개별적으로 접었음을 기억
      this.syncSelectedVerseNivButton(false);
      this.showToast(`${vNum}절 NIV 영어 접기`);
    } else {
      const nivTextEl = container.querySelector('.bible-verse-niv-text');
      if (nivTextEl && !nivTextEl.textContent.trim()) {
        const nivText = (this.bibleNivDb && this.bibleNivDb[book] && this.bibleNivDb[book][chapter - 1])
          ? this.bibleNivDb[book][chapter - 1][vNum - 1]
          : '';
        nivTextEl.textContent = nivText;
      }
      container.classList.add('is-open');
      this.openedNivVerses.add(vKey);
      this.closedNivVerses.delete(vKey); // 🌟 다시 펼쳤으므로 접힘 목록에서 제거
      this.syncSelectedVerseNivButton(true);
      this.showToast(`${vNum}절 NIV 영어 대조`);
    }
  }

  syncSelectedVerseNivButton(forcedState = null) {
    const btn = document.getElementById('btnVerseActionNiv');
    if (!btn || !this.selectedVerseData) return;
    const { book, chapter, verse: vNum } = this.selectedVerseData;
    const isOpen = (forcedState !== null) ? forcedState : this.isVerseNivOpen(book, chapter, vNum);
    btn.classList.toggle('active', Boolean(isOpen));
  }

  formatSavedDateTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${y}.${m}.${day} ${hours}:${mins}`;
  }

  toggleSelectedVerseSave() {
    if (!this.selectedVerseData) return;
    const { book, chapter, verse } = this.selectedVerseData;
    const ref = `${book} ${chapter}:${verse}`;
    const unit = this.getBibleChapterUnit(book);
    const saved = this.getSavedVerseRefs();
    const meta = this.getSavedVerseMeta();
    const idx = saved.indexOf(ref);
    if (idx >= 0) {
      saved.splice(idx, 1);
      delete meta[ref];
      this.showToast(`${book} ${chapter}${unit} ${verse}절 말씀이 보관함에서 해제되었습니다.`);
    } else {
      saved.push(ref);
      meta[ref] = { savedAt: Date.now() };
      this.showToast(`📌 ${book} ${chapter}${unit} ${verse}절 말씀이 보관함에 저장되었습니다.`);
      this.triggerHapticFeedback(true);
    }
    this.saveVerseRefs(saved);
    this.saveVerseMeta(meta);
    this.syncSelectedVerseSaveButton();
    this.updateBibleReaderSavedBadge();
  }

  openBibleReaderSavedSheet() {
    this.triggerHapticFeedback('light');
    this.closeBibleReaderSettingsPopover();
    this.clearVerseSelection(); // 플로팅 옵션 바가 뒤에 비치거나 겹치지 않도록 깔끔하게 닫기
    const sheet = document.getElementById('bibleReaderSavedSheet');
    if (!sheet) return;

    // 성경 뷰어의 현재 테마(미드나잇 다크, 세피아, 화이트, 포레스트)를 시트에 동기화
    const currentTheme = localStorage.getItem('calvary_bible_theme') || localStorage.getItem('calvary_bible_reader_theme') || 'sepia';
    ['midnight', 'sepia', 'paper', 'forest'].forEach(t => sheet.classList.remove(`theme-${t}`));
    sheet.classList.add(`theme-${currentTheme}`);

    this.renderBibleReaderSavedList();
    sheet.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeBibleReaderSavedSheet(withAnim = true) {
    const sheet = document.getElementById('bibleReaderSavedSheet');
    if (!sheet || sheet.classList.contains('hidden')) return;
    const finish = () => {
      sheet.classList.add('hidden');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
    if (withAnim) {
      const card = sheet.querySelector('.bible-sheet-saved-card') || sheet.querySelector('.bible-sheet-card');
      this.dismissBottomSheetWithAnimation(sheet, card, finish);
    } else {
      finish();
    }
  }

  async renderBibleReaderSavedList() {
    const listEl = document.getElementById('bibleReaderSavedList');
    const countEl = document.getElementById('bibleReaderSavedSheetCount');
    if (!listEl) return;
    const savedRefs = this.getSavedVerseRefs();
    const meta = this.getSavedVerseMeta();
    if (countEl) countEl.textContent = String(savedRefs.length);

    if (savedRefs.length === 0) {
      listEl.innerHTML = `
        <div class="bible-saved-empty">
          <div class="bible-saved-empty-icon">🔖</div>
          <div class="bible-saved-empty-title">보관된 말씀이 없습니다</div>
          <div class="bible-saved-empty-desc">
            성경책을 읽으시면서 마음에 와닿는 구절을 탭한 후<br>
            하단 옵션 메뉴의 <strong>[보관]</strong>을 누르면 이곳에 모아볼 수 있습니다.
          </div>
        </div>
      `;
      return;
    }

    if (!this.bibleFullDb) {
      listEl.innerHTML = `<div class="bible-saved-loading"><span>성경 구절을 불러오는 중...</span></div>`;
      try { await this.loadBibleFullDb(); } catch (e) {}
    }

    listEl.innerHTML = savedRefs.map(ref => {
      const parsed = this.parseBibleReference(ref);
      let text = '';
      let displayRef = ref;
      if (parsed) {
        const unit = this.getBibleChapterUnit(parsed.book);
        displayRef = `${parsed.book} ${parsed.chapter}${unit} ${parsed.start}절`;
        if (this.bibleFullDb && this.bibleFullDb[parsed.book] && this.bibleFullDb[parsed.book][parsed.chapter - 1]) {
          text = this.bibleFullDb[parsed.book][parsed.chapter - 1][parsed.start - 1] || '';
        }
      }
      if (!text) {
        const reelItem = (window.BIBLE_REELS_DATA || []).find(r => r.ref === ref);
        if (reelItem) text = reelItem.text;
      }
      const itemMeta = meta[ref] || {};
      const timeStr = this.formatSavedDateTime(itemMeta.savedAt);
      return `
        <div class="bible-saved-item-card" onclick="app.navigateFromSavedSheet('${ref}')">
          <div class="bible-saved-item-header">
            <div class="bible-saved-item-meta">
              <span class="bible-saved-item-ref">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                <span>${displayRef}</span>
              </span>
              ${timeStr ? `
                <span class="bible-saved-item-time" title="보관 일시">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  <span>${timeStr}</span>
                </span>
              ` : ''}
            </div>
            <button type="button" class="btn-saved-item-remove" onclick="app.removeSavedVerseFromSheet('${ref}', event)" aria-label="보관 해제" title="보관 해제">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <p class="bible-saved-item-body">${text ? `"${text}"` : '말씀 원문으로 이동하기'}</p>
        </div>
      `;
    }).join('');
  }

  navigateFromSavedSheet(ref) {
    this.triggerHapticFeedback('light');
    const parsed = this.parseBibleReference(ref);
    if (!parsed) return;
    this.closeBibleReaderSavedSheet();
    this.switchTab('bible');
    this.openBibleReader(parsed.book, parsed.chapter, parsed.start, null, true);
    const unit = this.getBibleChapterUnit(parsed.book);
    this.showToast(`${parsed.book} ${parsed.chapter}${unit} ${parsed.start}절 말씀으로 이동했습니다.`);
  }

  removeSavedVerseFromSheet(ref, e) {
    this.triggerHapticFeedback('light');
    if (e) e.stopPropagation();
    const saved = this.getSavedVerseRefs();
    const meta = this.getSavedVerseMeta();
    const idx = saved.indexOf(ref);
    if (idx >= 0) {
      saved.splice(idx, 1);
      delete meta[ref];
      this.saveVerseRefs(saved);
      this.saveVerseMeta(meta);
      this.showToast('보관함에서 말씀이 해제되었습니다.');
      this.renderBibleReaderSavedList();
      this.updateBibleReaderSavedBadge();
      this.syncSelectedVerseSaveButton();
    }
  }

  // ==========================================
  // 🔍 성경 초고속 스마트 통합 검색 엔진 (0.003초 인메모리 전문 검색 & 스마트 네비게이터)
  // ==========================================
  get BIBLE_ABBR_MAP() {
    return {
      '창':'창세기','출':'출애굽기','레':'레위기','민':'민수기','신':'신명기',
      '수':'여호수아','삿':'사사기','룻':'룻기','삼상':'사무엘상','삼하':'사무엘하',
      '왕상':'열왕기상','왕하':'열왕기하','대상':'역대상','대하':'역대하','스':'에스라',
      '느':'느헤미야','에':'에스더','욥':'욥기','시':'시편','잠':'잠언',
      '전':'전도서','아':'아가','사':'이사야','렘':'예레미야','애':'예레미야애가',
      '겔':'에스겔','단':'다니엘','호':'호세아','욜':'요엘','암':'아모스',
      '옵':'오바댜','욘':'요나','미':'미가','나':'나훔','합':'하박국',
      '습':'스바냐','학':'학개','슥':'스가랴','말':'말라기',
      '마':'마태복음','막':'마가복음','눅':'누가복음','요':'요한복음','행':'사도행전',
      '롬':'로마서','고전':'고린도전서','고후':'고린도후서','갈':'갈라디아서','엡':'에베소서',
      '빌':'빌립보서','골':'골로새서','살전':'데살로니가전서','살후':'데살로니가후서',
      '딤전':'디모데전서','딤후':'디모데후서','딛':'디도서','몬':'빌레몬서','히':'히브리서',
      '약':'야고보서','벧전':'베드로전서','벧후':'베드로후서','요일':'요한일서',
      '요이':'요한이서','요삼':'요한삼서','유':'유다서','계':'요한계시록'
    };
  }

  getKoreanChosung(str) {
    if (!str) return '';
    const CHOSUNG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    let res = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i) - 0xAC00;
      if (code >= 0 && code <= 11171) {
        res += CHOSUNG[Math.floor(code / 588)];
      } else {
        res += str.charAt(i);
      }
    }
    return res;
  }

  resolveBibleBookFromQuery(token) {
    if (!token) return null;
    const t = token.trim();
    if (this.BIBLE_CANON_BOOKS.includes(t)) return t;
    if (this.BIBLE_ABBR_MAP[t]) return this.BIBLE_ABBR_MAP[t];
    const found = this.BIBLE_CANON_BOOKS.find(b => b.startsWith(t));
    return found || null;
  }

  parseBibleDirectReference(query) {
    if (!query) return null;
    const q = query.trim();
    const m = q.match(/^([1-3]?[가-힣]+)\s*(\d+)(?:[:장편\s]\s*(\d+))?/);
    if (!m) return null;
    const book = this.resolveBibleBookFromQuery(m[1]);
    if (!book) return null;
    return {
      book,
      chapter: parseInt(m[2], 10),
      verse: m[3] ? parseInt(m[3], 10) : 1,
      hasVerse: !!m[3],
      raw: q
    };
  }

  openBibleSearchSheet() {
    this.triggerHapticFeedback('light');
    this.closeBibleReaderSettingsPopover();
    this.clearVerseSelection();
    const sheet = document.getElementById('bibleSearchSheet');
    if (!sheet) return;

    // 성경 뷰어 현재 테마 동기화
    const currentTheme = localStorage.getItem('calvary_bible_theme') || localStorage.getItem('calvary_bible_reader_theme') || 'sepia';
    ['midnight', 'sepia', 'paper', 'forest'].forEach(t => sheet.classList.remove(`theme-${t}`));
    sheet.classList.add(`theme-${currentTheme}`);

    // 최근 검색어 렌더링
    this.renderRecentBibleSearches();

    sheet.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // 📱 모바일 가상 키패드 뷰포트 반응형 보정 (키패드가 올라와도 상단 검색창이 가려지지 않고 본문이 키패드 바로 위까지 스크롤됨)
    if (window.visualViewport) {
      if (this._onBibleSearchViewportResize) {
        window.visualViewport.removeEventListener('resize', this._onBibleSearchViewportResize);
        window.visualViewport.removeEventListener('scroll', this._onBibleSearchViewportResize);
      }
      this._onBibleSearchViewportResize = () => {
        const sheetCard = document.querySelector('#bibleSearchSheet .bible-sheet-search-card');
        if (sheetCard && !sheet.classList.contains('hidden')) {
          if (window.innerWidth <= 640) {
            sheetCard.style.height = `${window.visualViewport.height}px`;
            sheetCard.style.maxHeight = `${window.visualViewport.height}px`;
          } else {
            sheetCard.style.height = '';
            sheetCard.style.maxHeight = '';
          }
        }
      };
      window.visualViewport.addEventListener('resize', this._onBibleSearchViewportResize);
      window.visualViewport.addEventListener('scroll', this._onBibleSearchViewportResize);
      this._onBibleSearchViewportResize();
    }

    setTimeout(() => {
      const input = document.getElementById('bibleSearchInput');
      if (input) {
        input.focus();
        if (input.value) {
          this.onBibleSearchInput(input.value);
        }
      }
    }, 120);

    if (!this.bibleFullDb) {
      this.loadBibleFullDb().catch(() => {});
    }
  }

  onBibleSearchBackdropPointerDown(e) {
    this._bibleSearchBackdropDownTarget = e.target;
  }

  onBibleSearchBackdropClick(e) {
    // 텍스트를 지우거나 가상 키패드가 리사이즈될 때 backdrop으로 튀는 오클릭 원천 차단
    if (e.target === e.currentTarget && this._bibleSearchBackdropDownTarget === e.currentTarget) {
      // 모바일에서는 실수로 닫히는 것을 방지하기 위해 닫기 버튼 사용을 권장하고 순수 배경 빈공간 탭 시에만 닫기
      this.closeBibleSearchSheet();
    }
    this._bibleSearchBackdropDownTarget = null;
  }

  closeBibleSearchSheet(withAnim = true) {
    const sheet = document.getElementById('bibleSearchSheet');
    if (!sheet || sheet.classList.contains('hidden')) return;

    const input = document.getElementById('bibleSearchInput');
    if (input) input.blur();

    const finish = () => {
      sheet.classList.add('hidden');
      if (window.visualViewport && this._onBibleSearchViewportResize) {
        window.visualViewport.removeEventListener('resize', this._onBibleSearchViewportResize);
        window.visualViewport.removeEventListener('scroll', this._onBibleSearchViewportResize);
        this._onBibleSearchViewportResize = null;
      }
      const sheetCard = document.querySelector('#bibleSearchSheet .bible-sheet-search-card');
      if (sheetCard) {
        sheetCard.style.height = '';
        sheetCard.style.maxHeight = '';
      }
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };

    if (withAnim) {
      const card = sheet.querySelector('.bible-sheet-search-card') || sheet.querySelector('.bible-sheet-card');
      this.dismissBottomSheetWithAnimation(sheet, card, finish);
    } else {
      finish();
    }
  }

  clearBibleSearchInput(e) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    this.triggerHapticFeedback('light');
    const input = document.getElementById('bibleSearchInput');
    if (input) {
      input.value = '';
      this.onBibleSearchInput('');
      input.focus();
    }
  }

  getRecentBibleSearches() {
    try {
      return JSON.parse(localStorage.getItem('calvary_bible_recent_searches') || '[]');
    } catch (e) {
      return [];
    }
  }

  saveRecentBibleSearch(keyword) {
    if (!keyword) return;
    const clean = keyword.trim();
    if (!clean || clean.length < 1) return;
    let list = this.getRecentBibleSearches().filter(k => k !== clean);
    list.unshift(clean);
    list = list.slice(0, 10);
    try {
      localStorage.setItem('calvary_bible_recent_searches', JSON.stringify(list));
    } catch (e) {}
  }

  clearRecentBibleSearches() {
    this.triggerHapticFeedback('light');
    localStorage.removeItem('calvary_bible_recent_searches');
    this.renderRecentBibleSearches();
    this.showToast('최근 검색어가 모두 삭제되었습니다.');
  }

  renderRecentBibleSearches() {
    const wrap = document.getElementById('bibleRecentSearchWrap');
    const chipsEl = document.getElementById('bibleRecentSearchChips');
    if (!wrap || !chipsEl) return;
    const list = this.getRecentBibleSearches();
    if (list.length === 0) {
      wrap.classList.add('hidden');
      chipsEl.innerHTML = '';
      return;
    }
    wrap.classList.remove('hidden');
    chipsEl.innerHTML = list.map(item => `
      <button type="button" class="bible-keyword-chip" onclick="app.applyBibleSearchKeyword('${item.replace(/'/g, "\\'")}')">
        <span>${item}</span>
      </button>
    `).join('');
  }

  applyBibleSearchKeyword(keyword) {
    this.triggerHapticFeedback('light');
    const input = document.getElementById('bibleSearchInput');
    if (input) {
      input.value = keyword;
      this.onBibleSearchInput(keyword);
      input.focus();
    }
  }

  setBibleSearchFilter(filter = 'ALL') {
    this.triggerHapticFeedback('light');
    this._bibleSearchFilter = filter;
    document.querySelectorAll('.btn-search-filter').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    this.renderBibleSearchResults();
  }

  async onBibleSearchInput(rawVal) {
    const query = (rawVal || '').trim();
    const clearBtn = document.getElementById('btnBibleSearchClear');
    if (clearBtn) clearBtn.classList.toggle('hidden', query.length === 0);

    const initialEl = document.getElementById('bibleSearchInitialState');
    const quickJumpEl = document.getElementById('bibleSearchQuickJumpArea');
    const filterBar = document.getElementById('bibleSearchFilterBar');
    const resultsWrap = document.getElementById('bibleSearchResultsWrap');
    const emptyState = document.getElementById('bibleSearchEmptyState');

    if (!query) {
      if (initialEl) initialEl.classList.remove('hidden');
      if (quickJumpEl) { quickJumpEl.innerHTML = ''; quickJumpEl.classList.add('hidden'); }
      if (filterBar) filterBar.classList.add('hidden');
      if (resultsWrap) resultsWrap.classList.add('hidden');
      if (emptyState) emptyState.classList.add('hidden');
      this._bibleSearchResults = [];
      this.renderRecentBibleSearches();
      return;
    }

    if (initialEl) initialEl.classList.add('hidden');

    if (!this.bibleFullDb) {
      try {
        await this.loadBibleFullDb();
      } catch (e) {
        console.error('Failed to load bible db for search:', e);
        return;
      }
    }

    // 1. 성경 권/장/절 스마트 다이렉트 분석 (스마트 네비게이터)
    let quickJumpHtml = '';
    const parsedRef = this.parseBibleDirectReference(query);
    const queryChosung = this.getKoreanChosung(query.replace(/\s+/g, ''));

    if (parsedRef && this.bibleFullDb[parsedRef.book]) {
      const bookData = this.bibleFullDb[parsedRef.book];
      const maxCh = bookData.length;
      const targetCh = Math.min(Math.max(1, parsedRef.chapter), maxCh);
      const chVerses = bookData[targetCh - 1] || [];
      const targetV = parsedRef.hasVerse ? Math.min(Math.max(1, parsedRef.verse), chVerses.length) : 1;
      const snippet = chVerses[targetV - 1] || '';
      const unit = this.getBibleChapterUnit(parsedRef.book);

      quickJumpHtml = `
        <div class="bible-search-direct-card" onclick="app.jumpToSearchedReference('${parsedRef.book}', ${targetCh}, ${targetV})">
          <div class="direct-jump-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <div class="direct-jump-info">
            <span class="direct-jump-ref">${parsedRef.book} ${targetCh}${unit} ${parsedRef.hasVerse ? `${targetV}절` : '1장부터 읽기'}</span>
            <span class="direct-jump-text">${snippet ? `"${snippet}"` : '성경 원문 바로 펼쳐보기'}</span>
          </div>
          <span class="direct-jump-btn">바로가기 ➔</span>
        </div>
      `;
    } else {
      // 권명 및 초성 매칭 칩 (예: '마' -> 마태/마가/말라기, 'ㅁㅌ' -> 마태복음)
      const matchedBooks = this.BIBLE_CANON_BOOKS.filter(b => {
        if (b.startsWith(query)) return true;
        if (this.BIBLE_ABBR_MAP[query] === b) return true;
        const bChosung = this.getKoreanChosung(b);
        if (queryChosung && bChosung.startsWith(queryChosung)) return true;
        return false;
      });

      if (matchedBooks.length > 0 && matchedBooks.length <= 10) {
        quickJumpHtml = `
          <div class="bible-search-book-chips-wrap">
            ${matchedBooks.map(b => `
              <button type="button" class="bible-search-book-chip" onclick="app.selectSearchedBook('${b}')">
                <span>${b}</span>
              </button>
            `).join('')}
          </div>
        `;
      }
    }

    if (quickJumpEl) {
      if (quickJumpHtml) {
        quickJumpEl.innerHTML = quickJumpHtml;
        quickJumpEl.classList.remove('hidden');
      } else {
        quickJumpEl.innerHTML = '';
        quickJumpEl.classList.add('hidden');
      }
    }

    // 2. 성경 66권 전체 31,102개 구절 실시간 초고속 전문 검색 (3.6ms)
    const matches = [];
    const books = this.bibleFullDb;
    const lowerQuery = query.toLowerCase();

    for (const b of this.BIBLE_CANON_BOOKS) {
      const chs = books[b];
      if (!chs) continue;
      const isNT = this.isNewTestament(b);
      for (let c = 0; c < chs.length; c++) {
        const vs = chs[c];
        for (let v = 0; v < vs.length; v++) {
          const verseText = vs[v];
          if (verseText && verseText.toLowerCase().includes(lowerQuery)) {
            matches.push({
              book: b,
              chapter: c + 1,
              verse: v + 1,
              text: verseText,
              isNT: isNT
            });
          }
        }
      }
    }

    this._bibleSearchCurrentQuery = query;
    this._bibleSearchResults = matches;

    const countAll = matches.length;
    const countOT = matches.filter(m => !m.isNT).length;
    const countNT = matches.filter(m => m.isNT).length;

    const elCountAll = document.getElementById('searchCountALL');
    const elCountOT = document.getElementById('searchCountOT');
    const elCountNT = document.getElementById('searchCountNT');
    if (elCountAll) elCountAll.textContent = String(countAll);
    if (elCountOT) elCountOT.textContent = String(countOT);
    if (elCountNT) elCountNT.textContent = String(countNT);

    if (countAll > 0) {
      if (filterBar) filterBar.classList.remove('hidden');
      if (resultsWrap) resultsWrap.classList.remove('hidden');
      if (emptyState) emptyState.classList.add('hidden');
      this.renderBibleSearchResults();
    } else {
      if (filterBar) filterBar.classList.add('hidden');
      if (resultsWrap) resultsWrap.classList.add('hidden');
      if (emptyState) {
        emptyState.classList.toggle('hidden', !!quickJumpHtml);
      }
    }
  }

  renderBibleSearchResults() {
    const listEl = document.getElementById('bibleSearchResultsList');
    const countText = document.getElementById('bibleSearchResultCountText');
    if (!listEl) return;

    const filter = this._bibleSearchFilter || 'ALL';
    const allMatches = this._bibleSearchResults || [];
    let filtered = allMatches;
    if (filter === 'OT') filtered = allMatches.filter(m => !m.isNT);
    else if (filter === 'NT') filtered = allMatches.filter(m => m.isNT);

    if (countText) {
      countText.textContent = `검색 결과 ${filtered.length}건`;
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="bible-search-empty"><p class="bible-search-empty-desc">해당 구분(구약/신약)에 검색 결과가 없습니다.</p></div>`;
      return;
    }

    const DISPLAY_LIMIT = 100;
    const slice = filtered.slice(0, DISPLAY_LIMIT);
    const q = this._bibleSearchCurrentQuery || '';
    const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeQ})`, 'gi');

    listEl.innerHTML = slice.map(item => {
      const unit = this.getBibleChapterUnit(item.book);
      const highlightedText = item.text.replace(regex, '<mark class="bible-search-highlight">$1</mark>');
      return `
        <div class="bible-search-result-card" onclick="app.jumpToSearchedReference('${item.book}', ${item.chapter}, ${item.verse})">
          <div class="search-result-header">
            <span class="search-result-ref">${item.book} ${item.chapter}${unit} ${item.verse}절</span>
            <span class="search-result-badge">${item.isNT ? '신약' : '구약'}</span>
          </div>
          <p class="search-result-text">"${highlightedText}"</p>
        </div>
      `;
    }).join('') + (filtered.length > DISPLAY_LIMIT ? `
      <div style="text-align:center; padding:14px; color:#94A3B8; font-size:12px;">
        상위 ${DISPLAY_LIMIT}건이 표시되었습니다. 원하시는 구절을 더 정확히 찾으시려면 검색어를 구체적으로 입력해 보세요.
      </div>
    ` : '');
  }

  onBibleSearchKeyDown(e) {
    if (e.key === 'Enter') {
      const q = (e.target.value || '').trim();
      if (!q) return;
      this.saveRecentBibleSearch(q);

      // 다이렉트 매칭 확인
      const parsed = this.parseBibleDirectReference(q);
      if (parsed) {
        this.jumpToSearchedReference(parsed.book, parsed.chapter, parsed.verse);
        return;
      }

      // 검색 결과 첫 구절로 이동
      const matches = this._bibleSearchResults || [];
      if (matches.length > 0) {
        const first = matches[0];
        this.jumpToSearchedReference(first.book, first.chapter, first.verse);
      }
    } else if (e.key === 'Escape' && window.innerWidth > 640 && !('ontouchstart' in window)) {
      // ⚠️ 모바일 가상 키보드에서는 한글 조합 취소나 백스페이스 시 Escape 이벤트가 디스패치되어
      // 사용자가 글자를 지우다 팝업이 닫히는 심각한 버그가 발생하므로 모바일에서는 무시합니다.
      this.closeBibleSearchSheet();
    }
  }

  selectSearchedBook(book) {
    this.triggerHapticFeedback('light');
    this.closeBibleSearchSheet();
    this.openBibleBookPicker();
    setTimeout(() => {
      this.selectBiblePickerBook(book);
    }, 60);
  }

  jumpToSearchedReference(book, chapter, verse = 1) {
    this.triggerHapticFeedback('light');
    const q = this._bibleSearchCurrentQuery;
    if (q) this.saveRecentBibleSearch(q);

    this.closeBibleSearchSheet();
    this.switchTab('bible');
    this.openBibleReader(book, chapter, verse, null, true);
    const unit = this.getBibleChapterUnit(book);
    this.showToast(`${book} ${chapter}${unit} ${verse}절 말씀으로 이동했습니다.`);
  }

  clearVerseSelection() {
    this.stopVerseSpeech();
    this.selectedVerseData = null;
    document.querySelectorAll('.bible-reader-verse.is-selected').forEach(el => el.classList.remove('is-selected'));
    const bar = document.getElementById('bibleVerseActionBar');
    const container = document.querySelector('.bible-reader-container');
    if (bar && !bar.classList.contains('hidden')) {
      bar.classList.add('closing');
      setTimeout(() => {
        bar.classList.add('hidden');
        bar.classList.remove('closing');
        if (container && bar.parentElement !== container) {
          container.appendChild(bar);
        }
      }, 160);
    }
  }

  // 🌟 성경 장/편/절 숫자 한자어 발음 교정기 (예: 10장 -> 십 장, 21절 -> 이십일 절)
  convertBibleNumbersToKorean(text) {
    const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
    function numToKorean(numStr) {
      const n = parseInt(numStr, 10);
      if (isNaN(n) || n <= 0) return numStr;
      if (n < 10) return digits[n];
      if (n === 10) return '십';
      if (n < 20) return '십' + digits[n % 10];
      if (n < 100) {
        const tens = Math.floor(n / 10);
        const ones = n % 10;
        return digits[tens] + '십' + (ones > 0 ? digits[ones] : '');
      }
      if (n < 1000) {
        const hundreds = Math.floor(n / 100);
        const rem = n % 100;
        const hStr = (hundreds === 1 ? '' : digits[hundreds]) + '백';
        if (rem === 0) return hStr;
        if (rem < 10) return hStr + digits[rem];
        if (rem === 10) return hStr + '십';
        if (rem < 20) return hStr + '십' + digits[rem % 10];
        const tens = Math.floor(rem / 10);
        const ones = rem % 10;
        return hStr + digits[tens] + '십' + (ones > 0 ? digits[ones] : '');
      }
      return numStr;
    }
    // 🌟 절/장 번호 뒤 마침표(.)나 온점을 완전히 제거하고 쉼표(, )로 대체하여 '마침표' 음성 발음 원천 방지
    return text.replace(/(\d+)\s*(장|편|절)(?:\.|\.\.\.)?/g, (match, p1, p2) => {
      const kor = `${numToKorean(p1)} ${p2}`;
      return `${kor}, `;
    });
  }

  // 🌟 구절 터치 즉시 음성 엔진 준비 (iOS 및 Android 오디오 컨텍스트 사전 워밍업)
  preloadVerseSpeech(book, chapter, verse, text) {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch (e) {}
    }
  }

  // ==========================================
  // 🔊 선택된 성경 구절 은혜로운 낭독 (중년 남성 목사님 / 여성 성우 + 문장별 호흡 정적)
  // ==========================================
  toggleSelectedVerseSpeech() {
    this.triggerHapticFeedback('light');
    if (this.isSpeakingVerse) {
      this.stopVerseSpeech();
      return;
    }
    // 🌟 iOS 사파리 & 모바일 브라우저 오디오 사전 언락 (사용자 직접 탭 제스처 동기화)
    try {
      const a = this.getTtsAudioElement();
      a.load();
    } catch (e) {}
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      } catch (e) {}
    }
    this.startVerseSpeech();
  }

  // 🌟 NIV 영어 성경 본문 텍스트 추출 헬퍼
  getNivVerseText(book, chapter, verse) {
    if (this.bibleNivDb && this.bibleNivDb[book] && this.bibleNivDb[book][chapter - 1]) {
      return (this.bibleNivDb[book][chapter - 1][verse - 1] || '').trim();
    }
    const domEl = document.querySelector(`#bniv_${verse} .bible-verse-niv-text`);
    return domEl ? domEl.textContent.trim() : '';
  }

  // 🌟 기기 내장 영어 보이스 탐색 (Web Speech Fallback용)
  findBestEnglishVoice(isMale = true) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const englishVoices = voices.filter(v => v.lang === 'en-US' || v.lang.startsWith('en'));
    if (!englishVoices.length) return null;

    if (isMale) {
      const maleVoice = englishVoices.find(v => 
        /guy|david|george|male|man|alex|daniel/i.test(v.name)
      );
      if (maleVoice) return { voice: maleVoice, isRealMale: true };

      const natural = englishVoices.find(v => /natural|siri|premium/i.test(v.name));
      if (natural) return { voice: natural, isRealMale: false };

      return { voice: englishVoices[0], isRealMale: false };
    } else {
      const femaleVoice = englishVoices.find(v => 
        /jenny|aria|samantha|zira|female|woman|victoria|karen/i.test(v.name)
      );
      if (femaleVoice) return { voice: femaleVoice, isRealMale: false };

      return { voice: englishVoices[0], isRealMale: false };
    }
  }

  // 🌟 기기 내장 한국어 보이스 탐색 (성별 맞춤 탐색)
  findBestKoreanVoice(isMale = true) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const koreanVoices = voices.filter(v => v.lang === 'ko-KR' || v.lang.startsWith('ko'));
    if (!koreanVoices.length) return null;

    if (isMale) {
      // 1. 남성 보이스 탐색 (삼성 빅스비 민수, MS 인준/신지, 구글 남성, 애플 Siri Voice 2 등)
      const maleVoice = koreanVoices.find(v => 
        /injoon|minsu|min-su|minho|sinji|male|남성|man|david|voice\s*2|voice2|보이스\s*2/i.test(v.name)
      );
      if (maleVoice) return { voice: maleVoice, isRealMale: true };

      // 남성 보이스가 없는 기기(맥/iOS 기본)에서는 고품질 한국어 보이스에 피치 변환 적용
      const natural = koreanVoices.find(v => /natural|siri|premium/i.test(v.name));
      if (natural) return { voice: natural, isRealMale: false };

      const nonCompact = koreanVoices.find(v => !/compact/i.test(v.name));
      if (nonCompact) return { voice: nonCompact, isRealMale: false };

      return { voice: koreanVoices[0], isRealMale: false };
    } else {
      // 여성 보이스 탐색 (유나, 소라, 혜진, 기본 한국어 여성 보이스)
      const femaleVoice = koreanVoices.find(v => 
        /yuna|sora|sunhi|heami|female|여성|woman/i.test(v.name)
      );
      if (femaleVoice) return { voice: femaleVoice, isRealMale: false };

      return { voice: koreanVoices[0], isRealMale: false };
    }
  }

  // 🌟 구절 텍스트를 문장 단위로 분할하여 실제 목사님 호흡(쉼) 부여
  splitTextIntoBreaths(introText, bodyText) {
    const chunks = [];
    if (introText) {
      const cleanIntro = introText.replace(/[.!?；;]/g, ', ').replace(/\s+/g, ' ').trim();
      if (cleanIntro) chunks.push(cleanIntro);
    }

    // 🌟 모든 마침표(. / … / ..)를 쉼표(,)로 변환하여 음성 엔진이 '마침표'를 소리내어 읽는 현상 원천 차단
    const cleanBody = bodyText
      .replace(/[\(\)\[\]"'"“”‘’]/g, '')
      .replace(/\.{2,}/g, ' ')
      .replace(/([0-9]+)\s*(장|편|절)\s*\./g, '$1$2 ')
      .replace(/[.!?；;]/g, ', ')
      .replace(/\s*,\s*/g, ', ')
      .replace(/,\s*,/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();

    // 쉼표(,) 기준으로 자연스럽게 호흡 분할
    const sentences = cleanBody.split(/,\s*/);

    sentences.forEach(sentence => {
      const trimmed = sentence.trim();
      if (!trimmed) return;
      chunks.push(trimmed);
    });

    return chunks.length ? chunks : [cleanBody];
  }

  // 🌟 iOS 사파리 & 모바일 브라우저 무음 모드 오디오 바이패스 및 오디오 세션 유지
  getTtsAudioElement() {
    if (!this.sharedTtsAudio) {
      this.sharedTtsAudio = new Audio();
      this.sharedTtsAudio.preload = 'auto';
    }
    return this.sharedTtsAudio;
  }

  playTtsAudio(url) {
    return new Promise((resolve, reject) => {
      const audio = this.getTtsAudioElement();
      this.currentVerseAudio = audio;

      let settled = false;
      const onEnded = () => {
        if (settled) return;
        settled = true;
        cleanup();
        this.currentVerseAudio = null;
        resolve();
      };
      const onError = (e) => {
        if (settled) return;
        settled = true;
        cleanup();
        this.currentVerseAudio = null;
        reject(e || new Error('TTS Audio playback failed'));
      };
      const cleanup = () => {
        audio.removeEventListener('ended', onEnded);
        audio.removeEventListener('error', onError);
      };

      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onError);
      audio.src = url;
      audio.play().catch(err => {
        if (settled) return;
        settled = true;
        cleanup();
        this.currentVerseAudio = null;
        reject(err);
      });
    });
  }

  async startVerseSpeech() {
    if (!this.selectedVerseData) return;
    this.stopVerseSpeech();

    const token = ++this._speechQueueToken;
    const { book, chapter, verse, text } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);

    const cleanText = text
      .replace(/[\(\)\[\]"'"“”‘’]/g, '')
      .replace(/\.{2,}/g, ' ')
      .replace(/([0-9]+)\s*(장|편|절)\s*\./g, '$1$2 ')
      .replace(/[.!?；;]/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();

    // 🌟 '마침표' 단어가 읽히지 않도록 절 번호 뒤에도 쉼표(, ) 부여
    const rawSpeechText = `${book} ${chapter}${unit}, ${verse}절, ${cleanText}`;
    const speechText = this.convertBibleNumbersToKorean(rawSpeechText);

    // 🌟 영어 성경 대조 활성화 여부 판별 (한글만 볼 때는 한글만 낭독, 영어 대조가 띄워져 있을 때는 한글 ➔ 영어 순차 연속 낭독)
    const isNivShowing = this.isVerseNivOpen(book, chapter, verse);
    const nivText = isNivShowing ? this.getNivVerseText(book, chapter, verse) : '';

    const btn = document.getElementById('btnVerseActionSpeech');
    const txt = document.getElementById('btnVerseActionSpeechText');

    this.isSpeakingVerse = true;
    if (btn) btn.classList.add('is-speaking');
    if (txt) txt.textContent = '정지';

    const gender = localStorage.getItem('calvary_bible_tts_gender') || 'male';
    const speed = parseFloat(localStorage.getItem('calvary_bible_tts_speed') || '0.9');

    // 한글 낭독 완료 후 콜백 (영어 성경 대조가 켜져 있으면 0.22초 자연스러운 호흡 휴지 후 영어 연속 낭독)
    const onKoreanFinished = () => {
      if (!this.isSpeakingVerse || token !== this._speechQueueToken) return;
      if (isNivShowing && nivText) {
        setTimeout(() => {
          if (this.isSpeakingVerse && token === this._speechQueueToken) {
            this.playEnglishVerseSpeech(nivText, gender, speed, token);
          }
        }, 220);
      } else {
        this.resetVerseSpeechUI();
      }
    };

    // 🌟 1순위: /api/tts 고품질 신경망 오디오 (아이폰 무음 모드에서도 소리 재생 & 진짜 남성/여성 목소리)
    try {
      const ttsUrl = `/api/tts?text=${encodeURIComponent(speechText)}&lang=ko&gender=${gender}&speed=${speed}`;
      await this.playTtsAudio(ttsUrl);
      if (this.isSpeakingVerse && token === this._speechQueueToken) {
        onKoreanFinished();
      }
      return;
    } catch (err) {
      this.currentVerseAudio = null;
    }

    // 🌟 2순위 Fallback: 브라우저 로컬 엔진 (오프라인 대응)
    this.playLocalBreathSpeech(speechText, gender, speed, token, onKoreanFinished);
  }

  // 🌟 NIV 영어 성경 원어민 음성 낭독
  async playEnglishVerseSpeech(nivText, gender, speed, token) {
    if (!this.isSpeakingVerse || token !== this._speechQueueToken) return;

    const cleanNivText = nivText
      .replace(/[\(\)\[\]"'"“”‘’]/g, '')
      .replace(/\.{2,}/g, ' ')
      .replace(/[.!?；;]/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanNivText) {
      this.resetVerseSpeechUI();
      return;
    }

    try {
      const ttsUrl = `/api/tts?text=${encodeURIComponent(cleanNivText)}&lang=en&gender=${gender}&speed=${speed}`;
      await this.playTtsAudio(ttsUrl);
      if (token === this._speechQueueToken) {
        this.resetVerseSpeechUI();
      }
      return;
    } catch (err) {
      this.currentVerseAudio = null;
    }

    this.playLocalEnglishSpeech(cleanNivText, gender, speed, token);
  }

  playLocalBreathSpeech(speechText, gender, speed, token = null, onFinish = null) {
    if (!('speechSynthesis' in window)) {
      this.showToast('이 기기/브라우저는 음성 낭독을 지원하지 않습니다.');
      this.resetVerseSpeechUI();
      return;
    }

    try { window.speechSynthesis.resume(); } catch (e) {}

    const currentToken = token || (++this._speechQueueToken);
    const breathChunks = this.splitTextIntoBreaths('', speechText);
    const isMale = gender === 'male';
    const voiceInfo = this.findBestKoreanVoice(isMale);

    let currentIndex = 0;

    const playNextChunk = () => {
      if (!this.isSpeakingVerse || currentToken !== this._speechQueueToken) return;

      if (currentIndex >= breathChunks.length) {
        if (typeof onFinish === 'function') {
          onFinish();
        } else {
          this.resetVerseSpeechUI();
        }
        return;
      }

      const chunkText = breathChunks[currentIndex++];
      const utterance = new SpeechSynthesisUtterance(chunkText);
      utterance.lang = 'ko-KR';

      if (voiceInfo && voiceInfo.voice) {
        utterance.voice = voiceInfo.voice;
      }

      if (isMale) {
        utterance.pitch = (voiceInfo && voiceInfo.isRealMale) ? 0.85 : 0.70;
      } else {
        utterance.pitch = 1.0;
      }

      utterance.rate = speed;

      utterance.onend = () => {
        if (!this.isSpeakingVerse || currentToken !== this._speechQueueToken) return;
        setTimeout(() => {
          if (this.isSpeakingVerse && currentToken === this._speechQueueToken) {
            playNextChunk();
          }
        }, 280);
      };

      utterance.onerror = () => {
        if (!this.isSpeakingVerse || currentToken !== this._speechQueueToken) return;
        setTimeout(() => {
          if (this.isSpeakingVerse && currentToken === this._speechQueueToken) {
            playNextChunk();
          }
        }, 120);
      };

      window.speechSynthesis.speak(utterance);
    };

    playNextChunk();
  }

  stopVerseSpeech() {
    this._speechQueueToken++;
    if (this.currentVerseAudio) {
      try {
        this.currentVerseAudio.pause();
        this.currentVerseAudio.currentTime = 0;
        this.currentVerseAudio.src = '';
      } catch (e) {}
      this.currentVerseAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.resetVerseSpeechUI();
  }

  // ==========================================
  // 🔊 장 전체 연속 말씀 낭독 (처음부터 끝까지 자동 연속 통독 & 중단 위치 이어듣기)
  // ==========================================
  toggleChapterSpeech(e) {
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this.triggerHapticFeedback('light');

    if (this.isSpeakingChapter) {
      const pausedVerseNum = (this.chapterSpeechCurrentVerse || 0) + 1;
      const unit = this.getBibleChapterUnit(this.currentReaderBook);
      this.stopChapterSpeech(false); // 일시 정지 (중단 위치 보존)
      this.showToast(`${this.currentReaderBook} ${this.currentReaderChapter}${unit} ${pausedVerseNum}절에서 일시 정지했습니다.`);
      return;
    }

    // 🌟 iOS 사파리 & 안드로이드 크롬 사용자 터치 제스처 동기 활성화
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      } catch (e) {}
    }

    this.startChapterSpeech();
  }

  stopChapterSpeech(resetProgress = false) {
    this.isSpeakingChapter = false;
    this._speechQueueToken++;

    if (this.currentVerseAudio) {
      try {
        this.currentVerseAudio.pause();
        this.currentVerseAudio.currentTime = 0;
        this.currentVerseAudio.src = '';
      } catch (e) {}
      this.currentVerseAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (resetProgress) {
      this.chapterSpeechPausedBook = null;
      this.chapterSpeechPausedChapter = null;
      this.chapterSpeechPausedVerse = 0;
    }

    // 낭독 하이라이트 해제
    document.querySelectorAll('.bible-reader-verse.is-speaking-target').forEach(el => {
      el.classList.remove('is-speaking-target');
    });

    const btn = document.getElementById('btnChapterSpeech');
    if (btn) {
      btn.classList.remove('is-speaking');
      if (!resetProgress && this.chapterSpeechPausedVerse > 0) {
        btn.setAttribute('title', `${this.chapterSpeechPausedVerse + 1}절부터 이어서 듣기`);
        btn.setAttribute('aria-label', `${this.chapterSpeechPausedVerse + 1}절부터 이어서 듣기`);
      } else {
        btn.setAttribute('title', '장 전체 말씀 낭독 듣기');
        btn.setAttribute('aria-label', '장 전체 말씀 낭독 듣기');
      }
    }
  }

  async startChapterSpeech() {
    if (!this.currentReaderBook || !this.currentReaderChapter || !this.bibleFullDb) return;
    const book = this.currentReaderBook;
    const chapter = this.currentReaderChapter;
    const bookData = this.bibleFullDb[book];
    if (!bookData || !bookData[chapter - 1]) return;
    const verses = bookData[chapter - 1];
    if (!verses || !verses.length) return;

    // 단일 구절 낭독이 돌고 있었다면 정지
    this.stopVerseSpeech();

    // 동일한 권/장에서 중단된 위치가 있는지 확인
    const isSameChapter = (this.chapterSpeechPausedBook === book && this.chapterSpeechPausedChapter === chapter);
    const resumeIdx = (isSameChapter && typeof this.chapterSpeechPausedVerse === 'number' && this.chapterSpeechPausedVerse > 0 && this.chapterSpeechPausedVerse < verses.length)
      ? this.chapterSpeechPausedVerse
      : 0;

    // 이전 재생 상태 정리 (중단 위치는 보존)
    this.stopChapterSpeech(false);

    this.isSpeakingChapter = true;
    this.chapterSpeechCurrentVerse = resumeIdx;
    this.chapterSpeechPausedBook = book;
    this.chapterSpeechPausedChapter = chapter;
    this.chapterSpeechPausedVerse = resumeIdx;
    const token = ++this._speechQueueToken;

    // 🌟 iOS 사파리 & 모바일 브라우저 오디오 사전 언락 (사용자 직접 탭 제스처 동기화)
    try {
      const a = this.getTtsAudioElement();
      a.load();
    } catch (e) {}

    const btn = document.getElementById('btnChapterSpeech');
    if (btn) {
      btn.classList.add('is-speaking');
      btn.setAttribute('title', '말씀 낭독 일시 정지');
      btn.setAttribute('aria-label', '말씀 낭독 일시 정지');
    }

    const unit = this.getBibleChapterUnit(book);
    const gender = localStorage.getItem('calvary_bible_tts_gender') || 'male';
    const isMale = gender === 'male';
    const speed = parseFloat(localStorage.getItem('calvary_bible_tts_speed') || '0.9');

    if (resumeIdx > 0) {
      this.showToast(`${book} ${chapter}${unit} ${resumeIdx + 1}절부터 이어서 낭독합니다.`);
    } else {
      this.showToast(`${book} ${chapter}${unit} 전편 낭독을 시작합니다.`);
    }

    const playVerseAt = async (idx) => {
      if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;

      if (idx >= verses.length) {
        this.stopChapterSpeech(true); // 완료 시 위치 리셋
        this.showToast(`${book} ${chapter}${unit} 말씀 낭독이 은혜롭게 완료되었습니다.`);
        return;
      }

      this.chapterSpeechCurrentVerse = idx;
      this.chapterSpeechPausedBook = book;
      this.chapterSpeechPausedChapter = chapter;
      this.chapterSpeechPausedVerse = idx;

      const vNum = idx + 1;
      const rawText = verses[idx];
      const cleanText = rawText
        .replace(/[\(\)\[\]"'"“”‘’]/g, '')
        .replace(/\.{2,}/g, ' ')
        .replace(/([0-9]+)\s*(장|편|절)\s*\./g, '$1$2 ')
        .replace(/[.!?；;]/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();

      // 1절에는 권/장/절 포함, 2절부터는 절 번호와 본문만 정갈하게 낭독
      // 🌟 절 번호 뒤에도 쉼표(,)를 두어 '마침표' 단어 음성 발음 차단 및 자연스러운 호흡(쉼) 제공
      const rawSpeechText = (idx === 0)
        ? `${book} ${chapter}${unit}, 1절, ${cleanText}`
        : `${vNum}절, ${cleanText}`;
      const speechText = this.convertBibleNumbersToKorean(rawSpeechText);

      // 본문 뷰에서 현재 읽는 구절 하이라이트 및 부드러운 스크롤 이동
      document.querySelectorAll('.bible-reader-verse.is-speaking-target').forEach(el => {
        el.classList.remove('is-speaking-target');
      });
      const verseEl = document.getElementById(`bverse_${vNum}`);
      if (verseEl) {
        verseEl.classList.add('is-speaking-target');
        verseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // 영어 성경 대조가 켜져 있는지 확인
      const isNivShowing = this.isVerseNivOpen(book, chapter, vNum);
      const nivText = isNivShowing ? this.getNivVerseText(book, chapter, vNum) : '';

      // 1) 한국어 성경 낭독 (1순위: /api/tts 고품질 오디오 ➔ 2순위: 로컬 Web Speech)
      if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;

      try {
        const ttsUrl = `/api/tts?text=${encodeURIComponent(speechText)}&lang=ko&gender=${gender}&speed=${speed}`;
        await this.playTtsAudio(ttsUrl);
      } catch (e) {
        if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;
        await this.playLocalChapterVerseSpeech(speechText, 'ko-KR', isMale, speed, token);
      }

      if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;

      // 2) 영어 성경 대조가 켜져 있는 경우 NIV 연속 낭독
      if (isNivShowing && nivText) {
        await new Promise(r => setTimeout(r, 220));
        if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;

        const cleanNivText = nivText
          .replace(/[\(\)\[\]"'"“”‘’]/g, '')
          .replace(/\.{2,}/g, ' ')
          .replace(/[.!?；;]/g, ', ')
          .replace(/\s+/g, ' ')
          .trim();

        if (cleanNivText) {
          try {
            const ttsUrl = `/api/tts?text=${encodeURIComponent(cleanNivText)}&lang=en&gender=${gender}&speed=${speed}`;
            await this.playTtsAudio(ttsUrl);
          } catch (e) {
            if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;
            await this.playLocalChapterVerseSpeech(cleanNivText, 'en-US', isMale, speed, token);
          }
        }
      }

      if (!this.isSpeakingChapter || token !== this._speechQueueToken) return;

      // 현재 절 완료 후 다음 절 인덱스로 갱신
      this.chapterSpeechPausedVerse = idx + 1;

      // 구절 간 0.5초 호흡 휴지 후 다음 절로 이동
      setTimeout(() => {
        if (this.isSpeakingChapter && token === this._speechQueueToken) {
          playVerseAt(idx + 1);
        }
      }, 500);
    };

    playVerseAt(resumeIdx);
  }

  // 🌟 오프라인 및 로컬 fallback 장 전체 낭독 Promise 헬퍼
  playLocalChapterVerseSpeech(text, lang, isMale, speed, token) {
    return new Promise((resolve) => {
      if (!this.isSpeakingChapter || token !== this._speechQueueToken) { resolve(); return; }
      if (!('speechSynthesis' in window)) { resolve(); return; }

      try { window.speechSynthesis.resume(); } catch (e) {}

      const breathChunks = this.splitTextIntoBreaths('', text);
      const voiceInfo = lang.startsWith('ko') ? this.findBestKoreanVoice(isMale) : this.findBestEnglishVoice(isMale);
      let cIdx = 0;

      const speakChunk = () => {
        if (!this.isSpeakingChapter || token !== this._speechQueueToken) { resolve(); return; }
        if (cIdx >= breathChunks.length) { resolve(); return; }

        const chunkText = breathChunks[cIdx++];
        const utterance = new SpeechSynthesisUtterance(chunkText);
        utterance.lang = lang;
        if (voiceInfo && voiceInfo.voice) utterance.voice = voiceInfo.voice;
        utterance.pitch = isMale ? ((voiceInfo && voiceInfo.isRealMale) ? 0.85 : 0.70) : 1.0;
        utterance.rate = speed;

        utterance.onend = () => {
          if (!this.isSpeakingChapter || token !== this._speechQueueToken) { resolve(); return; }
          setTimeout(speakChunk, 260);
        };
        utterance.onerror = () => {
          if (!this.isSpeakingChapter || token !== this._speechQueueToken) { resolve(); return; }
          setTimeout(speakChunk, 100);
        };
        window.speechSynthesis.speak(utterance);
      };

      speakChunk();
    });
  }

  resetVerseSpeechUI() {
    this.isSpeakingVerse = false;
    const btn = document.getElementById('btnVerseActionSpeech');
    const txt = document.getElementById('btnVerseActionSpeechText');
    if (btn) btn.classList.remove('is-speaking');
    if (txt) txt.textContent = '듣기';
  }

  copySelectedVerse() {
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);

    // 영어 성경(NIV) 대조가 열려 있는지 확인하여 보이는 그대로 복사
    const isNivShowing = this.isVerseNivOpen(book, chapter, verse);
    const nivText = isNivShowing ? this.getNivVerseText(book, chapter, verse) : '';

    let copyStr = `"${text}"`;
    if (isNivShowing && nivText) {
      copyStr += `\n\n[NIV]\n${nivText}\n\n— ${book} ${chapter}${unit} ${verse}절 —`;
    } else {
      copyStr += `\n— ${book} ${chapter}${unit} ${verse}절 —`;
    }

    const msg = `${book} ${chapter}${unit} ${verse}절 말씀이 클립보드에 복사되었습니다.`;
    this.showToast(msg);
    this.copyToClipboard(copyStr);
    this.triggerHapticFeedback('light');
    this.clearVerseSelection();
  }

  async shareSelectedVerse() {
    this.triggerHapticFeedback('light');
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);

    // 🌟 영어 성경(NIV) 대조가 열려 있는지 확인하여 화면에 보이는 그대로 함께 공유
    const isNivShowing = this.isVerseNivOpen(book, chapter, verse);
    const nivText = isNivShowing ? this.getNivVerseText(book, chapter, verse) : '';

    let shareText = `"${text}"`;
    if (isNivShowing && nivText) {
      shareText += `\n\n[NIV]\n${nivText}\n\n— ${book} ${chapter}${unit} ${verse}절 —`;
    } else {
      shareText += `\n— ${book} ${chapter}${unit} ${verse}절 —`;
    }

    if (navigator.share) {
      try {
        // 🌟 title을 함께 전달하면 iMessage, 카카오톡 등 메시지 앱에서 제목이 첫 줄에 중복 삽입되므로,
        // 오직 화면에 보이는 본문과 출처가 정갈하게 담긴 text만 단독 전달하여 중복을 원천 방지합니다.
        await navigator.share({
          text: shareText
        });
        this.clearVerseSelection();
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    await this.copyToClipboard(shareText, `${book} ${chapter}${unit} ${verse}절 말씀이 클립보드에 복사되었습니다.`);
    this.clearVerseSelection();
  }

  showBibleImageProgress(percent, stepText, verseRef) {
    const modal = document.getElementById('bibleImageProgressModal');
    if (!modal) return;
    const genView = document.getElementById('bibleImgProgressStateGenerating');
    const compView = document.getElementById('bibleImgProgressStateComplete');
    if (genView) genView.classList.remove('hidden');
    if (compView) compView.classList.add('hidden');

    const verseEl = document.getElementById('bibleImgProgressVerse');
    if (verseEl && verseRef) verseEl.textContent = `"${verseRef}"`;
    this.setBibleImageProgress(percent, stepText);
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
  }

  setBibleImageProgress(percent, stepText) {
    const percentEl = document.getElementById('bibleImgProgressPercent');
    const fillEl = document.getElementById('bibleImgProgressBarFill');
    const stepEl = document.getElementById('bibleImgProgressStep');
    const p = Math.min(100, Math.max(0, Math.round(percent)));
    if (percentEl) percentEl.textContent = `${p}%`;
    if (fillEl) fillEl.style.width = `${p}%`;
    if (stepEl && stepText) stepEl.textContent = stepText;
  }

  showBibleImageCompleted(blob, fileName, refTitle) {
    const genView = document.getElementById('bibleImgProgressStateGenerating');
    const compView = document.getElementById('bibleImgProgressStateComplete');
    const refEl = document.getElementById('bibleImgCompleteRef');
    const imgEl = document.getElementById('bibleImgPreviewEl');

    this._completedVerseCard = {
      blob,
      fileName,
      file: new File([blob], fileName, { type: 'image/png' })
    };

    if (refEl) refEl.textContent = refTitle || '';
    if (imgEl) {
      if (this._completedVerseCardUrl) {
        URL.revokeObjectURL(this._completedVerseCardUrl);
      }
      this._completedVerseCardUrl = URL.createObjectURL(blob);
      imgEl.src = this._completedVerseCardUrl;
    }

    if (genView) genView.classList.add('hidden');
    if (compView) compView.classList.remove('hidden');
  }

  async shareCompletedVerseCard() {
    this.triggerHapticFeedback('light');
    if (!this._completedVerseCard) return;
    const { file } = this._completedVerseCard;

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.warn('Share error, fallback to download:', err);
      }
    }

    // 폴백: 저장 및 복사
    this.downloadCompletedVerseCard();
  }

  async downloadCompletedVerseCard() {
    this.triggerHapticFeedback('light');
    if (!this._completedVerseCard) return;
    const { blob, fileName, file } = this._completedVerseCard;

    // 모바일 환경(iOS / Android): 네이티브 시스템 공유 시트의 '이미지 저장 / 갤러리 저장' 사용
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && navigator.canShare && file && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: fileName
        });
        this.showToast('✅ 사진 앱(갤러리)에 저장되었습니다.');
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    // PC / 데스크톱 또는 브라우저 다운로드 트리거
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch (e) {}

    let copied = false;
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copied = true;
      } catch (e) {}
    }

    if (copied) {
      this.showToast('💾 말씀 카드가 기기에 저장되고 클립보드에 복사되었습니다.');
    } else {
      this.showToast('💾 말씀 카드가 기기(다운로드/사진)에 저장되었습니다.');
    }
  }

  closeBibleImageProgress() {
    const modal = document.getElementById('bibleImageProgressModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (this._completedVerseCardUrl) {
      URL.revokeObjectURL(this._completedVerseCardUrl);
      this._completedVerseCardUrl = null;
    }
    this._completedVerseCard = null;
  }

  cancelVerseImageGeneration() {
    if (this._imageGenAbortController) {
      try { this._imageGenAbortController.abort(); } catch (e) {}
    }
    this.closeBibleImageProgress();
    this.clearVerseSelection();
    this.showToast('말씀 카드 생성을 취소했습니다.');
  }

  async fetchShortVerseMeditation(book, chapter, verse, text, signal, onProgressText, contextMeditation = null) {
    const unit = this.getBibleChapterUnit(book);
    const systemInstruction = '당신은 말씀카드(Verse Card)에 들어갈 가장 감동적이고 아름다운 묵상 글을 짓는 기독교 영적 멘토입니다. 호칭("사랑하는 성도님" 등)이나 인사말, 서론을 절대 쓰지 말고, 성경 구절 본문을 그대로 되풀이하지도 마십시오. 결코 1문장으로 짧게 끝내지 말고, 성도의 영혼을 깊이 위로하고 새 힘을 주는 은혜로운 묵상 본문을 반드시 2~3문장(공백 포함 90~135자 내외)으로 정갈하고 감동 있게 작성합니다.';

    let userPrompt;
    if (contextMeditation) {
      userPrompt = `성경 말씀: ${book} ${chapter}${unit} ${verse}절 ("${text}")\n나눈 묵상 내용: "${contextMeditation}"\n\n위 말씀과 묵상 내용을 바탕으로, 말씀카드(사진 배경 위)에 담길 가장 감동적이고 은혜로운 묵상 글을 반드시 2~3문장(공백 포함 90~135자 내외)으로 작성해 주세요. 1문장으로 너무 짧게 끝내지 말고, 성도의 마음에 깊은 위로와 평안을 주는 풍성한 은혜를 담아 2~3문장으로 완성해 주세요. 성경 구절 본문을 그대로 복사하지 말고, '성도님' 등 호칭이나 인사말, 제목, 따옴표 없이 가슴 깊이 남는 감동적인 묵상 본문 2~3문장만 바로 출력하세요.`;
    } else {
      userPrompt = `성경 말씀: ${book} ${chapter}${unit} ${verse}절\n본문: "${text}"\n\n위 성경 말씀을 마음에 품은 성도에게 하루를 살아갈 큰 힘과 평안을 주는 깊고 은혜로운 묵상 글을 반드시 2~3문장(공백 포함 90~135자 내외)으로 작성해 주세요. 1문장으로 너무 짧게 끝내지 말고, 영혼을 따뜻하게 위로하는 울림 있는 묵상을 2~3문장으로 지어주세요. 성경 구절을 그대로 복사하지 말고, 호칭이나 인사말, 제목, 따옴표 없이 오직 따뜻하고 감동적인 묵상 본문 2~3문장만 바로 출력하세요.`;
    }

    // Upstage Solar / AI 심층 응답 대기 (60초 타임아웃)
    const timeoutAbort = new AbortController();
    const timer = setTimeout(() => timeoutAbort.abort(), 60000);

    const onParentAbort = () => timeoutAbort.abort();
    if (signal) signal.addEventListener('abort', onParentAbort);

    try {
      // stream: true (실시간 스트리밍)로 요청하여 Vercel/프록시 타임아웃(10초)을 완전 방지
      const res = await fetch('/api/exaone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPrompt }
          ],
          max_tokens: 350,
          temperature: 0.65,
          stream: true
        }),
        signal: timeoutAbort.signal
      });

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let buffer = '';
      let answerText = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data:')) continue;
            const dataStr = trimmed.slice(5).trim();
            if (dataStr === '[DONE]') {
              done = true;
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              const delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta;
              if (delta && delta.content) {
                answerText += delta.content;
                let cleaned = answerText;
                if (cleaned.includes('</think>')) {
                  cleaned = cleaned.split('</think>').pop();
                }
                cleaned = cleaned.replace(/\*\*/g, '').replace(/^#+\s*/gm, '').trimStart();
                if (cleaned && typeof onProgressText === 'function') {
                  onProgressText(cleaned);
                }
              }
            } catch (e) {}
          }
        }
      }

      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onParentAbort);

      let finalContent = answerText;
      if (finalContent.includes('</think>')) {
        finalContent = finalContent.split('</think>').pop();
      }
      finalContent = finalContent.replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g, '');
      finalContent = finalContent.replace(/^(사랑하는\s*)?(성도님|성도 여러분|대원 여러분|형제자매 여러분|교우 여러분)[,\s]*/i, '');
      finalContent = finalContent.replace(/^(묵상|한 줄 묵상|오늘의 묵상|말씀 묵상)\s*[:：\-]\s*/i, '');
      finalContent = finalContent.replace(/\*\*/g, '').replace(/\n{2,}/g, '\n').trim();

      if (finalContent && finalContent.length >= 10) {
        console.log('[AI 묵상 생성 성공(스트리밍)]:', finalContent);
        return finalContent;
      }
    } catch (err) {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onParentAbort);
      if (signal && signal.aborted) throw err;
      console.warn('AI short meditation fetch error, using fallback:', err);
    }

    const fallbacks = [
      `주님께서 주신 약속의 말씀을 마음에 깊이 새기며, 어떠한 순간에도 주님의 선하신 인도하심을 신뢰하며 나아갑니다. 보이지 않는 곳에서도 우리를 붙드시는 주님의 은혜 안에서 참된 평안과 쉼을 누립니다.`,
      `보이지 않는 곳에서도 우리를 붙드시고 채우시는 하나님의 크신 사랑 안에서 참된 평안과 쉼을 누립니다. 우리 곁에서 언제나 새 힘을 주시는 주님을 바라보며, 오늘도 말씀 위에 굳건히 서서 승리하기를 소망합니다.`,
      `말씀의 빛으로 오늘 하루의 발걸음을 밝혀주시니, 온전한 믿음과 감사함으로 기쁨의 하루를 살아냅니다. 주님의 신실하신 약속을 붙잡고 흔들림 없이 믿음의 길을 걸어갑니다.`,
      `우리 곁에서 언제나 새 힘을 주시는 주님을 바라보며, 오늘도 말씀 위에 굳건히 서서 승리하기를 소망합니다. 주님의 따뜻한 위로와 사랑이 성도님의 영혼과 삶의 모든 자리에 충만하기를 기도합니다.`
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  async generateSelectedVerseImage() {
    this.triggerHapticFeedback('light');
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text, customMeditation, contextMeditation } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);

    // 1. 10대 은혜로운 테마 배경 중 랜덤 선정 (자연 & 가을 테마 무한 순환)
    const pickedTheme = this.getRandomBibleBgTheme();

    // 2. 실시간 프로그레스 모달 표시 & 취소 컨트롤러 초기화
    if (this._imageGenAbortController) {
      try { this._imageGenAbortController.abort(); } catch (e) {}
    }
    this._imageGenAbortController = new AbortController();
    const signal = this._imageGenAbortController.signal;

    this.showBibleImageProgress(15, `"${pickedTheme.label}" 테마 배경을 준비했습니다.`, `${book} ${chapter}${unit} ${verse}절`);

    // 묵상 생성 중 멈춤 없이 계속 변경되는 역동적 안내 문구들
    const DYNAMIC_MESSAGES = [
      '말씀에 어울리는 은혜로운 묵상을 정성껏 짓고 있습니다...',
      '성경 구절의 깊은 은혜를 묵상하고 있습니다...',
      '마음에 평안과 위로를 주는 문장을 짓고 있습니다...',
      '성도님을 위한 따뜻한 한 줄 묵상을 작성하고 있습니다...',
      '말씀의 감동과 울림을 정성껏 다듬고 있습니다...',
      '은혜로운 한 줄 문장을 완성하고 있습니다...'
    ];

    let progressInterval = null;
    let msgIndex = 0;
    try {
      // 3. AI 묵상 생성 단계 (멈춤 없이 부드럽게 점진 증가하며 안내 문구 지속 순환)
      let currentPercent = 18;
      let lastMsgChangeTime = Date.now();

      progressInterval = setInterval(() => {
        // 점진적 퍼센트 상승 (상한 92%까지 부드럽게 계속 전진)
        if (currentPercent < 50) {
          currentPercent += 2.5;
        } else if (currentPercent < 75) {
          currentPercent += 1.4;
        } else if (currentPercent < 85) {
          currentPercent += 0.8;
        } else if (currentPercent < 92) {
          currentPercent += 0.4;
        }

        const now = Date.now();
        if (now - lastMsgChangeTime >= 2400) {
          msgIndex = (msgIndex + 1) % DYNAMIC_MESSAGES.length;
          lastMsgChangeTime = now;
        }

        const displayPercent = Math.min(Math.floor(currentPercent), 92);
        this.setBibleImageProgress(displayPercent, DYNAMIC_MESSAGES[msgIndex]);
      }, 350);

      // AI 묵상 스트리밍 호출 (1~2초 내 카드 최적화 요약 및 생성)
      let meditationText = customMeditation;
      if (!meditationText) {
        meditationText = await this.fetchShortVerseMeditation(book, chapter, verse, text, signal, null, contextMeditation);
      }
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      if (signal.aborted) return;

      // 4. 고해상도 그래픽 렌더링 단계 (93% -> 96%)
      this.setBibleImageProgress(93, '묵상 완성! 고해상도 그래픽 카드를 렌더링하고 있습니다...');

      const item = {
        ref: `${book} ${chapter}:${verse}`,
        text: text,
        theme: pickedTheme.id,
        themeLabel: pickedTheme.label,
        meditation: meditationText
      };

      await new Promise(r => setTimeout(r, 120));
      if (signal.aborted) return;

      this.setBibleImageProgress(96, '고해상도 말씀 카드를 최종 정돈하고 있습니다...');
      const blob = await this.generateBibleCardBlob(item);
      if (signal.aborted) return;

      // 5. 완성 (100%) - 완성 뷰로 전환하여 신선한 사용자 제스처로 공유/저장 보장
      this.setBibleImageProgress(100, '말씀 카드 완성!');
      await new Promise(r => setTimeout(r, 240));

      const fileName = `말씀카드_${book}_${chapter}${unit}_${verse}절.png`;
      this.showBibleImageCompleted(blob, fileName, `${book} ${chapter}${unit} ${verse}절`);
      this.clearVerseSelection();
    } catch (err) {
      if (progressInterval) clearInterval(progressInterval);
      this.closeBibleImageProgress();
      if (err.name === 'AbortError' || signal.aborted) {
        return;
      }
      console.warn('Selected verse image generation error:', err);
      this.showToast('이미지 생성에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      this.clearVerseSelection();
    }
  }

  // ==========================================
  // ✨ 성경 구절 옵션메뉴 ➔ AI 묵상 연동
  // ==========================================
  openSelectedVerseCustomAi() {
    this.triggerHapticFeedback('light');
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text } = this.selectedVerseData;
    this.clearVerseSelection();
    this.openBibleCustomSheet({ book, chapter, verse, text });
  }

  // ==========================================
  // 📚 66권 및 장 빠른 선택기 시트 로직
  // ==========================================
  openBibleBookPicker() {
    this.triggerHapticFeedback('light');
    const sheet = document.getElementById('bibleBookPickerSheet');
    if (!sheet) return;

    this.pickerCurrentTestament = this.isNewTestament(this.currentReaderBook || '마태복음') ? 'NT' : 'OT';
    this.switchBiblePickerTestament(this.pickerCurrentTestament);
    this.backToBiblePickerBooks();
    sheet.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeBibleBookPicker(withAnim = true) {
    const sheet = document.getElementById('bibleBookPickerSheet');
    if (!sheet || sheet.classList.contains('hidden')) return;
    const finish = () => {
      sheet.classList.add('hidden');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
    if (withAnim) {
      const card = sheet.querySelector('.bible-picker-sheet-modal');
      this.dismissBottomSheetWithAnimation(sheet, card, finish);
    } else {
      finish();
    }
  }

  switchBiblePickerTestament(testament) {
    this.triggerHapticFeedback('light');
    this.pickerCurrentTestament = testament;
    const otTab = document.getElementById('tabBiblePickerOT');
    const ntTab = document.getElementById('tabBiblePickerNT');
    if (otTab) otTab.classList.toggle('active', testament === 'OT');
    if (ntTab) ntTab.classList.toggle('active', testament === 'NT');

    const books = testament === 'NT' ? this.BIBLE_NT_BOOKS : this.BIBLE_OT_BOOKS;
    const grid = document.getElementById('biblePickerBooksView');
    if (!grid) return;

    grid.innerHTML = books.map(b => {
      const isSelected = b === this.currentReaderBook;
      return `
        <button type="button" class="bible-picker-book-btn ${isSelected ? 'active' : ''}" onclick="app.selectBiblePickerBook('${b}')">
          ${b}
        </button>
      `;
    }).join('');
  }

  selectBiblePickerBook(book) {
    this.triggerHapticFeedback('light');
    if (!this.bibleFullDb || !this.bibleFullDb[book]) return;
    const totalChapters = this.bibleFullDb[book].length;
    const unit = this.getBibleChapterUnit(book);

    const booksView = document.getElementById('biblePickerBooksView');
    const chaptersView = document.getElementById('biblePickerChaptersView');
    const selectedBookName = document.getElementById('biblePickerSelectedBookName');
    const chaptersGrid = document.getElementById('biblePickerChaptersGrid');

    if (booksView) booksView.classList.add('hidden');
    if (chaptersView) chaptersView.classList.remove('hidden');
    if (selectedBookName) selectedBookName.textContent = `${book} (총 ${totalChapters}${unit})`;

    if (chaptersGrid) {
      chaptersGrid.innerHTML = Array.from({ length: totalChapters }, (_, i) => {
        const ch = i + 1;
        const isCurrent = book === this.currentReaderBook && ch === this.currentReaderChapter;
        return `
          <button type="button" class="bible-picker-chapter-btn ${isCurrent ? 'active' : ''}" onclick="app.selectBiblePickerChapter('${book}', ${ch})">
            ${ch}
          </button>
        `;
      }).join('');
    }
  }

  backToBiblePickerBooks() {
    this.triggerHapticFeedback('light');
    const booksView = document.getElementById('biblePickerBooksView');
    const chaptersView = document.getElementById('biblePickerChaptersView');
    if (booksView) booksView.classList.remove('hidden');
    if (chaptersView) chaptersView.classList.add('hidden');
  }

  selectBiblePickerChapter(book, chapter) {
    this.triggerHapticFeedback('light');
    this.closeBibleBookPicker();
    this.currentReaderBook = book;
    this.currentReaderChapter = chapter;
    this.renderBibleReaderChapter(book, chapter, null, null);
  }

  async openBibleDeepSheet(itemOrIndex) {
    const item = typeof itemOrIndex === 'number'
      ? (this.filteredBibleVerses || [])[itemOrIndex]
      : itemOrIndex;
    if (!item) return;

    this.activeDeepVerse = item;
    const sheet = document.getElementById('bibleDeepSheet');
    const refEl = document.getElementById('bibleDeepSheetRef');
    const verseEl = document.getElementById('bibleDeepSheetVerse');
    const contentEl = document.getElementById('bibleDeepSheetContent');
    if (!sheet || !refEl || !verseEl || !contentEl) return;

    refEl.textContent = `${item.ref}${item.themeLabel ? ` (${item.themeLabel})` : ''}`;
    verseEl.textContent = `"${item.text}"`;
    sheet.classList.remove('hidden');

    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    const controller = new AbortController();
    this._activeExaoneAbort = controller;

    const deepMeditationText = item.deepMeditation || item.meditation || `본문은 ${item.ref} 말씀으로, 어떤 형편과 상황 속에서도 우리를 사랑하시며 신실하게 인도하시는 하나님의 은혜를 깊이 묵상하게 합니다. 이 말씀을 마음의 중심에 모시고 믿음과 평안으로 하루를 온전히 살아내기를 간절히 소망합니다.`;
    const prayerText = item.prayer || `사랑과 은혜가 풍성하신 하나님 아버지, 오늘 저에게 주신 ${item.ref} 말씀을 마음에 깊이 새깁니다. 어떤 순간에도 주님의 선하심을 신뢰하게 하시고, 주님의 뜻 안에서 기쁨과 감사로 승리하는 복된 하루가 되게 하옵소서. 우리 주 예수 그리스도의 이름으로 기도드립니다. 아멘.`;
    const fullDeepContent = `[말씀의 깊은 묵상]\n${deepMeditationText}\n\n[함께 드리는 기도]\n${prayerText}`;

    contentEl.innerHTML = `
      <div class="bible-ai-loading">
        <div class="bible-ai-pulse-ring" aria-hidden="true"></div>
        <span class="bible-ai-loading-text">말씀의 깊은 의미와 기도문을 준비하고 있습니다...</span>
      </div>
    `;

    await new Promise(r => setTimeout(r, 450));
    if (controller.signal.aborted) return;

    await this.streamTextSmoothly(fullDeepContent, contentEl, controller.signal);
  }

  closeBibleDeepSheet(withAnim = true) {
    const sheet = document.getElementById('bibleDeepSheet');
    if (!sheet || sheet.classList.contains('hidden')) return;
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    const finish = () => {
      sheet.classList.add('hidden');
    };
    if (withAnim) {
      const card = sheet.querySelector('.bible-sheet-card');
      this.dismissBottomSheetWithAnimation(sheet, card, finish);
    } else {
      finish();
    }
  }

  copyBibleDeepContent() {
    const item = this.activeDeepVerse;
    const contentEl = document.getElementById('bibleDeepSheetContent');
    if (!item || !contentEl) return;

    const text = `[갈보리교회 임마누엘 성가대 말씀 묵상]\n\n"${item.text}" (${item.ref})\n\n${contentEl.innerText.trim()}`;
    this.copyToClipboard(text);
    this.showToast('말씀과 기도문이 복사되었습니다.');
  }

  resetBibleCustomSheet() {
    const sheet = document.getElementById('bibleCustomSheet');
    if (sheet) {
      sheet.querySelectorAll('.bible-preset-btn').forEach(b => b.classList.remove('active'));
      const bodyEl = sheet.querySelector('.bible-sheet-body');
      if (bodyEl) bodyEl.scrollTop = 0;
    }
    const input = document.getElementById('bibleCustomInput');
    if (input) input.value = '';
    const resultBox = document.getElementById('bibleCustomResultBox');
    if (resultBox) resultBox.classList.add('hidden');
    const verifiedBox = document.getElementById('bibleCustomVerifiedBox');
    if (verifiedBox) {
      verifiedBox.innerHTML = '';
      verifiedBox.classList.remove('hidden');
    }
    const resultContent = document.getElementById('bibleCustomResultContent');
    if (resultContent) resultContent.innerHTML = '';
    const btn = document.getElementById('btnBibleCustomSubmit');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      btn.innerHTML = `<span id="btnBibleCustomSubmitLabel">✨ 말씀 묵상 시작하기</span>`;
    }
    const titleWrap = document.getElementById('bibleCustomTitleWrap');
    if (titleWrap) titleWrap.classList.remove('hidden');
    const descEl = document.getElementById('bibleCustomDesc');
    if (descEl) descEl.classList.remove('hidden');
    if (sheet) sheet.classList.remove('is-verse-mode');
    this.activeCustomVerse = null;
  }

  openBibleCustomSheet(fromVerse = null) {
    this.triggerHapticFeedback('light');
    // 🌟 인자(성경 구절) 없이 호출될 경우 주메뉴의 전용 '말씀묵상' 탭으로 전환
    if (!fromVerse) {
      this.closeBibleReelsModal();
      this.switchTab('meditation');
      return;
    }
    const sheet = document.getElementById('bibleCustomSheet');
    if (!sheet) return;
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    this.resetBibleCustomSheet();

    this.activeCustomInputVerse = fromVerse;

    const verseBox = document.getElementById('bibleCustomSelectedVerseBox');
    const refEl = document.getElementById('bibleCustomSelectedRef');
    const textEl = document.getElementById('bibleCustomSelectedText');
    const presetsWrap = document.getElementById('bibleCustomPresetsWrap');
    const titleWrap = document.getElementById('bibleCustomTitleWrap');
    const tagEl = document.getElementById('bibleCustomTag');
    const titleEl = document.getElementById('bibleCustomSheetTitle');
    const descEl = document.getElementById('bibleCustomDesc');
    const input = document.getElementById('bibleCustomInput');
    const submitBtnLabel = document.getElementById('btnBibleCustomSubmitLabel');

    if (fromVerse) {
      // 1. 성경 본문 구절에서 진입했을 때
      const unit = this.getBibleChapterUnit(fromVerse.book);
      const refTitle = `${fromVerse.book} ${fromVerse.chapter}${unit} ${fromVerse.verse}절`;
      if (verseBox) verseBox.classList.remove('hidden');
      if (refEl) refEl.textContent = refTitle;
      if (textEl) textEl.textContent = `“${fromVerse.text}”`;
      if (presetsWrap) presetsWrap.classList.add('hidden');
      if (titleWrap) titleWrap.classList.remove('hidden');
      if (tagEl) tagEl.textContent = '✨ 말씀 묵상';
      if (titleEl) titleEl.textContent = '지금 어떤 감정이나 마음 상태이신가요?';
      if (descEl) descEl.classList.add('hidden');
      if (input) input.placeholder = '나누고 싶은 기도제목이나 생각을 적어보세요 (비워두셔도 바로 묵상이 시작됩니다)';
      if (submitBtnLabel) submitBtnLabel.textContent = `✨ 말씀 묵상 시작하기`;
      const verifiedBox = document.getElementById('bibleCustomVerifiedBox');
      if (verifiedBox) verifiedBox.classList.add('hidden');
    }

    sheet.classList.remove('hidden');
  }

  clearCustomVerseSelection() {
    this.openBibleCustomSheet(null);
  }

  closeBibleCustomSheet(withAnim = true) {
    const sheet = document.getElementById('bibleCustomSheet');
    if (!sheet || sheet.classList.contains('hidden')) return;
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    const finish = () => {
      sheet.classList.add('hidden');
      this.resetBibleCustomSheet();
      this.activeCustomInputVerse = null;
    };
    if (withAnim) {
      const card = sheet.querySelector('.bible-sheet-card.bible-sheet-custom') || sheet.querySelector('.bible-sheet-card');
      this.dismissBottomSheetWithAnimation(sheet, card, finish);
    } else {
      finish();
    }
  }

  selectBibleCustomPreset(btnEl) {
    this.triggerHapticFeedback('light');
    const wrap = btnEl.closest('.bible-custom-presets');
    if (wrap) {
      wrap.querySelectorAll('.bible-preset-btn').forEach(b => b.classList.remove('active'));
    }
    btnEl.classList.add('active');
    const input = document.getElementById('bibleCustomInput');
    const query = btnEl.getAttribute('data-query') || btnEl.textContent.trim();
    if (input) {
      input.value = query;
    }
    this.requestBibleCustomAi();
  }

  async requestBibleCustomAi() {
    this.triggerHapticFeedback('light');
    const input = document.getElementById('bibleCustomInput');
    const btn = document.getElementById('btnBibleCustomSubmit');
    const resultBox = document.getElementById('bibleCustomResultBox');
    const verifiedBox = document.getElementById('bibleCustomVerifiedBox');
    const resultContent = document.getElementById('bibleCustomResultContent');
    if (!input || !resultBox || !resultContent) return;

    let userSituation = input.value.trim();
    const fromVerse = this.activeCustomInputVerse;

    if (fromVerse && !userSituation) {
      userSituation = '이 성경 말씀을 깊이 묵상하며 하루의 큰 은혜와 평안, 새로운 힘을 얻기 원합니다.';
    } else if (!fromVerse && !userSituation) {
      this.showToast('마음 상태나 기도제목을 선택하거나 입력해 주세요.');
      input.focus();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.innerHTML = `<span>✨ 말씀 묵상 작성 중<span class="btn-dots-wave"><span>.</span><span>.</span><span>.</span></span></span>`;
    }
    resultBox.classList.remove('hidden');

    let prompt = '';
    let fallbackText = '';
    let onRefDetected = null;

    if (fromVerse) {
      const unit = this.getBibleChapterUnit(fromVerse.book);
      const canonicalRef = `${fromVerse.book} ${fromVerse.chapter}:${fromVerse.verse}`;
      this.activeCustomVerse = { ref: canonicalRef, text: fromVerse.text };

      // 선택된 구절은 시트 상단에 이미 고정 표시되어 있으므로 하단 중복 구절 박스는 숨김
      if (verifiedBox) {
        verifiedBox.innerHTML = '';
        verifiedBox.classList.add('hidden');
      }

      prompt = `성경 말씀: ${fromVerse.book} ${fromVerse.chapter}${unit} ${fromVerse.verse}절
본문: "${fromVerse.text}"
기도제목 및 마음 상태: ${userSituation}

위 성경 말씀의 본질적인 복음과 하나님의 신실하신 약속을 깊이 묵상하여, 지친 성도의 영혼에 참된 평안과 위로, 새로운 용기를 불어넣는 따뜻한 묵상과 간절한 기도를 작성해 주세요.
겉핥기식 요약이나 형식적인 권면을 지양하고, 성도의 마음에 깊은 감동과 눈물의 확신을 주는 살아있는 신앙 언어로 작성해 주세요.

[말씀 묵상]
(성도의 마음에 깊은 쉼과 소망을 주는 따뜻하고 은혜로운 묵상 3~4문장)

[함께 드리는 기도]
(주님 앞에 마음의 짐을 온전히 내려놓고 하나님의 인도하심을 신뢰하는 간절한 기도 3~4문장, "예수님의 이름으로 기도드립니다. 아멘."으로 마침)`;

      fallbackText = `[말씀 묵상]
여호와께서 오늘도 우리를 선하게 인도하시고 풍성한 은혜로 붙들어 주십니다. 어떠한 염려와 두려움도 주님의 사랑 안에서 평안으로 바뀌며, 주님께서 친히 우리의 삶을 후대하시고 채워주실 것을 신뢰합니다.

[함께 드리는 기도]
사랑의 하나님 아버지, 오늘 주신 말씀을 마음에 굳게 새깁니다. 지친 제 영혼이 주님 안에서 참된 쉼을 얻게 하시고, 날마다 주님의 날개 아래서 감사와 기쁨으로 승리하게 하옵소서. 우리 주 예수 그리스도의 이름으로 기도드립니다. 아멘.`;

      onRefDetected = null;
    } else {
      const fallbackVerse = this.findVerifiedVerseForSituation(userSituation);
      this.activeCustomVerse = fallbackVerse;

      // 사용자 기도제목에 매칭된 은혜로운 성구를 즉시 카드 상단에 노출
      if (verifiedBox) {
        verifiedBox.classList.remove('hidden');
        verifiedBox.innerHTML = `
          <div class="bible-verified-header">
            <span class="bible-verified-ref">${fallbackVerse.ref}</span>
            <span class="bible-verified-tag">기도 맞춤 성구</span>
          </div>
          <div class="bible-verified-quote">“${fallbackVerse.text}”</div>
        `;
      }

      prompt = `성도의 기도제목 및 마음 상태: ${userSituation}

위 기도제목으로 아파하고 고민하는 성도에게 가장 깊은 위로와 소망, 회복을 주는 개신교 성경(66권 중) 핵심 구절 하나를 성령의 감동으로 선정하여 첫째 줄에 반드시 [추천성구] 책이름 장:절 형식으로 적고 작성하세요. (예: [추천성구] 시편 34:18 또는 [추천성구] 이사야 41:10)
상투적인 도덕적 교훈 대신, 하나님의 따뜻한 품과 변함없는 사랑을 전하는 깊이 있는 묵상과 간절한 중보 기도를 작성해 주세요.

[추천성구] 성경책이름 장:절
[말씀 묵상]
(성도의 무거운 마음을 위로하고 회복시키는 깊고 은혜로운 묵상 3~4문장)

[함께 드리는 기도]
(성도의 상황을 감싸안으며 하늘의 평강과 승리를 간구하는 기도 3~4문장, "예수님의 이름으로 기도드립니다. 아멘."으로 마침)`;

      fallbackText = `[말씀 묵상]
${fallbackVerse.deepMeditation || fallbackVerse.meditation}

[함께 드리는 기도]
${fallbackVerse.prayer || `사랑과 은혜의 하나님 아버지, ${fallbackVerse.ref} 말씀의 약속을 의지하여 기도하오니 제 마음에 하늘의 평안과 선한 응답을 허락하여 주옵소서. 예수님의 이름으로 기도드립니다. 아멘.`}`;

      onRefDetected = async (aiRefStr) => {
        if (!aiRefStr) return;
        const lookupResult = await this.lookupBibleVerse(aiRefStr);
        if (lookupResult && lookupResult.found && lookupResult.text) {
          this.activeCustomVerse = { ref: lookupResult.ref, text: lookupResult.text };
          if (verifiedBox) {
            verifiedBox.classList.remove('hidden');
            verifiedBox.innerHTML = `
              <div class="bible-verified-header">
                <span class="bible-verified-ref">${lookupResult.ref}</span>
                <span class="bible-verified-tag">개역개정</span>
              </div>
              <div class="bible-verified-quote">“${lookupResult.text}”</div>
            `;
          }
        }
      };
    }

    setTimeout(() => {
      try {
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (e) {}
    }, 60);

    try {
      await this.streamExaoneToElement(prompt, resultContent, fallbackText, onRefDetected);
    } catch (err) {
      if (verifiedBox && verifiedBox.classList.contains('hidden')) {
        verifiedBox.classList.remove('hidden');
        verifiedBox.innerHTML = `
          <div class="bible-verified-header">
            <span class="bible-verified-ref">${fallbackVerse.ref}</span>
            <span class="bible-verified-tag">기도 맞춤 성구</span>
          </div>
          <div class="bible-verified-quote">“${fallbackVerse.text}”</div>
        `;
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<span id="btnBibleCustomSubmitLabel">✨ 말씀 묵상 시작하기</span>`;
      }
      // AI 작성이 완료되면 결과와 하단 액션 버튼을 바로 볼 수 있도록 맨 아래로 스크롤
      const sheetBody = document.querySelector('#bibleCustomSheet .bible-sheet-body');
      if (sheetBody) {
        setTimeout(() => {
          sheetBody.scrollTo({ top: sheetBody.scrollHeight, behavior: 'smooth' });
        }, 120);
      }
    }
  }

  generateCardFromCustomResult() {
    if (!this.activeCustomVerse) return;
    const resultContent = document.getElementById('bibleCustomResultContent');
    let rawMeditation = '';
    if (resultContent) {
      const text = resultContent.innerText || '';
      const match = text.match(/\[말씀 묵상\]([\s\S]*?)(?:\[함께 드리는 기도\]|$)/);
      rawMeditation = (match ? match[1] : text).trim();
    }

    const { ref, text } = this.activeCustomVerse;
    const m = ref.match(/^(.+?)\s*(\d+):(\d+)/);
    const book = m ? m[1].trim() : '시편';
    const chapter = m ? parseInt(m[2], 10) : 1;
    const verse = m ? parseInt(m[3], 10) : 1;

    // AI 묵상 시트를 닫지 않고 유지하여, 이미지 카드 생성 창을 닫았을 때 AI 묵상 결과 화면으로 그대로 복귀
    // contextMeditation으로 원본 묵상글을 전달하여, AI가 카드에 최적화된 가장 감동적인 2~3문장으로 즉시 요약 생성하도록 위임
    this.selectedVerseData = { book, chapter, verse, text, contextMeditation: rawMeditation };
    this.generateSelectedVerseImage();
  }

  copyBibleCustomResult() {
    this.triggerHapticFeedback('light');
    const resultContent = document.getElementById('bibleCustomResultContent');
    if (!resultContent) return;
    const v = this.activeCustomVerse;
    const verseHeader = v ? `"${v.text}"\n— ${v.ref} (개역개정) —\n\n` : '';
    const text = `[갈보리교회 임마누엘 성가대 맞춤 말씀과 기도]\n\n${verseHeader}${resultContent.innerText.trim()}`;
    this.copyToClipboard(text);
    this.showToast('맞춤 말씀과 기도문이 복사되었습니다.');
  }

  async streamTextSmoothly(text, targetEl, signal) {
    targetEl.textContent = '';
    const totalLen = text.length;
    let idx = 0;
    const step = 4;
    const sheetBody = targetEl.closest('.bible-sheet-body') || document.querySelector('#bibleCustomSheet .bible-sheet-body');
    while (idx < totalLen) {
      if (signal && signal.aborted) return;
      idx = Math.min(totalLen, idx + step);
      targetEl.textContent = text.slice(0, idx);
      if (sheetBody) {
        sheetBody.scrollTop = sheetBody.scrollHeight;
      }
      await new Promise(r => setTimeout(r, 18));
    }
    if (sheetBody) {
      setTimeout(() => {
        sheetBody.scrollTo({ top: sheetBody.scrollHeight, behavior: 'smooth' });
      }, 100);
    }
  }

  async streamExaoneToElement(promptText, targetEl, fallbackText, onRefDetected) {
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    const controller = new AbortController();
    this._activeExaoneAbort = controller;

    // AI 준비 중 멈춤 없이 계속 변경되는 역동적 안내 문구들
    const DYNAMIC_STEPS = [
      '성경 말씀의 깊은 은혜를 묵상하고 있습니다...',
      '마음에 평안과 위로를 주는 문장을 짓고 있습니다...',
      '마음에 닿는 따뜻한 권면과 은혜를 작성하고 있습니다...',
      '간절한 축복과 감사의 기도를 정성껏 다듬고 있습니다...',
      '은혜로운 묵상과 기도문을 완성하고 있습니다...'
    ];

    let currentPct = 16;
    let stepIdx = 0;
    let lastStepTime = Date.now();

    targetEl.innerHTML = `
      <div class="bible-ai-progress-card">
        <div class="bible-ai-progress-header">
          <span class="bible-ai-progress-title">말씀 묵상 작성 중</span>
          <span class="bible-ai-progress-pct" id="bibleAiProgressPct">16%</span>
        </div>
        <div class="bible-ai-progress-track"><div class="bible-ai-progress-fill" id="bibleAiProgressFill" style="width: 16%;"></div></div>
        <div class="bible-ai-progress-step" id="bibleAiProgressStep">${DYNAMIC_STEPS[0]}</div>
      </div>
    `;

    const progressTimer = setInterval(() => {
      if (currentPct < 55) {
        currentPct += 4.5;
      } else if (currentPct < 80) {
        currentPct += 2.2;
      } else if (currentPct < 92) {
        currentPct += 0.8;
      }

      const now = Date.now();
      if (now - lastStepTime >= 1800) {
        stepIdx = (stepIdx + 1) % DYNAMIC_STEPS.length;
        lastStepTime = now;
      }

      const pctEl = targetEl.querySelector('#bibleAiProgressPct');
      const fillEl = targetEl.querySelector('#bibleAiProgressFill');
      const stepEl = targetEl.querySelector('#bibleAiProgressStep');

      const dispPct = Math.min(Math.floor(currentPct), 92);
      if (pctEl) pctEl.textContent = `${dispPct}%`;
      if (fillEl) fillEl.style.width = `${dispPct}%`;
      if (stepEl) stepEl.textContent = DYNAMIC_STEPS[stepIdx];
    }, 250);

    const cleanupProgress = () => {
      if (progressTimer) clearInterval(progressTimer);
    };

    let refResolved = false;

    try {
      const response = await fetch('/api/exaone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: '당신은 상처 입고 지친 성도들의 아픔을 깊이 공감하며 하나님의 한없는 긍휼과 사랑으로 위로하는 영성 깊은 목회자이자 영적 멘토입니다.\n반드시 다음 규칙을 엄격히 지켜 작성하십시오:\n1. 첫 번째 줄: 반드시 [추천성구] 성경권명 장:절 (예: [추천성구] 빌립보서 4:6-7) 형식으로 한 줄만 단독 작성하십시오.\n2. 두 번째 줄부터: [말씀 묵상]과 [함께 드리는 기도]를 따뜻한 위로와 눈물의 기도로 작성하십시오.'
            },
            {
              role: 'user',
              content: promptText
            }
          ],
          max_tokens: 1000,
          temperature: 0.65,
          stream: true
        }),
        signal: controller.signal
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let buffer = '';
      let answerText = '';
      let started = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data:')) continue;
            const dataStr = trimmed.slice(5).trim();
            if (dataStr === '[DONE]') {
              done = true;
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              const delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta;
              if (delta && delta.content) {
                cleanupProgress();
                answerText += delta.content;
                let cleaned = answerText;
                if (cleaned.includes('</think>')) {
                  cleaned = cleaned.split('</think>').pop();
                }
                cleaned = cleaned.replace(/\*\*/g, '').replace(/^#+\s*/gm, '').trimStart();

                // 첫 줄 [추천성구] 감지 및 성경 66권 원문 DB 조회 트리거 (다양한 AI 표기 유연하게 인식)
                const refMatch = cleaned.match(/(?:^|\n)\s*[*_#]*\s*\[?\s*(?:추천\s*(?:성구|말씀|성경|구절)|성경\s*말씀|묵상\s*말씀)\s*\]?\s*[*_#]*\s*[:：\-]?\s*([^\n\r]+)(?:\n|$)/i);
                if (refMatch) {
                  if (!refResolved && typeof onRefDetected === 'function') {
                    refResolved = true;
                    const rawRef = refMatch[1].replace(/[\[\]"“”'*_#]/g, '').trim();
                    onRefDetected(rawRef);
                  }
                  cleaned = (cleaned.slice(0, refMatch.index) + '\n' + cleaned.slice(refMatch.index + refMatch[0].length)).trimStart();
                } else if (cleaned.match(/\[?\s*추천\s*(?:성구|말씀|구절)/i) && !cleaned.includes('\n')) {
                  // 아직 첫 줄([추천성구] ...)이 완성되는 중이면 본문 영역에는 노출하지 않고 대기
                  cleaned = '';
                }

                if (cleaned) {
                  if (!started) {
                    started = true;
                    targetEl.textContent = '';
                  }
                  targetEl.textContent = cleaned;
                  const sheetBody = targetEl.closest('.bible-sheet-body') || document.querySelector('#bibleCustomSheet .bible-sheet-body');
                  if (sheetBody) {
                    sheetBody.scrollTop = sheetBody.scrollHeight;
                  }
                }
              }
            } catch (e) {}
          }
        }
      }

      cleanupProgress();

      const sheetBody = targetEl.closest('.bible-sheet-body') || document.querySelector('#bibleCustomSheet .bible-sheet-body');
      if (sheetBody) {
        setTimeout(() => {
          sheetBody.scrollTo({ top: sheetBody.scrollHeight, behavior: 'smooth' });
        }, 100);
      }

      if (!refResolved && typeof onRefDetected === 'function') {
        refResolved = true;
        // 스트리밍이 완료되었으나 첫 줄 헤더로 감지되지 않은 경우 전체 답변 텍스트에서 인용 구절 탐색
        const secondaryRef = this.extractBibleRefFromText(answerText);
        if (secondaryRef) {
          onRefDetected(secondaryRef);
        }
      }

      if (!started || !answerText.trim()) {
        await this.streamTextSmoothly(fallbackText, targetEl, controller.signal);
      }
    } catch (err) {
      cleanupProgress();
      if (err.name === 'AbortError') return;
      if (!refResolved && typeof onRefDetected === 'function') {
        refResolved = true;
        const secondaryRef = this.extractBibleRefFromText(answerText);
        if (secondaryRef) {
          onRefDetected(secondaryRef);
        }
      }
      await this.streamTextSmoothly(fallbackText, targetEl, controller.signal);
    } finally {
      cleanupProgress();
    }
  }
}

// Start app
window.addEventListener('DOMContentLoaded', () => {
  window.app = new ShalomBibleApp();
  window.app.init();
});
