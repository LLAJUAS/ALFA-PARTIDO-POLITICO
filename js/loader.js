/* Loader.js — Control del Preloader Autor-Inyectable */

(function () {
    "use strict";

    const qs = (s) => document.querySelector(s);
    const minTime = 1500; // Mínimo 3 segundos
    const startTime = Date.now();

    // Función para preparar el loader (solo si existe en la página)
    function injectLoader() {
        const wrapper = qs("#loader-wrapper");
        if (!wrapper) return; 

        document.body.classList.add("loading");
    }

    // Función para ocultar el loader con garantía de tiempo mínimo
    function hideLoader() {
        const currentTime = Date.now();
        const elapsedTime = currentTime - startTime;
        const remainingTime = Math.max(0, minTime - elapsedTime);

        setTimeout(() => {
            const loader = qs("#loader-wrapper");
            if (loader) {
                loader.classList.add("fade-out");
                document.body.classList.remove("loading");
                
                setTimeout(() => {
                    loader.style.display = "none";
                }, 800); 
            }
        }, remainingTime);
    }

    // Inyectamos inmediatamente
    if (document.body) {
        injectLoader();
    } else {
        document.addEventListener("DOMContentLoaded", injectLoader);
    }

    // El loader se oculta cuando TODA la página cargue, pero respetando el tiempo mínimo
    window.addEventListener("load", hideLoader);

    // Seguridad: Si por alguna razón window.load no dispara, forzamos tras un tiempo prudencial
    setTimeout(hideLoader, 6000);

})();
