(() => {
  const track = document.querySelector('#works-list');
  const dots = document.querySelector('.works-dots');
  if (!track || !dots) return;

  const cards = [...track.querySelectorAll('.work-card')];
  const mobile = window.matchMedia('(max-width: 767px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let scrollFrame = 0;

  const buttons = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'works-dot';
    button.setAttribute('aria-label', `${index + 1}件目：${card.querySelector('h3').textContent}`);
    button.setAttribute('aria-controls', 'works-list');
    button.addEventListener('click', () => goTo(index));
    dots.append(button);
    return button;
  });

  function markCurrent(index) {
    current = index;
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function goTo(index, behavior = reducedMotion.matches ? 'auto' : 'smooth') {
    if (!mobile.matches) return;
    const next = Math.max(0, Math.min(cards.length - 1, index));
    const left = cards[next].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    track.scrollTo({ left, behavior });
  }

  function updatePosition() {
    scrollFrame = 0;
    if (!mobile.matches) return;
    const start = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft);
    let closest = 0;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const offset = Math.abs(card.getBoundingClientRect().left - start);
      if (offset < distance) {
        distance = offset;
        closest = index;
      }
    });
    markCurrent(closest);
  }

  function configure() {
    dots.hidden = !mobile.matches;
    if (mobile.matches) {
      track.tabIndex = 0;
      track.setAttribute('role', 'region');
      track.setAttribute('aria-roledescription', 'カルーセル');
      track.setAttribute('aria-label', '制作実績。左右にスワイプして表示を切り替え');
      goTo(current, 'auto');
    } else {
      ['tabindex', 'role', 'aria-roledescription', 'aria-label'].forEach(name => track.removeAttribute(name));
      track.scrollLeft = 0;
    }
  }

  track.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updatePosition);
  }, { passive: true });

  track.addEventListener('keydown', event => {
    if (!mobile.matches || event.target !== track) return;
    const targets = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: cards.length - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    goTo(targets[event.key]);
  });

  mobile.addEventListener('change', configure);
  new ResizeObserver(() => {
    if (mobile.matches) goTo(current, 'auto');
  }).observe(track);
  markCurrent(0);
  configure();
})();
