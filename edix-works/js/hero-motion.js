(() => {
  const hero = document.querySelector('.hero');
  const toggle = document.querySelector('.hero-motion-toggle');
  if (!hero || !toggle) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let manuallyPaused = false;

  function update() {
    const paused = manuallyPaused || reducedMotion.matches;
    hero.classList.toggle('hero--paused', paused);
    toggle.hidden = reducedMotion.matches;
    toggle.textContent = paused ? '背景の動きを再生' : '背景の動きを停止';
  }

  toggle.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    update();
  });
  reducedMotion.addEventListener('change', update);
  update();
})();
