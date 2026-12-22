// Rutas relativas a assets/imgs/.
const proyectos = [
  { id: 7, titulo: '402-MAD', categoria: 'Web y editorial experimental', año: 2026, portada: '402/402MADPortada.png' },
  { id: 1, titulo: 'Rakuten TV', categoria: 'Identidad y Branding', año: 2026, portada: 'portadas/rakuten-tv.jpg' },
  { id: 4, titulo: 'Teatros Canal', categoria: 'Identidad y Branding', año: 2025, portada: 'portadas/TCPubli.jpg' },
  { id: 2, titulo: 'Gardener’s World Almanac', categoria: 'Editorial', año: 2025, portada: 'portadas/gardeners-world.jpg' },
  { id: 5, titulo: 'Madrid FW26', categoria: 'Audiovisual', año: 2026, portada: 'portadas/madrid-fw26.jpg' },
  { id: 8, titulo: "Everyone’s a Star", categoria: 'Ilustración', año: 2026, portada: 'portadas/5SOSCabecera.jpg' },
  { id: 3, titulo: 'La primera generación digital', categoria: 'Editorial experimental', año: 2025, portada: 'portadas/primera-generacion.jpg' },
  { id: 9, titulo: 'Chimpatía', categoria: 'Identidad y Branding', año: 2025, portada: 'portadas/CHPortada.jpg' }
];

function crearTarjeta({ id, titulo, categoria, año, portada }) {
  const tarjeta = document.createElement('a');
  tarjeta.href = 'project.html?id=' + id;
  const marco = document.createElement('div');
  marco.className = 'portada';
  const imagen = new Image();
  imagen.alt = '';
  imagen.onload = () => marco.append(imagen);
  imagen.src = 'assets/imgs/' + portada;

  const nombre = document.createElement('h2');
  nombre.textContent = titulo;
  const fecha = document.createElement('time');
  fecha.textContent = año;
  const tipo = document.createElement('p');
  tipo.textContent = categoria;
  const contenido = document.createElement('div');
  contenido.className = 'ficha';
  contenido.append(marco, nombre, fecha, tipo);
  tarjeta.append(contenido);
  return tarjeta;
}

const listado = document.querySelector('main.tarjetas');
if (listado) listado.append(...proyectos.map(crearTarjeta));
