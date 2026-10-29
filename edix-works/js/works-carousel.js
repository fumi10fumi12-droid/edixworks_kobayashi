(() => {
  const track = document.querySelector('#works-list');
  const dots = document.querySelector('.works-dots');
  if (!track || !dots) return;

  const allCards = [...track.querySelectorAll('.work-card')];
  const moreButton = document.querySelector('.view-more');
  let cards = allCards.filter(card => !card.hidden);
  const mobile = window.matchMedia('(max-width: 767px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let scrollFrame = 0;
  let buttons = [];
  let lastWidth = 0;

  function renderDots() {
    dots.replaceChildren();
    buttons = cards.map((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'works-dot';
      button.setAttribute('aria-label', `${index + 1}件目：${card.querySelector('h3').textContent}`);
      button.setAttribute('aria-controls', 'works-list');
      button.addEventListener('click', () => goTo(index));
      dots.append(button);
      return button;
    });
  }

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
      track.setAttribute('aria-label', '公開事例。左右にスワイプして表示を切り替え');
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
  moreButton?.addEventListener('click', () => {
    const extraCards = allCards.filter(card => card.hidden);
    if (!extraCards.length) return;
    const firstNewIndex = cards.length;
    extraCards.forEach(card => { card.hidden = false; });
    cards = allCards.filter(card => !card.hidden);
    renderDots();
    markCurrent(current);
    moreButton.setAttribute('aria-expanded', 'true');
    moreButton.hidden = true;

    const firstNewCard = extraCards[0];
    firstNewCard.tabIndex = -1;
    firstNewCard.focus({ preventScroll: true });
    const behavior = reducedMotion.matches ? 'auto' : 'smooth';
    if (mobile.matches) {
      goTo(firstNewIndex, behavior);
      track.scrollIntoView({ behavior, block: 'nearest' });
    } else {
      firstNewCard.scrollIntoView({ behavior, block: 'start' });
    }
  });

  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === lastWidth) return;
    lastWidth = entry.contentRect.width;
    if (mobile.matches) goTo(current, 'auto');
  }).observe(track);
  renderDots();
  markCurrent(0);
  configure();
})();
