const timers = {
  1: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: null },
  2: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: null },
  3: { interval: null, startTime: 0, elapsedBeforePause: 0, isRunning: false, isPaused: false, best: null }
};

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
    document.getElementById('best' + gameId).textContent = finalTime + ' с';
  }
  return finalTime;
}

document.getElementById('btn-pause-1').addEventListener('click', function () { togglePause(1); });
document.getElementById('btn-pause-2').addEventListener('click', function () { togglePause(2); });
document.getElementById('btn-pause-3').addEventListener('click', function () { togglePause(3); });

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
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () {
    return Math.random() - 0.5;
  });

  const area = document.getElementById('area2');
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
        const allButtons = grid.querySelectorAll('.num-btn');
        allButtons.forEach(function (b) {
          b.classList.remove('done');
        });

        btn.classList.add('error');
        setTimeout(function () {
          btn.classList.remove('error');
        }, 300);
      }
    });

    grid.appendChild(btn);
  });

  area.appendChild(grid);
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
      if (event.key === 'Enter') {
        checkAnswer();
      }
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

// --- ОТПРАВКА БЛАГОДАРНОСТИ НА ПОЧТУ И СЧЁТЧИК ---
const thanksCountEl = document.getElementById('thanks-count');
let thanksCount = parseInt(localStorage.getItem('site_thanks_count'), 10) || 0;
thanksCountEl.textContent = thanksCount;

document.getElementById('thanks-btn').addEventListener('click', function () {
  const btn = this;
  const status = document.getElementById('thanks-status');
  const noteInput = document.getElementById('thanks-note');
  const userNote = noteInput.value.trim();

  btn.disabled = true;
  btn.textContent = 'Отправка...';

  // Формируем текст сообщения для почты
  const emailMessage = userNote
    ? 'пользователь отблагодарил вас. Сообщение: ' + userNote
    : 'пользователь отблагодарил вас';

  fetch('https://formsubmit.co', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      _subject: 'Новая благодарность с сайта игр!',
      message: emailMessage
    })
  })
    .then(function (response) {
      if (response.ok) {
        thanksCount++;
        localStorage.setItem('site_thanks_count', thanksCount);

        btn.innerHTML = '✅ Отправлено! (<span id="thanks-count">' + thanksCount + '</span>)';
        noteInput.value = '';
        noteInput.disabled = true;
        status.style.color = '#06d6a0';
        status.textContent = 'Спасибо! Твоя благодарность отправлена автору.';
      } else {
        throw new Error('Ошибка отправки');
      }
    })
    .catch(function () {
      btn.disabled = false;
      btn.innerHTML = '💖 Благодарность (<span id="thanks-count">' + thanksCount + '</span>)';
      status.style.color = '#ef476f';
      status.textContent = 'Не удалось отправить. Попробуй ещё раз.';
    });
});
