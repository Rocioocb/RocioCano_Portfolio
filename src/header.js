(() => {
  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('nav');
  const mobile = matchMedia('(max-width: 760px)');

  const mundo = document.querySelector('.mundo');
  function updateMenuColor() {
    const section = mundo.getBoundingClientRect();
    const link = nav.querySelector('a').getBoundingClientRect();
    const y = link.top + link.height / 2;
    nav.classList.toggle('sobre-crema', section.top <= y && y < section.bottom);
  }

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (!mundo) return;
    if (open) {
      updateMenuColor();
      window.addEventListener('scroll', updateMenuColor, {passive:true});
      window.addEventListener('resize', updateMenuColor);
    } else {
      window.removeEventListener('scroll', updateMenuColor);
      window.removeEventListener('resize', updateMenuColor);
    }
  }
  toggle.addEventListener('click', event => {
    setOpen(true);
    if (event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target) && (!nav.contains(event.target) || event.target.closest('a'))) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  mobile.addEventListener('change', () => setOpen(false));
  window.addEventListener('pageshow', () => setOpen(false));
  header.classList.add('menu-ready');
})();
