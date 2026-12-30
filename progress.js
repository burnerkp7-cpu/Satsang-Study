const studyProgress = (() => {
  const profileKey = 'satsang-study-progress-profile';
  const queuePrefix = 'satsang-study-progress-attempt:';
  const readingPrefix = 'satsang-study-reading:';
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
  let syncInFlight;

  function uuid() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }

  function profileId() {
    const saved = localStorage.getItem(profileKey);
    if (saved && uuidPattern.test(saved)) return saved;
    const id = uuid();
    localStorage.setItem(profileKey, id);
    return id;
  }

  function queuedAttempts(profile) {
    const prefix = queuePrefix + profile + ':';
    return Object.keys(localStorage).filter(key => key.startsWith(prefix)).flatMap(key => {
      try {
        const value = JSON.parse(localStorage.getItem(key));
        return value?.attempt && typeof value.attempt.level === 'string' ? [{ ...value, key }] : [];
      } catch {
        return [];
      }
    });
  }

  function request(url, { profile, attempt } = {}) {
    const signal = AbortSignal.timeout(8000);
    if (!attempt) return fetch(url, {
      cache: 'no-store',
      headers: { 'X-Study-Profile': profile },
      signal
    });
    return fetch(url, {
      method: 'POST',
      headers: { 'X-Study-Profile': profile, 'Content-Type': 'application/json' },
      body: JSON.stringify(attempt),
      signal
    });
  }

  function validReading(result, book) {
    const isPage = page => Number.isSafeInteger(page) && page >= 1 && page <= result.totalPages;
    return result?.book === book &&
      Number.isSafeInteger(result.totalPages) && result.totalPages >= 0 && result.totalPages <= 5000 &&
      Number.isSafeInteger(result.currentPage) &&
      Array.isArray(result.viewedPages) &&
      Number.isSafeInteger(result.percent) && result.percent >= 0 && result.percent <= 100 &&
      (result.totalPages === 0
        ? result.currentPage === 1 && result.viewedPages.length === 0 && result.percent === 0
        : result.currentPage >= 1 && result.currentPage <= result.totalPages &&
          result.viewedPages.every(isPage) && new Set(result.viewedPages).size === result.viewedPages.length);
  }

  function validReadingPayload(value, book) {
    return value?.book === book &&
      Number.isSafeInteger(value.totalPages) && value.totalPages >= 1 && value.totalPages <= 5000 &&
      Number.isSafeInteger(value.currentPage) && value.currentPage >= 1 && value.currentPage <= value.totalPages &&
      Array.isArray(value.viewedPages) && value.viewedPages.length > 0 &&
      value.viewedPages.every(page => Number.isSafeInteger(page) && page >= 1 && page <= value.totalPages) &&
      new Set(value.viewedPages).size === value.viewedPages.length &&
      value.viewedPages.includes(value.currentPage);
  }

  async function sendReading(profile, reading) {
    const response = await fetch('/api/reading', {
      method: 'POST',
      headers: { 'X-Study-Profile': profile, 'Content-Type': 'application/json' },
      body: JSON.stringify(reading),
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error('Reading progress save failed');
    const result = await response.json();
    if (!validReading(result, reading.book)) throw new Error('Reading progress response was invalid');
    return result;
  }

  async function loadReading(book) {
    const profile = profileId();
    const key = readingPrefix + profile + ':' + book;
    let queued;
    try {
      queued = JSON.parse(localStorage.getItem(key));
    } catch {
      localStorage.removeItem(key);
    }

    if (validReadingPayload(queued, book)) {
      try {
        await sendReading(profile, queued);
        localStorage.removeItem(key);
      } catch {
        return { ...queued, percent: Math.round(100 * queued.viewedPages.length / queued.totalPages), pending: true };
      }
    } else if (queued !== null && queued !== undefined) {
      localStorage.removeItem(key);
    }

    const query = new URLSearchParams({ book });
    const response = await request('/api/reading?' + query, { profile });
    if (!response.ok) throw new Error('Reading progress request failed');
    const result = await response.json();
    if (!validReading(result, book)) throw new Error('Reading progress response was invalid');
    return result;
  }

  async function saveReading(reading) {
    const profile = profileId();
    if (!validReadingPayload(reading, reading?.book)) throw new Error('Reading progress was invalid');
    const key = readingPrefix + profile + ':' + reading.book;
    localStorage.setItem(key, JSON.stringify(reading));
    const result = await sendReading(profile, reading);
    localStorage.removeItem(key);
    return result;
  }

  async function syncQueue(profile) {
    const attempted = new Set();
    for (;;) {
      const entry = queuedAttempts(profile).find(item => !item.rejected && !attempted.has(item.key));
      if (!entry) return;
      attempted.add(entry.key);

      let response;
      try {
        response = await request('/api/progress', { profile, attempt: entry.attempt });
        if (response.ok && (await response.json()).saved === true) {
          localStorage.removeItem(entry.key);
          continue;
        }
      } catch {
        return;
      }

      if (response.status >= 400 && response.status < 500 && ![408, 425, 429].includes(response.status)) {
        if (localStorage.getItem(entry.key) !== null) {
          localStorage.setItem(entry.key, JSON.stringify({ attempt: entry.attempt, rejected: true }));
        }
        continue;
      }
      return;
    }
  }

  async function sync() {
    if (!syncInFlight) {
      const profile = profileId();
      syncInFlight = syncQueue(profile).finally(() => { syncInFlight = undefined; });
    }
    return syncInFlight;
  }

  function queueStatus(level) {
    const entries = queuedAttempts(profileId()).filter(entry => entry.attempt.level === level);
    return {
      pending: entries.filter(entry => !entry.rejected).length,
      rejected: entries.filter(entry => entry.rejected).length
    };
  }

  async function load(level) {
    await sync();
    const query = new URLSearchParams({
      level,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    });
    const response = await request('/api/progress?' + query, { profile: profileId() });
    if (!response.ok) throw new Error('Progress request failed');
    const result = await response.json();
    const isCount = value => Number.isSafeInteger(value) && value >= 0;
    if (
      !isCount(result?.answered) || !isCount(result.correct) || result.correct > result.answered ||
      !Array.isArray(result.uniqueQuestionIds) || !result.uniqueQuestionIds.every(id => typeof id === 'string') ||
      !dayPattern.test(result.today) || !Array.isArray(result.days) || result.days.length !== 7 ||
      !result.days.every(day => dayPattern.test(day?.date) && isCount(day?.answered))
    ) {
      throw new Error('Progress response was invalid');
    }
    return result;
  }

  async function record(level, answers) {
    if (!answers.length) return;
    const profile = profileId();
    const attempt = {
      id: uuid(),
      level,
      completedAt: Date.now(),
      answers: Array.from(new Map(answers.map(answer => [answer.questionId, answer])).values())
    };
    localStorage.setItem(queuePrefix + profile + ':' + attempt.id, JSON.stringify({ attempt }));
    await sync();
  }

  return {
    load,
    record,
    queueStatus,
    sync,
    loadReading,
    saveReading
  };
})();

window.studyProgress = studyProgress;
