// La banda sigue el desplazamiento de la página.
const pista = document.querySelector('.banda div');
const reducir = matchMedia('(prefers-reduced-motion: reduce)');
let posicion = 0;
let cuadro = 0;
function mover() {
  const destino = reducir.matches ? 0 : scrollY * .45;
  posicion = reducir.matches ? 0 : posicion + (destino - posicion) * .08;
  const paso = pista.firstElementChild.getBoundingClientRect().width;
  pista.style.transform = `translateX(${-((posicion % paso + paso) % paso)}px)`;
  cuadro = Math.abs(destino - posicion) > .1 ? requestAnimationFrame(mover) : 0;
}
function actualizar() {
  if (!cuadro) cuadro = requestAnimationFrame(mover);
}
addEventListener('scroll', actualizar, { passive: true });
addEventListener('resize', actualizar);
reducir.addEventListener('change', actualizar);
actualizar();

// El marco permanece plano para medir el cursor sin que la inclinación altere sus coordenadas.
const tarjeta = document.querySelector('.tarjeta-retrato');
const permiteGiro = matchMedia('(prefers-reduced-motion: no-preference)');
function centrarRetrato() {
  tarjeta.classList.remove('inclinada');
}
function inclinarRetrato(evento) {
  if (!permiteGiro.matches || !evento.isPrimary) return;
  const { left, top, width, height } = tarjeta.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (evento.clientX - left) / width)) - .5;
  const y = Math.max(0, Math.min(1, (evento.clientY - top) / height)) - .5;
  tarjeta.style.setProperty('--giro-x', (-20 * y) + 'deg');
  tarjeta.style.setProperty('--giro-y', (24 * x) + 'deg');
  tarjeta.style.setProperty('--luz-x', (x * 100 + 50) + '%');
  tarjeta.style.setProperty('--luz-y', (y * 100 + 50) + '%');
  tarjeta.style.setProperty('--sombra-x', (-28 * x) + 'px');
  tarjeta.style.setProperty('--sombra-y', (16 - 24 * y) + 'px');
  tarjeta.classList.add('inclinada');
}
tarjeta.addEventListener('pointerdown', evento => {
  if (evento.pointerType !== 'mouse') inclinarRetrato(evento);
});
tarjeta.addEventListener('pointerup', evento => {
  if (evento.pointerType !== 'mouse') centrarRetrato();
});
tarjeta.addEventListener('pointermove', inclinarRetrato);
tarjeta.addEventListener('pointerleave', centrarRetrato);
tarjeta.addEventListener('pointercancel', centrarRetrato);
window.addEventListener('blur', centrarRetrato);
permiteGiro.addEventListener('change', centrarRetrato);

// El primer toque revela la imagen. El segundo conserva la navegación del enlace.
const mosaico = document.querySelector('.mosaico');
let seleccionada = null;
function seleccionar(enlace) {
  seleccionada?.classList.remove('seleccionada');
  seleccionada = enlace;
  seleccionada?.classList.add('seleccionada');
}
document.addEventListener('pointerdown', evento => {
  const tactil = evento.pointerType !== 'mouse';
  mosaico.classList.toggle('tactil', tactil);
  if (!tactil || !evento.target.closest('.mosaico a')) seleccionar(null);
}, { passive: true });
mosaico.addEventListener('pointerover', evento => {
  if (evento.pointerType === 'mouse') {
    mosaico.classList.remove('tactil');
    seleccionar(null);
  }
});
mosaico.addEventListener('click', evento => {
  const enlace = evento.target.closest('a');
  if (!enlace || evento.detail === 0 || !mosaico.classList.contains('tactil')) return;
  if (seleccionada !== enlace) {
    evento.preventDefault();
    seleccionar(enlace);
  }
});
window.addEventListener('pageshow', () => seleccionar(null));

// Dos vueltas idénticas permiten volver al principio sin un salto visible.
for (const ventana of document.querySelectorAll('.carrusel')) {
  const fila = ventana.querySelector('.pista');
  const originales = [...fila.children];
  for (const pieza of originales) {
    const titulo = document.createElement('span');
    titulo.className = 'titulo-proyecto';
    titulo.setAttribute('aria-hidden', 'true');
    titulo.textContent = pieza.querySelector('img').alt;
    pieza.append(titulo);
    const copia = pieza.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    if (copia.matches('a')) copia.tabIndex = -1;
    fila.append(copia);
  }
  let ancho, anterior, fraccion = 0, visible = false, encima = false, tocando = false;
  let frame = 0;
  function avanzar(ahora) {
    frame = 0;
    if (!ancho || !visible || reducir.matches || encima || tocando ||
        (ventana.matches(':focus-visible') || ventana.querySelector(':focus-visible')) || (ventana === mosaico && seleccionada)) return;
    const paso = Math.min(60, ahora - anterior) * ancho / 56000;
    anterior = ahora;
    fraccion += paso;
    if (fraccion >= 1) {
      ventana.scrollLeft = (ventana.scrollLeft + Math.floor(fraccion)) % ancho;
      fraccion %= 1;
    }
    frame = requestAnimationFrame(avanzar);
  }
  function iniciar() {
    if (frame) return;
    anterior = performance.now();
    frame = requestAnimationFrame(avanzar);
  }
  new ResizeObserver(() => {
    ancho = fila.children[originales.length].offsetLeft - fila.firstElementChild.offsetLeft;
    iniciar();
  }).observe(fila);
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    iniciar();
  }).observe(ventana);
  ventana.addEventListener('pointerenter', e => { encima = e.pointerType === 'mouse'; });
  ventana.addEventListener('pointerleave', () => { encima = false; iniciar(); });
  ventana.addEventListener('touchstart', () => { tocando = true; }, {passive:true});
  for (const tipo of ['touchend','touchcancel']) {
    ventana.addEventListener(tipo, () => { tocando = false; iniciar(); }, {passive:true});
  }
  ventana.addEventListener('focusout', iniciar);
  document.addEventListener('pointerdown', iniciar, {passive:true});
  reducir.addEventListener('change', iniciar);
}
