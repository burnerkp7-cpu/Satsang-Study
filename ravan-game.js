const RAVAN_GAME_MODES = {
  easy: { label: 'Easy', health: 5 },
  medium: { label: 'Medium', health: 7 },
  hard: { label: 'Hard', health: 9 }
};

function ravanGameHomeCard() {
  return `<button class="action-card ravan-game-home-card" data-game-action="setup"><span class="action-icon">🏹</span><span class="action-kicker">AIM · LEARN · CONQUER</span><strong>Ram vs. Ravan</strong><span class="action-desc">Answer questions with your bow and help Ram Bhagwan defeat Ravan.</span><span class="action-cta">Play the game <b>↗</b></span><span class="card-art">➶</span></button>`;
}

function ravanGameQuestionPool(difficulty) {
  return levelQuestions().filter(question => question.difficulty === difficulty);
}

function ravanGameHeadSvg() {
  return `<svg viewBox="0 0 80 90" aria-hidden="true" focusable="false">
    <path d="M12 35 6 14l15 10L32 4l9 18L55 7l7 19 13-9-5 24Z" fill="#c68b32" stroke="#674528" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 38Q14 20 40 20t28 18v23q-2 22-28 25-26-3-28-25Z" fill="#dc9b4c" stroke="#674528" stroke-width="3"/>
    <path d="M14 48q10-8 20 0m12 0q10-8 20 0" fill="none" stroke="#492a20" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="25" cy="50" rx="3.5" ry="4.5" fill="#241b18"/><ellipse cx="55" cy="50" rx="3.5" ry="4.5" fill="#241b18"/>
    <path d="M40 49v10l-5 3 5 2" fill="none" stroke="#8c512e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17 68q10-10 23 0 13-10 23 0-5 15-23 8-18 7-23-8Z" fill="#39241d"/>
    <path d="M30 74h20" stroke="#fff1d2" stroke-width="3" stroke-linecap="round"/>
    <path d="M37 33h6" stroke="#cf4035" stroke-width="5" stroke-linecap="round"/>
    <circle cx="40" cy="14" r="4" fill="#cf4035" stroke="#f4d18c" stroke-width="2"/>
  </svg>`;
}

function ravanGameSetup() {
  const difficulty = state.gameDifficulty || 'medium';
  return `<section class="ravan-game-page game-setup-page">
    <button class="back-link" data-game-action="home">← &nbsp;Games</button>
    <div class="game-intro">
      <div class="eyebrow"><span class="eyebrow-dot"></span> RAM BHAGWAN'S CHALLENGE</div>
      <h1>Take aim at <em>Ravan.</em></h1>
      <p class="muted">Choose your challenge. Answer questions from the ${esc(currentLevel().name)} question bank to weaken Ravan.</p>
    </div>
    <div class="game-difficulty-grid">${Object.entries(RAVAN_GAME_MODES).map(([id, mode]) => {
      const count = ravanGameQuestionPool(id).length;
      const health = Math.min(mode.health, Math.max(1, count - 2));
      return `<button class="game-difficulty-card ${difficulty === id ? 'selected' : ''}" data-game-difficulty="${id}" aria-pressed="${difficulty === id}">
        <span class="game-difficulty-icon">${id === 'easy' ? '◌' : id === 'medium' ? '◉' : '✴'}</span>
        <strong>${mode.label}</strong><small>${health} correct shots to defeat Ravan</small>
        <span class="game-question-count">${count} ${count === 1 ? 'question' : 'questions'} available</span>
        <span class="game-difficulty-check">${difficulty === id ? '✓' : ''}</span>
        <span class="sr-only">${health} Ravan health points for this level</span>
      </button>`;
    }).join('')}</div>
    <div class="game-rules"><span>♥ ♥ ♥</span><p>You have three hearts. A wrong answer or a missed shot lets Ravan strike back. Every correct answer lowers his health.</p></div>
    <div class="game-setup-actions"><span>Questions come from the full question bank for your selected level.</span><button class="button-primary" data-game-action="start" ${ravanGameQuestionPool(difficulty).length ? '' : 'disabled'}>Start the game <b>→</b></button></div>
  </section>`;
}

function ravanGameStart(difficulty = state.gameDifficulty || 'medium') {
  const pool = shuffleQuestionOptions(shuffle(ravanGameQuestionPool(difficulty)));
  if (!pool.length) {
    state.gameDifficulty = difficulty;
    state.page = 'game-setup';
    render();
    return;
  }
  const mode = RAVAN_GAME_MODES[difficulty];
  const health = Math.min(mode.health, Math.max(1, pool.length - 2));
  state.gameDifficulty = difficulty;
  state.game = {
    difficulty,
    questions: pool,
    layouts: pool.map(question => shuffle(question.options.map((_, i) => i)).map(lane => ({
      x: (lane + 0.2 + Math.random() * 0.6) / question.options.length * 32 - 16,
      y: Math.random() * 8 - 4
    }))),
    index: 0,
    hearts: 3,
    health,
    maxHealth: health,
    startedAt: Date.now(),
    endedAt: null,
    history: [],
    aimPointY: null,
    aimPullDistance: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    isFiring: false,
    feedback: ''
  };
  state.page = 'game';
  render();
}



function ravanGamePlay() {
  const game = state.game;
  if (!game || !game.questions.length) return ravanGameSetup();
  const question = game.questions[game.index];
  if (!question) return ravanGameResults();
  const healthPercent = Math.max(0, Math.round(game.health / game.maxHealth * 100));
  return `<section class="ravan-game-page ravan-game-play">
    <div class="game-hud">
      <span class="game-level-tag">${RAVAN_GAME_MODES[game.difficulty].label} · ${esc(currentLevel().short)}</span>
      <div class="game-hearts" aria-label="${game.hearts} of 3 hearts remaining">${[0, 1, 2].map(index => `<span class="${index < game.hearts ? 'heart-full' : 'heart-empty'}" aria-hidden="true">${index < game.hearts ? '♥' : '♡'}</span>`).join('')}</div>
      <div class="ravan-health" role="progressbar" aria-label="Ravan's health" aria-valuemin="0" aria-valuemax="${game.maxHealth}" aria-valuenow="${game.health}">
        <span>RAVAN</span><div class="ravan-health-track"><i style="width:${healthPercent}%"></i></div><b>${game.health}/${game.maxHealth}</b>
      </div>
    </div>
    <section class="game-question">
      <div class="game-question-meta"><span>QUESTION ${game.index + 1}</span><span>${esc(question.difficulty.toUpperCase())} · ${esc(question.bookTitle)}</span></div>
      <h1>${esc(question.questionText)}</h1>
    </section>
    <div class="game-scene">
      <div class="game-sun" aria-hidden="true"></div><div class="game-mountain mountain-back" aria-hidden="true"></div><div class="game-mountain mountain-front" aria-hidden="true"></div>
      <div class="game-hill" aria-hidden="true"></div>
      <div class="game-ram-wrap">
        <button class="game-bow" type="button" aria-label="Hold and pull the bow left; move the cursor opposite your desired aim, then release">
          <svg viewBox="0 0 180 230" role="img" aria-label="Ram Bhagwan standing with a bow">
            <defs>
              <linearGradient id="ram-skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6799d0"/><stop offset="1" stop-color="#37649c"/></linearGradient>
              <linearGradient id="ram-gold" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#f8d986"/><stop offset="1" stop-color="#d79636"/></linearGradient>
            </defs>
            <!-- bow and string sit behind the character -->
            <path d="M137 27Q168 108 137 190" fill="none" stroke="#633b22" stroke-width="8" stroke-linecap="round"/>
            <path d="M137 29Q161 108 137 188" fill="none" stroke="#d09a56" stroke-width="2" stroke-linecap="round"/>
            <path class="bow-string" d="M137 29 137 108 137 188" fill="none" stroke="#fff1cf" stroke-width="1.5"/>
            <!-- legs and dhoti are one continuous silhouette -->
            <path d="M55 141Q80 151 105 141L116 205Q105 216 88 190L80 177 72 190Q55 216 44 205Z" fill="url(#ram-gold)" stroke="#9a622c" stroke-width="2" stroke-linejoin="round"/>
            <path d="M80 151L96 201Q88 198 80 181 72 198 64 201Z" fill="#fff4d8"/>
            <path d="M46 204Q56 207 65 204L68 211Q66 216 56 216L47 212ZM95 204Q104 207 113 204L116 211Q113 216 103 216L94 212Z" fill="#684936" stroke="#513526" stroke-width="1"/>
            <path d="M51 210Q58 212 65 210M99 210Q106 212 113 210" fill="none" stroke="#e0b46d" stroke-width="1.5" stroke-linecap="round"/>
            <!-- torso, sash and collar share the same center line -->
            <path d="M57 91Q80 82 103 91L108 143Q97 157 80 158 63 157 52 143Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="2" stroke-linejoin="round"/>
            <path d="M57 94Q80 103 103 94L106 106Q80 116 54 105Z" fill="url(#ram-gold)" stroke="#a36d31" stroke-width="1.5"/>
            <path d="M63 106Q80 119 97 106L101 112Q93 139 80 150 67 139 59 112Z" fill="#fff1d2"/>
            <path d="M65 107 80 119 95 107M65 132Q80 140 95 132" fill="none" stroke="#d79c42" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- rear arm holds the bow -->
            <path d="M99 98Q109 94 118 100L149 103 149 112Q119 108 101 113Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="2" stroke-linejoin="round"/>
            <g class="bow-holding-hand" transform="translate(-12 0)">
              <path d="M160 102Q165 99 169 103L171 107 168 110 171 113Q170 118 166 118L160 114 156 112Q153 110 156 107L160 107 157 104Q157 102 160 102Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M160 106Q165 104 170 107M159 110Q165 108 170 111M161 114Q165 112 169 115" fill="none" stroke="#b1ccec" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <!-- front arm draws the string and stays above the torso -->
            <path class="bow-drawing-arm" d="M56 101Q69 96 81 103L131 103 131 113Q83 111 59 117Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="2" stroke-linejoin="round"/>
            <g class="bow-drawing-hand">
              <path d="M130 102Q135 99 138 104L139 108 136 111 139 114Q138 119 133 119L128 116 123 113Q120 111 123 108L127 108 125 105Q125 102 130 102Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M130 106Q134 104 138 107M129 110Q134 108 138 111M131 114Q135 112 137 115" fill="none" stroke="#b1ccec" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <!-- neck and head are layered cleanly over the torso -->
            <path d="M72 81H88V96Q80 103 72 96Z" fill="url(#ram-skin)" stroke="#274c78" stroke-width="1.5"/>
            <path d="M57 61Q53 42 65 30 80 18 95 29 108 40 104 63L97 51Q89 43 79 45 67 46 61 61Z" fill="#30241e"/>
            <circle cx="57" cy="64" r="5" fill="#3c70a9"/><circle cx="103" cy="64" r="5" fill="#3c70a9"/>
            <circle cx="80" cy="61" r="23" fill="url(#ram-skin)" stroke="#2d5688" stroke-width="1.5"/>
            <path d="M56 48 63 29 73 35 80 13 89 34 99 27 105 49Q80 43 56 49Z" fill="url(#ram-gold)" stroke="#9b682d" stroke-width="2" stroke-linejoin="round"/>
            <path d="M57 46Q80 41 104 46L106 52Q80 47 55 53Z" fill="#f5dfa4" stroke="#aa793b" stroke-width="1.5"/>
            <path d="M74 28 80 21 86 29 80 34Z" fill="#b84d43" stroke="#f7d986" stroke-width="1.5"/><circle cx="80" cy="29" r="2" fill="#fff1c5"/>
            <path d="M70 59Q75 56 79 59M84 59Q89 56 94 59M72 63Q75 66 78 63M85 63Q88 66 91 63" fill="none" stroke="#183653" stroke-width="2" stroke-linecap="round"/>
            <path d="M80 63 78 70 82 71M74 77Q80 81 86 77" fill="none" stroke="#183b63" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M75 48Q75 57 80 57 85 57 85 48" fill="none" stroke="#fff1d2" stroke-width="2.5" stroke-linecap="round"/><path d="M80 50V57" stroke="#b94b42" stroke-width="2" stroke-linecap="round"/>
            <circle cx="56" cy="67" r="2.5" fill="#f5d274"/><circle cx="104" cy="67" r="2.5" fill="#f5d274"/>
            <path d="M70 151 80 158 90 151" fill="none" stroke="#f7d98b" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      <svg class="game-trajectory ${game.aimPointY !== null ? 'has-aim' : ''}" aria-hidden="true"><path class="trajectory-preview"></path><g class="game-projectile"><path class="arrow-shaft" d="M -15 0 H 19 M 9 -6 L 19 0 9 6" /><path class="arrow-fletching" d="M -15 0 L -6 -10 L -4 -3 Z M -15 0 L -6 10 L -4 3 Z" /></g></svg>
      <div class="game-targets" aria-label="Ravan's answer heads">${question.options.map((option, index) => { const offset = game.layouts[game.index][index]; return `<button class="game-head" data-game-aim="${index}" style="--target-x:${offset.x}%;--target-y:${offset.y}px" aria-label="Aim at head ${String.fromCharCode(65 + index)}: ${esc(option)}">
        <span class="game-head-face">${ravanGameHeadSvg()}</span><span class="game-head-answer">${esc(option)}</span>
      </button>`; }).join('')}</div>
      <span class="game-stage-hint">Pull left. Move up to aim down; move down to aim up.</span>
    </div>
    <div class="game-controls"><p class="game-feedback" role="status">${esc(game.feedback || 'Aim at the head with the correct answer.')}</p>
      ${game.aimPointY !== null && !game.dragging ? '<button class="button-primary game-fire-button" data-game-action="fire">Release arrow <b>➶</b></button>' : ''}
    </div>
    <button class="back-link game-exit" data-game-action="quit">× &nbsp;Leave game</button>
  </section>`;
}

function ravanGameShoot(answerIndex) {
  const game = state.game;
  if (!game || state.page !== 'game') return;
  const question = game.questions[game.index];
  const isValidAnswer = Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex < question.options.length;
  const outcome = !isValidAnswer ? 'miss' : answerIndex === question.correctOptionIndex ? 'correct' : 'wrong';
  game.history.push({ question, answerIndex: isValidAnswer ? answerIndex : null, outcome });
  ravanGameUpdateQuickReview(question, isValidAnswer ? answerIndex : null, outcome);
  game.aimPointY = null;
  game.aimPullDistance = 0;
  game.dragging = false;
  game.isFiring = false;
  if (outcome === 'correct') {
    game.health -= 1;
    game.feedback = 'A true shot! Ravan loses a point of health.';
  } else {
    game.hearts -= 1;
    game.feedback = outcome === 'miss' ? 'The arrow missed. Ravan strikes back!' : 'That head was incorrect. Ravan strikes back!';
  }
  if (game.health <= 0 || game.hearts <= 0) {
    game.endedAt = Date.now();
    game.outcome = game.health <= 0 ? 'victory' : 'defeat';
    state.page = 'game-results';
  } else {
    game.index += 1;
  }
  render();
}

function ravanGameUpdateQuickReview(question, answerIndex, outcome) {
  const saved = JSON.parse(localStorage.getItem('satsang-missed') || '[]');
  const updated = saved.filter(item => item.source !== 'ravan-game' || (item.question || item).id !== question.id);
  if (outcome !== 'correct') {
    const item = { question, source: 'ravan-game' };
    if (answerIndex !== null) item.answer = answerIndex;
    updated.push(item);
  }
  localStorage.setItem('satsang-missed', JSON.stringify(updated));
}

function ravanGameDuration() {
  const game = state.game;
  const seconds = Math.max(0, Math.floor(((game.endedAt || Date.now()) - game.startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

function ravanGameResults() {
  const game = state.game;
  if (!game) return ravanGameSetup();
  if (game.reviewOpen) return ravanGameReview(game);
  const correct = game.history.filter(item => item.outcome === 'correct').length;
  const missed = game.history.filter(item => item.outcome === 'miss').length;
  const wrong = game.history.filter(item => item.outcome === 'wrong').length;
  return `<section class="ravan-game-page game-results-page">
    <div class="game-end-emblem ${game.outcome === 'victory' ? 'game-victory' : 'game-defeat'}" aria-hidden="true">${game.outcome === 'victory' ? '✦' : '♡'}</div>
    <div class="game-intro"><div class="eyebrow"><span class="eyebrow-dot"></span> RAM BHAGWAN'S CHALLENGE</div>
      <h1>${game.outcome === 'victory' ? 'Victory!' : 'Defeat'} <em>${game.outcome === 'victory' ? 'Ravan is vanquished.' : 'Keep practicing.'}</em></h1>
      <p class="muted">${game.outcome === 'victory' ? 'Your knowledge and steady aim won the day.' : 'Every answer is a chance to learn and try again.'}</p>
    </div>
    <div class="game-result-stats"><div><strong>${ravanGameDuration()}</strong><span>RUN TIME</span></div><div><strong>${correct}</strong><span>CORRECT SHOTS</span></div><div><strong>${wrong + missed}</strong><span>RAVAN STRIKES</span></div><div><strong>${game.hearts}/3</strong><span>HEARTS LEFT</span></div></div>
    <div class="game-result-actions"><button class="button-primary" data-game-action="review">Review your answers <b>→</b></button><button class="button-secondary" data-game-action="again">Play again <b>↻</b></button><button class="button-secondary" data-game-action="home">Back to games</button></div>
  </section>`;
}

function ravanGameReview(game) {
  return `<section class="ravan-game-page game-results-page game-review-page">
    <button class="back-link" data-game-action="backResults">← &nbsp;Back to recap</button>
    <div class="game-intro"><div class="eyebrow"><span class="eyebrow-dot"></span> ANSWER REVIEW</div>
      <h1>Review your <em>answers.</em></h1>
      <p class="muted">See which choice was correct for each shot.</p>
    </div>
    <section class="game-answer-review">
      ${game.history.map((item, index) => {
        const { question } = item;
        const result = item.outcome === 'correct' ? 'Correct shot' : item.outcome === 'miss' ? 'Missed shot' : 'Wrong head';
        const explanation = question.answerExplanation || question.chapterSummary;
        return `<article class="game-review-answer ${item.outcome === 'correct' ? 'game-review-correct' : 'game-review-wrong'}">
          <div class="game-review-answer-head"><span>QUESTION ${index + 1}</span><b>${result}</b></div>
          <h3>${esc(question.questionText)}</h3>
          <div class="game-review-options">${question.options.map((option, optionIndex) => {
            const isCorrect = optionIndex === question.correctOptionIndex;
            const isSelected = optionIndex === item.answerIndex;
            const optionClass = isCorrect ? 'game-review-option-correct' : isSelected ? 'game-review-option-selected-wrong' : '';
            const label = isCorrect ? (isSelected ? 'Correct · your shot' : 'Correct answer') : isSelected ? 'Your shot' : '';
            return `<div class="game-review-option ${optionClass}">
              <span class="game-review-option-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${esc(option)}</span>${label ? `<b>${label}</b>` : ''}
            </div>`;
          }).join('')}</div>
          ${item.answerIndex === null ? '<p class="game-review-missed">No answer — missed shot.</p>' : ''}
          ${explanation ? `<p class="game-review-explanation">${esc(explanation)}</p>` : ''}
          <small>${esc(question.bookTitle)} · ${esc(question.difficulty)}</small>
        </article>`;
      }).join('')}
    </section>
  </section>`;
}

function ravanGameClamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function ravanGameSetBowDraw(bowSvg, pull) {
  if (!bowSvg) return;
  const stringX = 132 - pull;
  const bowString = bowSvg.querySelector('.bow-string');
  const drawingArm = bowSvg.querySelector('.bow-drawing-arm');
  const drawingHand = bowSvg.querySelector('.bow-drawing-hand');
  if (bowString) bowString.setAttribute('d', `M 132 29 L ${stringX} 108 L 132 187`);
  if (drawingArm) drawingArm.setAttribute('d', `M 57 101 Q 69 97 80 103 L ${stringX - 6} 103 L ${stringX - 6} 113 Q 82 111 60 117 Z`);
  if (drawingHand) drawingHand.setAttribute('transform', `translate(${stringX - 132} 0)`);
}

function ravanGameShotGeometry(aimY, pullDistance) {
  const stage = document.querySelector('.game-scene');
  const bow = stage && stage.querySelector('.game-bow');
  const top = stage?.getBoundingClientRect().top || 0;
  const distance = rect => Math.abs(rect.top + rect.height / 2 - top - aimY);
  const target = stage && [...stage.querySelectorAll('.game-head-face')]
    .map(face => face.getBoundingClientRect()).sort((a, b) => distance(a) - distance(b))[0];
  if (!stage || !bow || !target) return null;
  const stageRect = stage.getBoundingClientRect();
  const bowRect = bow.getBoundingClientRect();
  const bowSvg = bow.querySelector('svg');
  const targetRect = target;
  if (!bowSvg) return null;
  const bowScale = Math.min(bowRect.width / 180, bowRect.height / 230);
  const offsetX = (bowRect.width - 180 * bowScale) / 2;
  const offsetY = (bowRect.height - 230 * bowScale) / 2;
  const drawDistance = stageRect.width * .12;
  const pullRatio = ravanGameClamp(pullDistance / drawDistance, 0, 1.2);
  const stringPull = Math.min(1, pullRatio) * 22;
  const stringX = 132 - stringPull;
  const startX = bowRect.left + offsetX + stringX * bowScale - stageRect.left;
  const startY = bowRect.top + offsetY + 108 * bowScale - stageRect.top;
  const targetX = targetRect.left + targetRect.width / 2 - stageRect.left;
  const reach = Math.min(1, Math.max(.12, pullRatio));
  const endX = startX + (targetX - startX) * reach;
  const endY = startY + (aimY - startY) * reach;
  const scale = stageRect.width / 1050;
  const gravity = 100 * scale;
  const horizontalSpeed = (330 + Math.min(1, pullRatio) * 130) * scale;
  const duration = Math.max(.05, (endX - startX) / horizontalSpeed);
  const verticalSpeed = (endY - startY - .5 * gravity * duration * duration) / duration;
  const angle = Math.atan2(verticalSpeed, horizontalSpeed);
  return { stage, stageRect, bowSvg, stringPull, startX, startY, endX, endY, duration, verticalSpeed, horizontalSpeed, gravity, angle };
}

function ravanGamePath(geometry) {
  const points = [];
  const steps = 32;
  for (let step = 0; step <= steps; step += 1) {
    const time = geometry.duration * step / steps;
    const x = geometry.startX + geometry.horizontalSpeed * time;
    const y = geometry.startY + geometry.verticalSpeed * time + .5 * geometry.gravity * time * time;
    points.push(`${step ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

function ravanGameUpdateAim(aimY, pullDistance) {
  const stage = document.querySelector('.game-scene');
  const svg = stage && stage.querySelector('.game-trajectory');
  if (!stage || !svg) return;
  if (aimY === null) {
    svg.classList.remove('has-aim');
    const preview = svg.querySelector('.trajectory-preview');
    if (preview) preview.setAttribute('d', '');
    ravanGameSetBowDraw(stage.querySelector('.game-bow svg'), 0);
    return;
  }
  const geometry = ravanGameShotGeometry(aimY, pullDistance);
  if (!geometry) return;
  ravanGameSetBowDraw(geometry.bowSvg, geometry.stringPull);
  svg.classList.add('has-aim');
  svg.setAttribute('viewBox', `0 0 ${geometry.stageRect.width} ${geometry.stageRect.height}`);
  svg.querySelector('.trajectory-preview').setAttribute('d', ravanGamePath(geometry));
  const projectile = svg.querySelector('.game-projectile');
  projectile.setAttribute('transform', `translate(${geometry.startX} ${geometry.startY}) rotate(${geometry.angle * 180 / Math.PI})`);
}

function ravanGameCollisionAt(x, y, stageRect, angle) {
  const tipX = stageRect.left + x + Math.cos(angle) * 19;
  const tipY = stageRect.top + y + Math.sin(angle) * 19;
  const faces = [...document.querySelectorAll('.game-head-face')];
  for (let index = 0; index < faces.length; index += 1) {
    const face = faces[index].getBoundingClientRect();
    if (tipX >= face.left - 4 && tipX <= face.right + 4 && tipY >= face.top - 4 && tipY <= face.bottom + 4) return index;
  }
  return null;
}

function ravanGameLaunch(aimY, pullDistance) {
  const game = state.game;
  const geometry = ravanGameShotGeometry(aimY, pullDistance);
  if (!game || !geometry || game.isFiring) return;
  game.isFiring = true;
  game.aimPointY = aimY;
  game.aimPullDistance = pullDistance;
  game.dragging = false;
  const svg = geometry.stage.querySelector('.game-trajectory');
  const preview = svg.querySelector('.trajectory-preview');
  const projectile = svg.querySelector('.game-projectile');
  preview.style.opacity = '0';
  geometry.stage.classList.add('is-firing');
  const startedAt = performance.now();
  let finished = false;
  const finish = answerIndex => {
    if (finished) return;
    finished = true;
    ravanGameShoot(answerIndex);
  };
  const animate = now => {
    if (finished || state.game !== game || state.page !== 'game') return;
    const elapsed = (now - startedAt) / 1000;
    ravanGameSetBowDraw(geometry.bowSvg, geometry.stringPull * Math.max(0, 1 - elapsed / .12));
    const afterTarget = Math.max(0, elapsed - geometry.duration);
    const missDistance = Math.max(1, geometry.stageRect.width - 24 - geometry.endX);
    const deceleration = geometry.horizontalSpeed ** 2 / (2 * missDistance);
    const coastTime = Math.min(afterTarget, geometry.horizontalSpeed / deceleration);
    const x = elapsed <= geometry.duration
      ? geometry.startX + geometry.horizontalSpeed * elapsed
      : geometry.endX + geometry.horizontalSpeed * coastTime - .5 * deceleration * coastTime * coastTime;
    const y = geometry.startY + geometry.verticalSpeed * elapsed + .5 * geometry.gravity * elapsed * elapsed;
    const horizontalSpeed = elapsed <= geometry.duration ? geometry.horizontalSpeed : geometry.horizontalSpeed - deceleration * coastTime;
    const angle = Math.atan2(geometry.verticalSpeed + geometry.gravity * elapsed, horizontalSpeed);
    projectile.setAttribute('transform', `translate(${x} ${y}) rotate(${angle * 180 / Math.PI})`);
    const hit = ravanGameCollisionAt(x, y, geometry.stageRect, angle);
    if (hit !== null) {
      finish(hit);
      return;
    }
    if (y < -24 || y > geometry.stageRect.height + 24) {
      finish(null);
      return;
    }
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

function ravanGameHandleClick(event) {
  const target = event.target.closest('[data-game-action], [data-game-difficulty], [data-game-aim]');
  if (!target) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (target.hasAttribute('data-game-difficulty')) {
    state.gameDifficulty = target.dataset.gameDifficulty;
    render();
    return;
  }
  if (target.hasAttribute('data-game-aim')) {
    if (!state.game || state.page !== 'game' || state.game.isFiring) return;
    const stage = document.querySelector('.game-scene');
    const face = target.querySelector('.game-head-face');
    if (!stage || !face) return;
    const stageRect = stage.getBoundingClientRect();
    const faceRect = face.getBoundingClientRect();
    const aimY = faceRect.top + faceRect.height / 2 - stageRect.top;
    state.game.aimPointY = aimY;
    state.game.aimPullDistance = stageRect.width * .12;
    render();
    ravanGameUpdateAim(aimY, state.game.aimPullDistance);
    return;
  }
  const action = target.dataset.gameAction;
  if (action === 'setup') {
    state.gameDifficulty = state.gameDifficulty || 'medium';
    state.page = 'game-setup';
  } else if (action === 'start') {
    ravanGameStart(state.gameDifficulty || 'medium');
    return;
  } else if (action === 'fire') {
    if (state.game && state.game.aimPointY !== null) ravanGameLaunch(state.game.aimPointY, state.game.aimPullDistance);
    return;
  } else if (action === 'review') {
    if (!state.game || state.page !== 'game-results') return;
    state.game.reviewOpen = true;
  } else if (action === 'backResults') {
    if (!state.game || state.page !== 'game-results') return;
    state.game.reviewOpen = false;
  } else if (action === 'again') {
    ravanGameStart(state.gameDifficulty || 'medium');
    return;
  } else if (action === 'quit' || action === 'home') {
    state.page = 'games';
    state.game = null;
  } else {
    return;
  }
  render();
  window.scrollTo(0, 0);
}

document.addEventListener('click', ravanGameHandleClick, true);
document.addEventListener('pointerdown', event => {
  const bow = event.target.closest('.game-bow');
  if (!bow || state.page !== 'game' || !state.game || state.game.isFiring) return;
  event.preventDefault();
  const stage = document.querySelector('.game-scene');
  if (!stage) return;
  const stageRect = stage.getBoundingClientRect();
  state.game.dragging = true;
  state.game.dragStartX = event.clientX;
  state.game.dragStartY = event.clientY;
  state.game.aimPointY = state.game.dragStartY - stageRect.top;
  state.game.aimPullDistance = 0;
  ravanGameUpdateAim(state.game.aimPointY, 0);
  bow.setPointerCapture(event.pointerId);
}, true);
document.addEventListener('pointermove', event => {
  if (!state.game || state.page !== 'game' || !state.game.dragging) return;
  const stage = document.querySelector('.game-scene');
  if (!stage) return;
  const stageRect = stage.getBoundingClientRect();
  state.game.aimPointY = state.game.dragStartY - (event.clientY - state.game.dragStartY) - stageRect.top;
  state.game.aimPullDistance = Math.max(0, state.game.dragStartX - event.clientX);
  ravanGameUpdateAim(state.game.aimPointY, state.game.aimPullDistance);
}, true);
document.addEventListener('pointerup', event => {
  if (!state.game || state.page !== 'game' || !state.game.dragging) return;
  const stage = document.querySelector('.game-scene');
  if (!stage) return;
  const stageRect = stage.getBoundingClientRect();
  const aimY = state.game.dragStartY - (event.clientY - state.game.dragStartY) - stageRect.top;
  const pullDistance = Math.max(0, state.game.dragStartX - event.clientX);
  ravanGameLaunch(aimY, pullDistance);
}, true);
document.addEventListener('pointercancel', () => {
  if (!state.game || state.page !== 'game' || !state.game.dragging) return;
  state.game.dragging = false;
  state.game.aimPointY = null;
  state.game.aimPullDistance = 0;
  ravanGameUpdateAim(null, 0);
}, true);
