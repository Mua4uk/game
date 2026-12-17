const timers = {
  1: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: localStorage.getItem('best1') },
  2: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: localStorage.getItem('best2') },
  3: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: localStorage.getItem('best3') },
  4: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: localStorage.getItem('best4') },
  5: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: localStorage.getItem('best5') }
};

for (let i = 1; i <= 5; i++) {
  if (timers[i].best !== null) {
    document.getElementById('best' + i).textContent = timers[i].best + ' с';
  }
}

function startTimer(gameId) {
  const t = timers[gameId];
  clearInterval(t.interval);
  t.elapsedBeforePause = 0;
  t.isRunning = true;
  t.isPaused = false;
  t.startTime = performance.now();

  const pauseBtn = document.getElementById('btn-pause-' + gameId);
  pauseBtn.disabled = false;
  pauseBtn.textContent = 'Пауза';

  const oldOverlay = document.getElementById('overlay-' + gameId);
  if (oldOverlay) oldOverlay.remove();

  t.interval = setInterval(function () {
    const total = (t.elapsedBeforePause + (performance.now() - t.startTime)) / 1000;
    document.getElementById('timer' + gameId).textContent = total.toFixed(2);
  }, 30);
}

function togglePause(gameId) {
  const t = timers[gameId];
  if (!t.isRunning) return;

  const pauseBtn = document.getElementById('btn-pause-' + gameId);
  const area = document.getElementById('area' + gameId);

  if (!t.isPaused) {
    clearInterval(t.interval);
    t.elapsedBeforePause += performance.now() - t.startTime;
    t.isPaused = true;
    pauseBtn.textContent = 'Продолжить';

    const overlay = document.createElement('div');
    overlay.className = 'pause-overlay';
    overlay.id = 'overlay-' + gameId;
    overlay.textContent = '⏸ ИГРА НА ПАУЗЕ';
    area.appendChild(overlay);
  } else {
    t.startTime = performance.now();
    t.isPaused = false;
    pauseBtn.textContent = 'Пауза';

    const overlay = document.getElementById('overlay-' + gameId);
    if (overlay) overlay.remove();

    t.interval = setInterval(function () {
      const total = (t.elapsedBeforePause + (performance.now() - t.startTime)) / 1000;
      document.getElementById('timer' + gameId).textContent = total.toFixed(2);
    }, 30);

    if (gameId === 3) {
      const input = area.querySelector('input');
      if (input) input.focus();
    }
  }
}

function stopTimer(gameId) {
  const t = timers[gameId];
  clearInterval(t.interval);
  const totalMs = t.isPaused ? t.elapsedBeforePause : t.elapsedBeforePause + (performance.now() - t.startTime);
  const finalTime = (totalMs / 1000).toFixed(2);

  t.isRunning = false;
  t.isPaused = false;
  document.getElementById('timer' + gameId).textContent = finalTime;

  const pauseBtn = document.getElementById('btn-pause-' + gameId);
  pauseBtn.disabled = true;
  pauseBtn.textContent = 'Пауза';

  if (t.best === null || parseFloat(finalTime) < parseFloat(t.best)) {
    t.best = finalTime;
    localStorage.setItem('best' + gameId, finalTime);
    document.getElementById('best' + gameId).textContent = finalTime + ' с';
  }
  return finalTime;
}
for (let i = 1; i <= 5; i++) {
  document.getElementById('btn-pause-' + i).addEventListener('click', function () {
    togglePause(i);
  });
}

// --- ИГРА 1: КЛИКЕР ---
document.getElementById('btn-start-1').addEventListener('click', function () {
  let clicks = 0;
  const targetClicks = 15;
  const area = document.getElementById('area1');
  area.textContent = '';

  const btn = document.createElement('button');
  btn.id = 'clicker-btn';
  btn.textContent = 'Жми! (0/' + targetClicks + ')';

  btn.addEventListener('click', function () {
    clicks++;
    if (clicks < targetClicks) {
      btn.textContent = 'Жми! (' + clicks + '/' + targetClicks + ')';
    } else {
      const time = stopTimer(1);
      area.textContent = '';
      const msg = document.createElement('p');
      msg.className = 'status-text';
      msg.textContent = '🎉 Готово! 15 кликов за ' + time + ' сек!';
      area.appendChild(msg);
    }
  });

  area.appendChild(btn);
  startTimer(1);
});

// --- ИГРА 2: ЧИСЛА ПО ПОРЯДКУ ---
document.getElementById('btn-start-2').addEventListener('click', function () {
  let currentNumber = 1;
  const area = document.getElementById('area2');

  function renderGrid() {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () {
      return Math.random() - 0.5;
    });

    area.textContent = '';
    const grid = document.createElement('div');
    grid.className = 'grid-numbers';

    numbers.forEach(function (num) {
      const btn = document.createElement('button');
      btn.className = 'num-btn';
      btn.textContent = num;

      btn.addEventListener('click', function () {
        if (num === currentNumber) {
          btn.classList.add('done');
          currentNumber++;

          if (currentNumber > 9) {
            const time = stopTimer(2);
            area.textContent = '';
            const msg = document.createElement('p');
            msg.className = 'status-text';
            msg.textContent = '🎉 Отлично! Все числа собраны за ' + time + ' сек!';
            area.appendChild(msg);
          }
        } else {
          currentNumber = 1;
          btn.classList.add('error');

          const allButtons = grid.querySelectorAll('.num-btn');
          allButtons.forEach(function (b) {
            b.style.pointerEvents = 'none';
          });

          setTimeout(function () {
            renderGrid();
          }, 300);
        }
      });

      grid.appendChild(btn);
    });

    area.appendChild(grid);
  }

  renderGrid();
  startTimer(2);
});
// --- ИГРА 3: БЫСТРЫЙ СЧЁТ ---
document.getElementById('btn-start-3').addEventListener('click', function () {
  let mathCount = 0;
  const totalExamples = 5;
  const area = document.getElementById('area3');

  function showNextProblem() {
    area.textContent = '';
    const a = Math.floor(Math.random() * 15) + 1;
    const b = Math.floor(Math.random() * 15) + 1;
    const correctAnswer = a + b;

    const title = document.createElement('p');
    title.textContent = 'Пример ' + (mathCount + 1) + ' из ' + totalExamples + ': ' + a + ' + ' + b + ' = ?';

    const box = document.createElement('div');
    box.className = 'math-box';

    const input = document.createElement('input');
    input.type = 'number';

    const submitBtn = document.createElement('button');
    submitBtn.textContent = 'Ответить';

    function checkAnswer() {
      const userVal = parseInt(input.value, 10);
      if (userVal === correctAnswer) {
        mathCount++;
        if (mathCount < totalExamples) {
          showNextProblem();
        } else {
          const time = stopTimer(3);
          area.textContent = '';
          const msg = document.createElement('p');
          msg.className = 'status-text';
          msg.textContent = '🎉 Супер! 5 примеров решены за ' + time + ' сек!';
          area.appendChild(msg);
        }
      } else {
        input.style.borderColor = '#ef476f';
      }
    }

    submitBtn.addEventListener('click', checkAnswer);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') checkAnswer();
    });

    box.appendChild(input);
    box.appendChild(submitBtn);
    area.appendChild(title);
    area.appendChild(box);
    input.focus();
  }

  startTimer(3);
  showNextProblem();
});

// --- ИГРА 4: ТЕСТ РЕАКЦИИ (1 РАУНД) ---
document.getElementById('btn-start-4').addEventListener('click', function () {
  let state = 'waiting';
  let waitTimeout = null;
  const area = document.getElementById('area4');
  document.getElementById('timer4').textContent = '0.00';

  function startRound() {
    clearTimeout(waitTimeout);
    area.textContent = '';
    state = 'waiting';

    const box = document.createElement('div');
    box.className = 'reaction-box reaction-wait';
    box.textContent = 'Жди зелёный сигнал...';

    const delay = Math.floor(Math.random() * 2000) + 1500;
    waitTimeout = setTimeout(function () {
      state = 'ready';
      box.className = 'reaction-box reaction-go';
      box.textContent = 'ЖМИ СЕЙЧАС!';
      startTimer(4);
    }, delay);

    box.addEventListener('click', function () {
      if (state === 'waiting') {
        clearTimeout(waitTimeout);
        box.textContent = 'Фальстарт! Пробуем заново...';
        setTimeout(startRound, 800);
      } else if (state === 'ready') {
        const time = stopTimer(4);
        area.textContent = '';
        const msg = document.createElement('p');
        msg.className = 'status-text';
        msg.textContent = '🎉 Твоя реакция: ' + time + ' сек!';
        area.appendChild(msg);
      }
    });

    area.appendChild(box);
  }

  startRound();
});
// --- ИГРА 5: НАЙДИ ПАРУ ---
document.getElementById('btn-start-5').addEventListener('click', function () {
  const icons = ['🚀', '🎮', '💎', '🔥', '⚡', '🎯'];
  const cards = icons.concat(icons).sort(function () {
    return Math.random() - 0.5;
  });

  let flipped = [];
  let matchedCount = 0;
  let lockBoard = false;
  const area = document.getElementById('area5');
  area.textContent = '';

  const grid = document.createElement('div');
  grid.className = 'memory-grid';

  cards.forEach(function (icon) {
    const card = document.createElement('button');
    card.className = 'memory-card';
    card.textContent = icon;

    card.addEventListener('click', function () {
      if (lockBoard || card.classList.contains('open') || card.classList.contains('matched')) return;

      card.classList.add('open');
      flipped.push(card);

      if (flipped.length === 2) {
        lockBoard = true;
        const first = flipped[0];
        const second = flipped[1];

        if (first.textContent === second.textContent) {
          first.classList.add('matched');
          second.classList.add('matched');
          matchedCount++;
          flipped = [];
          lockBoard = false;

          if (matchedCount === icons.length) {
            const time = stopTimer(5);
            area.textContent = '';
            const msg = document.createElement('p');
            msg.className = 'status-text';
            msg.textContent = '🎉 Все пары найдены за ' + time + ' сек!';
            area.appendChild(msg);
          }
        } else {
          setTimeout(function () {
            first.classList.remove('open');
            second.classList.remove('open');
            flipped = [];
            lockBoard = false;
          }, 600);
        }
      }
    });

    grid.appendChild(card);
  });

  area.appendChild(grid);
  startTimer(5);
});
