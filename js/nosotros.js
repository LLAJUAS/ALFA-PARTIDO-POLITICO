
// Carrusel
const carouselContainer = document.querySelector('.carousel-wrap');
const slides = document.getElementById('slides');
const total = slides.children.length;
const dotsWrap = document.getElementById('dots');
const btnPrev = document.getElementById('prev');
const btnNext = document.getElementById('next');
let cur = 0;
let autoPlayInterval;

// Configuración inicial de estilos (para que funcione solo con JS)
if (slides) {
  slides.style.display = 'flex';
  slides.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  slides.style.width = '100%';
  
  // Asegurar que cada slide ocupe el 100%
  Array.from(slides.children).forEach(slide => {
    slide.style.flex = '0 0 100%';
    slide.style.minWidth = '100%';
    slide.style.position = 'relative'; // Para los captions absolutos
  });
}

// Crear puntos de navegación
function initDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Ir a diapositiva ${i + 1}`);
    d.onclick = () => {
      goTo(i);
      resetAutoPlay();
    };
    dotsWrap.appendChild(d);
  }
}

function goTo(n) {
  if (!slides) return;
  cur = (n + total) % total;
  slides.style.transform = `translateX(-${cur * 100}%)`;
  
  // Actualizar puntos
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === cur);
    });
  }
}

function startAutoPlay() {
  autoPlayInterval = setInterval(() => {
    goTo(cur + 1);
  }, 5000);
}

function resetAutoPlay() {
  clearInterval(autoPlayInterval);
  startAutoPlay();
}

// Eventos de botones
if (btnPrev) {
  btnPrev.onclick = () => {
    goTo(cur - 1);
    resetAutoPlay();
  };
}

if (btnNext) {
  btnNext.onclick = () => {
    goTo(cur + 1);
    resetAutoPlay();
  };
}

// Inicializar
initDots();
startAutoPlay();

// Scroll reveal
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => obs.observe(el));