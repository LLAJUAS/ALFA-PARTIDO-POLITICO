// drawer lateral derecho

const toggle  = document.getElementById('menuToggle');
const menu    = document.getElementById('mobileMenu');
const overlay = document.getElementById('drawerOverlay');
const closeBtn = document.getElementById('drawerClose');

const fabWrapper = document.querySelector('.fab-social-wrapper') || document.querySelector('.fab-wrapper');

function openMenu() {
  menu.classList.add('open');
  overlay.classList.add('open');
  toggle.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; 
  
  if (fabWrapper) {
    fabWrapper.classList.add('menu-open');
  }
}

function closeMenu() {
  menu.classList.remove('open');
  overlay.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  
  if (fabWrapper) {
    fabWrapper.classList.remove('menu-open');
  }
}

toggle.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});


// ── Dropdown Redes Sociales ──
const redesToggle   = document.getElementById('redesToggle');
const redesDropdown = document.getElementById('redesDropdown');

redesToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = redesDropdown.classList.toggle('open');
  redesToggle.setAttribute('aria-expanded', isOpen);
});

// Cerrar al hacer clic fuera
document.addEventListener('click', (e) => {
  if (!redesToggle.contains(e.target) && !redesDropdown.contains(e.target)) {
    redesDropdown.classList.remove('open');
    redesToggle.setAttribute('aria-expanded', 'false');
  }
});

// Cerrar también con Escape (ya tienes el listener, solo agrega esto dentro del keydown existente)
// Reemplaza tu listener de Escape actual por este:
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMenu();
    redesDropdown.classList.remove('open');
    redesToggle.setAttribute('aria-expanded', 'false');
  }
});

// ── Sticky header oscuro al hacer scroll ──
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});
// ── FAB flotante redes ──
const fabBtn    = document.getElementById('fabBtn');
const fabSocial = document.querySelector('.fab-social');

fabBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = fabSocial.classList.toggle('open');
  fabBtn.setAttribute('aria-expanded', isOpen);
});

document.addEventListener('click', (e) => {
  if (!fabBtn.contains(e.target) && !fabSocial.contains(e.target)) {
    fabSocial.classList.remove('open');
    fabBtn.setAttribute('aria-expanded', 'false');
  }
});

// ── Audio Controller ──
document.addEventListener('DOMContentLoaded', () => {
  const audioFile = 'recursos/alfaaudio.mpeg';
  const fabWrapper = document.querySelector('.fab-wrapper');
  
  if (!fabWrapper) return;

  // 1. Crear el elemento de audio
  const audio = new Audio(audioFile);
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = 'auto';

  // 2. Crear el botón de control
  const audioBtn = document.createElement('button');
  audioBtn.className = 'audio-control-btn';
  audioBtn.id = 'audioToggle';
  audioBtn.setAttribute('aria-label', 'Control de música');
  
  const playIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72l11-6.86L8 5.14z"/></svg>`;
  const pauseIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
  const muteIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.37.28-.75.52-1.25.68v2.09c1.05-.23 1.99-.7 2.85-1.32L19.73 21 21 19.73 4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`;
  
  audioBtn.innerHTML = muteIcon; // Default icon
  fabWrapper.appendChild(audioBtn);

  // 3. Cargar estado persistente
  const isAudioEnabled = localStorage.getItem('alfaAudioEnabled') === 'true';
  const savedTime = localStorage.getItem('alfaAudioTime') || 0;
  
  audio.currentTime = parseFloat(savedTime);

  function updateUI() {
    if (!audio.paused) {
      audioBtn.classList.add('playing');
      audioBtn.innerHTML = pauseIcon;
    } else {
      audioBtn.classList.remove('playing');
      audioBtn.innerHTML = playIcon;
    }
  }

  const toggleAudio = () => {
    if (audio.paused) {
      audio.play().catch(err => console.log("Esperando interacción..."));
      localStorage.setItem('alfaAudioEnabled', 'true');
    } else {
      audio.pause();
      localStorage.setItem('alfaAudioEnabled', 'false');
    }
    updateUI();
  };

  audioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAudio();
  });

  // 4. Autoplay Policy Bypass: Intentar reproducir al primer clic en el sitio si el estado era "enabled"
  const startOnInteraction = () => {
    if (localStorage.getItem('alfaAudioEnabled') === 'true' && audio.paused) {
      audio.play().then(() => {
        updateUI();
      }).catch(() => {});
    }
    document.removeEventListener('click', startOnInteraction);
  };
  
  document.addEventListener('click', startOnInteraction);

  // Intentar reproducir de inmediato si el navegador lo permite
  if (isAudioEnabled) {
    audio.play().then(updateUI).catch(() => {
        // Si falla, mostramos icono de play indicando que está listo pero pausado por el navegador
        updateUI();
    });
  } else {
      updateUI();
  }

  // 5. Guardar progreso periódicamente
  setInterval(() => {
    if (!audio.paused) {
      localStorage.setItem('alfaAudioTime', audio.currentTime);
    }
  }, 1000);
});
