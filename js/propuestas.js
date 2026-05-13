// Archivo principal de funcionalidad para la página de Propuestas

document.addEventListener('DOMContentLoaded', () => {

    // ─── REVEAL EN SCROLL ───
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.12
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // ─── DETECCIÓN DE DISPOSITIVO TÁCTIL ───
    // En móvil/tablet no hay hover, así que marcamos el body
    // para que el CSS pueda forzar el estado expandido si hiciera falta.
    const isTouchDevice = () =>
        window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    if (isTouchDevice()) {
        document.body.classList.add('is-touch');
    }

    // ─── INTERACTIVIDAD DE LAS TARJETAS ───
    const propBtns = document.querySelectorAll('.prop-btn');

    propBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const parentCard = this.closest('.prop-card');
            const propTitle = parentCard.querySelector('h3').innerText;

            // Feedback visual al hacer click
            const original = this.textContent;
            this.textContent = 'Cargando...';
            this.style.background = 'rgba(247, 197, 15, 0.4)';

            setTimeout(() => {
                this.textContent = original;
                this.style.background = '';
                // Aquí podrías abrir un modal o redirigir
                // console.log(`Mostrando más sobre: ${propTitle}`);
            }, 500);
        });
    });

    // ─── TAP EN MÓVIL: primer tap expande, segundo activa el botón ───
    // Esto mejora la UX en táctil donde el hover no existe.
    if (isTouchDevice()) {
        const propCards = document.querySelectorAll('.prop-card');

        propCards.forEach(card => {
            card.addEventListener('click', function (e) {
                // Si el click fue directo al botón, dejarlo pasar
                if (e.target.closest('.prop-btn')) return;

                const isActive = this.classList.contains('tap-active');

                // Cerrar todas las otras tarjetas
                propCards.forEach(c => c.classList.remove('tap-active'));

                // Toggle la actual
                if (!isActive) {
                    this.classList.add('tap-active');
                }
            });
        });

        // Cerrar tarjeta activa al tocar fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.prop-card')) {
                document.querySelectorAll('.prop-card').forEach(c =>
                    c.classList.remove('tap-active')
                );
            }
        });
    }
});