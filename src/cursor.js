(() => {
  const raton = matchMedia('(any-pointer: fine)');
  if (!CSS.supports('mix-blend-mode', 'difference') ||
      !CSS.supports('clip-path', 'polygon(0 0, 100% 0, 0 100%)')) return;

  const estrella = document.createElement('div');
  estrella.className = 'cursor-estrella';
  estrella.setAttribute('aria-hidden', 'true');
  document.body.append(estrella);
  const raiz = document.documentElement;
  function ocultar() {
    raiz.classList.remove('con-estrella');
  }
  function ajustarTamano(evento) {
    const accion = evento.target.closest?.('a[href], button:enabled, [role="button"], video[controls], summary');
    estrella.classList.toggle('interactiva', !!accion && !accion.closest('[aria-disabled="true"]'));
  }
  window.addEventListener('pointerover', ajustarTamano, { passive: true, capture: true });
  function mover(evento) {
    if (!raton.matches || evento.pointerType !== 'mouse' || document.fullscreenElement ||
        evento.clientX >= raiz.clientWidth || evento.clientY >= raiz.clientHeight) {
      ocultar();
      return;
    }
    estrella.style.transform = `translate3d(${evento.clientX}px, ${evento.clientY}px, 0) translate(-50%, -50%)`;
    raiz.classList.add('con-estrella');
  }
  window.addEventListener('pointermove', mover, { passive: true, capture: true });
  raiz.addEventListener('pointerleave', ocultar);
  window.addEventListener('blur', ocultar);
  document.addEventListener('fullscreenchange', ocultar);
  document.addEventListener('visibilitychange', ocultar);
  raton.addEventListener('change', ocultar);
})();
