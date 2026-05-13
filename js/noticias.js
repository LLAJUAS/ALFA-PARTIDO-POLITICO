
document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------------- //
    // 1. ESTADO Y CONFIGURACIÓN
    // ---------------------------------------------------------------- //
    let allNews = [];
    let filteredNews = [];
    let currentPage = 1;
    const itemsPerPage = 3;

    const gridContainer = document.getElementById('noticias-grid');
    const paginationContainer = document.getElementById('paginacion-container');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // ---------------------------------------------------------------- //
    // 2. MODAL / POPUP ELEMENTOS
    // ---------------------------------------------------------------- //
    const modal = document.getElementById('newsModal');
    const modalClose = document.getElementById('modalClose');
    const modalHeader = document.getElementById('modalHeader');
    const modalTitle = document.getElementById('modalTitle');
    const modalDateText = document.getElementById('modalDateText');
    const modalBody = document.getElementById('modalBody');

    // Cerrar Modal
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            closeModal();
        });
    }

    // Cerrar clickeando fuera
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    function openModal(item) {
        // Rellenar datos
        modalTitle.textContent = item.titulo;
        modalDateText.textContent = item.fecha;
        modalHeader.style.backgroundImage = `url('${item.imagen}')`;
        
        // Si hay contenido largo usarlo, sino usar la descripción
        let htmlContent = item.contenidoLargo ? item.contenidoLargo : `<p>${item.descripcion}</p>`;

        // Carrusel de imágenes (si existen)
        if (item.imagenes && item.imagenes.length > 0) {
            htmlContent += createModalCarousel(item.imagenes);
        }

        modalBody.innerHTML = htmlContent;

        // Inicializar lógica de carrusel si fue creado
        if (item.imagenes && item.imagenes.length > 0) {
            initModalCarousel();
        }

        // Mostrar
        modal.classList.add('show');
        document.body.style.overflow = 'hidden'; // Prevenir scroll de fondo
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

        if (!track || !prevBtn || !nextBtn) return;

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
        document.body.style.overflow = 'auto'; // Permitir scroll de nuevo
    }

    // ---------------------------------------------------------------- //
    // 3. ANIMACIÓN "REVEAL"
    // ---------------------------------------------------------------- //
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('reveal-active');
            observer.unobserve(entry.target);
        });
    }, revealOptions);

    // Observar elementos estáticos (header, etc.)
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // ---------------------------------------------------------------- //
    // 4. CARGA DE DATOS Y RENDERIZADO
    // ---------------------------------------------------------------- //
    fetch('noticias.json')
        .then(response => {
            if (!response.ok) throw new Error('Error cargando noticias.json');
            return response.json();
        })
        .then(data => {
            allNews = data;
            filteredNews = [...allNews];
            updateView();
        })
        .catch(error => {
            console.error('Error fetching noticias:', error);
            gridContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #666;">Aún no hay noticias</p>';
        });

    function updateView() {
        renderGrid();
        renderPagination();
    }

    function renderGrid() {
        // Calcular índices de inicio y fin para la página actual
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const currentItems = filteredNews.slice(startIndex, endIndex);

        // Limpiar contenedor
        gridContainer.innerHTML = '';

        if (currentItems.length === 0) {
            gridContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #666;">No se encontraron noticias para esta categoría.</p>';
            return;
        }

        // Generar HTML para cada noticia
        currentItems.forEach(item => {
            const article = document.createElement('article');
            article.className = 'noticia-card reveal'; // Agregamos clase reveal para animar
            article.innerHTML = `
                <a href="#" class="noticia-link">
                    <div class="noticia-imagen" style="background-image: url('${item.imagen}');">
                        <span class="noticia-categoria">${item.categoria}</span>
                    </div>
                    <div class="noticia-body">
                        <time class="noticia-fecha">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            ${item.fecha}
                        </time>
                        <h3 class="noticia-titulo-card">${item.titulo}</h3>
                        <p class="noticia-desc">${item.descripcion}</p>
                        <span class="noticia-leer">Leer más 
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </span>
                    </div>
                </a>
            `;

            // Agregar evento click
            const link = article.querySelector('.noticia-link');
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                if (item.tipoEnlace === 'url' && item.url) {
                    window.open(item.url, '_blank'); // Abre en nueva pestaña
                } else {
                    openModal(item);
                }
            });

            gridContainer.appendChild(article);
            
            // Observar la nueva tarjeta para la animación reveal
            revealObserver.observe(article);
        });
        
        // Scroll suave hacia arriba de la sección al cambiar de página
        if (currentPage > 1 || window.scrollY > gridContainer.offsetTop - 100) {
            window.scrollTo({
                top: gridContainer.offsetTop - 150,
                behavior: 'smooth'
            });
        }
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
        paginationContainer.innerHTML = '';

        if (totalPages <= 1) return; // No mostrar paginación si hay 1 o 0 páginas

        // Botón Anterior
        const prevBtn = document.createElement('a');
        prevBtn.href = '#';
        prevBtn.className = `page-link next-prev ${currentPage === 1 ? 'disabled' : ''}`;
        prevBtn.textContent = 'Anterior';
        if (currentPage > 1) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentPage--;
                updateView();
            });
        } else {
            prevBtn.style.opacity = '0.5';
            prevBtn.style.cursor = 'default';
            prevBtn.addEventListener('click', e => e.preventDefault());
        }
        paginationContainer.appendChild(prevBtn);

        // Números de Página
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('a');
            pageBtn.href = '#';
            pageBtn.className = `page-link ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentPage = i;
                updateView();
            });
            paginationContainer.appendChild(pageBtn);
        }

        // Botón Siguiente
        const nextBtn = document.createElement('a');
        nextBtn.href = '#';
        nextBtn.className = `page-link next-prev ${currentPage === totalPages ? 'disabled' : ''}`;
        nextBtn.textContent = 'Siguiente';
        if (currentPage < totalPages) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentPage++;
                updateView();
            });
        } else {
            nextBtn.style.opacity = '0.5';
            nextBtn.style.cursor = 'default';
            nextBtn.addEventListener('click', e => e.preventDefault());
        }
        paginationContainer.appendChild(nextBtn);
    }

    // ---------------------------------------------------------------- //
    // 5. FILTROS DE CATEGORÍA
    // ---------------------------------------------------------------- //
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Actualizar botones
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.textContent.trim().toLowerCase();

            // Filtrar los datos
            if (filterValue === 'todas') {
                filteredNews = [...allNews];
            } else {
                filteredNews = allNews.filter(news => news.categoria.toLowerCase() === filterValue);
            }

            // Resetear a la página 1 y renderizar
            currentPage = 1;
            updateView();
        });
    });
});
