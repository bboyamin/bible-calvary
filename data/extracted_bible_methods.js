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

  getSavedBibleRefs() {
    try {
      const raw = localStorage.getItem('calvary_saved_bible_refs');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  getSavedBibleMeta() {
    try {
      const raw = localStorage.getItem('calvary_saved_bible_meta');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  saveBibleRefs(list) {
    try {
      localStorage.setItem('calvary_saved_bible_refs', JSON.stringify(list));
    } catch (e) {}
    this.updateBibleSavedBadge();
    this.updateBibleReaderSavedBadge();
  }

  saveBibleMeta(meta) {
    try {
      localStorage.setItem('calvary_saved_bible_meta', JSON.stringify(meta));
    } catch (e) {}
  }

  updateBibleSavedBadge() {
    const badge = document.getElementById('bibleSavedCountBadge');
    if (badge) {
      badge.textContent = String(this.getSavedBibleRefs().length);
    }
  }

  updateBibleReaderSavedBadge() {
    const count = this.getSavedBibleRefs().length;
    const badge = document.getElementById('bibleReaderSavedBadge');
    const btn = document.getElementById('btnBibleReaderSaved');
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle('hidden', count === 0);
    }
    if (btn) {
      btn.classList.toggle('has-saved', count > 0);
    }
  }

  openBibleReelsModal(initialTheme = 'ALL') {
    const modal = document.getElementById('modalBibleReels');
    if (!modal) return;

    this.currentBibleTheme = initialTheme;
    this.updateBibleSavedBadge();
    this.filterBibleReels(initialTheme);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    if (!this._bibleScrollBound) {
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
              // 좌로 넘김 ➔ 다음 주제로 전환
              this.stepBibleTheme(1);
            } else if (dx > 42) {
              // 우로 넘김 ➔ 이전 주제로 전환
              this.stepBibleTheme(-1);
            }
          }
          isHorizontalSwipe = false;
        }, { passive: true });
      }

      // 키보드 좌우 방향키로도 주제 전환 지원
      window.addEventListener('keydown', (e) => {
        const modal = document.getElementById('modalBibleReels');
        if (!modal || modal.classList.contains('hidden')) return;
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
    this.closeBibleDeepSheet();
    this.closeBibleCustomSheet();
    const modal = document.getElementById('modalBibleReels');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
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
    const savedRefs = this.getSavedBibleRefs();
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
    const savedRefs = this.getSavedBibleRefs();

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
        <div class="bible-reel-slide" data-slide-index="${i}">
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

  stepBibleReel(dir) {
    this.triggerHapticFeedback('light');
    const track = document.getElementById('bibleReelsTrack');
    if (!track) return;
    const h = track.clientHeight || 1;
    track.scrollBy({ top: dir * h, behavior: 'smooth' });
  }

  toggleBibleSave(ref, btnEl) {
    this.triggerHapticFeedback('light');
    const saved = this.getSavedBibleRefs();
    const meta = this.getSavedBibleMeta();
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
    this.saveBibleRefs(saved);
    this.saveBibleMeta(meta);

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

    // 1. 브라우저 캐시 확인 (오프라인 지원 - 개역개정 정품 검증)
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

    // 2. 네트워크 Fetch (최초 1회 CDN 압축 전송, 개역개정 4판 정품)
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

    await this.openBibleReader(parsed.book, parsed.chapter, parsed.start, item);
  }

  async openBibleReader(book, chapter, targetVerse = null, sourceItem = null) {
    const modal = document.getElementById('modalBibleReader');
    const loadingEl = document.getElementById('bibleReaderLoading');
    const verseListEl = document.getElementById('bibleReaderVerseList');
    if (!modal) return;

    this.currentReaderBook = book;
    this.currentReaderChapter = chapter;
    this.currentReaderTargetVerse = targetVerse;
    this.currentReaderSourceItem = sourceItem;

    // 저장된 폰트 크기 및 화면 테마 복원
    const savedFs = localStorage.getItem('calvary_bible_reader_fs') || '18';
    document.documentElement.style.setProperty('--bible-reader-fs', `${savedFs}px`);
    const savedTheme = localStorage.getItem('calvary_bible_reader_theme') || 'midnight';
    ['midnight', 'sepia', 'paper', 'forest'].forEach(t => modal.classList.remove(`theme-${t}`));
    modal.classList.add(`theme-${savedTheme}`);
    this.syncBibleReaderSettingsUI();
    this.updateBibleReaderSavedBadge();

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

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

    if (loadingEl) loadingEl.classList.add('hidden');
    this.renderBibleReaderChapter(book, chapter, targetVerse, sourceItem);

    if (!this._bibleReaderGesturesBound) {
      this._bibleReaderGesturesBound = true;
      this.initBibleReaderGestures();
    }
  }

  renderBibleReaderChapter(book, chapter, targetVerse = null, sourceItem = null, animDir = 0) {
    if (!this.bibleFullDb) return;
    const bookData = this.bibleFullDb[book];
    const unit = this.getBibleChapterUnit(book);
    if (!bookData || !bookData[chapter - 1]) {
      this.showToast(`${book} ${chapter}${unit}을 찾을 수 없습니다.`);
      return;
    }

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

    const isNT = this.isNewTestament(book);
    if (badgeEl) badgeEl.textContent = isNT ? '신약전서' : '구약전서';
    if (titleEl) titleEl.textContent = `${book} ${chapter}${unit}`;
    if (headingEl) headingEl.textContent = `${book} ${chapter}${unit}`;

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

    // 구절 리스트 렌더링
    if (verseListEl) {
      verseListEl.innerHTML = verses.map((verseText, idx) => {
        const vNum = idx + 1;
        const isTarget = targetVerse && vNum === targetVerse;
        return `
          <div class="bible-reader-verse ${isTarget ? 'is-target' : ''}" id="bverse_${vNum}" onclick="app.onBibleVerseClick('${book}', ${chapter}, ${vNum}, event)">
            <span class="bible-verse-num">${vNum}</span>
            <span class="bible-verse-body">${verseText}</span>
          </div>
        `;
      }).join('');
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

    // 타겟 구절로 부드럽게 스크롤
    if (targetVerse) {
      setTimeout(() => {
        const targetEl = document.getElementById(`bverse_${targetVerse}`);
        if (targetEl && scrollArea) {
          const rect = targetEl.getBoundingClientRect();
          const areaRect = scrollArea.getBoundingClientRect();
          const offset = rect.top - areaRect.top + scrollArea.scrollTop - (areaRect.height * 0.32);
          scrollArea.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
        }
      }, 120);
    } else if (scrollArea) {
      scrollArea.scrollTop = 0;
    }
  }

  navBibleReaderChapter(dir) {
    this.navBibleReaderChapterWithAnim(dir);
  }

  navBibleReaderChapterWithAnim(dir) {
    this.clearVerseSelection();
    if (!this.bibleFullDb || !this.currentReaderBook) return;
    const bookData = this.bibleFullDb[this.currentReaderBook];
    if (!bookData) return;

    const currentCh = this.currentReaderChapter || 1;
    const targetCh = currentCh + dir;

    if (targetCh >= 1 && targetCh <= bookData.length) {
      this.currentReaderChapter = targetCh;
      this.renderBibleReaderChapter(this.currentReaderBook, targetCh, null, null, dir);
      this.showChapterTurnCue(this.currentReaderBook, targetCh, dir);
      this.triggerHapticFeedback(false);
    } else if (targetCh < 1) {
      // 이전 책의 마지막 장으로 이동
      const prevBook = this.getAdjacentBook(this.currentReaderBook, -1);
      if (prevBook && this.bibleFullDb[prevBook]) {
        this.currentReaderBook = prevBook;
        const lastCh = this.bibleFullDb[prevBook].length;
        this.currentReaderChapter = lastCh;
        this.renderBibleReaderChapter(prevBook, lastCh, null, null, dir);
        this.showChapterTurnCue(prevBook, lastCh, dir);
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
        this.showChapterTurnCue(nextBook, 1, dir);
        this.triggerHapticFeedback(false);
      } else {
        const lastUnit = this.getBibleChapterUnit(this.currentReaderBook);
        this.showToast(`성경의 마지막 ${lastUnit}(요한계시록 22장)입니다.`);
        this.triggerHapticFeedback(true);
      }
    }
  }

  showChapterTurnCue(book, chapter, dir) {
    const unit = this.getBibleChapterUnit(book);
    const existing = document.getElementById('bibleReaderSwipeCue');
    if (existing) existing.remove();

    const cue = document.createElement('div');
    cue.id = 'bibleReaderSwipeCue';
    cue.className = 'bible-reader-swipe-cue';
    cue.innerHTML = dir > 0 
      ? `<span>${book} ${chapter}${unit}</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="9 18 15 12 9 6"></polyline></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="15 18 9 12 15 6"></polyline></svg> <span>${book} ${chapter}${unit}</span>`;

    const container = document.querySelector('.bible-reader-container');
    if (container) {
      container.appendChild(cue);
      setTimeout(() => {
        if (cue && cue.parentNode) cue.remove();
      }, 1250);
    }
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

      if (absX > 6 || absY > 6) {
        touchHasMoved = true;
      }

      // 수직 스크롤이 확실한 경우 터치 제스처 즉시 잠금 해제하여 본문 스크롤 허용
      if (!isHorizontalSwipe && absY > 12 && absY > absX) {
        isVerticalScroll = true;
        return;
      }

      // 수평 스와이프 의도가 명확한 경우 (수직의 1.3배 이상 & 18px 이상 이동)
      if (absX > 18 && absX > absY * 1.3) {
        isHorizontalSwipe = true;
      }
    };

    const handleTouchEnd = (e) => {
      if (touchHasMoved) {
        this._gestureJustEnded = true;
        setTimeout(() => { this._gestureJustEnded = false; }, 320);
      }

      if (e.changedTouches.length !== 1) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      const elapsed = Date.now() - touchStartTime;

      // 1. 좌/우 스와이프 제스처 (Swipe Left ➡️ Next, Swipe Right ➡️ Prev)
      if (absX >= 48 && absX > absY * 1.3) {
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

      if (!isReaderScrollTicking) {
        window.requestAnimationFrame(() => {
          const currentY = scrollArea.scrollTop;
          const scrollHeight = scrollArea.scrollHeight;
          const clientHeight = scrollArea.clientHeight;
          const maxScroll = scrollHeight - clientHeight;
          const bottomNavEl = document.querySelector('.bible-reader-bottom-nav');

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
        const bottomNavEl = document.querySelector('.bible-reader-bottom-nav');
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
    const LEVELS = [15, 16, 17, 18, 19, 20, 22, 24];
    let currentFs = parseInt(localStorage.getItem('calvary_bible_reader_fs') || '18', 10);
    let idx = LEVELS.indexOf(currentFs);
    if (idx === -1) {
      idx = LEVELS.reduce((closest, val, i) => Math.abs(val - currentFs) < Math.abs(LEVELS[closest] - currentFs) ? i : closest, 0);
    }
    const targetIdx = Math.max(0, Math.min(LEVELS.length - 1, idx + delta));
    const nextFs = LEVELS[targetIdx];
    this.setBibleReaderFontSize(nextFs, e);
  }

  setBibleReaderTheme(theme = 'midnight', e) {
    this.triggerHapticFeedback('light');
    if (e) {
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }
    this._suppressScrollClose = true;
    const validThemes = ['midnight', 'sepia', 'paper', 'forest'];
    if (!validThemes.includes(theme)) theme = 'midnight';

    const modal = document.getElementById('modalBibleReader');
    if (modal) {
      validThemes.forEach(t => modal.classList.remove(`theme-${t}`));
      modal.classList.add(`theme-${theme}`);
    }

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

  toggleBibleReaderSettingsPopover(e) {
    this.triggerHapticFeedback('light');
    if (e) e.stopPropagation();
    const popover = document.getElementById('bibleReaderSettingsPopover');
    const btn = document.getElementById('btnBibleReaderSettings');
    if (!popover) return;
    const isHidden = popover.classList.contains('hidden');
    if (isHidden) {
      popover.classList.remove('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      this.syncBibleReaderSettingsUI();
    } else {
      popover.classList.add('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  }

  closeBibleReaderSettingsPopover() {
    const popover = document.getElementById('bibleReaderSettingsPopover');
    const btn = document.getElementById('btnBibleReaderSettings');
    if (popover) popover.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  syncBibleReaderSettingsUI() {
    const currentFs = parseInt(localStorage.getItem('calvary_bible_reader_fs') || '18', 10);
    const fsDisplay = document.getElementById('bibleReaderFsDisplay');
    if (fsDisplay) fsDisplay.textContent = `${currentFs}px`;

    // 폰트 트랙 도트(인디케이터) 상태 동기화
    document.querySelectorAll('#bibleReaderFsTrack .fs-track-tick').forEach(tick => {
      const level = parseInt(tick.dataset.level, 10);
      tick.classList.toggle('active', level <= currentFs);
      tick.classList.toggle('current', level === currentFs);
    });

    // 테마 버튼 액티브 상태 동기화
    const currentTheme = localStorage.getItem('calvary_bible_reader_theme') || 'midnight';
    document.querySelectorAll('.btn-reader-theme-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === currentTheme);
    });
  }

  closeBibleReader() {
    this.clearVerseSelection();
    const modal = document.getElementById('modalBibleReader');
    if (modal) modal.classList.add('hidden');
    this.closeBibleReaderSettingsPopover();
    this.closeBibleReaderSavedSheet();
    this.closeBibleSearchSheet();
    this.closeBibleBookPicker();
    // 만약 말씀 릴스가 열려있지 않다면 바디 스크롤 복원
    const reelsModal = document.getElementById('modalBibleReels');
    if (!reelsModal || reelsModal.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  // ==========================================
  // 📌 성경 구절 선택 및 플로팅 옵션 액션 바 (복사, 공유, 이미지, AI)
  // ==========================================
  onBibleVerseClick(book, chapter, verseNum, e) {
    if (e) e.stopPropagation();
    // 제스처 스와이프 또는 스크롤 동작 직후의 우발적 탭은 무시
    if (this._gestureJustEnded) return;

    if (!this.bibleFullDb || !this.bibleFullDb[book]) return;
    const bookData = this.bibleFullDb[book];
    if (!bookData[chapter - 1] || !bookData[chapter - 1][verseNum - 1]) return;
    const verseText = bookData[chapter - 1][verseNum - 1];

    // 만약 이미 선택된 구절을 다시 탭했다면 선택 해제 (토글)
    if (this.selectedVerseData &&
        this.selectedVerseData.book === book &&
        this.selectedVerseData.chapter === chapter &&
        this.selectedVerseData.verse === verseNum) {
      this.clearVerseSelection();
      return;
    }

    this.selectBibleVerse(book, chapter, verseNum, verseText);
  }

  selectBibleVerse(book, chapter, verseNum, text) {
    document.querySelectorAll('.bible-reader-verse.is-selected').forEach(el => el.classList.remove('is-selected'));

    const targetEl = document.getElementById(`bverse_${verseNum}`);
    if (targetEl) targetEl.classList.add('is-selected');

    this.selectedVerseData = { book, chapter, verse: verseNum, text };
    this.syncSelectedVerseSaveButton();

    const bar = document.getElementById('bibleVerseActionBar');
    if (bar && targetEl) {
      targetEl.after(bar);
      bar.classList.remove('hidden');
      this.ensureVerseActionVisible(targetEl, bar);
    }

    // 구절 선택 시 하단 독을 숨겨서 본문에만 온전히 집중되도록 지원
    const bottomNav = document.querySelector('.bible-reader-bottom-nav');
    if (bottomNav) bottomNav.classList.add('nav-hidden');

    this.triggerHapticFeedback(false);
  }

  ensureVerseActionVisible(targetEl, bar) {
    const scrollArea = document.getElementById('bibleReaderScrollArea');
    if (!scrollArea || !targetEl || !bar) return;

    setTimeout(() => {
      const areaRect = scrollArea.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      // 만약 액션 바 하단이 뷰포트 하단을 넘어가면 부드럽게 스크롤 보정
      if (barRect.bottom > areaRect.bottom - 24) {
        const offset = barRect.bottom - (areaRect.bottom - 24);
        scrollArea.scrollBy({ top: offset, behavior: 'smooth' });
      } else if (targetRect.top < areaRect.top + 16) {
        const offset = targetRect.top - (areaRect.top + 16);
        scrollArea.scrollBy({ top: offset, behavior: 'smooth' });
      }
    }, 60);
  }

  syncSelectedVerseSaveButton() {
    const btn = document.getElementById('btnVerseActionSave');
    const txt = document.getElementById('btnVerseActionSaveText');
    const svg = document.getElementById('iconVerseBookmark');
    if (!this.selectedVerseData || !btn) return;
    const { book, chapter, verse } = this.selectedVerseData;
    const ref = `${book} ${chapter}:${verse}`;
    const isSaved = this.getSavedBibleRefs().includes(ref);
    btn.classList.toggle('is-saved', isSaved);
    if (txt) txt.textContent = isSaved ? '보관됨' : '보관';
    if (svg) {
      svg.setAttribute('fill', isSaved ? '#F59E0B' : 'none');
      svg.style.color = isSaved ? '#F59E0B' : 'currentColor';
    }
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
    const saved = this.getSavedBibleRefs();
    const meta = this.getSavedBibleMeta();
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
    this.saveBibleRefs(saved);
    this.saveBibleMeta(meta);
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
    const currentTheme = localStorage.getItem('calvary_bible_reader_theme') || 'midnight';
    ['midnight', 'sepia', 'paper', 'forest'].forEach(t => sheet.classList.remove(`theme-${t}`));
    sheet.classList.add(`theme-${currentTheme}`);

    this.renderBibleReaderSavedList();
    sheet.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeBibleReaderSavedSheet() {
    const sheet = document.getElementById('bibleReaderSavedSheet');
    if (sheet) sheet.classList.add('hidden');
    const modal = document.getElementById('modalBibleReader');
    if (!modal || modal.classList.contains('hidden')) {
      const reels = document.getElementById('modalBibleReels');
      if (!reels || reels.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
    }
  }

  async renderBibleReaderSavedList() {
    const listEl = document.getElementById('bibleReaderSavedList');
    const countEl = document.getElementById('bibleReaderSavedSheetCount');
    if (!listEl) return;
    const savedRefs = this.getSavedBibleRefs();
    const meta = this.getSavedBibleMeta();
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
    this.openBibleReader(parsed.book, parsed.chapter, parsed.start);
    const unit = this.getBibleChapterUnit(parsed.book);
    this.showToast(`${parsed.book} ${parsed.chapter}${unit} ${parsed.start}절 말씀으로 이동했습니다.`);
  }

  removeSavedVerseFromSheet(ref, e) {
    this.triggerHapticFeedback('light');
    if (e) e.stopPropagation();
    const saved = this.getSavedBibleRefs();
    const meta = this.getSavedBibleMeta();
    const idx = saved.indexOf(ref);
    if (idx >= 0) {
      saved.splice(idx, 1);
      delete meta[ref];
      this.saveBibleRefs(saved);
      this.saveBibleMeta(meta);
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
    const currentTheme = localStorage.getItem('calvary_bible_reader_theme') || 'midnight';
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

  closeBibleSearchSheet() {
    const sheet = document.getElementById('bibleSearchSheet');
    if (sheet) sheet.classList.add('hidden');

    const input = document.getElementById('bibleSearchInput');
    if (input) input.blur();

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

    const modal = document.getElementById('modalBibleReader');
    if (!modal || modal.classList.contains('hidden')) {
      const reels = document.getElementById('modalBibleReels');
      if (!reels || reels.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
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
    this.openBibleReader(book, chapter, verse);
    const unit = this.getBibleChapterUnit(book);
    this.showToast(`${book} ${chapter}${unit} ${verse}절 말씀으로 이동했습니다.`);
  }

  clearVerseSelection() {
    this.selectedVerseData = null;
    document.querySelectorAll('.bible-reader-verse.is-selected').forEach(el => el.classList.remove('is-selected'));
    const bar = document.getElementById('bibleVerseActionBar');
    const container = document.querySelector('.bible-reader-container');
    if (bar) {
      bar.classList.add('hidden');
      if (container && bar.parentElement !== container) {
        container.appendChild(bar);
      }
    }
  }

  copySelectedVerse() {
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);
    const copyStr = `${book} ${chapter}${unit} ${verse}절\n"${text}"`;
    const msg = `${book} ${chapter}${unit} ${verse}절 말씀이 클립보드에 복사되었습니다.`;
    this.showToast(msg);
    this.executeCopyText(copyStr);
    this.triggerHapticFeedback(false);
    this.clearVerseSelection();
  }

  async shareSelectedVerse() {
    this.triggerHapticFeedback('light');
    if (!this.selectedVerseData) return;
    const { book, chapter, verse, text } = this.selectedVerseData;
    const unit = this.getBibleChapterUnit(book);
    const shareText = `"${text}"\n— ${book} ${chapter}${unit} ${verse}절 —`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${book} ${chapter}${unit} ${verse}절`,
          text: shareText
        });
        this.clearVerseSelection();
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    this.copyToClipboard(shareText, `${book} ${chapter}${unit} ${verse}절 말씀이 클립보드에 복사되었습니다.`);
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

    // AI 생성 중 멈춤 없이 계속 변경되는 역동적 안내 문구들
    const DYNAMIC_MESSAGES = [
      'AI가 말씀에 어울리는 은혜로운 묵상을 작성하고 있습니다...',
      '성경 구절의 깊은 은혜를 묵상하고 있습니다...',
      '마음에 평안과 위로를 주는 문장을 짓고 있습니다...',
      '대원님을 위한 따뜻한 한 줄 묵상을 작성하고 있습니다...',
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
  }

  closeBibleBookPicker() {
    const sheet = document.getElementById('bibleBookPickerSheet');
    if (sheet) sheet.classList.add('hidden');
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

  closeBibleDeepSheet() {
    const sheet = document.getElementById('bibleDeepSheet');
    if (sheet) sheet.classList.add('hidden');
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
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
      if (tagEl) tagEl.textContent = '✨ AI 묵상';
      if (titleEl) titleEl.textContent = '지금 어떤 감정이나 마음 상태이신가요?';
      if (descEl) descEl.classList.add('hidden');
      if (input) input.placeholder = '나누고 싶은 기도제목이나 생각을 적어보세요 (비워두셔도 바로 묵상이 시작됩니다)';
      if (submitBtnLabel) submitBtnLabel.textContent = `✨ 말씀 묵상 시작하기`;
      const verifiedBox = document.getElementById('bibleCustomVerifiedBox');
      if (verifiedBox) verifiedBox.classList.add('hidden');
    } else {
      // 2. 릴스 메인 상단에서 진입했을 때 (맞춤 성구 탐색)
      if (verseBox) verseBox.classList.add('hidden');
      if (presetsWrap) presetsWrap.classList.remove('hidden');
      if (titleWrap) titleWrap.classList.remove('hidden');
      if (tagEl) tagEl.textContent = '✨ AI 묵상';
      if (titleEl) titleEl.textContent = `지금 어떤 감정이나 마음 상태이신가요?`;
      if (descEl) {
        descEl.classList.remove('hidden');
        descEl.textContent = `마음에 품은 생각이나 고민을 편하게 나누어 주시면, 꼭 맞는 위로의 말씀과 따뜻한 기도를 전해드립니다.`;
      }
      if (input) input.placeholder = `현재 마음 상태나 감정, 기도제목을 편하게 적어보세요...`;
      if (submitBtnLabel) submitBtnLabel.textContent = `✨ 말씀 묵상 시작하기`;
      const verifiedBox = document.getElementById('bibleCustomVerifiedBox');
      if (verifiedBox) verifiedBox.classList.remove('hidden');
    }

    sheet.classList.remove('hidden');
  }

  clearCustomVerseSelection() {
    this.openBibleCustomSheet(null);
  }

  closeBibleCustomSheet() {
    const sheet = document.getElementById('bibleCustomSheet');
    if (sheet) sheet.classList.add('hidden');
    if (this._activeExaoneAbort) {
      try { this._activeExaoneAbort.abort(); } catch (e) {}
    }
    this.resetBibleCustomSheet();
    this.activeCustomInputVerse = null;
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
      btn.innerHTML = `<span>✨ AI 묵상 생성 중<span class="btn-dots-wave"><span>.</span><span>.</span><span>.</span></span></span>`;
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
        if (verifiedBox) verifiedBox.classList.remove('hidden');
        if (!aiRefStr) return;
        try {
          const res = await fetch(`/api/exaone?ref=${encodeURIComponent(aiRefStr)}`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.found && data.text) {
              this.activeCustomVerse = { ref: data.ref, text: data.text };
              if (verifiedBox) {
                verifiedBox.classList.remove('hidden');
                verifiedBox.innerHTML = `
                  <div class="bible-verified-header">
                    <span class="bible-verified-ref">${data.ref}</span>
                    <span class="bible-verified-tag">개역개정</span>
                  </div>
                  <div class="bible-verified-quote">“${data.text}”</div>
                `;
              }
              return;
            }
          }
        } catch (e) {}
      };
    }

    setTimeout(() => {
      try {
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (e) {}
    }, 60);

    try {
      await this.streamExaoneToElement(prompt, resultContent, fallbackText, onRefDetected);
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
          <span class="bible-ai-progress-title">AI 말씀 묵상 작성 중</span>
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
              content: '당신은 상처 입고 지친 성도들의 아픔을 깊이 공감하며 하나님의 한없는 긍휼과 사랑으로 위로하는 영성 깊은 목회자이자 영적 멘토입니다. 형식적이거나 기계적인 문구를 배제하고, 성경 말씀의 본질적인 복음과 은혜를 길어 올려 영혼을 포근히 감싸 안는 감동적인 묵상과 눈물의 중보 기도문을 작성합니다.'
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
                const refMatch = cleaned.match(/(?:^|\n)\s*\[?\s*추천\s*(?:성구|말씀|구절)\s*\]?\s*[:：\-]?\s*([^\n]+)\n/i);
                if (refMatch) {
                  if (!refResolved && typeof onRefDetected === 'function') {
                    refResolved = true;
                    const rawRef = refMatch[1].replace(/[\[\]"“”'']/g, '').trim();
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
        onRefDetected('');
      }

      if (!started || !answerText.trim()) {
        await this.streamTextSmoothly(fallbackText, targetEl, controller.signal);
      }
    } catch (err) {
      cleanupProgress();
      if (err.name === 'AbortError') return;
      if (!refResolved && typeof onRefDetected === 'function') {
        refResolved = true;
        onRefDetected('');
      }
      await this.streamTextSmoothly(fallbackText, targetEl, controller.signal);
    } finally {
      cleanupProgress();
    }
  }
}

// 글로벌 앱 인스턴스 가동
window.app = new ChoirApp();
