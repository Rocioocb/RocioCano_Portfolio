// Cada entrada indica título, año y portada.
const fichas = {
  1: ['Rakuten tv', 2026, 'Rakuten/RKMarquesina.JPG'],
  2: ['Gardener’s World Almanac', 2025, 'GardenersWorld/GWLibrillos.jpg'],
  3: ['La primera generación digital', 2025, 'PrimeraGenDigital/PGDOjo.jpg'],
  4: ['Teatros Canal', 2025, 'TeatrosCanal/TCCabecer.jpg'],
  5: ['Madrid FW26', 2026, 'FashionWeek/FWCamraI.jpg'],
  6: ['Bandcamp', null, 'BandCamp/BCPubli.jpg'],
  7: ['402-MAD', 2026, '402/402Pliego1 2.jpg'],
  8: ['Everyone’s a Star', 2026, '5SOS/Recurso 5@2x-100.jpg'],
  9: ['Chimpatía', 2025, 'Chimpatia/CHFami.png']
};

function prepararVideo(video, nombre, bucleContinuo = false) {
  video.defaultMuted = video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', 'Vídeo de ' + nombre);

  if (bucleContinuo) {
    video.autoplay = true;
    video.loop = true;
    video.controls = false;
    video.disablePictureInPicture = true;
    video.style.pointerEvents = 'none';
    return;
  }

  video.addEventListener('loadedmetadata', () => {
    const corto = video.duration < 15;
    video.loop = corto;
    video.controls = !corto;
    let visible = false;
    let pausaManual = false;

    function reproducir() {
      video.play().catch(() => {
        if (visible && video.paused && corto) video.title = 'Pulsa para reproducir';
      });
    }

    if (corto) {
      video.tabIndex = 0;
      video.setAttribute('role', 'button');
      video.setAttribute('aria-label', 'Reproducir o pausar el clip de ' + nombre);
      video.setAttribute('aria-pressed', 'false');
      video.disablePictureInPicture = true;
      video.addEventListener('volumechange', () => {
        if (!video.muted) video.muted = true;
      });
      video.addEventListener('click', () => {
        pausaManual = !video.paused;
        if (pausaManual) video.pause();
        else reproducir();
      });
      video.addEventListener('keydown', event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) video.click();
        }
      });
    }

    video.addEventListener('play', () => {
      pausaManual = false;
      video.removeAttribute('title');
      if (corto) video.setAttribute('aria-pressed', 'true');
    });
    video.addEventListener('pause', () => {
      if (visible && !video.ended) pausaManual = true;
      if (corto) video.setAttribute('aria-pressed', 'false');
    });

    // Al volver a la galería se respeta la pausa elegida por la persona.
    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting && entrada.intersectionRatio >= 0.1;
      if (!visible) video.pause();
      else if (!pausaManual && !video.ended) reproducir();
    }, { threshold: [0, 0.1] });
    observador.observe(video);
  }, { once: true });
}

function conPantallaCompleta(video) {
  const marco = document.createElement('div');
  marco.className = 'video-principal';
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.title = 'Pantalla completa';
  boton.setAttribute('aria-label', boton.title);
  boton.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>';
  boton.hidden = !(video.requestFullscreen || video.webkitEnterFullscreen || video.webkitRequestFullscreen);
  boton.onclick = async () => {
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else video.webkitRequestFullscreen();
    } catch {
      if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else video.controls = true;
    }
  };
  marco.append(video, boton);
  return marco;
}

function activarFranja(franja) {
  const pista = document.createElement('div');
  pista.className = 'strip-track';
  pista.innerHTML = '<span>Continúa explorando!</span>'.repeat(10);
  franja.replaceChildren(pista);

  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paso = pista.firstElementChild.getBoundingClientRect().width;
  let actual = window.scrollY * 0.45;
  let destino = actual;
  let cuadro = 0;

  function mover() {
    actual += (destino - actual) * 0.08;
    // Reinicia tras cada repetición para que la franja nunca se quede vacía.
    const avance = paso ? ((actual % paso) + paso) % paso : 0;
    pista.style.transform = reducir.matches ? 'none' : `translateX(${-avance}px)`;
    cuadro = !reducir.matches && Math.abs(destino - actual) > 0.1
      ? requestAnimationFrame(mover) : 0;
  }

  function actualizar() {
    destino = window.scrollY * 0.45;
    if (!cuadro && !reducir.matches) cuadro = requestAnimationFrame(mover);
  }

  window.addEventListener('scroll', actualizar, { passive: true });
  window.addEventListener('resize', () => {
    paso = pista.firstElementChild.getBoundingClientRect().width;
    actualizar();
  });
  reducir.addEventListener('change', () => {
    if (reducir.matches) pista.style.transform = 'none';
    else actualizar();
  });
  mover();
}

function crearSecuencia({ carrusel, segundosPorVuelta, proporcion, individual = false, panoramica = false }, nombre) {
  const marco = document.createElement('button');
  marco.type = 'button';
  marco.className = 'secuencia';
  if (carrusel[0].includes('/GardenersWorld/')) marco.classList.add('secuencia-flores');
  if (proporcion) marco.style.aspectRatio = proporcion;
  const pista = document.createElement('span');
  pista.className = 'secuencia-pista';
  pista.style.animationDuration = segundosPorVuelta + 's';
  if (panoramica) marco.classList.add('secuencia-panoramica');
  const ancho = (individual || panoramica) ? 100 : 50;
  pista.style.setProperty('--avance', (-ancho * carrusel.length) + '%');
  if (individual) {
    pista.classList.add('secuencia-individual');
  }
  const copias = carrusel.slice(0, individual ? 1 : 2);
  for (const ruta of [...carrusel, ...copias]) {
    const foto = new Image();
    foto.alt = '';
    foto.draggable = false;
    foto.src = ruta;
    pista.append(foto);
  }
  marco.append(pista);
  let visible = false;
  let pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function actualizar() {
    pista.style.animationPlayState = visible && !pausa ? 'running' : 'paused';
    marco.setAttribute('aria-label', (pausa ? 'Reanudar' : 'Pausar') + ' carrusel de ' + nombre);
  }
  marco.addEventListener('click', () => {
    pausa = !pausa;
    actualizar();
  });
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    actualizar();
  }).observe(marco);
  actualizar();
  return marco;
}

function mostrar(datos) {
  const id = Number(document.body.dataset.project || new URLSearchParams(location.search).get('id')) || 1;
  const proyecto = datos.find(p => p.id === id);
  const [nombre, año, archivo] = fichas[id];
  const portada = archivo ? './assets/imgs/' + archivo : null;
  document.title = nombre + ' — Rocío Cano';
  const imagenPortada = document.querySelector('.cover img');
  imagenPortada.onerror = () => imagenPortada.remove();
  if (portada) imagenPortada.src = portada;
  else imagenPortada.remove();
  document.querySelector('h1').textContent = nombre;
  document.querySelector('.meta span').textContent = proyecto.subtitulo;
  document.querySelector('time').textContent = año ? ' · ' + año : '';
  const descripcion = document.querySelector('.copy .description');
  descripcion.replaceChildren();
  for (const texto of proyecto.description.split(/\n\s*\n/)) {
    const parrafo = document.createElement('p');
    texto.split(/\*([^*\n]+)\*/g).forEach((parte, indice) => {
      if (indice % 2 === 0) parrafo.append(parte);
      else {
        const cursiva = document.createElement('em');
        cursiva.textContent = parte;
        parrafo.append(cursiva);
      }
    });
    descripcion.append(parrafo);
  }

  for (const {texto, url} of proyecto.enlaces || []) {
    const enlace = document.createElement('a');
    enlace.className = 'enlace-proyecto';
    enlace.href = url;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    const etiqueta = document.createElement('span');
    etiqueta.textContent = texto;
    const flecha = document.createElement('span');
    flecha.setAttribute('aria-hidden', 'true');
    flecha.textContent = '⟶';
    enlace.append(etiqueta, flecha);
    descripcion.append(enlace);
  }

  // Rakuten puede tener la introducción en "video" o dentro de "imagenes".
  const intro = id === 1
    ? proyecto.video || proyecto.imagenes.find(ruta => /\/RKVideoIntro\.mp4$/i.test(ruta))
    : null;
  // Las miniaturas de la cuadrícula son independientes de la galería.
  const miniatura = proyecto.image?.includes('/portadas/');
  const inicio = id === 1 ? [intro] : [miniatura ? null : proyecto.image, proyecto.video];
  const medios = new Set([...inicio, ...proyecto.imagenes]);
  if (!miniatura) medios.delete(portada);
  for (const ruta of medios) {
    if (!ruta) continue;
    if (ruta.pareja) {
      const fila = crearSecuencia({
        carrusel: ruta.pareja,
        segundosPorVuelta: 14,
        proporcion: '2.04765 / 1'
      }, 'la programación de Teatros Canal');
      fila.classList.add('programacion-canal');
      document.querySelector('.gallery').append(fila);
      continue;
    }
    if (ruta.carrusel) {
      document.querySelector('.gallery').append(crearSecuencia(ruta, nombre));
      continue;
    }
    const video = /\.(mov|mp4|webm)$/i.test(ruta);
    const pieza = document.createElement(video ? 'video' : 'img');
    let elemento = pieza;
    if (video && ruta === intro) elemento = conPantallaCompleta(pieza);
    const grabacionMad = id === 7 && ruta.endsWith('/402Grabacion.mp4');
    if (id === 4 && ruta.endsWith('/TCGrabacion.mp4')) {
      pieza.poster = ruta.replace(/\.mp4$/i, '.jpg');
    }
    if (video) {
      if (grabacionMad) pieza.defaultPlaybackRate = pieza.playbackRate = 2;
      prepararVideo(pieza, nombre, grabacionMad || (id === 7 && ruta.endsWith('/402MapaAmpliado.mp4')));
      // El navegador prueba las fuentes en orden sin salir de la galería.
      const formatos = /\.mp4$/i.test(ruta)
        ? [[ruta, 'video/mp4'], [ruta.replace(/\.mp4$/i, '.webm'), 'video/webm']]
        : [[ruta, '']];
      for (const [src, tipo] of formatos) {
        const fuente = document.createElement('source');
        fuente.src = src;
        if (tipo) fuente.type = tipo;
        pieza.append(fuente);
      }
    } else {
      pieza.src = ruta;
      pieza.loading = 'lazy';
      if (id === 9 && ruta.endsWith('/CHCamiseta5.jpg')) {
        elemento = document.createElement('div');
        elemento.className = 'camiseta-chimpatia';
        elemento.append(pieza);
      }
      pieza.alt = nombre + ' — ' + ruta.split('/').pop().split('.')[0].slice(2);
    }
    document.querySelector('.gallery').append(elemento);
  }

  activarFranja(document.querySelector('.strip'));
  const posicion = proyectos.findIndex(item => item.id === id);
  const siguientes = proyectos.slice(posicion + 1).concat(proyectos.slice(0, Math.max(0, posicion)));
  document.querySelector('.related').replaceChildren(...siguientes.slice(0, 3).map(crearTarjeta));
}

async function iniciar() {
  // El navegador bloquea fetch de JSON al abrir los archivos con doble clic.
  if (location.protocol !== 'file:') {
    const respuesta = await fetch('src/data/proyectos.json').catch(() => null);
    if (respuesta?.ok) {
      const datos = await respuesta.json().catch(() => null);
      if (Array.isArray(datos)) return mostrar(datos);
    }
  }
  const script = document.createElement('script');
  script.src = 'src/data/proyectos-local.js';
  document.head.append(script);
}
iniciar().catch(() => {
  document.querySelector('main').innerHTML = '<a href="proyects.html">Proyecto no disponible. Volver a proyectos</a>';
});
