
let index = 0;
const slides = document.querySelectorAll('.slide');
const next = document.querySelector('.next');
const prev = document.querySelector('.prev');

function showSlide(i) {
    slides.forEach(slide => slide.classList.remove('active'));
    slides[i].classList.add('active');
}

if (next && prev) {
    next.addEventListener('click', () => {
        index = (index + 1) % slides.length;
        showSlide(index);
    });

    prev.addEventListener('click', () => {
        index = (index - 1 + slides.length) % slides.length;
        showSlide(index);
    });
}

/* AUTOMÁTICO (más tiempo visible) */
setInterval(() => {
    index = (index + 1) % slides.length;
    showSlide(index);
}, 8000);

/* ---------------------------------------------------------
   NOTICIAS DINÁMICAS (Límite 3)
--------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('noticias-home-grid');
    const modal = document.getElementById('newsModal');
    const modalClose = document.getElementById('modalClose');
    const modalHeader = document.getElementById('modalHeader');
    const modalTitle = document.getElementById('modalTitle');
    const modalDateText = document.getElementById('modalDateText');
    const modalBody = document.getElementById('modalBody');

    // Mantenemos el Observer para las animaciones reveal
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, i * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    // Cargar noticias del JSON
    fetch('noticias.json')
        .then(response => response.json())
        .then(data => {
            const firstThree = data.slice(0, 3);
            renderHomeNews(firstThree);
        })
        .catch(err => {
            console.error('Error cargando noticias:', err);
            if (gridContainer) gridContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Aún no hay noticias</p>';
        });

    function renderHomeNews(items) {
        if (!gridContainer) return;
        gridContainer.innerHTML = '';

        items.forEach(item => {
            const article = document.createElement('article');
            article.className = 'noticia-card';
            article.style.opacity = '0';
            article.style.transform = 'translateY(28px)';
            article.style.transition = 'opacity 0.5s ease, transform 0.5s ease';

            article.innerHTML = `
                <a href="#" class="noticia-link">
                    <div class="noticia-imagen" style="background-image: url('${item.imagen}');">
                        <span class="noticia-categoria">${item.categoria}</span>
                    </div>
                    <div class="noticia-body">
                        <time class="noticia-fecha">${item.fecha}</time>
                        <h3 class="noticia-titulo-card">${item.titulo}</h3>
                        <p class="noticia-desc">${item.descripcion}</p>
                        <span class="noticia-leer">Leer más 
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </span>
                    </div>
                </a>
            `;

            // Evento Click
            const link = article.querySelector('.noticia-link');
            link.addEventListener('click', (e) => {
                e.preventDefault();
                if (item.tipoEnlace === 'url' && item.url) {
                    window.open(item.url, '_blank');
                } else {
                    openModal(item);
                }
            });

            gridContainer.appendChild(article);
            revealObserver.observe(article);
        });
    }

    function openModal(item) {
        if (!modal) return;
        modalTitle.textContent = item.titulo;
        modalDateText.textContent = item.fecha;
        modalHeader.style.backgroundImage = `url('${item.imagen}')`;
        
        // Contenido de la noticia
        let htmlContent = item.contenidoLargo || `<p>${item.descripcion}</p>`;
        
        // Carrusel de imágenes (si existen)
        if (item.imagenes && item.imagenes.length > 0) {
            htmlContent += createModalCarousel(item.imagenes);
        }
        
        modalBody.innerHTML = htmlContent;
        
        // Inicializar lógica de carrusel si fue creado
        if (item.imagenes && item.imagenes.length > 0) {
            initModalCarousel();
        }

        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function createModalCarousel(imgs) {
        const imagesHtml = imgs.map(img => `<img src="${img}" class="modal-carousel-img" alt="Imagen de noticia">`).join('');
        const dotsHtml = imgs.map((_, i) => `<button class="modal-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Imagen ${i+1}"></button>`).join('');
        
        return `
            <div class="modal-carousel-container">
                <div class="modal-carousel-title">Galería de Actividad</div>
                <div class="modal-carousel-view">
                    <div class="modal-carousel-track" id="modalTrack">
                        ${imagesHtml}
                    </div>
                    <button class="modal-carousel-btn prev" id="modalPrev">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
                    </button>
                    <button class="modal-carousel-btn next" id="modalNext">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
                    </button>
                </div>
                <div class="modal-carousel-dots" id="modalDots">
                    ${dotsHtml}
                </div>
            </div>
        `;
    }

    function initModalCarousel() {
        const track = document.getElementById('modalTrack');
        const dots = document.querySelectorAll('.modal-dot');
        const prevBtn = document.getElementById('modalPrev');
        const nextBtn = document.getElementById('modalNext');
        let currentIdx = 0;
        const total = dots.length;

        function updateSlider(idx) {
            currentIdx = idx;
            track.style.transform = `translateX(-${currentIdx * 100}%)`;
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIdx);
            });
        }

        prevBtn.addEventListener('click', () => {
            let nextIdx = (currentIdx - 1 + total) % total;
            updateSlider(nextIdx);
        });

        nextBtn.addEventListener('click', () => {
            let nextIdx = (currentIdx + 1) % total;
            updateSlider(nextIdx);
        });

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                updateSlider(parseInt(dot.dataset.index));
            });
        });
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
});