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
        // Правильное число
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
        // Ошибка: сбрасываем прогресс на начало
        currentNumber = 1;
        const allButtons = grid.querySelectorAll('.num-btn');
        allButtons.forEach(function (b) {
          b.classList.remove('done');
        });

        // Короткая красная вспышка на ошибочной кнопке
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
