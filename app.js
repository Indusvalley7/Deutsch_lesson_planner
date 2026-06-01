(function () {
  const config = window.GERMAN_BOOK_CONFIG || {};
  document.title = config.siteTitle || "Indu's German Learning Book";

  const leftPage = document.getElementById('leftPage');
  const rightPage = document.getElementById('rightPage');
  const footerPage = document.getElementById('footerPage');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sceneNote = document.querySelector('.scene-note');
  const sideTabs = Array.from(document.querySelectorAll('.side-tab'));

  const CATEGORY_LABELS = {
    'daily-life': 'Daily life',
    'university': 'University',
    'work-job': 'Work / job'
  };
  const STATUS_ORDER = ['new', 'review', 'master', 'favorite'];

  let allLessons = [];
  let visibleLessons = [];
  let activeIndex = 0;
  let activeCategory = null;
  let markerState = {};
  let dataSource = 'Loading...';

  function normalizeLesson(raw, index) {
    const lessonDate = raw.lesson_date || raw.lessonDate || null;
    const dayNumber = Number(raw.day_number || raw.dayNumber || index + 1);
    return {
      id: raw.id || `lesson-${dayNumber}`,
      lessonDate,
      dayNumber,
      dayLabel: raw.dayLabel || raw.day_label || `Day ${dayNumber}`,
      dateLabel: raw.dateLabel || raw.date_label || (lessonDate ? new Date(lessonDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : `Lesson ${dayNumber}`),
      title: raw.title || 'German lesson',
      category: raw.category || 'daily-life',
      usefulness: raw.usefulness || 'high',
      status: raw.status || 'new',
      audioDataUri: raw.audioDataUri || raw.audio_data_uri || raw.audio_url || '',
      audioLabel: raw.audioLabel || raw.audio_label || 'German lesson audio',
      phrase: raw.phrase || '',
      meaning: raw.meaning || '',
      example: raw.example || '',
      exampleMeaning: raw.exampleMeaning || raw.example_meaning || '',
      practice: raw.practice || '',
      grammarNote: raw.grammarNote || raw.grammar_note || '',
      whyItMatters: raw.whyItMatters || raw.why_it_matters || '',
      infographic: raw.infographic || null,
      vocab: Array.isArray(raw.vocab) ? raw.vocab : []
    };
  }

  async function fetchJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${response.status} ${response.statusText}: ${text}`);
    }
    return response.json();
  }

  async function loadSupabaseLessons() {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw new Error('Supabase config missing');
    }

    const endpoint = `${config.supabaseUrl.replace(/\/$/, '')}/rest/v1/lessons?select=id,lesson_date,day_number,day_label,date_label,title,category,usefulness,status,phrase,meaning,example,example_meaning,practice,grammar_note,why_it_matters,audio_url,audio_label,infographic,vocab&order=lesson_date.asc.nullslast,day_number.asc`;
    const rows = await fetchJson(endpoint, {
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`
      }
    });
    return rows.map(normalizeLesson);
  }

  async function loadFallbackLessons() {
    const path = config.fallbackDataPath || './data/fallback-lessons.json';
    const rows = await fetchJson(path);
    return rows.map(normalizeLesson);
  }

  function toneForUsefulness(value) {
    return (value || 'high').replace('-', ' ');
  }

  function markerClass(name) {
    return ({ new:'new', review:'review', master:'master', favorite:'favorite' }[name]) || 'new';
  }

  function labelForCategory(value) {
    return CATEGORY_LABELS[value] || value;
  }

  function updateSceneNote() {
    const categoryText = activeCategory ? ` • filtered by ${labelForCategory(activeCategory)}` : '';
    sceneNote.textContent = `A soft pastel dreamy cloud-book lesson spread — one new lesson per day.${categoryText} • Data source: ${dataSource}.`;
  }

  function setCategory(category) {
    activeCategory = activeCategory === category ? null : category;
    visibleLessons = activeCategory ? allLessons.filter((lesson) => lesson.category === activeCategory) : [...allLessons];
    activeIndex = Math.min(activeIndex, Math.max(visibleLessons.length - 1, 0));
    sideTabs.forEach((tab) => {
      const tabCategory = tab.dataset.category;
      const isActive = activeCategory === tabCategory;
      tab.style.outline = isActive ? '2px solid rgba(181,142,242,.65)' : 'none';
      tab.style.transform = isActive ? 'translateX(-4px)' : 'none';
    });
    updateSceneNote();
    render();
  }

  function renderEmptyState() {
    leftPage.innerHTML = `
      <div class="topline">
        <div>
          <div class="chapter">No lesson yet</div>
          <h1 class="title">Waiting for today's lesson</h1>
        </div>
        <div class="folio">Soon<span>--</span></div>
      </div>
      <section class="phrase-card">
        <div class="section-title">What happens next</div>
        <p class="meaning">The daily generator will place a fresh lesson here once your Supabase project and automation are connected.</p>
      </section>
    `;

    rightPage.innerHTML = `
      <section class="mini-card">
        <div class="section-title">Setup reminder</div>
        <p class="copy">Finish Supabase + automation setup to populate the archive and today's spread automatically.</p>
      </section>
    `;

    footerPage.textContent = '--';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
  }

  function render() {
    if (!visibleLessons.length) {
      renderEmptyState();
      return;
    }

    const lesson = visibleLessons[activeIndex];
    const status = markerState[lesson.id] || lesson.status || 'new';
    const vocabHtml = (lesson.vocab || []).map(([word, meaning]) => `
      <div class="vocab-item"><b>${word}</b><span>${meaning}</span></div>
    `).join('');

    leftPage.innerHTML = `
      <div class="topline">
        <div>
          <div class="chapter">${lesson.dayLabel} · open lesson spread</div>
          <h1 class="title">${lesson.title}</h1>
        </div>
        <div class="folio">${lesson.dateLabel}<span>${String(activeIndex + 1).padStart(2, '0')}</span></div>
      </div>

      <section class="phrase-card">
        <div class="section-title">Main phrase</div>
        <p class="phrase">${lesson.phrase}</p>
        <p class="meaning">${lesson.meaning}</p>
        <div class="tag-row">
          <span class="tag">${labelForCategory(lesson.category)}</span>
          <span class="tag">Usefulness: ${toneForUsefulness(lesson.usefulness)}</span>
          <span class="tag">Status: ${status}</span>
        </div>
      </section>

      <div class="two-col">
        <section class="section-card">
          <div class="section-title">Example</div>
          <p class="copy"><strong>${lesson.example}</strong></p>
          <p class="copy" style="margin-top:8px;">${lesson.exampleMeaning}</p>
        </section>
        <section class="section-card">
          <div class="section-title">Practice line</div>
          <p class="practice-line">${lesson.practice}</p>
        </section>
      </div>

      <section class="section-card">
        <div class="section-title">Why it matters</div>
        <p class="copy">${lesson.whyItMatters}</p>
      </section>

      <div class="two-col">
        <section class="section-card">
          <div class="section-title">Grammar note</div>
          <p class="copy">${lesson.grammarNote}</p>
        </section>
        <section class="section-card">
          <div class="section-title">Useful words</div>
          <div class="vocab-list">${vocabHtml}</div>
        </section>
      </div>
    `;

    rightPage.innerHTML = `
      <section class="audio-card">
        <div class="audio-head">
          <div>
            <div class="section-title">Audio corner</div>
            <strong>${lesson.audioLabel || 'Lesson audio'}</strong>
          </div>
          <div class="status-strip">
            ${STATUS_ORDER.map((name) => `<span class="status-pill s-${name}">${name}</span>`).join('')}
          </div>
        </div>
        ${lesson.audioDataUri ? `<audio controls src="${lesson.audioDataUri}"></audio>` : '<p class="copy" style="margin-top:10px;">Audio can be attached later for this lesson.</p>'}
        <div class="markers">
          ${STATUS_ORDER.map((name) => `<button class="marker ${markerClass(name)} ${status === name ? 'active' : ''}" data-marker="${name}">${name}</button>`).join('')}
        </div>
      </section>

      <section class="mini-card">
        <div class="section-title">Spread structure</div>
        <p class="copy">One full day per two-page spread: the left page teaches the phrase, and the right page keeps listening, review, and archive together inside the book.</p>
      </section>

      ${lesson.infographic ? `
        <section class="infographic">
          <div class="section-title">${lesson.infographic.title}</div>
          <ul>${lesson.infographic.lines.map((line) => `<li>${line}</li>`).join('')}</ul>
        </section>
      ` : `
        <section class="mini-card">
          <div class="section-title">Revision note</div>
          <p class="copy">Come back to this spread later and move it from <strong>new</strong> to <strong>review</strong>, then <strong>master</strong>, and mark it <strong>favorite</strong> if it becomes one of your everyday phrases.</p>
        </section>
      `}

      <section class="archive-card">
        <div class="section-title">Archive inside the book</div>
        <div class="archive-list">
          ${visibleLessons.map((item, i) => `
            <button class="archive-btn ${i === activeIndex ? 'active' : ''}" data-index="${i}">
              <strong>${item.dayLabel} · ${item.title}</strong>
              <small>${labelForCategory(item.category)} · ${(markerState[item.id] || item.status || 'new')}</small>
            </button>
          `).join('')}
        </div>
      </section>
    `;

    footerPage.textContent = `${activeIndex * 2 + 1} — ${activeIndex * 2 + 2}`;
    prevBtn.disabled = activeIndex === 0;
    nextBtn.disabled = activeIndex === visibleLessons.length - 1;

    rightPage.querySelectorAll('[data-marker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        markerState[lesson.id] = btn.dataset.marker;
        render();
      });
    });

    rightPage.querySelectorAll('[data-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeIndex = Number(btn.dataset.index);
        render();
      });
    });
  }

  async function initialize() {
    sideTabs[0].dataset.category = 'daily-life';
    sideTabs[1].dataset.category = 'university';
    sideTabs[2].dataset.category = 'work-job';
    sideTabs.forEach((tab) => tab.addEventListener('click', () => setCategory(tab.dataset.category)));

    try {
      allLessons = await loadSupabaseLessons();
      dataSource = 'Supabase live archive';
    } catch (error) {
      console.warn('Falling back to bundled lessons:', error.message);
      allLessons = await loadFallbackLessons();
      dataSource = 'Bundled fallback lessons';
    }

    markerState = Object.fromEntries(allLessons.map((lesson) => [lesson.id, lesson.status || 'new']));
    visibleLessons = [...allLessons];
    updateSceneNote();
    render();
  }

  prevBtn.addEventListener('click', () => {
    if (activeIndex > 0) {
      activeIndex -= 1;
      render();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (activeIndex < visibleLessons.length - 1) {
      activeIndex += 1;
      render();
    }
  });

  initialize().catch((error) => {
    console.error(error);
    dataSource = 'Error loading data';
    updateSceneNote();
    renderEmptyState();
  });
})();
