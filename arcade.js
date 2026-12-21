const arcadeModes = {
<<<<<<< HEAD
  runner: { name: 'Gate Rush', icon: '⇈', action: 'Start run', hint: 'Read the answers, then start. Tap a lane to steer continuously through each correct gate.' },
  stack: { name: 'Tower Tap', icon: '▥', action: 'Drop block', hint: 'Time your drop over the tower labeled with the correct answer. Each landed block stays for the next round.' },
  drop: { name: 'Peg Drop', icon: '⠿', action: 'Drop marble', hint: 'Slide the marble across the top. Drop it through the pegs into the correct pocket.' },
  puck: { name: 'Pocket Glide', icon: '◉', action: 'Launch puck', hint: 'Swipe toward the correct pocket. Bank off the sides, or use the angle slider and launch.' }
=======
  runner: { name: 'Gate Rush', action: 'Start run', mark: '<path d="M12 49V29a24 24 0 0 1 48 0v20M23 49V29a13 13 0 0 1 26 0v20M36 34v20m-5-5 5 5 5-5"/>', hint: 'Steer through the gate for the correct answer.' },
  stack: { name: 'Tower Tap', action: 'Drop block', mark: '<rect x="20" y="43" width="32" height="11" rx="2"/><rect x="27" y="31" width="25" height="11" rx="2"/><path d="M33 28v-5m-4 2 4 4 4-4"/><rect x="25" y="7" width="17" height="11" rx="2"/>', hint: 'Drop the moving block over the correct answer’s tower.' },
  drop: { name: 'Peg Drop', action: 'Drop marble', mark: '<circle cx="36" cy="11" r="6"/><circle cx="25" cy="27" r="2"/><circle cx="47" cy="27" r="2"/><circle cx="36" cy="39" r="2"/><path d="M15 47v7h42v-7m-28 0v7m14-7v7"/>', hint: 'Position the marble and drop it into the correct pocket.' },
  puck: { name: 'Pocket Glide', action: 'Launch puck', mark: '<circle cx="30" cy="46" r="7"/><path d="M33 37 56 15 38 6m0 0 4 10m-4-10 11 2M12 34v20h8m34 0h6V34"/>', hint: 'Swipe or set the angle to launch toward the correct pocket.' }
>>>>>>> 9ab35d1cececcf4d62263e4e6924e8063d171dbc
};
const arcadePegs = Array.from({length: 15}, (_, i) => ({
  x: 30 + (i % 5) * 66 + (Math.floor(i / 5) % 2) * 18,
  y: 97 + Math.floor(i / 5) * 49
}));
let arcade;

function gamesPage() {
  return `<section class="game-menu" aria-labelledby="games-title">
    <h1 id="games-title">Games</h1>
    <div class="games-grid">${ravanGameHomeCard()}${arcadeCards()}</div>
  </section>`;
}

function arcadeCards() {
  return Object.entries(arcadeModes).map(([key, mode]) =>
    `<button type="button" class="arcade-entry game-menu-card" data-arcade="${key}">
      <svg class="game-menu-mark" viewBox="0 0 72 60" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${mode.mark}</svg>
      <strong>${mode.name}</strong><span class="game-menu-arrow" aria-hidden="true">→</span>
    </button>`).join('');
}

document.addEventListener('click', event => {
  const entry = event.target.closest('[data-arcade]');
  if (!entry) return;
  const questions = shuffleQuestionOptions(shuffle([...levelQuestions()]).slice(0, 5));
  arcade = { mode: entry.dataset.arcade, questions, index: 0, score: 0, aim: 50, result: null, playing: false };
  state.page = 'arcade';
  render();
  window.scrollTo(0, 0);
});

function arcadePage() {
  const mode = arcadeModes[arcade.mode];
  const q = arcade.questions[arcade.index];
  const back = '<button type="button" class="back-link" data-page="games">← Games</button>';
  if (!q) return `<section class="pocket-game arcade-recap">${back}<div class="arcade-recap-card">
    <h1>${mode.name}</h1>${arcade.questions.length
      ? `<p class="arcade-score"><strong>${arcade.score}</strong> / ${arcade.questions.length}</p><p>Correct rounds</p><button type="button" class="button-primary" data-arcade="${arcade.mode}">Play again</button>`
      : '<p>No questions available for this level.</p>'}
  </div></section>`;
  const drop = arcade.mode === 'drop';
  const n = q.options.length;
  const lanes = arcade.mode === 'runner' || arcade.mode === 'stack';
  const complete = arcade.result !== null;
  const correct = arcade.result === q.correctOptionIndex;
  return `<section class="pocket-game arcade-play">${back}
    <header class="arcade-hud"><strong>${mode.name}</strong><span>Round ${arcade.index + 1} / ${arcade.questions.length}</span><span>Score ${arcade.score}</span></header>
    <div class="arcade-play-grid">
      <div class="arcade-prompt"><h1>${esc(q.questionText)}</h1><ol type="A">${q.options.map((answer, i) =>
        `<li class="${complete && i === q.correctOptionIndex ? 'arcade-correct' : complete && i === arcade.result ? 'arcade-wrong' : ''}">${esc(answer)}</li>`).join('')}</ol></div>
      <div class="arcade-stage">
        ${lanes ? laneBoard(n) : `<svg class="pocket-board" viewBox="0 0 360 300" aria-label="${mode.name} playing field">
      ${drop ? arcadePegs.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" class="peg"/>`).join('') : '<path d="M180 65V228" stroke="currentColor" stroke-dasharray="3 9" opacity=".35"/>'}
      ${q.options.map((_,i)=>`<rect x="${i*360/n+1}" y="263" width="${360/n-2}" height="37" rx="5"/><text x="${(i+.5)*360/n}" y="287">${String.fromCharCode(65+i)}</text>`).join('')}
      <circle class="marble" r="9"/></svg>`}
<<<<<<< HEAD
    <p role="status">${arcade.result === null ? mode.hint : (arcade.result===q.correctOptionIndex?'Correct!':'Correct answer: '+esc(q.options[q.correctOptionIndex]))}</p>
    ${arcade.result===null ? `${lanes?(arcade.mode==='runner'&&arcade.runnerRunning?'':'<button class="button-primary" data-launch>'+mode.action+'</button>'):'<label>'+ (drop?'Drop position':'Launch angle')+' <input type="range" min="0" max="100" value="'+arcade.aim+'"></label><button class="button-primary" data-launch>'+mode.action+'</button>'}` : '<button class="button-primary" data-next>'+ (arcade.index+1===arcade.questions.length?'See score':'Next round')+'</button>'}</section>`;
=======
        <p class="arcade-feedback${complete ? correct ? ' arcade-correct' : ' arcade-wrong' : ''}" role="status">${complete ? correct ? 'Correct!' : 'Correct answer: ' + esc(q.options[q.correctOptionIndex]) : mode.hint}</p>
        <div class="arcade-controls">${complete
          ? `<button type="button" class="button-primary" data-next>${arcade.index + 1 === arcade.questions.length ? 'See score' : 'Next round'}</button>`
          : `${lanes ? '' : `<label>${drop ? 'Drop position' : 'Launch angle'} <input type="range" min="0" max="100" value="${arcade.aim}"></label>`}<button type="button" class="button-primary" data-launch>${mode.action}</button>`}</div>
      </div>
    </div>
  </section>`;
>>>>>>> 9ab35d1cececcf4d62263e4e6924e8063d171dbc
}

function laneBoard(count) {
  const runner = arcade.mode === 'runner';
  const width = 360/count;
  const lanes = Array.from({length:count}, (_,i)=>{
    const x = i*width, letter = String.fromCharCode(65+i);
    const blocks = Array.from({length:(arcade.towers?.[i] || 0)+1},(_,j)=>
      `<rect x="${x+4}" y="${249-j*19}" width="${width-8}" height="18" rx="3" class="tower-brick"/>`).join('');
    return `<path d="M${x} 0V300" stroke="#766b65" stroke-dasharray="9 7"/>${runner?'':blocks}<text x="${x+width/2}" y="288">${letter}</text>`;
  }).join('');
  const controls = runner && arcade.result===null ? Array.from({length:count},(_,i)=>`<button type="button" class="button-secondary" data-lane="${i}" aria-label="Steer to lane ${String.fromCharCode(65+i)}">${String.fromCharCode(65+i)}</button>`).join('') : '';
  return `<svg class="pocket-board" viewBox="0 0 360 300" aria-label="${arcadeModes[arcade.mode].name} field">${lanes}
    ${runner?'<path data-gate d="M0 0H360" stroke="#e4c4a2" stroke-width="6" stroke-dasharray="12 5"/>':''}
    <g data-piece>${runner?'<path d="M0 -14L10 11 0 7 -10 11Z" fill="#ffd5a4"/>':'<rect x="-13" y="-8" width="26" height="16" rx="3" class="tower-brick"/>'}</g></svg><div class="lane-controls">${controls}</div>`;
}

function bindLaneGame(board, game) {
  const runner = game.mode==='runner', count=game.questions[game.index].options.length;
  const width=360/count, piece=board.querySelector('[data-piece]'), gate=board.querySelector('[data-gate]');
  const button=document.querySelector('[data-launch]');
  if(!button && !runner){piece.remove();return}
  game.towers ??= Array(count).fill(0);
  let lane=runner?(game.runnerLane ?? 0):0, x=lane*width+width/2, y=runner?224:24, elapsed=0, fallTime=0, active=runner&&(game.runnerRunning===true), last=performance.now();
  const steer=i=>{lane=Math.max(0,Math.min(count-1,i))};
  document.querySelectorAll('[data-lane]').forEach(el=>el.onclick=()=>steer(Number(el.dataset.lane)));
  const activate=()=>{if(active)return;active=true;button.disabled=true;if(!runner)lane=Math.floor(x/width)};
  if(button)button.onclick=()=>{activate();game.runnerRunning=runner};
  board.onpointerdown=e=>{
    if(!runner){activate();return}
    const rect=board.getBoundingClientRect();
    steer(Math.floor((e.clientX-rect.left)/rect.width*count));
  };
  function frame(now){
    if(!board.isConnected)return;
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(runner){
      x+=((lane+.5)*width-x)*(1-Math.exp(-14*dt));
      if(active)elapsed+=dt;
      gate.setAttribute('transform',`translate(0 ${elapsed*(48+game.index*6)})`);
    }else if(active){
      fallTime+=dt;y=24+520*fallTime*fallTime;
    }else{
      elapsed+=dt;x=180-165*Math.cos(elapsed*(1.55+game.index*.12));
    }
    piece.setAttribute('transform',`translate(${x} ${y})`);
    const landed=runner ? elapsed*(48+game.index*6)>=224 : y+8>=249-game.towers[lane]*19;
    if(active && landed){
      game.result=Math.floor(x/width);
      if(!runner)game.towers[game.result]++;
      if(game.result===game.questions[game.index].correctOptionIndex)game.score++;
      if(runner){
        game.index++;
        game.result=null;
        game.runnerLane=lane;
        game.runnerRunning=true;
        render();
        return;
      }
      render();return;
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}

function bindArcade() {
  const board = document.querySelector('.pocket-board');
  if (!board) return;
  const game = arcade, ball = board.querySelector('.marble'), slider = document.querySelector('.pocket-game input');
  const next = document.querySelector('[data-next]');
  if (next) { (ball || board.querySelector('[data-piece]'))?.remove(); next.onclick=()=>{game.index++;game.result=null;render()}; return; }
  if(board.querySelector('[data-piece]')){bindLaneGame(board,game);return}
  const drop = game.mode === 'drop', launch = document.querySelector('[data-launch]');
  let x, y, vx, vy, drag;
  const paint = () => {ball.setAttribute('cx',x);ball.setAttribute('cy',y)};
  function reset() {
    x = drop ? 10+3.4*game.aim : 180;
    y = 24;
    const angle = (game.aim-50)*Math.PI/145;
    vx = drop ? 0 : 460*Math.sin(angle);
    vy = drop ? 0 : 460*Math.cos(angle);
    paint();
  }
  reset();
  slider.oninput=()=>{game.aim=Number(slider.value);reset()};
  function start() {
    if (game.playing) return;
    game.playing=true;slider.disabled=launch.disabled=true;
    let last=performance.now(),acc=0;
    const dt=1/120;
    function frame(now) {
      if (state.page!=='arcade'||game!==arcade||!board.isConnected) {game.playing=false;return}
      acc+=Math.min(.05,(now-last)/1000);last=now;
      while(acc>=dt && y<263) {
        acc-=dt;
        if(drop) vy+=680*dt;
        else {const friction=Math.exp(-.28*dt);vx*=friction;vy*=friction}
        x+=vx*dt;y+=vy*dt;
        if(x<9||x>351){x=Math.max(9,Math.min(351,x));vx*=-.82}
        if(drop) for(const peg of arcadePegs) {
          const dx=x-peg.x,dy=y-peg.y,d=Math.hypot(dx,dy);
          if(d>=14) continue;
          // A tiny sideways bias prevents balancing forever on a peg tip.
          const nx=Math.abs(dx)<.1?.04:dx/(d||1),ny=dy/(d||1);
          x=peg.x+14*nx;y=peg.y+14*ny;
          const inward=vx*nx+vy*ny;
          if(inward<0){vx-=1.55*inward*nx;vy-=1.55*inward*ny}
        }
      }
      paint();
      if(y<263){requestAnimationFrame(frame);return}
      const q=game.questions[game.index];
      game.result=Math.min(q.options.length-1,Math.floor(x*q.options.length/360));
      if(game.result===q.correctOptionIndex)game.score++;
      game.playing=false;render();
    }
    requestAnimationFrame(frame);
  }
  launch.onclick=start;
  board.onpointerdown=e=>{if(game.playing)return;drag={x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);if(drop)board.onpointermove(e)};
  board.onpointermove=e=>{
    if(!drag||game.playing)return;
    const rect=board.getBoundingClientRect();
    const value=drop?(e.clientX-rect.left)/rect.width*100:50+Math.atan2(e.clientX-drag.x,Math.max(1,e.clientY-drag.y))*145/Math.PI;
    slider.value=Math.max(0,Math.min(100,value));slider.oninput();
  };
  board.onpointercancel=()=>{drag=null};
  board.onpointerup=e=>{if(!drag)return;board.onpointermove(e);drag=null;start()};
}
