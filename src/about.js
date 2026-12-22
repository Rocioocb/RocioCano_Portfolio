const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stage = document.querySelector('.intro-scroll');
const intro = stage.querySelector('.intro');
const vertical = matchMedia('(max-width:760px) and (orientation:portrait)');
const pieces = [...intro.querySelectorAll('[data-arrival]')].map(element => {
  const [start, x, y] = element.dataset.arrival.split(',').map(Number);
  return {element, start, x, y};
});
const clamp = value => Math.max(0, Math.min(1, value));

const action = intro.querySelector('.intro-action');
const hint = action.querySelector('span');
const cv = action.querySelector('a[download]');

function showCV(ready) {
  hint.hidden = ready;
  cv.hidden = !ready;
}

function prepareIntro() {
  // En pantallas bajas se deja desplazar el texto completo.
  stage.classList.toggle('pinned', !reduced.matches && intro.offsetHeight <= innerHeight + 1);
  schedulePhotos();
}

function revealIntro() {
  if (!stage.classList.contains('pinned')) {
    showCV(true);
    for (const {element} of pieces) element.style.translate = 'none';
    return;
  }
  // El último 18 % del recorrido mantiene la composición completa inmóvil.
  const travel = (stage.offsetHeight - intro.offsetHeight) * .82;
  const progress = clamp(-stage.getBoundingClientRect().top / travel);
  showCV(progress >= 1);
  for (const {element, start, x, y} of pieces) {
    const duration = Math.min(.51, 1 - start);
    const remaining = (1 - clamp((progress - start) / duration)) ** 1.65;
    // El retrato entra desde arriba sin cruzar la presentación.
    const verticalY = vertical.matches && element.classList.contains('steps') ? -.32 : y;
    element.style.translate = remaining
      ? (x * innerWidth * remaining) + 'px ' + (verticalY * innerHeight * remaining) + 'px'
      : 'none';
  }
}

let pending = false;
function updatePhotos() {
  pending = false;
  revealIntro();
}
function schedulePhotos() {
  if (!pending) requestAnimationFrame(updatePhotos);
  pending = true;
}
window.addEventListener('scroll', schedulePhotos, {passive:true});
window.addEventListener('resize', prepareIntro);
reduced.addEventListener('change', prepareIntro);
document.fonts.ready.then(prepareIntro);
prepareIntro();
updatePhotos();

const choices = document.querySelector('.choices');
const buttons = choices.querySelectorAll('button');
const preview = document.querySelector('.work img');
const work = preview.closest('a');
const galleries = {
  1: ['Rakuten/RKMarquesina.JPG', 'Rakuten/RKPubli.jpg', 'Rakuten/RKTarjeta.JPG'],
  7: ['402/402MADPortada.png', '402/402Pliego2 2.jpg', '402/402Graficas.jpeg'],
  5: ['FashionWeek/FWDesfile.JPG', 'FashionWeek/FWCamaraII.jpg', 'FashionWeek/FWCamraI.jpg'],
  2: ['GardenersWorld/GWCofre.jpg', 'GardenersWorld/GWPliego.jpg', 'GardenersWorld/GWLibrillos.jpg']
};
let currentProject;
let timer;
let slide = 0;
let visible = false;

function updateRotation() {
  clearInterval(timer);
  const photos = galleries[currentProject].slice(0, 3);
  if (!visible || document.hidden || photos.length < 2) return;
  timer = setInterval(() => {
    slide = (slide + 1) % photos.length;
    preview.src = 'assets/imgs/' + photos[slide];
  }, 2000);
}

function showProject(button) {
  const {project, name} = button.dataset;
  if (currentProject === project) return;
  currentProject = project;
  slide = 0;
  preview.src = 'assets/imgs/' + galleries[project][0];
  work.href = 'project.html?id=' + project;
  work.querySelector('b').textContent = name;
  updateRotation();
}

showProject(buttons[0]);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateRotation();
}).observe(work);
document.addEventListener('visibilitychange', updateRotation);

function expandSkill(active) {
  for (const button of buttons) {
    button.setAttribute('aria-expanded', String(button === active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
  }
  showProject(active || buttons[0]);

}

for (const button of buttons) {
  const title = button.querySelector('span');
  title.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') expandSkill(button);
  });
  button.addEventListener('click', event => {
    if (event.detail === 0 || event.pointerType === 'touch') {
      expandSkill(button.getAttribute('aria-expanded') === 'true' ? null : button);
    } else if (event.target === title) {
      expandSkill(button);
    }
  });
}

const memories = document.querySelector('.memorias');
const panel = memories.querySelector('.memorias-vista');
const strip = panel.querySelector('.memorias-fotos');
const photos = [...strip.children];
let pinTop, travel, overflowWidth, current = -1;

function updateMemories() {
  if (!travel) return;
  const progress = clamp((pinTop - memories.getBoundingClientRect().top) / travel);
  const index = Math.round(progress * (photos.length - 1));
  strip.style.transform = 'translateX(' + (-progress * overflowWidth) + 'px)';
  if (index !== current) {
    photos[current]?.classList.remove('actual');
    photos[index].classList.add('actual');
    current = index;
  }
}

const contact = document.querySelector('.collage address');
function sizeMemories() {
  panel.style.setProperty('--contact-size', getComputedStyle(contact).fontSize);
  pinTop = (innerHeight - panel.offsetHeight) / 2;
  overflowWidth = strip.scrollWidth - strip.clientWidth;
  travel = reduced.matches || pinTop < 50 || overflowWidth <= 0
    ? 0 : (photos.length - 1) * innerHeight * .42;
  memories.classList.toggle('activa', travel > 0);
  memories.closest('main').style.setProperty('--inicio', (travel ? pinTop : 0) + 'px');
  memories.style.setProperty('--recorrido', (travel + panel.offsetHeight) + 'px');
  strip.style.transform = '';
  strip.scrollLeft = 0;
  updateMemories();
}

window.addEventListener('scroll', updateMemories, {passive: true});
window.addEventListener('resize', sizeMemories);
reduced.addEventListener('change', sizeMemories);
const memoriesObserver = new ResizeObserver(sizeMemories);
memoriesObserver.observe(panel);
memoriesObserver.observe(contact);
sizeMemories();
